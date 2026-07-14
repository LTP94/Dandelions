-- ============================================================================
-- RPC atómica: crea el movimiento financiero + la factura asociados en una sola
-- transacción DB. SECURITY DEFINER con validación explícita de permisos.
-- Si algo falla, hace rollback (invariante: nunca factura sin movimiento).
-- ============================================================================

create or replace function create_invoice_transaction_atomic(
  p_type transaction_type,
  p_brand_id uuid,
  p_location_id uuid,
  p_cost_center_id uuid,
  p_category_id uuid,
  p_payment_method_id uuid,
  p_amount numeric,
  p_date date,
  p_description text,
  p_provider text,
  p_reference text,
  p_document_number text,
  p_document_type document_type,
  p_status transaction_status,
  p_notes text,
  p_file_path text,
  p_file_name text,
  p_file_mime_type text,
  p_file_size bigint,
  p_invoice_date date
) returns uuid
language plpgsql security definer set search_path = public as $$
declare
  v_profile profiles;
  v_org uuid;
  v_tx_id uuid;
  v_invoice_id uuid;
begin
  select * into v_profile from profiles where auth_user_id = auth.uid() and status = 'active' limit 1;
  if v_profile.id is null then
    raise exception 'Perfil no encontrado o inactivo';
  end if;
  v_org := v_profile.organization_id;

  if v_profile.role = 'INVOICE_UPLOADER'
     and not exists (
       select 1 from user_locations ul
       where ul.profile_id = v_profile.id and ul.location_id = p_location_id
     ) then
    raise exception 'Sin permiso para el centro seleccionado';
  end if;

  if not exists (select 1 from brands where id = p_brand_id and organization_id = v_org) then
    raise exception 'Marca inválida';
  end if;
  if not exists (select 1 from locations where id = p_location_id and organization_id = v_org) then
    raise exception 'Centro inválido';
  end if;
  if not exists (select 1 from categories where id = p_category_id and organization_id = v_org and type = p_type) then
    raise exception 'Categoría inválida';
  end if;
  if p_type = 'expense' and p_cost_center_id is null then
    raise exception 'Centro de costo obligatorio para egresos';
  end if;

  insert into financial_transactions (
    organization_id, date, type, brand_id, location_id, cost_center_id, category_id,
    description, amount, payment_method_id, status, reference, provider, notes,
    source, document_number, document_type, accounting_status, created_by, is_demo
  ) values (
    v_org, p_date, p_type, p_brand_id, p_location_id, p_cost_center_id, p_category_id,
    coalesce(p_description, ''), p_amount, p_payment_method_id, coalesce(p_status, 'pending'),
    p_reference, p_provider, p_notes, 'invoice_upload', p_document_number, p_document_type,
    'not_synced', v_profile.id, false
  ) returning id into v_tx_id;

  insert into invoice_uploads (
    organization_id, transaction_id, uploaded_by, brand_id, location_id, cost_center_id, category_id,
    file_path, file_name, file_mime_type, file_size, document_number, document_type, invoice_date,
    amount, provider, status, is_demo
  ) values (
    v_org, v_tx_id, v_profile.id, p_brand_id, p_location_id, p_cost_center_id, p_category_id,
    p_file_path, p_file_name, p_file_mime_type, p_file_size, p_document_number, p_document_type,
    p_invoice_date, p_amount, p_provider, 'submitted', false
  ) returning id into v_invoice_id;

  insert into audit_logs (organization_id, actor_profile_id, action, entity_type, entity_id, metadata)
  values (v_org, v_profile.id, 'invoice.upload', 'invoice_upload', v_invoice_id,
          jsonb_build_object('transaction_id', v_tx_id, 'amount', p_amount));

  return v_invoice_id;
end $$;

revoke all on function create_invoice_transaction_atomic(
  transaction_type, uuid, uuid, uuid, uuid, uuid, numeric, date, text, text, text,
  text, document_type, transaction_status, text, text, text, text, bigint, date
) from public;

grant execute on function create_invoice_transaction_atomic(
  transaction_type, uuid, uuid, uuid, uuid, uuid, numeric, date, text, text, text,
  text, document_type, transaction_status, text, text, text, text, bigint, date
) to authenticated;
