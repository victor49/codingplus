import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { EvidenceUploader } from "../EvidenceUploader";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info } from "lucide-react";

interface Props {
  evaluationId: string | null;
  companyId: string | null;
}

export function StepDocuments({ evaluationId, companyId }: Props) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Documentación de soporte (opcional)</CardTitle>
        <CardDescription>
          Sube políticas, manuales o evidencias generales. Más adelante podrás asociar archivos a preguntas específicas.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Alert>
          <Info className="h-4 w-4" />
          <AlertTitle>Análisis automático próximamente</AlertTitle>
          <AlertDescription>
            En esta fase únicamente se almacenan los documentos. La extracción asistida por IA se habilitará en la siguiente versión.
          </AlertDescription>
        </Alert>

        {evaluationId && companyId ? (
          <EvidenceUploader evaluationId={evaluationId} companyId={companyId} evidences={[]} />
        ) : (
          <EvidenceUploader uiOnly evaluationId="" companyId="" evidences={[]} />
        )}
      </CardContent>
    </Card>
  );
}
