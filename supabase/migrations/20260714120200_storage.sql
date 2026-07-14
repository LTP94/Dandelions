-- ============================================================================
-- Storage: bucket privado `invoices`. Path: org/loc/profile/invoice/archivo.
-- Descargas vía signed URL (generadas en el servidor). RLS protege acceso directo.
-- ============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'invoices', 'invoices', false, 10485760,
  array['application/pdf', 'image/jpeg', 'image/png', 'image/jpg']
)
on conflict (id) do nothing;

-- Lectura: misma organización; admin/reviewer ven todo, el cargador solo su carpeta (profile).
create policy invoices_select on storage.objects for select to authenticated
  using (
    bucket_id = 'invoices'
    and (storage.foldername(name))[1] = public.auth_org_id()::text
    and (
      public.auth_role() in ('ADMIN', 'FINANCE_REVIEWER')
      or (storage.foldername(name))[3] = public.auth_profile_id()::text
    )
  );

-- Escritura: misma org; admin, o cargador con permiso sobre el centro y en su propia carpeta.
create policy invoices_insert on storage.objects for insert to authenticated
  with check (
    bucket_id = 'invoices'
    and (storage.foldername(name))[1] = public.auth_org_id()::text
    and (
      public.auth_role() = 'ADMIN'
      or (
        public.auth_has_location(((storage.foldername(name))[2])::uuid)
        and (storage.foldername(name))[3] = public.auth_profile_id()::text
      )
    )
  );

-- Borrado: admin o dueño de la carpeta (para cleanup en fallos).
create policy invoices_delete on storage.objects for delete to authenticated
  using (
    bucket_id = 'invoices'
    and (storage.foldername(name))[1] = public.auth_org_id()::text
    and (
      public.auth_role() = 'ADMIN'
      or (storage.foldername(name))[3] = public.auth_profile_id()::text
    )
  );
