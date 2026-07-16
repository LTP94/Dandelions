"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireRole } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const acceptedMime = new Set(["application/pdf", "image/jpeg", "image/png"]);

// Metadata payload only — the file never travels through a Server Action.
const metadataSchema = z.object({
  brandId: z.string().uuid(),
  locationId: z.string().uuid(),
  costCenterId: z.string().uuid(),
  categoryId: z.string().uuid(),
  amount: z.coerce.number().positive().max(9_999_999),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  provider: z.string().trim().min(2).max(120),
  documentNumber: z.string().trim().min(1).max(80),
  description: z.string().trim().min(2).max(160),
  notes: z.string().trim().max(280).default(""),
});
type Metadata = z.infer<typeof metadataSchema>;

function detectedMime(bytes: Uint8Array): string | null {
  if (bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46)
    return "application/pdf";
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (
    bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 &&
    bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a
  )
    return "image/png";
  return null;
}

function safeName(name: string) {
  const cleaned = name.normalize("NFKD").replace(/[^a-zA-Z0-9._-]/g, "-").replace(/-+/g, "-");
  return cleaned.slice(-120) || "factura";
}

async function assertLocationPermission(
  profile: { id: string; role: string },
  locationId: string,
) {
  if (profile.role !== "INVOICE_UPLOADER") return true;
  const supabase = await createClient();
  const { count } = await supabase
    .from("user_locations")
    .select("*", { count: "exact", head: true })
    .eq("profile_id", profile.id)
    .eq("location_id", locationId);
  return Boolean(count);
}

export type PrepareResult =
  | { ok: true; path: string; token: string }
  | { ok: false; message: string };

/**
 * Step 1 — validates permission + metadata (small payload) and mints a signed
 * upload URL. The browser then uploads the file DIRECTLY to Storage; the binary
 * never passes through a Server Action body.
 */
export async function prepareInvoiceUpload(
  input: Metadata & { fileName: string; fileSize: number },
): Promise<PrepareResult> {
  const profile = await requireRole(["ADMIN", "INVOICE_UPLOADER"]);
  const parsed = metadataSchema.safeParse(input);
  if (!parsed.success)
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Datos inválidos." };
  if (!input.fileName || !Number.isFinite(input.fileSize) || input.fileSize <= 0)
    return { ok: false, message: "Selecciona un archivo no vacío." };
  if (input.fileSize > MAX_FILE_SIZE)
    return { ok: false, message: "El archivo supera el límite de 10 MB." };
  if (!(await assertLocationPermission(profile, parsed.data.locationId)))
    return { ok: false, message: "No tienes permiso para el centro seleccionado." };

  const token = crypto.randomUUID();
  const path = `${profile.organization_id}/${parsed.data.locationId}/${profile.id}/${token}/${safeName(input.fileName)}`;
  const { data, error } = await createAdminClient()
    .storage.from("invoices")
    .createSignedUploadUrl(path);
  if (error || !data)
    return { ok: false, message: "No se pudo preparar la carga. Inténtalo de nuevo." };
  return { ok: true, path: data.path, token: data.token };
}

export type FinalizeResult = { ok: boolean; message: string; invoiceId?: string };

/**
 * Step 3 — verifies the already-uploaded object (magic bytes + size) server-side,
 * then creates the invoice + movement atomically. Cleans up the object on failure.
 */
