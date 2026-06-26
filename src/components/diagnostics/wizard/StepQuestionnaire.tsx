import { useMemo, useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { toast } from "sonner";
import { ProgressSidebar } from "../ProgressSidebar";
import { QuestionCard } from "../QuestionCard";
import { AutosaveIndicator } from "../AutosaveIndicator";
import { useAutosave } from "@/hooks/useAutosave";
import { useEvaluationAnswers, useEvaluationEvidences, useEvaluationSectionNotes, useUpsertAnswer } from "@/hooks/useEvaluations";
import { scoringService } from "@/services/scoring.service";
import { evaluationService } from "@/services/evaluation.service";
import { sectionNotesRepository, commentsRepository } from "@/repositories/evaluations.repo";
import { useAuth } from "@/contexts/AuthContext";
import type { FullQuestionnaire, QuestionOption, Question } from "@/types/domain";

interface Props {
  questionnaire: FullQuestionnaire;
  evaluationId: string;
  companyId: string;
  highlightMissing?: boolean;
}

export function StepQuestionnaire({ questionnaire, evaluationId, companyId, highlightMissing }: Props) {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [currentSection, setCurrentSection] = useState(questionnaire.sections[0]?.id ?? null);
  const [commentTarget, setCommentTarget] = useState<{ questionId: string | null; sectionId: string | null } | null>(null);
  const [commentText, setCommentText] = useState("");
  const [helpDialog, setHelpDialog] = useState<{ title: string; content: string } | null>(null);

  const answers = useEvaluationAnswers(evaluationId);
  const evidences = useEvaluationEvidences(evaluationId);
  const notes = useEvaluationSectionNotes(evaluationId);
  const upsertAnswer = useUpsertAnswer(evaluationId);

  const byQ = useMemo(() => new Map((answers.data ?? []).map((a) => [a.question_id, a])), [answers.data]);
  const evidenceByQ = useMemo(() => {
    const m = new Map<string, typeof evidences.data extends infer T ? T extends Array<infer U> ? U[] : never : never>();
    for (const e of evidences.data ?? []) {
      const list = m.get(e.question_id ?? "general") ?? [];
      list.push(e);
      m.set(e.question_id ?? "general", list);
    }
    return m;
  }, [evidences.data]);

  const sectionScores = useMemo(
    () => questionnaire.sections.map((s) => scoringService.computeSectionScore(s, byQ)),
    [questionnaire, byQ],
  );

  const overall = useMemo(
    () => scoringService.computeOverall(questionnaire, answers.data ?? [], []),
    [questionnaire, answers.data],
  );

  const section = questionnaire.sections.find((s) => s.id === currentSection) ?? questionnaire.sections[0];

  const notesAutosave = useAutosave<{ sectionId: string; content: string }>(async (p) => {
    await sectionNotesRepository.upsert({
      evaluation_id: evaluationId,
      section_id: p.sectionId,
      content: p.content,
      updated_by: user?.id ?? null,
    });
    qc.invalidateQueries({ queryKey: ["evaluations", evaluationId, "section_notes"] });
  });

  const answerNotesAutosave = useAutosave<{ questionId: string; notes: string }>(async (p) => {
    const ans = byQ.get(p.questionId);
    if (!ans) return;
    await upsertAnswer.mutateAsync({
      evaluation_id: evaluationId,
      question_id: ans.question_id,
      section_id: ans.section_id ?? section?.id ?? "",
      question_text_snapshot: ans.question_text_snapshot,
      question_weight_snapshot: ans.question_weight_snapshot,
      answer: ans.answer,
      answer_percentage_snapshot: ans.answer_percentage_snapshot,
      notes: p.notes,
      answered_by: user?.id ?? null,
    });
  });

  const overallAutosaveState =
    notesAutosave.state === "saving" || answerNotesAutosave.state === "saving"
      ? "saving"
      : notesAutosave.state === "error" || answerNotesAutosave.state === "error"
      ? "error"
      : upsertAnswer.isPending
      ? "saving"
      : "idle";

  const sectionNote = (notes.data ?? []).find((n) => n.section_id === section?.id);
  const [noteValue, setNoteValue] = useState(sectionNote?.content ?? "");
  useEffect(() => { setNoteValue(sectionNote?.content ?? ""); }, [sectionNote?.section_id, sectionNote?.content]);

  async function handleAnswer(q: Question, option: QuestionOption) {
    try {
      await upsertAnswer.mutateAsync({
        evaluation_id: evaluationId,
        question_id: q.id,
        section_id: section?.id ?? "",
        question_text_snapshot: q.text,
        question_weight_snapshot: q.weight,
        answer: option.value,
        answer_percentage_snapshot: option.percentage,
        notes: byQ.get(q.id)?.notes ?? null,
        answered_by: user?.id ?? null,
      });
    } catch (e) {
      console.error(e);
      toast.error("No se pudo guardar la respuesta");
    }
  }

  async function submitComment() {
    if (!commentTarget || !commentText.trim()) return;
    try {
      await commentsRepository.create({
        evaluation_id: evaluationId,
        question_id: commentTarget.questionId,
        section_id: commentTarget.sectionId,
        content: commentText.trim(),
        created_by: user?.id ?? null,
      });
      await evaluationService.activity.log({
        evaluation_id: evaluationId,
        user_id: user?.id ?? null,
        action: "comment_added",
        metadata: { question_id: commentTarget.questionId },
      });
      qc.invalidateQueries({ queryKey: ["evaluations", evaluationId, "comments"] });
      toast.success("Comentario agregado");
      setCommentText("");
      setCommentTarget(null);
    } catch (e) {
      console.error(e);
      toast.error("Error al guardar el comentario");
    }
  }

  if (!section) {
    return <p className="text-muted-foreground">Este cuestionario no tiene categorías configuradas.</p>;
  }

  const overallPct = overall.total_questions > 0 ? (overall.answered / overall.total_questions) * 100 : 0;

  return (
    <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
      <ProgressSidebar
        sections={sectionScores}
        currentSectionId={section.id}
        onSelect={setCurrentSection}
        overallPercent={overallPct}
        answered={overall.answered}
        total={overall.total_questions}
      />

      <div className="space-y-4">
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between gap-3">
              <div>
                <CardTitle>{section.title}</CardTitle>
                {section.description && <CardDescription>{section.description}</CardDescription>}
              </div>
              <AutosaveIndicator state={overallAutosaveState} />
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            <Textarea
              placeholder="Observaciones de esta categoría…"
              value={noteValue}
              onChange={(e) => {
                setNoteValue(e.target.value);
                notesAutosave.schedule({ sectionId: section.id, content: e.target.value });
              }}
              rows={2}
              maxLength={4000}
            />
          </CardContent>
        </Card>

        <div className="space-y-4">
          {section.questions.map((q) => (
            <QuestionCard
              key={q.id}
              question={q}
              sectionId={section.id}
              evaluationId={evaluationId}
              companyId={companyId}
              answer={byQ.get(q.id)}
              evidences={(evidenceByQ.get(q.id) ?? []) as never}
              onAnswer={(opt) => handleAnswer(q, opt)}
              onNotesChange={(n) => answerNotesAutosave.schedule({ questionId: q.id, notes: n })}
              onAddComment={() => setCommentTarget({ questionId: q.id, sectionId: section.id })}
              onShowHelp={() => setHelpDialog({ title: "Necesito ayuda", content: q.help_text ?? "Próximamente: asistencia generada por IA." })}
              onShowLegal={() => setHelpDialog({ title: "Fundamento jurídico", content: q.legal_basis ?? "Pendiente de configuración por el administrador del cuestionario." })}
              highlightMissing={highlightMissing}
            />
          ))}
        </div>
      </div>

      <Dialog open={Boolean(commentTarget)} onOpenChange={(o) => !o && setCommentTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Agregar comentario</DialogTitle>
            <DialogDescription>Queda registrado en el historial de la evaluación.</DialogDescription>
          </DialogHeader>
          <Textarea value={commentText} onChange={(e) => setCommentText(e.target.value)} rows={4} maxLength={2000} />
          <DialogFooter>
            <Button variant="ghost" onClick={() => setCommentTarget(null)}>Cancelar</Button>
            <Button onClick={submitComment}>Guardar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(helpDialog)} onOpenChange={(o) => !o && setHelpDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{helpDialog?.title}</DialogTitle>
          </DialogHeader>
          <p className="whitespace-pre-wrap text-sm text-muted-foreground">{helpDialog?.content}</p>
        </DialogContent>
      </Dialog>
    </div>
  );
}
