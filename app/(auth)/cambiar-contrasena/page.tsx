"use client";
import { useActionState } from "react";
import { changePassword, type PasswordState } from "@/lib/actions/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
export default function Page() { const [state, action, pending] = useActionState<PasswordState, FormData>(changePassword, null); return <Card className="w-full max-w-md"><CardHeader><CardTitle>Cambia tu contraseña</CardTitle><CardDescription>Por seguridad debes reemplazar la contraseña inicial antes de continuar.</CardDescription></CardHeader><CardContent><form action={action} className="space-y-4"><div className="space-y-2"><Label htmlFor="password">Nueva contraseña</Label><Input id="password" name="password" type="password" required /></div><div className="space-y-2"><Label htmlFor="confirm">Confirmar contraseña</Label><Input id="confirm" name="confirm" type="password" required /></div>{state && !state.ok ? <p className="text-sm text-destructive">{state.message}</p> : null}<Button className="w-full" disabled={pending}>{pending ? "Guardando…" : "Guardar y continuar"}</Button></form></CardContent></Card>; }
