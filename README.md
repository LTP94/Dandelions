# Dandelions — Panel Gerencial Financiero (MVP)

Front-end premium y funcional para que un centro psicológico multi-marca visualice y
controle **ingresos, egresos, utilidad y rentabilidad** por **marca, local, centro de costo
y fecha**. Convierte los datos que hoy se registran como facturas en una **capa gerencial**
para tomar decisiones, preparada para integrarse después con el sistema contable.

> Esta versión es una demostración con **datos simulados** y persistencia local. No maneja
> información clínica ni datos sensibles de pacientes.

## Qué incluye

- **Dashboard ejecutivo**: resumen ejecutivo con conclusiones en lenguaje gerencial, KPIs con
  comparación mensual, cumplimiento de metas, ingresos vs egresos, evolución de la utilidad,
  rankings de marca y local con salud financiera, distribución de gastos y movimientos recientes.
- **Ingresos / Egresos**: totales, desgloses por marca, local y categoría, y tabla detallada.
- **Rentabilidad por marca y por local**: tablas y gráficos de ingresos vs egresos.
- **Movimientos**: tabla completa con búsqueda, orden, filtros, edición, eliminación,
  detalle y **exportación CSV**.
- **Reportes**: vista para dirección con recomendación del periodo e integración contable futura.
- **Registro manual** de ingresos y egresos (React Hook Form + Zod) con recálculo inmediato.
- **Filtros globales** por fecha, marca, local, centro de costo, categoría, tipo y estado,
  persistidos en la URL (enlaces compartibles).
- Diseño **responsive** (desktop / tablet / mobile) y **modo claro/oscuro**.

## Stack

Next.js (App Router) · TypeScript · Tailwind CSS · shadcn/ui · Recharts · TanStack Table ·
React Hook Form · Zod · Zustand (+persist/localStorage) · nuqs · Vitest.

## Desarrollo

```bash
npm install
npm run dev      # http://localhost:3000
npm run test     # pruebas unitarias de la lógica financiera
npm run build    # build de producción
```

## Arquitectura

- `lib/finance/` — dominio: `types`, `mock-data`, `calculations`, `filters`, `formatters`,
  `insights`, `validation`, `csv` (lógica pura y testeable, separada del UI).
- `lib/storage/` — store Zustand con persistencia local a prueba de fallos y seed demo.
- `components/` — layout, dashboard, filtros, transacciones, reportes y componentes comerciales.
- `app/` — rutas (dashboard, ingresos, egresos, rentabilidad, movimientos, reportes, configuración).

## Camino previsto (no implementado)

Backend y autenticación · integración con el sistema contable (importación y conciliación) ·
CRM administrativo de clientes. La arquitectura queda preparada para crecer hacia estas fases.
