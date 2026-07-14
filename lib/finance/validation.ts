import { z } from "zod";

export const transactionTypeEnum = z.enum(["income", "expense"]);
export const transactionStatusEnum = z.enum(["paid", "pending", "cancelled"]);
export const paymentMethodEnum = z.enum(["cash", "transfer", "card", "other"]);

const isoDate = z
  .string()
  .min(1, "La fecha es obligatoria")
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Formato de fecha inválido");

// Unified schema for the income/expense form. Type-specific rules via superRefine.
export const transactionFormSchema = z
  .object({
    type: transactionTypeEnum,
    date: isoDate,
    brandId: z.string().min(1, "Seleccione una marca"),
    locationId: z.string().min(1, "Seleccione un local"),
    costCenterId: z.string().optional(),
    category: z.string().min(1, "Seleccione una categoría"),
    description: z
      .string()
      .min(1, "La descripción es obligatoria")
      .max(160, "Máximo 160 caracteres"),
    amount: z.coerce
      .number({ error: "Ingrese un monto válido" })
      .positive("El monto debe ser mayor a 0"),
    status: transactionStatusEnum,
    paymentMethod: paymentMethodEnum.optional(),
    provider: z.string().max(120).optional(),
    reference: z.string().max(60).optional(),
    notes: z.string().max(280).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.type === "expense") {
      if (!data.costCenterId) {
        ctx.addIssue({
          code: "custom",
          path: ["costCenterId"],
          message: "El centro de costo es obligatorio para egresos",
        });
      }
      if (!data.provider || data.provider.trim().length === 0) {
        ctx.addIssue({
          code: "custom",
          path: ["provider"],
          message: "El proveedor es obligatorio para egresos",
        });
      }
    }
    if (data.type === "income" && !data.paymentMethod) {
      ctx.addIssue({
        code: "custom",
        path: ["paymentMethod"],
        message: "Seleccione un método de pago",
      });
    }
  });

export type TransactionFormValues = z.input<typeof transactionFormSchema>;
export type TransactionFormOutput = z.output<typeof transactionFormSchema>;
