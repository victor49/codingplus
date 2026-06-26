import { useParams } from "react-router-dom";
import { PageHeader } from "@/components/common/PageHeader";
import { DiagnosticWizard } from "@/components/diagnostics/wizard/DiagnosticWizard";

export default function DiagnosticContinuePage() {
  const { id } = useParams<{ id: string }>();
  return (
    <div className="space-y-6">
      <PageHeader title="Continuar diagnóstico" description="Retoma la evaluación donde la dejaste." />
      {id && <DiagnosticWizard initialEvaluationId={id} />}
    </div>
  );
}
