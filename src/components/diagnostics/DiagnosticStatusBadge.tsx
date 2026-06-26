import { Badge } from "@/components/ui/badge";
import type { EvaluationStatus } from "@/types/enums";

const MAP: Record<EvaluationStatus, { label: string; className: string }> = {
  draft: { label: "Borrador", className: "bg-muted text-muted-foreground" },
  in_progress: { label: "En progreso", className: "bg-blue-500/15 text-blue-700 dark:text-blue-300" },
  completed: { label: "Finalizada", className: "bg-green-500/15 text-green-700 dark:text-green-300" },
  archived: { label: "Archivada", className: "bg-zinc-500/15 text-zinc-600" },
};

export function DiagnosticStatusBadge({ status }: { status: EvaluationStatus }) {
  const cfg = MAP[status];
  return <Badge variant="secondary" className={cfg.className}>{cfg.label}</Badge>;
}
