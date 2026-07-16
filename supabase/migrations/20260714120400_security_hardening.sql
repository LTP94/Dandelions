-- Security hardening discovered during the role-behaviour audit.

-- Uploaders may only discover locations explicitly assigned to them.
drop policy if exists locations_select on locations;
create policy locations_select on locations for select to authenticated
  using (
    organization_id = auth_org_id()
    and (
      auth_role() in ('ADMIN', 'FINANCE_REVIEWER')
      or (status = 'active' and auth_has_location(id))
    )
  );

-- An uploader cannot move an owned draft/rejected invoice to another user/org/location.
drop policy if exists iu_update on invoice_uploads;
create policy iu_update on invoice_uploads for update to authenticated
  using (
    organization_id = auth_org_id()
    and (
      auth_role() in ('ADMIN','FINANCE_REVIEWER')
      or (uploaded_by = auth_profile_id() and status in ('draft','rejected'))
    )
  )
  with check (
    organization_id = auth_org_id()
    and (
      auth_role() in ('ADMIN','FINANCE_REVIEWER')
      or (uploaded_by = auth_profile_id() and auth_has_location(location_id))
    )
  );

-- Optional profile provisioning hook. Admin/API flows can pass organization_id,
-- full_name and role in app_metadata; otherwise bootstrap/user actions create it.
create or replace function handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare v_org uuid;
begin
  v_org := nullif(new.raw_app_meta_data ->> 'organization_id', '')::uuid;
  if v_org is not null then
    insert into profiles (
      auth_user_id, organization_id, full_name, email, role, status,
      must_change_password
    ) values (
      new.id,
      v_org,
      coalesce(new.raw_user_meta_data ->> 'full_name', ''),
      coalesce(new.email, ''),
      coalesce((new.raw_app_meta_data ->> 'role')::user_role, 'INVOICE_UPLOADER'),
      'active',
      true
    ) on conflict (auth_user_id) do nothing;
  end if;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert or update of raw_app_meta_data on auth.users
  for each row execute function handle_new_user();

-- Review status and its financial impact change atomically.
create or replace function review_invoice(
  p_invoice_id uuid,
  p_status invoice_status,
  p_notes text default null
) returns void
language plpgsql security definer set search_path = public as $$
declare v_profile profiles; v_invoice invoice_uploads;
begin
  select * into v_profile from profiles where auth_user_id = auth.uid() and status = 'active' limit 1;
  if v_profile.role not in ('ADMIN', 'FINANCE_REVIEWER') then raise exception 'Sin permiso para revisar facturas'; end if;
  if p_status not in ('approved', 'rejected') then raise exception 'Estado de revisión inválido'; end if;
  select * into v_invoice from invoice_uploads where id = p_invoice_id and organization_id = v_profile.organization_id for update;
  if v_invoice.id is null then raise exception 'Factura no encontrada'; end if;
  update invoice_uploads set status = p_status, review_notes = nullif(trim(p_notes), '') where id = p_invoice_id;
  update financial_transactions set status = case when p_status = 'approved' then 'paid'::transaction_status else 'cancelled'::transaction_status end where id = v_invoice.transaction_id;
  insert into audit_logs (organization_id, actor_profile_id, action, entity_type, entity_id, metadata)
  values (v_profile.organization_id, v_profile.id, case when p_status = 'approved' then 'invoice.approve' else 'invoice.reject' end, 'invoice_upload', p_invoice_id, jsonb_build_object('transaction_id', v_invoice.transaction_id, 'notes', p_notes));
end $$;

revoke all on function review_invoice(uuid, invoice_status, text) from public;
grant execute on function review_invoice(uuid, invoice_status, text) to authenticated;

