# Checklist de RLS por comportamiento

- ADMIN puede leer y editar solo filas de su organización; una consulta por UUID de otra organización devuelve cero filas.
- INVOICE_UPLOADER ve solo centros activos asignados y catálogos activos.
- INVOICE_UPLOADER no puede seleccionar `financial_transactions` ni leer facturas de otro perfil.
- La RPC de factura rechaza un centro no asignado y catálogos de otra organización.
- `/dashboard` y `/settings` redirigen a un cargador incluso con URL directa.
- FINANCE_REVIEWER puede leer dashboard/facturas y revisar, pero `/settings` queda bloqueado.
- Storage rechaza objetos fuera del prefijo `org/location/profile`; el bucket no es público.
- Un archivo válido seguido de fallo RPC se elimina de Storage.
- Rechazar una factura y cancelar su movimiento ocurre en la misma transacción RPC.
- La service-role key solo se importa desde módulos `server-only` o scripts.

Ejecutar estos intentos con usuarios de dos organizaciones después de `npm run db:reset`; registrar evidencia antes de cada deploy.
