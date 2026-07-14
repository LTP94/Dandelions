import type { TargetConfig } from "./calculations";

// Metas demo (CTO §4). Valores gerenciales de referencia para el mes en curso.
// No pretenden ser un módulo de presupuestos; sólo dan contexto ejecutivo.
export const monthlyTargets: TargetConfig = {
  incomeGoal: 22000,
  expenseLimit: 16000,
  marginGoal: 0.3,
};
