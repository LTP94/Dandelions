-- ============================================================================
-- Dandelions · Esquema base (organizaciones, perfiles, catálogos, movimientos,
-- facturas, auditoría). Multi-tenant por organization_id. Datos demo con is_demo.
-- ============================================================================

-- ---- Enums ----
create type user_role as enum ('ADMIN', 'INVOICE_UPLOADER', 'FINANCE_REVIEWER');
create type user_status as enum ('active', 'inactive');
create type entity_status as enum ('active', 'inactive');
create type brand_segment as enum ('women', 'men', 'children', 'family', 'corporate', 'online', 'other');
create type location_type as enum ('physical', 'online', 'hybrid', 'administrative');
create type cost_center_type as enum ('operations', 'marketing', 'admin', 'clinical', 'technology', 'facilities', 'taxes', 'other');
create type category_type as enum ('income', 'expense');
create type transaction_type as enum ('income', 'expense');
create type transaction_status as enum ('paid', 'pending', 'cancelled');
create type transaction_source as enum ('manual', 'invoice_upload', 'csv_import', 'accounting_system');
create type accounting_status as enum ('not_synced', 'synced', 'needs_review');
create type invoice_status as enum ('draft', 'submitted', 'approved', 'rejected');
create type document_type as enum ('invoice', 'receipt', 'adjustment', 'other');

-- ---- updated_at helper ----
create or replace function set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- ---- organizations ----
create table organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  legal_name text,
  tax_id text,
  logo_path text,
  currency text not null default 'USD',
  timezone text not null default 'America/Guayaquil',
  city text,
  status entity_status not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger organizations_updated_at before update on organizations
  for each row execute function set_updated_at();

-- ---- profiles ----
create table profiles (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid not null unique references auth.users(id) on delete cascade,
  organization_id uuid not null references organizations(id) on delete cascade,
  full_name text not null default '',
  email text not null,
  role user_role not null default 'INVOICE_UPLOADER',
  status user_status not null default 'active',
  must_change_password boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, email)
);
create index profiles_auth_user_id_idx on profiles (auth_user_id);
create index profiles_org_idx on profiles (organization_id);
create trigger profiles_updated_at before update on profiles
  for each row execute function set_updated_at();

-- ---- Catálogos ----
create table brands (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  name text not null,
  segment brand_segment not null default 'other',
  description text,
  status entity_status not null default 'active',
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index brands_org_active_name_uidx on brands (organization_id, lower(name)) where status = 'active';
create trigger brands_updated_at before update on brands for each row execute function set_updated_at();

create table locations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  name text not null,
  type location_type not null default 'physical',
  city text,
  address text,
  status entity_status not null default 'active',
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index locations_org_active_name_uidx on locations (organization_id, lower(name)) where status = 'active';
create trigger locations_updated_at before update on locations for each row execute function set_updated_at();

create table cost_centers (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  name text not null,
  type cost_center_type not null default 'other',
  status entity_status not null default 'active',
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index cost_centers_org_active_name_uidx on cost_centers (organization_id, lower(name)) where status = 'active';
create trigger cost_centers_updated_at before update on cost_centers for each row execute function set_updated_at();

create table categories (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  name text not null,
  type category_type not null,
  status entity_status not null default 'active',
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index categories_org_active_name_type_uidx on categories (organization_id, type, lower(name)) where status = 'active';
create trigger categories_updated_at before update on categories for each row execute function set_updated_at();

create table payment_methods (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  name text not null,
  status entity_status not null default 'active',
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index payment_methods_org_active_name_uidx on payment_methods (organization_id, lower(name)) where status = 'active';
create trigger payment_methods_updated_at before update on payment_methods for each row execute function set_updated_at();

-- ---- user_locations (asignación de cargadores a centros) ----
create table user_locations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  profile_id uuid not null references profiles(id) on delete cascade,
  location_id uuid not null references locations(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (profile_id, location_id)
);
create index user_locations_profile_idx on user_locations (profile_id, location_id);

-- ---- financial_transactions ----
create table financial_transactions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  date date not null,
  type transaction_type not null,
  brand_id uuid not null references brands(id),
  location_id uuid not null references locations(id),
  cost_center_id uuid references cost_centers(id),
  category_id uuid not null references categories(id),
  description text not null default '',
  amount numeric(14,2) not null check (amount > 0),
  payment_method_id uuid references payment_methods(id),
  status transaction_status not null default 'paid',
  reference text,
  provider text,
  notes text,
  source transaction_source not null default 'manual',
  document_number text,
  document_type document_type,
  accounting_status accounting_status not null default 'not_synced',
  created_by uuid references profiles(id),
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint expense_requires_cost_center check (type = 'income' or cost_center_id is not null)
);
create index ft_org_date_idx on financial_transactions (organization_id, date);
create index ft_org_brand_idx on financial_transactions (organization_id, brand_id);
create index ft_org_location_idx on financial_transactions (organization_id, location_id);
create index ft_org_category_idx on financial_transactions (organization_id, category_id);
create trigger ft_updated_at before update on financial_transactions for each row execute function set_updated_at();

-- ---- invoice_uploads ----
create table invoice_uploads (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  transaction_id uuid references financial_transactions(id) on delete set null,
  uploaded_by uuid not null references profiles(id),
  brand_id uuid not null references brands(id),
  location_id uuid not null references locations(id),
  cost_center_id uuid references cost_centers(id),
  category_id uuid not null references categories(id),
  file_path text not null,
  file_name text not null,
  file_mime_type text,
  file_size bigint,
  document_number text,
  document_type document_type,
  invoice_date date,
  amount numeric(14,2) check (amount > 0),
  provider text,
  status invoice_status not null default 'submitted',
  review_notes text,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index iu_org_uploader_idx on invoice_uploads (organization_id, uploaded_by);
create index iu_org_location_idx on invoice_uploads (organization_id, location_id);
create index iu_org_status_idx on invoice_uploads (organization_id, status);
create trigger iu_updated_at before update on invoice_uploads for each row execute function set_updated_at();

-- ---- audit_logs ----
create table audit_logs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  actor_profile_id uuid references profiles(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index audit_org_created_idx on audit_logs (organization_id, created_at desc);
