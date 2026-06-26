import { PageHeader } from "@/components/common/PageHeader";
import { DiagnosticWizard } from "@/components/diagnostics/wizard/DiagnosticWizard";

export default function DiagnosticWizardPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Nuevo diagnóstico" description="Configura, completa y finaliza una evaluación Ley 1581." />
      <DiagnosticWizard />
    </div>
  );
}
