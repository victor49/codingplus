import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { HelpCircle, Scale, MessageSquare, Paperclip, AlertCircle } from "lucide-react";
import { AnswerOptions } from "./AnswerOptions";
import { EvidenceUploader } from "./EvidenceUploader";
import type { Question, QuestionOption, EvaluationAnswer, EvaluationEvidence, UploadedDocument } from "@/types/domain";
import type { AnswerValue } from "@/types/enums";

interface Props {
  question: Question & { options: QuestionOption[] };
  sectionId: string;
  evaluationId: string;
  companyId: string;
  answer?: EvaluationAnswer;
  evidences: Array<EvaluationEvidence & { document: UploadedDocument }>;
  onAnswer: (option: QuestionOption) => void;
  onNotesChange: (notes: string) => void;
  onAddComment: () => void;
  onShowHelp: () => void;
  onShowLegal: () => void;
  highlightMissing?: boolean;
}

export function QuestionCard({
  question, evaluationId, companyId, answer, evidences,
  onAnswer, onNotesChange, onAddComment, onShowHelp, onShowLegal, highlightMissing,
}: Props) {
  const [showEvidence, setShowEvidence] = useState(false);
  const value: AnswerValue | null = answer?.answer ?? null;
  const missing = highlightMissing && question.is_required && !value;

  return (
    <Card className={missing ? "border-destructive" : undefined} id={`q-${question.id}`}>
      <CardHeader className="space-y-2">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <CardTitle className="text-base">{question.text}</CardTitle>
            {question.description && (
              <p className="text-sm text-muted-foreground">{question.description}</p>
            )}
          </div>
          <div className="flex flex-col items-end gap-1">
            <Badge variant="outline" className="text-xs">Peso {question.weight}</Badge>
            {question.is_required && <Badge variant="secondary" className="text-xs">Obligatoria</Badge>}
          </div>
        </div>
        {missing && (
          <p className="flex items-center gap-1 text-xs text-destructive">
            <AlertCircle className="h-3 w-3" /> Pendiente por responder
          </p>
        )}
      </CardHeader>

      <CardContent className="space-y-4">
        <AnswerOptions options={question.options} value={value} onChange={onAnswer} />

        <Textarea
          placeholder="Observación (opcional)"
          defaultValue={answer?.notes ?? ""}
          onChange={(e) => onNotesChange(e.target.value)}
          maxLength={2000}
          rows={2}
        />

        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="ghost" size="sm" onClick={onShowHelp}>
            <HelpCircle className="mr-1 h-4 w-4" /> Necesito ayuda
          </Button>
          <Button type="button" variant="ghost" size="sm" onClick={onShowLegal}>
            <Scale className="mr-1 h-4 w-4" /> Fundamento jurídico
          </Button>
          <Button type="button" variant="ghost" size="sm" onClick={onAddComment}>
            <MessageSquare className="mr-1 h-4 w-4" /> Comentario
          </Button>
          <Button type="button" variant="ghost" size="sm" onClick={() => setShowEvidence((v) => !v)}>
            <Paperclip className="mr-1 h-4 w-4" /> Evidencia {evidences.length > 0 && `(${evidences.length})`}
          </Button>
        </div>

        {showEvidence && (
          <EvidenceUploader
            evaluationId={evaluationId}
            companyId={companyId}
            questionId={question.id}
            evidences={evidences}
          />
        )}
      </CardContent>
    </Card>
  );
}
