import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { useEvaluationAnswers } from "@/hooks/useEvaluations";
import { useComplianceLevels } from "@/hooks/useQuestionnaires";
import { scoringService } from "@/services/scoring.service";
import { gapService } from "@/services/gap.service";
import type { FullQuestionnaire } from "@/types/domain";

interface Props {
  questionnaire: FullQuestionnaire;
  evaluationId: string;
}

export function StepReview({ questionnaire, evaluationId }: Props) {
  const answers = useEvaluationAnswers(evaluationId);
  const levels = useComplianceLevels(questionnaire.id);

  const overall = useMemo(
    () => scoringService.computeOverall(questionnaire, answers.data ?? [], levels.data ?? []),
    [questionnaire, answers.data, levels.data],
  );

  const gaps = useMemo(
    () => gapService.detect(questionnaire, answers.data ?? []),
    [questionnaire, answers.data],
  );

  const missing = useMemo(() => {
    const set = new Set((answers.data ?? []).map((a) => a.question_id));
    return questionnaire.sections.flatMap((s) =>
      s.questions.filter((q) => q.is_required && !set.has(q.id)).map((q) => ({ section: s.title, q })),
    );
  }, [answers.data, questionnaire]);

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Resultado global</CardTitle>
          <CardDescription>Cumplimiento ponderado del cuestionario.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-end gap-3">
            <span className="text-4xl font-semibold">{overall.score.toFixed(1)}</span>
            <span className="pb-2 text-sm text-muted-foreground">/ 100</span>
          </div>
          <Progress value={overall.score} />
          {overall.level && (
            <Badge style={overall.level.color ? { backgroundColor: overall.level.color + "20", color: overall.level.color } : undefined}>
              Nivel: {overall.level.label}
            </Badge>
          )}

          <div className="grid grid-cols-4 gap-2 pt-2 text-center">
            {(["yes", "partial", "no", "unknown"] as const).map((k) => (
              <div key={k} className="rounded-md border p-2">
                <p className="text-xs text-muted-foreground uppercase">{k}</p>
                <p className="text-lg font-semibold">{overall.by_answer[k] ?? 0}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Cumplimiento por categoría</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {overall.sections.map((s) => (
            <div key={s.section_id} className="space-y-1">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium">{s.title}</span>
                <span className="text-muted-foreground">{s.score.toFixed(1)}%</span>
              </div>
              <Progress value={s.score} className="h-2" />
            </div>
          ))}
        </CardContent>
      </Card>

      {missing.length > 0 && (
        <Card className="lg:col-span-2 border-destructive">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-4 w-4" /> Preguntas obligatorias pendientes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-1 text-sm">
              {missing.map(({ section, q }) => (
                <li key={q.id} className="text-muted-foreground">
                  <span className="font-medium text-foreground">{section}:</span> {q.text}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Brechas detectadas</CardTitle>
          <CardDescription>
            Respuestas <em>No</em>, <em>Parcialmente</em> o <em>No sé</em>. Las recomendaciones IA se generarán en la siguiente fase.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {gaps.length === 0 ? (
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <CheckCircle2 className="h-4 w-4 text-green-600" /> No se identificaron brechas.
            </p>
          ) : (
            <ul className="space-y-2">
              {gaps.slice(0, 25).map((g) => (
                <li key={g.question_id} className="flex items-start justify-between gap-3 rounded-md border p-3 text-sm">
                  <div>
                    <p className="font-medium">{g.question_text}</p>
                    <p className="text-xs text-muted-foreground">{g.section_title}</p>
                  </div>
                  <Badge variant="outline">{g.answer} · peso {g.weight}</Badge>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
