import { Link, useNavigate } from "react-router-dom";
import { useMemo } from "react";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Eye, Copy, GitCompare, Loader2 } from "lucide-react";
import { useEvaluations, useDuplicateEvaluation } from "@/hooks/useEvaluations";
import { useAuth } from "@/contexts/AuthContext";
import { DiagnosticStatusBadge } from "@/components/diagnostics/DiagnosticStatusBadge";
import { EmptyState } from "@/components/common/EmptyState";
import { FileSearch } from "lucide-react";
import { toast } from "sonner";

export default function DiagnosticsListPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data, isLoading } = useEvaluations();
  const duplicate = useDuplicateEvaluation();

  const rows = useMemo(() => data ?? [], [data]);

  async function handleDuplicate(id: string) {
    try {
      const copy = await duplicate.mutateAsync({ id, created_by: user?.id ?? null });
      toast.success("Evaluación duplicada");
      navigate(`/app/diagnosticos/${copy.id}`);
    } catch (e) {
      console.error(e);
      toast.error("No se pudo duplicar");
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Diagnósticos"
        description="Historial de evaluaciones de cumplimiento de la Ley 1581."
        actions={
          <div className="flex gap-2">
            <Button variant="outline" asChild>
              <Link to="/app/diagnosticos/comparar">
                <GitCompare className="mr-1 h-4 w-4" /> Comparar
              </Link>
            </Button>
            <Button asChild>
              <Link to="/app/diagnosticos/nuevo">
                <Plus className="mr-1 h-4 w-4" /> Nuevo diagnóstico
              </Link>
            </Button>
          </div>
        }
      />

      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex items-center justify-center p-12 text-muted-foreground">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Cargando…
            </div>
          ) : rows.length === 0 ? (
            <EmptyState
              icon={FileSearch}
              title="Sin evaluaciones"
              description="Crea tu primer diagnóstico para comenzar."
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nombre</TableHead>
                  <TableHead>Versión</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead>Resultado</TableHead>
                  <TableHead>Creado</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="font-medium">{r.name ?? r.title ?? "—"}</TableCell>
                    <TableCell>v{r.questionnaire_version}</TableCell>
                    <TableCell><DiagnosticStatusBadge status={r.status} /></TableCell>
                    <TableCell>{r.score != null ? `${r.score.toFixed(1)}%` : "—"}</TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {new Date(r.created_at).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="icon" asChild aria-label="Ver">
                          <Link to={`/app/diagnosticos/${r.id}`}><Eye className="h-4 w-4" /></Link>
                        </Button>
                        <Button variant="ghost" size="icon" aria-label="Duplicar" onClick={() => handleDuplicate(r.id)}>
                          <Copy className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
