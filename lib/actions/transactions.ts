"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireRole } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { transactionFormSchema } from "@/lib/finance/validation";
import { writeAudit } from "@/lib/actions/audit";

export type MutationResult = { ok: boolean; message: string };

const inputSchema = transactionFormSchema.extend({ id: z.string().uuid().optional() });

export async function saveTransaction(input: unknown): Promise<MutationResult> {
  const parsed = inputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Datos inválidos" };

  const profile = await requireRole(["ADMIN"]);
  const supabase = await createClient();
  const value = parsed.data;

  const [categoryResult, paymentResult] = await Promise.all([
    supabase
      .from("categories")
      .select("id")
      .eq("organization_id", profile.organization_id)
      .eq("type", value.type)
      .eq("name", value.category)
      .eq("status", "active")
      .maybeSingle(),
    value.paymentMethod
      ? supabase
          .from("payment_methods")
          .select("id")
          .eq("organization_id", profile.organization_id)
          .eq("name", value.paymentMethod)
          .eq("status", "active")
          .maybeSingle()
      : Promise.resolve({ data: null, error: null }),
  ]);

  if (!categoryResult.data) return { ok: false, message: "La categoría ya no está disponible." };
  if (value.type === "income" && !paymentResult.data) {
    return { ok: false, message: "El método de pago ya no está disponible." };
  }

  const row = {
    organization_id: profile.organization_id,
    date: value.date,
    type: value.type,
    brand_id: value.brandId,
    location_id: value.locationId,
    cost_center_id: value.type === "expense" ? value.costCenterId ?? null : null,
    category_id: categoryResult.data.id,
    description: value.description.trim(),
    amount: value.amount,
    payment_method_id: value.type === "income" ? paymentResult.data?.id ?? null : null,
    status: value.status,
    reference: value.reference?.trim() || null,
    provider: value.provider?.trim() || null,
    notes: value.notes?.trim() || null,
    created_by: profile.id,
  };

  let entityId = value.id;
  if (value.id) {
    const { data: current } = await supabase
      .from("financial_transactions")
      .select("source")
      .eq("id", value.id)
      .maybeSingle();
    if (!current || current.source !== "manual") {
      return { ok: false, message: "Los movimientos de facturas se gestionan desde Facturas." };
    }
    const { error } = await supabase
      .from("financial_transactions")
      .update(row)
      .eq("id", value.id);
    if (error) return { ok: false, message: error.message };
  } else {
    const { data, error } = await supabase
      .from("financial_transactions")
      .insert({ ...row, source: "manual", accounting_status: "not_synced" })
      .select("id")
      .single();
    if (error || !data) return { ok: false, message: error?.message ?? "No se pudo guardar." };
    entityId = data.id;
  }

  await writeAudit(supabase, {
    organizationId: profile.organization_id,
    actorProfileId: profile.id,
    action: value.id ? "transaction.update" : "transaction.create",
    entityType: "financial_transaction",
    entityId,
    metadata: { type: value.type, amount: value.amount },
  });
  revalidatePath("/", "layout");
  return { ok: true, message: value.id ? "Movimiento actualizado." : "Movimiento registrado." };
}

export async function cancelTransaction(id: string): Promise<MutationResult> {
  const parsed = z.string().uuid().safeParse(id);
  if (!parsed.success) return { ok: false, message: "Movimiento inválido." };
  const profile = await requireRole(["ADMIN"]);
  const supabase = await createClient();
  const { error } = await supabase
    .from("financial_transactions")
    .update({ status: "cancelled" })
    .eq("id", parsed.data)
    .eq("organization_id", profile.organization_id);
  if (error) return { ok: false, message: error.message };
  await writeAudit(supabase, {
    organizationId: profile.organization_id,
    actorProfileId: profile.id,
    action: "transaction.cancel",
    entityType: "financial_transaction",
    entityId: parsed.data,
  });
  revalidatePath("/", "layout");
  return { ok: true, message: "Movimiento anulado." };
}
