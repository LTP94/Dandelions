import { PageShell } from "@/components/layout/page-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateOrganization } from "@/lib/actions/config";
import { getOrganization } from "@/lib/data/organization";

export default async function Page() {
  const org = await getOrganization();
  if (!org) return null;
  return <PageShell title="Organización" description="Estos valores alimentan la identidad y los formatos financieros."><Card><CardHeader><CardTitle>Datos de la organización</CardTitle><CardDescription>Usa una moneda ISO de tres letras y una zona horaria IANA.</CardDescription></CardHeader><CardContent><form action={updateOrganization} className="grid gap-4 md:grid-cols-2">
    <Field label="Nombre comercial" name="name" defaultValue={org.name} required />
    <Field label="Razón social" name="legal_name" defaultValue={org.legal_name ?? ""} />
    <Field label="RUC / identificación fiscal" name="tax_id" defaultValue={org.tax_id ?? ""} />
    <Field label="Ciudad" name="city" defaultValue={org.city ?? ""} />
    <Field label="Ruta o URL del logo" name="logo_path" defaultValue={org.logo_path ?? ""} />
    <Field label="Moneda" name="currency" defaultValue={org.currency} required maxLength={3} />
    <Field label="Zona horaria" name="timezone" defaultValue={org.timezone} required />
    <div className="space-y-2"><Label htmlFor="status">Estado</Label><select id="status" name="status" defaultValue={org.status} className="h-9 w-full rounded-md border bg-background px-3 text-sm"><option value="active">Activa</option><option value="inactive">Inactiva</option></select></div>
    <div className="flex items-end"><Button type="submit">Guardar organización</Button></div>
  </form></CardContent></Card></PageShell>;
}
function Field({ label, name, defaultValue, ...props }: { label: string; name: string; defaultValue: string; required?: boolean; maxLength?: number }) { return <div className="space-y-2"><Label htmlFor={name}>{label}</Label><Input id={name} name={name} defaultValue={defaultValue} {...props} /></div>; }
