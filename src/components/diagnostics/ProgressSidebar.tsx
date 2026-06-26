import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import type { SectionScore } from "@/services/scoring.service";

interface Props {
  sections: SectionScore[];
  currentSectionId: string | null;
  onSelect: (id: string) => void;
  overallPercent: number;
  answered: number;
  total: number;
}

export function ProgressSidebar({ sections, currentSectionId, onSelect, overallPercent, answered, total }: Props) {
  return (
    <aside className="space-y-4">
      <div className="rounded-lg border bg-card p-4">
        <p className="text-xs font-medium uppercase text-muted-foreground">Progreso general</p>
        <p className="mt-2 text-2xl font-semibold">{overallPercent.toFixed(0)}%</p>
        <Progress value={overallPercent} className="mt-2" />
        <p className="mt-2 text-xs text-muted-foreground">
          {answered} de {total} preguntas respondidas
        </p>
      </div>

      <nav className="rounded-lg border bg-card p-2" aria-label="Categorías">
        <ul className="space-y-1">
          {sections.map((s) => {
            const pct = s.total_questions > 0 ? (s.answered / s.total_questions) * 100 : 0;
            const active = s.section_id === currentSectionId;
            const complete = s.answered === s.total_questions && s.total_questions > 0;
            return (
              <li key={s.section_id}>
                <button
                  type="button"
                  onClick={() => onSelect(s.section_id)}
                  className={cn(
                    "block w-full rounded-md p-3 text-left text-sm transition-colors",
                    "hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    active && "bg-primary/10",
                  )}
                  aria-current={active ? "true" : undefined}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-medium leading-tight">{s.title}</span>
                    <span className={cn("text-xs", complete ? "text-green-600" : "text-muted-foreground")}>
                      {s.answered}/{s.total_questions}
                    </span>
                  </div>
                  <Progress value={pct} className="mt-2 h-1" />
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}
