"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireRole } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { writeAudit } from "@/lib/actions/audit";
import type { CatalogKey } from "@/lib/data/config";

const catalogKey = z.enum([
  "brands",
  "locations",
  "cost_centers",
  "categories",
  "payment_methods",
]);

const baseSchema = z.object({
  catalog: catalogKey,
  name: z.string().trim().min(2).max(100),
});

export async function createCatalogItem(formData: FormData): Promise<void> {
  const parsed = baseSchema.safeParse({
    catalog: formData.get("catalog"),
    name: formData.get("name"),
  });
  if (!parsed.success) throw new Error("Nombre o catálogo inválido.");

  const profile = await requireRole(["ADMIN"]);
  const supabase = await createClient();
  const common = {
    organization_id: profile.organization_id,
    name: parsed.data.name,
  };
  let result: { data: { id: string } | null; error: { message: string } | null };

  switch (parsed.data.catalog) {
    case "brands":
      result = await supabase.from("brands").insert({
        ...common,
        segment: z.enum(["women", "men", "children", "family", "corporate", "online", "other"])
          .catch("other")
          .parse(formData.get("segment")),
        description: String(formData.get("description") ?? "").trim() || null,
      }).select("id").single();
      break;
    case "locations":
      result = await supabase.from("locations").insert({
        ...common,
        type: z.enum(["physical", "online", "hybrid", "administrative"])
          .catch("physical")
          .parse(formData.get("subtype")),
        city: String(formData.get("city") ?? "").trim() || null,
        address: String(formData.get("address") ?? "").trim() || null,
      }).select("id").single();
      break;
    case "cost_centers":
      result = await supabase.from("cost_centers").insert({
        ...common,
        type: z.enum(["operations", "marketing", "admin", "clinical", "technology", "facilities", "taxes", "other"])
          .catch("other")
          .parse(formData.get("subtype")),
      }).select("id").single();
      break;
    case "categories":
      result = await supabase.from("categories").insert({
        ...common,
        type: z.enum(["income", "expense"]).parse(formData.get("subtype")),
      }).select("id").single();
      break;
    case "payment_methods":
      result = await supabase.from("payment_methods").insert(common).select("id").single();
  }

  if (result.error || !result.data) {
    throw new Error(result.error?.message ?? "No se pudo crear el registro.");
  }
  await writeAudit(supabase, {
    organizationId: profile.organization_id,
    actorProfileId: profile.id,
    action: "catalog.create",
    entityType: parsed.data.catalog,
    entityId: result.data.id,
    metadata: { name: parsed.data.name },
  });
  revalidatePath("/", "layout");
}

export async function setCatalogStatus(formData: FormData): Promise<void> {
  const parsed = z.object({
    catalog: catalogKey,
    id: z.string().uuid(),
    status: z.enum(["active", "inactive"]),
  }).parse({
    catalog: formData.get("catalog"),
    id: formData.get("id"),
    status: formData.get("status"),
  });
  const profile = await requireRole(["ADMIN"]);
  const supabase = await createClient();
  const key = parsed.catalog as CatalogKey;
  const { error } = await supabase
    .from(key)
    .update({ status: parsed.status })
    .eq("id", parsed.id)
    .eq("organization_id", profile.organization_id);
  if (error) throw new Error(error.message);
  await writeAudit(supabase, {
    organizationId: profile.organization_id,
    actorProfileId: profile.id,
    action: parsed.status === "active" ? "catalog.activate" : "catalog.deactivate",
    entityType: key,
    entityId: parsed.id,
  });
  revalidatePath("/", "layout");
}

export async function renameCatalogItem(formData: FormData): Promise<void> {
  const parsed = z.object({ catalog: catalogKey, id: z.string().uuid(), name: z.string().trim().min(2).max(100) }).parse({ catalog: formData.get("catalog"), id: formData.get("id"), name: formData.get("name") });
  const profile = await requireRole(["ADMIN"]);
  const supabase = await createClient();
  const key = parsed.catalog as CatalogKey;
  const { error } = await supabase.from(key).update({ name: parsed.name }).eq("id", parsed.id).eq("organization_id", profile.organization_id);
  if (error) throw new Error(error.message);
  await writeAudit(supabase, { organizationId: profile.organization_id, actorProfileId: profile.id, action: "catalog.update", entityType: key, entityId: parsed.id, metadata: { name: parsed.name } });
  revalidatePath("/", "layout");
}

export async function updateOrganization(formData: FormData): Promise<void> {
  const profile = await requireRole(["ADMIN"]);
  const value = z.object({
    name: z.string().trim().min(2).max(120),
    legal_name: z.string().trim().max(160),
    tax_id: z.string().trim().max(30),
    currency: z.string().trim().regex(/^[A-Z]{3}$/),
    timezone: z.string().trim().min(3).max(80),
    city: z.string().trim().max(100),
    logo_path: z.string().trim().max(500),
    status: z.enum(["active", "inactive"]),
  }).parse(Object.fromEntries(formData));
  const supabase = await createClient();
  const { error } = await supabase.from("organizations").update({
    name: value.name,
    legal_name: value.legal_name || null,
    tax_id: value.tax_id || null,
    currency: value.currency,
    timezone: value.timezone,
    city: value.city || null,
    logo_path: value.logo_path || null,
    status: value.status,
  }).eq("id", profile.organization_id);
  if (error) throw new Error(error.message);
  await writeAudit(supabase, {
    organizationId: profile.organization_id,
    actorProfileId: profile.id,
    action: "organization.update",
    entityType: "organization",
    entityId: profile.organization_id,
  });
  revalidatePath("/", "layout");
}
