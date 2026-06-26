import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight, Save, CheckCircle2 } from "lucide-react";
import { WizardStepper, type WizardStep } from "@/components/diagnostics/WizardStepper";
import { StepInfo } from "@/components/diagnostics/wizard/StepInfo";
import { StepDocuments } from "@/components/diagnostics/wizard/StepDocuments";
import { StepQuestionnaire } from "@/components/diagnostics/wizard/StepQuestionnaire";
import { StepReview } from "@/components/diagnostics/wizard/StepReview";
import { useFullQuestionnaire, useComplianceLevels } from "@/hooks/useQuestionnaires";
import { useEvaluation, useEvaluationAnswers, useFinalizeEvaluation } from "@/hooks/useEvaluations";
import { evaluationService } from "@/services/evaluation.service";
import { scoringService } from "@/services/scoring.service";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { ROUTES } from "@/constants/routes";
import type { EvaluationInfoInput } from "@/schemas/evaluation.schema";
import { LoadingScreen } from "@/components/common/LoadingScreen";

const STEPS: WizardStep[] = [
  { key: "info", label: "Información" },
  { key: "docs", label: "Documentos" },
  { key: "quiz", label: "Cuestionario" },
  { key: "review", label: "Resultados" },
];

interface Props {
  /** Si se pasa, retoma una evaluación existente. */
  initialEvaluationId?: string;
}

export function DiagnosticWizard({ initialEvaluationId }: Props) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [step, setStep] = useState(initialEvaluationId ? 2 : 0);
  const [evaluationId, setEvaluationId] = useState<string | null>(initialEvaluationId ?? null);
  const [highlightMissing, setHighlightMissing] = useState(false);

  const evaluation = useEvaluation(evaluationId ?? undefined);
  const questionnaire = useFullQuestionnaire(evaluation.data?.questionnaire_id);
  const levels = useComplianceLevels(evaluation.data?.questionnaire_id);
  const answers = useEvaluationAnswers(evaluationId ?? undefined);
  const finalize = useFinalizeEvaluation();

  const overall = useMemo(() => {
    if (!questionnaire.data) return null;
    return scoringService.computeOverall(questionnaire.data, answers.data ?? [], levels.data ?? []);
  }, [questionnaire.data, answers.data, levels.data]);

  async function handleCreate(input: EvaluationInfoInput) {
    try {
      const q = (await import("@/services/questionnaire.service")).questionnaireService;
      const full = await q.getFull(input.questionnaire_id);
      if (!full) throw new Error("Cuestionario inválido");
      const ev = await evaluationService.create({
        name: input.name,
        company_id: input.company_id,
        questionnaire_id: input.questionnaire_id,
        questionnaire_version: full.version,
        evaluator_id: input.evaluator_id ?? user?.id ?? null,
        notes: input.notes ?? null,
        scheduled_at: input.scheduled_at ?? null,
        created_by: user?.id ?? null,
      });
      setEvaluationId(ev.id);
      setStep(1);
      toast.success("Evaluación creada");
    } catch (e) {
      console.error(e);
      toast.error(e instanceof Error ? e.message : "No se pudo crear");
    }
  }

  async function handleFinalize() {
    if (!evaluationId || !overall || !questionnaire.data) return;
    const missingRequired = questionnaire.data.sections.some((s) =>
      s.questions.some((q) => q.is_required && !(answers.data ?? []).some((a) => a.question_id === q.id)),
    );
    if (missingRequired) {
      setHighlightMissing(true);
      toast.error("Existen preguntas obligatorias sin responder");
      return;
    }
    try {
      await finalize.mutateAsync({ id: evaluationId, score: overall.score });
      toast.success("Evaluación finalizada");
      navigate(ROUTES.adminDiagnostics);
    } catch (e) {
      console.error(e);
      toast.error("Error al finalizar");
    }
  }

  const canNext = step === 0 ? false : true; // Paso 0 avanza vía submit del form
  const isLast = step === STEPS.length - 1;

  return (
    <div className="space-y-6">
      <WizardStepper
        steps={STEPS}
        current={step}
        onSelect={(i) => {
          // Solo permitir saltar a pasos ya alcanzados
          if (evaluationId && i <= 3) setStep(i);
        }}
      />

      <div>
        {step === 0 && (
          <StepInfo formId="wizard-info-form" onSubmit={handleCreate} />
        )}
        {step === 1 && (
          <StepDocuments evaluationId={evaluationId} companyId={evaluation.data?.company_id ?? null} />
        )}
        {step === 2 && questionnaire.data && evaluationId && evaluation.data && (
          <StepQuestionnaire
            questionnaire={questionnaire.data}
            evaluationId={evaluationId}
            companyId={evaluation.data.company_id}
            highlightMissing={highlightMissing}
          />
        )}
        {step === 2 && (questionnaire.isLoading || evaluation.isLoading) && <LoadingScreen />}
        {step === 3 && questionnaire.data && evaluationId && (
          <StepReview questionnaire={questionnaire.data} evaluationId={evaluationId} />
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
        <Button variant="ghost" disabled={step === 0} onClick={() => setStep((s) => Math.max(0, s - 1))}>
          <ArrowLeft className="mr-1 h-4 w-4" /> Anterior
        </Button>

        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            onClick={() => navigate(ROUTES.adminDiagnostics)}
          >
            <Save className="mr-1 h-4 w-4" /> Guardar y salir
          </Button>

          {step === 0 ? (
            <Button form="wizard-info-form" type="submit">
              Crear y continuar <ArrowRight className="ml-1 h-4 w-4" />
            </Button>
          ) : isLast ? (
            <Button onClick={handleFinalize} disabled={finalize.isPending}>
              <CheckCircle2 className="mr-1 h-4 w-4" /> Finalizar evaluación
            </Button>
          ) : (
            <Button disabled={!canNext} onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}>
              Siguiente <ArrowRight className="ml-1 h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
