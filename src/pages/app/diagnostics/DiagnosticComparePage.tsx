import { useMemo, useState } from "react";
import { PageHeader } from "@/components/common/PageHeader";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { useEvaluations, useEvaluationAnswers } from "@/hooks/useEvaluations";
import { useFullQuestionnaire } from "@/hooks/useQuestionnaires";
import { scoringService } from "@/services/scoring.service";

function ScoreBlock({ evaluationId, label }: { evaluationId: string | null; label: string }) {
  const ev = useEvaluations();
  const evaluation = useMemo(() => (ev.data ?? []).find((e) => e.id === evaluationId), [ev.data, evaluationId]);
  const questionnaire = useFullQuestionnaire(evaluation?.questionnaire_id);
  const answers = useEvaluationAnswers(evaluationId ?? undefined);

  const overall = useMemo(() => {
    if (!questionnaire.data) return null;
    return scoringService.computeOverall(questionnaire.data, answers.data ?? [], []);
  }, [questionnaire.data, answers.data]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{label}</CardTitle>
        <CardDescription>{evaluation?.name ?? "Selecciona una evaluación"}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {overall ? (
          <>
            <p className="text-3xl font-semibold">{overall.score.toFixed(1)}%</p>
            <Progress value={overall.score} />
            <ul className="space-y-1 pt-2">
              {overall.sections.map((s) => (
                <li key={s.section_id} className="flex items-center justify-between text-sm">
                  <span className="truncate">{s.title}</span>
                  <span className="text-muted-foreground">{s.score.toFixed(1)}%</span>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="text-sm text-muted-foreground">Sin datos.</p>
        )}
      </CardContent>
    </Card>
  );
}

export default function DiagnosticComparePage() {
  const { data } = useEvaluations();
  const [a, setA] = useState<string | null>(null);
  const [b, setB] = useState<string | null>(null);

  const options = (data ?? []).map((e) => ({ id: e.id, label: `${e.name ?? e.title ?? "—"} · v${e.questionnaire_version}` }));

  return (
    <div className="space-y-6">
      <PageHeader title="Comparar diagnósticos" description="Selecciona dos evaluaciones para visualizar la evolución." />

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label className="text-sm font-medium">Evaluación A</label>
          <Select value={a ?? ""} onValueChange={setA}>
            <SelectTrigger><SelectValue placeholder="Selecciona…" /></SelectTrigger>
            <SelectContent>
              {options.map((o) => <SelectItem key={o.id} value={o.id}>{o.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">Evaluación B</label>
          <Select value={b ?? ""} onValueChange={setB}>
            <SelectTrigger><SelectValue placeholder="Selecciona…" /></SelectTrigger>
            <SelectContent>
              {options.map((o) => <SelectItem key={o.id} value={o.id}>{o.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <ScoreBlock evaluationId={a} label="Evaluación A" />
        <ScoreBlock evaluationId={b} label="Evaluación B" />
      </div>

      <p className="text-xs text-muted-foreground">El análisis comparativo asistido por IA estará disponible próximamente.</p>
    </div>
  );
}
