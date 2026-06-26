import { useParams, Link } from "react-router-dom";
import { PageHeader } from "@/components/common/PageHeader";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Edit, Loader2 } from "lucide-react";
import { useEvaluation, useEvaluationActivity, useEvaluationComments } from "@/hooks/useEvaluations";
import { useFullQuestionnaire } from "@/hooks/useQuestionnaires";
import { DiagnosticStatusBadge } from "@/components/diagnostics/DiagnosticStatusBadge";
import { StepReview } from "@/components/diagnostics/wizard/StepReview";
import { StepQuestionnaire } from "@/components/diagnostics/wizard/StepQuestionnaire";

export default function DiagnosticDetailPage() {
  const { id } = useParams<{ id: string }>();
  const evaluation = useEvaluation(id);
  const questionnaire = useFullQuestionnaire(evaluation.data?.questionnaire_id);
  const activity = useEvaluationActivity(id);
  const comments = useEvaluationComments(id);

  if (evaluation.isLoading || questionnaire.isLoading) {
    return (
      <div className="flex items-center justify-center p-12 text-muted-foreground">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Cargando evaluación…
      </div>
    );
  }
  if (!evaluation.data || !questionnaire.data || !id) {
    return <p className="text-muted-foreground">Evaluación no encontrada.</p>;
  }

  const ev = evaluation.data;

  return (
    <div className="space-y-6">
      <PageHeader
        title={ev.name ?? ev.title ?? "Diagnóstico"}
        description={`Cuestionario v${ev.questionnaire_version}`}
        actions={
          <div className="flex items-center gap-3">
            <DiagnosticStatusBadge status={ev.status} />
            {ev.status !== "completed" && (
              <Button asChild>
                <Link to={`/app/diagnosticos/${id}/wizard`}><Edit className="mr-1 h-4 w-4" /> Continuar</Link>
              </Button>
            )}
          </div>
        }
      />

      <Tabs defaultValue="results">
        <TabsList>
          <TabsTrigger value="results">Resultados</TabsTrigger>
          <TabsTrigger value="questions">Respuestas</TabsTrigger>
          <TabsTrigger value="comments">Comentarios</TabsTrigger>
          <TabsTrigger value="activity">Actividad</TabsTrigger>
        </TabsList>

        <TabsContent value="results" className="mt-4">
          <StepReview questionnaire={questionnaire.data} evaluationId={id} />
        </TabsContent>

        <TabsContent value="questions" className="mt-4">
          <StepQuestionnaire
            questionnaire={questionnaire.data}
            evaluationId={id}
            companyId={ev.company_id}
          />
        </TabsContent>

        <TabsContent value="comments" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Comentarios</CardTitle>
              <CardDescription>{(comments.data ?? []).length} en total</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {(comments.data ?? []).map((c) => (
                  <li key={c.id} className="rounded-md border p-3 text-sm">
                    <p>{c.content}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {new Date(c.created_at).toLocaleString()}
                    </p>
                  </li>
                ))}
                {(comments.data ?? []).length === 0 && (
                  <p className="text-sm text-muted-foreground">Sin comentarios.</p>
                )}
              </ul>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="activity" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Timeline</CardTitle>
              <CardDescription>Auditoría de la evaluación</CardDescription>
            </CardHeader>
            <CardContent>
              <ol className="space-y-2 border-l pl-4">
                {(activity.data ?? []).map((a) => (
                  <li key={a.id} className="text-sm">
                    <p className="font-medium">{a.action}</p>
                    <p className="text-xs text-muted-foreground">{new Date(a.created_at).toLocaleString()}</p>
                  </li>
                ))}
                {(activity.data ?? []).length === 0 && (
                  <p className="text-sm text-muted-foreground">Aún no hay actividad registrada.</p>
                )}
              </ol>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
