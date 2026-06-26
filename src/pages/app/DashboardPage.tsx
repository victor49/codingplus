import { Building2, FileSearch, Clock, Activity } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";

const STATS = [
  { label: "Empresa activa", value: "—", icon: Building2 },
  { label: "Último diagnóstico", value: "Sin datos", icon: Clock },
  { label: "Total diagnósticos", value: "0", icon: FileSearch },
  { label: "Estado", value: "Pendiente", icon: Activity },
];

export default function DashboardPage() {
  const { user, primaryRole } = useAuth();
  const name = (user?.user_metadata?.full_name as string | undefined) ?? user?.email;

  return (
    <div className="space-y-8">
      <PageHeader
        title={`Hola, ${name ?? "usuario"}`}
        description={`Resumen de tu actividad${primaryRole ? ` · rol ${primaryRole}` : ""}.`}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STATS.map((s) => (
          <Card key={s.label}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{s.label}</CardTitle>
              <s.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-semibold">{s.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Accesos rápidos</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Los módulos se irán habilitando a medida que se conecten al backend.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