export async function finalizeInvoice(
  input: Metadata & { path: string; fileName: string; fileSize: number },
): Promise<FinalizeResult> {
  const profile = await requireRole(["ADMIN", "INVOICE_UPLOADER"]);
  const parsed = metadataSchema.safeParse(input);
  if (!parsed.success)
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Datos inválidos." };

  const admin = createAdminClient();
  const cleanup = async () => {
    await admin.storage.from("invoices").remove([input.path]);
  };

  // The path is server-issued; reject anything not owned by this user.
  const expectedPrefix = `${profile.organization_id}/${parsed.data.locationId}/${profile.id}/`;
  if (!input.path.startsWith(expectedPrefix)) {
    await cleanup();
    return { ok: false, message: "Ruta de archivo inválida." };
  }
  if (!(await assertLocationPermission(profile, parsed.data.locationId))) {
    await cleanup();
    return { ok: false, message: "No tienes permiso para el centro seleccionado." };
  }

  // Verify magic bytes + size on the stored object (server ↔ storage, not the action body).
  const { data: signed } = await admin.storage
    .from("invoices")
    .createSignedUrl(input.path, 60);
  if (!signed) {
    await cleanup();
    return { ok: false, message: "No se encontró el archivo cargado." };
  }
  const headerRes = await fetch(signed.signedUrl, { headers: { Range: "bytes=0-15" } });
  if (!headerRes.ok) {
    await cleanup();
    return { ok: false, message: "No se pudo validar el archivo cargado." };
  }
  const header = new Uint8Array(await headerRes.arrayBuffer());
  const mime = detectedMime(header);
  if (!mime || !acceptedMime.has(mime) || input.fileSize > MAX_FILE_SIZE) {
    await cleanup();
    return { ok: false, message: "El contenido no corresponde a un PDF, JPG o PNG válido." };
  }

  const supabase = await createClient();
  const { data: invoiceId, error } = await supabase.rpc(
    "create_invoice_transaction_atomic",
    {
      p_type: "expense",
      p_brand_id: parsed.data.brandId,
      p_location_id: parsed.data.locationId,
      p_cost_center_id: parsed.data.costCenterId,
      p_category_id: parsed.data.categoryId,
      p_payment_method_id: null as unknown as string,
      p_amount: parsed.data.amount,
      p_date: parsed.data.date,
      p_description: parsed.data.description,
      p_provider: parsed.data.provider,
      p_reference: parsed.data.documentNumber,
      p_document_number: parsed.data.documentNumber,
      p_document_type: "invoice",
      p_status: "pending",
      p_notes: parsed.data.notes,
      p_file_path: input.path,
      p_file_name: input.fileName,
      p_file_mime_type: mime,
      p_file_size: input.fileSize,
      p_invoice_date: parsed.data.date,
    },
  );
  if (error || !invoiceId) {
    await cleanup();
    return {
      ok: false,
      message:
        "El archivo fue recibido, pero falló el registro. Se limpió la carga; inténtalo de nuevo.",
    };
  }
  revalidatePath("/", "layout");
  return { ok: true, message: "Factura cargada y movimiento creado correctamente.", invoiceId };
}

export async function reviewInvoice(formData: FormData): Promise<void> {
  await requireRole(["ADMIN", "FINANCE_REVIEWER"]);
  const value = z
    .object({
      id: z.string().uuid(),
      status: z.enum(["approved", "rejected"]),
      notes: z.string().max(500),
    })
    .parse({
      id: formData.get("id"),
      status: formData.get("status"),
      notes: formData.get("notes") ?? "",
    });
  const supabase = await createClient();
  const { error } = await supabase.rpc("review_invoice", {
    p_invoice_id: value.id,
    p_status: value.status,
    p_notes: value.notes,
  });
  if (error) throw new Error(error.message);
  revalidatePath("/", "layout");
}

export async function resubmitInvoice(formData: FormData): Promise<void> {
  await requireRole(["ADMIN", "INVOICE_UPLOADER"]);
  const value = z
    .object({
      id: z.string().uuid(),
      amount: z.coerce.number().positive(),
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      provider: z.string().trim().min(2).max(120),
      documentNumber: z.string().trim().max(80),
    })
    .parse({
      id: formData.get("id"),
      amount: formData.get("amount"),
      date: formData.get("date"),
      provider: formData.get("provider"),
      documentNumber: formData.get("documentNumber"),
    });
  const supabase = await createClient();
  const { error } = await supabase.rpc("resubmit_invoice", {
    p_invoice_id: value.id,
    p_amount: value.amount,
    p_date: value.date,
    p_provider: value.provider,
    p_document_number: value.documentNumber,
  });
  if (error) throw new Error(error.message);
  revalidatePath("/", "layout");
}
