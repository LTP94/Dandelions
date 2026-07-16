"use client";

import { useState } from "react";
import {
  finalizeInvoice,
  prepareInvoiceUpload,
} from "@/lib/actions/invoices";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { FinanceConfig } from "@/lib/data/config";

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ACCEPTED = ["application/pdf", "image/jpeg", "image/png"];

type Result = { ok: boolean; message: string } | null;

export function InvoiceUploadForm({ config }: { config: FinanceConfig }) {
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<Result>(null);

  const expenseCategories = config.categories.filter((i) => i.type === "expense");
  const ready =
    config.brands.length &&
    config.locations.length &&
    config.costCenters.length &&
    expenseCategories.length;

  if (!config.locations.length)
    return (
      <Notice
        title="Sin centros asignados"
        text="Tu usuario aún no tiene centros asignados. Solicita al administrador que asigne al menos uno."
      />
    );
  if (!ready)
    return (
      <Notice
        title="Configuración incompleta"
        text="El administrador debe crear marcas, centros de costo y categorías de egreso activas antes de cargar facturas."
      />
    );

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setResult(null);
    const form = e.currentTarget;
    const fd = new FormData(form);
    const file = fd.get("file");

    if (!(file instanceof File) || file.size === 0) {
      setResult({ ok: false, message: "Selecciona un archivo no vacío." });
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setResult({ ok: false, message: "El archivo supera el límite de 10 MB." });
      return;
    }
    if (file.type && !ACCEPTED.includes(file.type)) {
      setResult({ ok: false, message: "Formato no permitido. Usa PDF, JPG o PNG." });
      return;
    }

    const metadata = {
      brandId: String(fd.get("brandId") ?? ""),
      locationId: String(fd.get("locationId") ?? ""),
      costCenterId: String(fd.get("costCenterId") ?? ""),
      categoryId: String(fd.get("categoryId") ?? ""),
      amount: Number(fd.get("amount") ?? 0),
      date: String(fd.get("date") ?? ""),
      provider: String(fd.get("provider") ?? ""),
      documentNumber: String(fd.get("documentNumber") ?? ""),
      description: String(fd.get("description") ?? ""),
      notes: String(fd.get("notes") ?? ""),
    };

    setPending(true);
    try {
      // 1. Prepare: validate + mint a signed upload URL (small payload).
      const prepared = await prepareInvoiceUpload({
        ...metadata,
        fileName: file.name,
        fileSize: file.size,
      });
      if (!prepared.ok) {
        setResult({ ok: false, message: prepared.message });
        return;
      }

      // 2. Upload the file DIRECTLY to Storage (not through the Server Action).
      const supabase = createClient();
      const { error: uploadError } = await supabase.storage
        .from("invoices")
        .uploadToSignedUrl(prepared.path, prepared.token, file, {
          contentType: file.type || "application/octet-stream",
        });
      if (uploadError) {
        setResult({
          ok: false,
          message: `No se pudo subir el archivo: ${uploadError.message}`,
        });
        return;
      }

      // 3. Finalize: verify + create invoice + movement atomically.
      const finalized = await finalizeInvoice({
        ...metadata,
        path: prepared.path,
        fileName: file.name,
        fileSize: file.size,
      });
      setResult(finalized);
      if (finalized.ok) form.reset();
    } catch {
      setResult({
        ok: false,
        message: "Ocurrió un error inesperado. Inténtalo de nuevo.",
      });
    } finally {
      setPending(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Nueva factura</CardTitle>
        <CardDescription>
          PDF, JPG o PNG de hasta 10 MB. El archivo se sube directo a
          almacenamiento privado y el registro crea su egreso de forma atómica.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="grid gap-4 md:grid-cols-2">
          <Select label="Marca" name="brandId" items={config.brands} />
          <Select label="Centro" name="locationId" items={config.locations} />
          <Select label="Centro de costo" name="costCenterId" items={config.costCenters} />
          <Select label="Categoría de egreso" name="categoryId" items={expenseCategories} />
          <Field label="Fecha de factura" name="date" type="date" required />
          <Field label="Monto" name="amount" type="number" required step="0.01" min="0.01" />
          <Field label="Proveedor" name="provider" required />
          <Field label="Número de documento" name="documentNumber" required />
          <Field label="Descripción" name="description" required />
          <Field label="Notas" name="notes" />
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="file">Archivo</Label>
            <Input
              id="file"
              name="file"
              type="file"
              required
              accept="application/pdf,image/jpeg,image/png"
            />
          </div>
          {result ? (
            <p
              role="status"
              className={`md:col-span-2 rounded-md p-3 text-sm ${
                result.ok ? "bg-income-soft text-income" : "bg-destructive/10 text-destructive"
              }`}
            >
              {result.message}
            </p>
          ) : null}
          <div className="md:col-span-2">
            <Button disabled={pending} type="submit">
              {pending ? "Subiendo…" : "Cargar factura"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

function Select({
  label,
  name,
  items,
}: {
  label: string;
  name: string;
  items: { id: string; name: string }[];
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={name}>{label}</Label>
      <select
        id={name}
        name={name}
        required
        className="h-9 w-full rounded-md border bg-background px-3 text-sm"
      >
        <option value="">Selecciona…</option>
        {items.map((item) => (
          <option key={item.id} value={item.id}>
            {item.name}
          </option>
        ))}
      </select>
    </div>
  );
}

function Field({
  label,
  name,
  ...props
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  step?: string;
  min?: string;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={name}>{label}</Label>
      <Input id={name} name={name} {...props} />
    </div>
  );
}

function Notice({ title, text }: { title: string; text: string }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{text}</CardDescription>
      </CardHeader>
    </Card>
  );
}