create or replace function resubmit_invoice(
  p_invoice_id uuid,
  p_amount numeric,
  p_date date,
  p_provider text,
  p_document_number text
) returns void
language plpgsql security definer set search_path = public as $$
declare v_profile profiles; v_invoice invoice_uploads;
begin
  select * into v_profile from profiles where auth_user_id = auth.uid() and status = 'active' limit 1;
  select * into v_invoice from invoice_uploads where id = p_invoice_id and organization_id = v_profile.organization_id for update;
  if v_invoice.id is null then raise exception 'Factura no encontrada'; end if;
  if v_profile.role <> 'ADMIN' and v_invoice.uploaded_by <> v_profile.id then raise exception 'Sin permiso'; end if;
  if v_invoice.status not in ('draft', 'rejected') then raise exception 'La factura ya está en revisión'; end if;
  if p_amount <= 0 then raise exception 'Monto inválido'; end if;
  update invoice_uploads set amount = p_amount, invoice_date = p_date, provider = nullif(trim(p_provider), ''), document_number = nullif(trim(p_document_number), ''), status = 'submitted', review_notes = null where id = p_invoice_id;
  update financial_transactions set amount = p_amount, date = p_date, provider = nullif(trim(p_provider), ''), document_number = nullif(trim(p_document_number), ''), reference = nullif(trim(p_document_number), ''), status = 'pending' where id = v_invoice.transaction_id;
  insert into audit_logs (organization_id, actor_profile_id, action, entity_type, entity_id, metadata) values (v_profile.organization_id, v_profile.id, 'invoice.resubmit', 'invoice_upload', p_invoice_id, jsonb_build_object('transaction_id', v_invoice.transaction_id, 'amount', p_amount));
end $$;
revoke all on function resubmit_invoice(uuid, numeric, date, text, text) from public;
grant execute on function resubmit_invoice(uuid, numeric, date, text, text) to authenticated;

-- Database-level tenant consistency: RLS scopes the row itself and these
-- triggers guarantee that every referenced catalog/profile belongs to it.
create or replace function enforce_financial_transaction_tenant() returns trigger
language plpgsql set search_path = public as $$
begin
  if not exists (select 1 from brands where id = new.brand_id and organization_id = new.organization_id) then raise exception 'Marca fuera de la organización'; end if;
  if not exists (select 1 from locations where id = new.location_id and organization_id = new.organization_id) then raise exception 'Centro fuera de la organización'; end if;
  if not exists (select 1 from categories where id = new.category_id and organization_id = new.organization_id and type::text = new.type::text) then raise exception 'Categoría fuera de la organización o tipo inválido'; end if;
  if new.cost_center_id is not null and not exists (select 1 from cost_centers where id = new.cost_center_id and organization_id = new.organization_id) then raise exception 'Centro de costo fuera de la organización'; end if;
  if new.payment_method_id is not null and not exists (select 1 from payment_methods where id = new.payment_method_id and organization_id = new.organization_id) then raise exception 'Método de pago fuera de la organización'; end if;
  if new.created_by is not null and not exists (select 1 from profiles where id = new.created_by and organization_id = new.organization_id) then raise exception 'Creador fuera de la organización'; end if;
  return new;
end $$;
create trigger financial_transaction_tenant before insert or update on financial_transactions for each row execute function enforce_financial_transaction_tenant();

create or replace function enforce_invoice_tenant() returns trigger
language plpgsql set search_path = public as $$
begin
  if not exists (select 1 from profiles where id = new.uploaded_by and organization_id = new.organization_id) then raise exception 'Cargador fuera de la organización'; end if;
  if not exists (select 1 from brands where id = new.brand_id and organization_id = new.organization_id) then raise exception 'Marca fuera de la organización'; end if;
  if not exists (select 1 from locations where id = new.location_id and organization_id = new.organization_id) then raise exception 'Centro fuera de la organización'; end if;
  if not exists (select 1 from categories where id = new.category_id and organization_id = new.organization_id) then raise exception 'Categoría fuera de la organización'; end if;
  if new.cost_center_id is not null and not exists (select 1 from cost_centers where id = new.cost_center_id and organization_id = new.organization_id) then raise exception 'Centro de costo fuera de la organización'; end if;
  if new.transaction_id is not null and not exists (select 1 from financial_transactions where id = new.transaction_id and organization_id = new.organization_id) then raise exception 'Movimiento fuera de la organización'; end if;
  return new;
end $$;
create trigger invoice_tenant before insert or update on invoice_uploads for each row execute function enforce_invoice_tenant();

create or replace function enforce_user_location_tenant() returns trigger
language plpgsql set search_path = public as $$
begin
  if not exists (select 1 from profiles where id = new.profile_id and organization_id = new.organization_id) then raise exception 'Perfil fuera de la organización'; end if;
  if not exists (select 1 from locations where id = new.location_id and organization_id = new.organization_id) then raise exception 'Centro fuera de la organización'; end if;
  return new;
end $$;
create trigger user_location_tenant before insert or update on user_locations for each row execute function enforce_user_location_tenant();
