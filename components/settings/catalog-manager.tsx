import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createCatalogItem, renameCatalogItem, setCatalogStatus } from "@/lib/actions/config";
import type { CatalogKey } from "@/lib/data/config";

type Row = { id: string; name: string; status: "active" | "inactive"; [key: string]: unknown };

export function CatalogManager({
  title,
  description,
  catalog,
  rows,
}: {
  title: string;
  description: string;
  catalog: CatalogKey;
  rows: Row[];
}) {
  return (
    <div className="space-y-5">
      <Card>
        <CardHeader>
          <CardTitle>Crear {title.toLowerCase()}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={createCatalogItem} className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <input type="hidden" name="catalog" value={catalog} />
            <div className="space-y-2">
              <Label htmlFor={`${catalog}-name`}>Nombre</Label>
              <Input id={`${catalog}-name`} name="name" required minLength={2} />
            </div>
            {catalog === "categories" ? (
              <div className="space-y-2">
                <Label htmlFor="subtype">Tipo</Label>
                <select id="subtype" name="subtype" className="h-9 w-full rounded-md border bg-background px-3 text-sm" defaultValue="expense">
                  <option value="income">Ingreso</option><option value="expense">Egreso</option>
                </select>
              </div>
            ) : null}
            {catalog === "locations" ? (
              <>
                <div className="space-y-2"><Label htmlFor="subtype">Tipo</Label><select id="subtype" name="subtype" className="h-9 w-full rounded-md border bg-background px-3 text-sm"><option value="physical">Físico</option><option value="online">Online</option><option value="hybrid">Híbrido</option><option value="administrative">Administrativo</option></select></div>
                <div className="space-y-2"><Label htmlFor="city">Ciudad</Label><Input id="city" name="city" /></div>
              </>
            ) : null}
            {catalog === "brands" ? (
              <div className="space-y-2"><Label htmlFor="segment">Segmento</Label><select id="segment" name="segment" className="h-9 w-full rounded-md border bg-background px-3 text-sm"><option value="other">Otro</option><option value="women">Mujeres</option><option value="men">Hombres</option><option value="children">Niños</option><option value="family">Familia</option><option value="corporate">Corporativo</option><option value="online">Online</option></select></div>
            ) : null}
            {catalog === "cost_centers" ? (
              <div className="space-y-2"><Label htmlFor="subtype">Tipo</Label><select id="subtype" name="subtype" className="h-9 w-full rounded-md border bg-background px-3 text-sm"><option value="operations">Operaciones</option><option value="marketing">Marketing</option><option value="admin">Administración</option><option value="clinical">Clínico</option><option value="technology">Tecnología</option><option value="facilities">Instalaciones</option><option value="taxes">Impuestos</option><option value="other">Otro</option></select></div>
            ) : null}
            <div className="flex items-end"><Button type="submit">Crear</Button></div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>{title}</CardTitle><CardDescription>{rows.length} registros configurados</CardDescription></CardHeader>
        <CardContent>
          {rows.length ? <ul className="divide-y">{rows.map((row) => (
            <li key={row.id} className="flex items-center justify-between gap-4 py-3">
              <div className="min-w-0 flex-1"><form action={renameCatalogItem} className="flex max-w-md gap-2"><input type="hidden" name="catalog" value={catalog} /><input type="hidden" name="id" value={row.id} /><Input aria-label={`Nombre de ${row.name}`} name="name" defaultValue={row.name} className="h-8" /><Button size="sm" variant="ghost" type="submit">Guardar</Button></form><p className="mt-1 text-xs text-muted-foreground">{String(row.type ?? row.segment ?? row.city ?? "Catálogo")}</p></div>
              <div className="flex shrink-0 items-center gap-2"><Badge variant={row.status === "active" ? "secondary" : "outline"}>{row.status === "active" ? "Activo" : "Inactivo"}</Badge><form action={setCatalogStatus}><input type="hidden" name="catalog" value={catalog} /><input type="hidden" name="id" value={row.id} /><input type="hidden" name="status" value={row.status === "active" ? "inactive" : "active"} /><Button size="sm" variant="outline" type="submit">{row.status === "active" ? "Desactivar" : "Activar"}</Button></form></div>
            </li>
          ))}</ul> : <p className="py-8 text-center text-sm text-muted-foreground">Aún no hay registros. Crea el primero para continuar el onboarding.</p>}
        </CardContent>
      </Card>
    </div>
  );
}
