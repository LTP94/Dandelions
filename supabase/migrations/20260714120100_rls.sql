-- ============================================================================
-- RLS: helpers (SECURITY DEFINER, evitan recursión) + políticas por rol/org/centro.
-- El service_role (scripts admin / creación de usuarios / cleanup) omite RLS.
-- ============================================================================

create or replace function auth_profile_id() returns uuid
language sql stable security definer set search_path = public as $$
  select id from profiles where auth_user_id = auth.uid() and status = 'active' limit 1;
$$;

create or replace function auth_org_id() returns uuid
language sql stable security definer set search_path = public as $$
  select organization_id from profiles where auth_user_id = auth.uid() and status = 'active' limit 1;
$$;

create or replace function auth_role() returns user_role
language sql stable security definer set search_path = public as $$
  select role from profiles where auth_user_id = auth.uid() and status = 'active' limit 1;
$$;

create or replace function auth_has_location(loc uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select case
    when auth_role() in ('ADMIN', 'FINANCE_REVIEWER') then true
    else exists (
      select 1 from user_locations ul
      where ul.profile_id = auth_profile_id() and ul.location_id = loc
    )
  end;
$$;

-- Enable RLS
alter table organizations enable row level security;
alter table profiles enable row level security;
alter table brands enable row level security;
alter table locations enable row level security;
alter table cost_centers enable row level security;
alter table categories enable row level security;
alter table payment_methods enable row level security;
alter table user_locations enable row level security;
alter table financial_transactions enable row level security;
alter table invoice_uploads enable row level security;
alter table audit_logs enable row level security;

-- ---- organizations ----
create policy org_select on organizations for select to authenticated
  using (id = auth_org_id());
create policy org_update on organizations for update to authenticated
  using (id = auth_org_id() and auth_role() = 'ADMIN')
  with check (id = auth_org_id() and auth_role() = 'ADMIN');

-- ---- profiles ----
create policy profiles_select on profiles for select to authenticated
  using (organization_id = auth_org_id()
         and (auth_role() in ('ADMIN', 'FINANCE_REVIEWER') or id = auth_profile_id()));
create policy profiles_write on profiles for update to authenticated
  using (organization_id = auth_org_id() and auth_role() = 'ADMIN')
  with check (organization_id = auth_org_id() and auth_role() = 'ADMIN');

-- ---- Catálogos (mismo patrón) ----
do $$
declare t text;
begin
  foreach t in array array['brands', 'locations', 'cost_centers', 'categories', 'payment_methods']
  loop
    execute format($f$
      create policy %1$s_select on %1$s for select to authenticated
        using (organization_id = auth_org_id()
               and (auth_role() in ('ADMIN','FINANCE_REVIEWER') or status = 'active'));
      create policy %1$s_insert on %1$s for insert to authenticated
        with check (organization_id = auth_org_id() and auth_role() = 'ADMIN');
      create policy %1$s_update on %1$s for update to authenticated
        using (organization_id = auth_org_id() and auth_role() = 'ADMIN')
        with check (organization_id = auth_org_id() and auth_role() = 'ADMIN');
      create policy %1$s_delete on %1$s for delete to authenticated
        using (organization_id = auth_org_id() and auth_role() = 'ADMIN');
    $f$, t);
  end loop;
end $$;

-- ---- user_locations ----
create policy ul_select on user_locations for select to authenticated
  using (organization_id = auth_org_id()
         and (auth_role() in ('ADMIN','FINANCE_REVIEWER') or profile_id = auth_profile_id()));
create policy ul_write_ins on user_locations for insert to authenticated
  with check (organization_id = auth_org_id() and auth_role() = 'ADMIN');
create policy ul_write_del on user_locations for delete to authenticated
  using (organization_id = auth_org_id() and auth_role() = 'ADMIN');

-- ---- financial_transactions (los cargadores NO leen movimientos) ----
create policy ft_select on financial_transactions for select to authenticated
  using (organization_id = auth_org_id() and auth_role() in ('ADMIN','FINANCE_REVIEWER'));
create policy ft_insert on financial_transactions for insert to authenticated
  with check (organization_id = auth_org_id() and auth_role() = 'ADMIN');
create policy ft_update on financial_transactions for update to authenticated
  using (organization_id = auth_org_id() and auth_role() in ('ADMIN','FINANCE_REVIEWER'))
  with check (organization_id = auth_org_id() and auth_role() in ('ADMIN','FINANCE_REVIEWER'));

-- ---- invoice_uploads ----
create policy iu_select on invoice_uploads for select to authenticated
  using (organization_id = auth_org_id()
         and (auth_role() in ('ADMIN','FINANCE_REVIEWER') or uploaded_by = auth_profile_id()));
create policy iu_insert on invoice_uploads for insert to authenticated
  with check (organization_id = auth_org_id()
              and (auth_role() = 'ADMIN'
                   or (uploaded_by = auth_profile_id() and auth_has_location(location_id))));
create policy iu_update on invoice_uploads for update to authenticated
  using (organization_id = auth_org_id()
         and (auth_role() in ('ADMIN','FINANCE_REVIEWER')
              or (uploaded_by = auth_profile_id() and status in ('draft','rejected'))))
  with check (organization_id = auth_org_id());

-- ---- audit_logs ----
create policy audit_select on audit_logs for select to authenticated
  using (organization_id = auth_org_id() and auth_role() = 'ADMIN');
create policy audit_insert on audit_logs for insert to authenticated
  with check (organization_id = auth_org_id());
