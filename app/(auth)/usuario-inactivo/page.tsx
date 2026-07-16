import { UserX } from "lucide-react";
import { signOut } from "@/lib/actions/auth";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function InactiveUserPage() {
  return (
    <Card className="w-full max-w-sm text-center">
      <CardHeader className="items-center">
        <div className="mb-2 flex size-11 items-center justify-center rounded-xl bg-muted text-muted-foreground">
          <UserX className="size-6" />
        </div>
        <CardTitle>Usuario inactivo</CardTitle>
        <CardDescription>
          Tu cuenta está desactivada. Contacta al administrador para reactivar tu
          acceso.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form action={signOut}>
          <Button variant="outline" className="w-full">
            Cerrar sesión
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
