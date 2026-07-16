"use client";

import { useActionState } from "react";
import { createUser, updateUser, type UserActionState } from "@/lib/actions/users";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Location = { id: string; name: string };
type UserRow = { id: string; full_name: string; email: string; role: "ADMIN" | "INVOICE_UPLOADER" | "FINANCE_REVIEWER"; status: "active" | "inactive"; user_locations: { location_id: string }[] };

export function UsersManager({ users, locations }: { users: UserRow[]; locations: Location[] }) {
  const [state, action, pending] = useActionState<UserActionState, FormData>(createUser, null);
  return <div className="space-y-5"><Card><CardHeader><CardTitle>Crear usuario</CardTitle><CardDescription>La contraseña debe tener 10 caracteres, mayúscula, minúscula, número y símbolo.</CardDescription></CardHeader><CardContent><form action={action} className="grid gap-4 md:grid-cols-2">
    <Field label="Nombre completo" name="fullName" required /><Field label="Correo" name="email" type="email" required /><Field label="Contraseña inicial" name="password" type="password" required />
    <div className="space-y-2"><Label htmlFor="role">Rol</Label><select id="role" name="role" defaultValue="INVOICE_UPLOADER" className="h-9 w-full rounded-md border bg-background px-3 text-sm"><option value="INVOICE_UPLOADER">Cargador de facturas</option><option value="FINANCE_REVIEWER">Revisor financiero</option><option value="ADMIN">Administrador</option></select></div>
    <Locations locations={locations} />
    <div className="flex items-end"><Button disabled={pending} type="submit">{pending ? "Creando…" : "Crear usuario"}</Button></div>
  </form>{state ? <p className={`mt-4 rounded-md p-3 text-sm ${state.ok ? "bg-income-soft text-income" : "bg-destructive/10 text-destructive"}`}>{state.message}{state.initialPassword ? <><br /><strong className="font-mono">{state.initialPassword}</strong></> : null}</p> : null}</CardContent></Card>
  <Card><CardHeader><CardTitle>Usuarios</CardTitle><CardDescription>{users.length} perfiles en la organización</CardDescription></CardHeader><CardContent className="space-y-4">{users.map((user) => <form action={updateUser} key={user.id} className="rounded-lg border p-4"><input type="hidden" name="id" value={user.id} /><div className="mb-4"><p className="font-medium">{user.full_name || user.email}</p><p className="text-sm text-muted-foreground">{user.email}</p></div><div className="grid gap-4 md:grid-cols-3"><div className="space-y-2"><Label>Rol</Label><select name="role" defaultValue={user.role} className="h-9 w-full rounded-md border bg-background px-3 text-sm"><option value="INVOICE_UPLOADER">Cargador</option><option value="FINANCE_REVIEWER">Revisor</option><option value="ADMIN">Admin</option></select></div><div className="space-y-2"><Label>Estado</Label><select name="status" defaultValue={user.status} className="h-9 w-full rounded-md border bg-background px-3 text-sm"><option value="active">Activo</option><option value="inactive">Inactivo</option></select></div><Locations locations={locations} selected={user.user_locations.map((item) => item.location_id)} /><div className="flex items-end"><Button variant="outline" type="submit">Guardar cambios</Button></div></div></form>)}</CardContent></Card></div>;
}
function Field({ label, name, ...props }: { label: string; name: string; type?: string; required?: boolean }) { return <div className="space-y-2"><Label htmlFor={`new-${name}`}>{label}</Label><Input id={`new-${name}`} name={name} {...props} /></div>; }
function Locations({ locations, selected = [] }: { locations: Location[]; selected?: string[] }) { return <fieldset className="space-y-2"><legend className="text-sm font-medium">Centros asignados</legend><div className="max-h-28 space-y-1 overflow-auto rounded-md border p-2">{locations.length ? locations.map((location) => <label key={location.id} className="flex items-center gap-2 text-sm"><input type="checkbox" name="locationIds" value={location.id} defaultChecked={selected.includes(location.id)} />{location.name}</label>) : <p className="text-xs text-muted-foreground">Primero crea un centro.</p>}</div></fieldset>; }
