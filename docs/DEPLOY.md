# Runbook de despliegue

## Local

1. Instala Docker Desktop y Supabase CLI.
2. Ejecuta `supabase start`.
3. Copia `.env.example` a `.env.local` y pega URL, anon key y service-role key locales.
4. Ejecuta `npm install`, `npm run db:reset` y `npm run setup:first-admin`.
5. Inicia con `npm run dev` y entra con las credenciales del bootstrap.

## Supabase Cloud

1. Crea un proyecto vacío, ejecuta `supabase login` y `supabase link --project-ref <REF>`.
2. Aplica migraciones con `supabase db push`.
3. Regenera tipos con `supabase gen types typescript --project-id <REF> > lib/supabase/database.types.ts`.
4. Verifica que el bucket `invoices` sea privado, tenga límite de 10 MB y sus políticas estén activas.
5. Configura `.env.local` contra cloud y ejecuta `npm run setup:first-admin` una sola vez.

## Vercel

1. Conecta el repositorio y configura las cuatro variables de `.env.example` por separado en Preview y Production.
2. Mantén `SUPABASE_SERVICE_ROLE_KEY` como secreto de servidor; nunca uses prefijo `NEXT_PUBLIC_`.
3. Despliega Preview y completa el smoke test antes de promover a Production.

## Smoke test obligatorio

Admin configura organización, marca, centro, centro de costo, categoría de egreso y método de pago; crea un cargador y le asigna centro. El cargador inicia sesión, cambia su contraseña, sube un PDF/JPG/PNG y lo ve en Mis facturas. El admin abre la URL firmada, verifica el movimiento pendiente en dashboard y aprueba o rechaza. Finalmente prueba que BORRAR elimina solo datos demo.
