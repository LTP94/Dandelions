# Dandelions — MVP financiero

MVP multi-tenant construido con Next.js 16 y Supabase: autenticación real, roles, RLS, configuración editable, usuarios por centro, carga privada de facturas, movimientos financieros, aprobación, datos demo y auditoría.

## Inicio local

```bash
supabase start
cp .env.example .env.local
npm install
npm run db:reset
npm run setup:first-admin
npm run setup:invoice-uploader # opcional: usuario local para cargar facturas
npm run dev
```

Variables y ejemplos están en `.env.example`. La app inicia sin datos falsos; el onboarding vive en `/settings/setup`. Los datos demo son opcionales y siempre llevan `is_demo=true`.

## Validación

```bash
npm test
npm run lint
npm run build
```

Consulta [el runbook](docs/DEPLOY.md) y [el checklist de seguridad](docs/RLS-CHECKLIST.md) antes de desplegar.

No almacena información clínica ni datos de pacientes. OCR, integración contable real, nómina, inventario y conciliación bancaria quedan fuera del alcance del MVP.
