-- ============================================================================
-- Privilegios de tabla para los roles de Supabase. La seguridad real la impone
-- RLS (habilitada en todas las tablas): estos GRANT solo permiten *intentar* la
-- operación; las políticas filtran filas. service_role tiene bypassrls.
-- Se ejecuta antes que el schema y se re-aplica vía default privileges.
-- ============================================================================

grant usage on schema public to anon, authenticated, service_role;

alter default privileges in schema public
  grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public
  grant all on sequences to anon, authenticated, service_role;
alter default privileges in schema public
  grant all on routines to anon, authenticated, service_role;
