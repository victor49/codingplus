import {
  evaluationsRepository,
  answersRepository,
  commentsRepository,
  evidencesRepository,
  sectionNotesRepository,
  activityRepository,
  uploadedDocumentsRepository,
  type EvaluationCreateInput,
  type UpsertAnswerInput,
} from "@/repositories/evaluations.repo";
import { supabase } from "@/lib/supabase";
import { EVIDENCE_BUCKET } from "@/constants/compliance";
import type { EvaluationStatus } from "@/types/enums";

export const evaluationService = {
  list: evaluationsRepository.list,
  get: evaluationsRepository.get,

  async create(input: EvaluationCreateInput) {
    const ev = await evaluationsRepository.create(input);
    await activityRepository.log({
      evaluation_id: ev.id,
      user_id: input.created_by ?? null,
      action: "evaluation_created",
      metadata: { name: input.name },
    });
    return ev;
  },

  async upsertAnswer(input: UpsertAnswerInput) {
    const ans = await answersRepository.upsert(input);
    await evaluationsRepository.update(input.evaluation_id, { status: "in_progress" as EvaluationStatus });
    await activityRepository.log({
      evaluation_id: input.evaluation_id,
      user_id: input.answered_by ?? null,
      action: "answer_saved",
      metadata: { question_id: input.question_id, answer: input.answer },
    });
    return ans;
  },

  async finalize(id: string, score: number) {
    const ev = await evaluationsRepository.setStatus(id, "completed", score);
    await activityRepository.log({
      evaluation_id: id,
      action: "evaluation_completed",
      metadata: { score },
    });
    return ev;
  },

  async archive(id: string) {
    return evaluationsRepository.setStatus(id, "archived");
  },

  /** Duplica una evaluación creando una nueva y copiando respuestas/notas/comentarios y referencias a evidencias. */
  async duplicate(id: string, opts: { name?: string; created_by?: string | null } = {}) {
    const source = await evaluationsRepository.get(id);
    if (!source) throw new Error("Evaluación no encontrada");

    const copy = await evaluationsRepository.create({
      name: opts.name ?? `${source.name ?? source.title ?? "Evaluación"} (copia)`,
      company_id: source.company_id,
      questionnaire_id: source.questionnaire_id,
      questionnaire_version: source.questionnaire_version,
      evaluator_id: source.evaluator_id,
      notes: source.notes,
      created_by: opts.created_by ?? null,
    });

    await evaluationsRepository.update(copy.id, { duplicated_from: source.id });

    const [answers, comments, notes, evidences] = await Promise.all([
      answersRepository.listByEvaluation(id),
      commentsRepository.listByEvaluation(id),
      sectionNotesRepository.listByEvaluation(id),
      evidencesRepository.listByEvaluation(id),
    ]);

    await Promise.all(
      answers.map((a) =>
        answersRepository.upsert({
          evaluation_id: copy.id,
          question_id: a.question_id,
          section_id: a.section_id ?? "",
          question_text_snapshot: a.question_text_snapshot,
          question_weight_snapshot: a.question_weight_snapshot,
          answer: a.answer,
          answer_percentage_snapshot: a.answer_percentage_snapshot,
          notes: a.notes,
          answered_by: opts.created_by ?? null,
        }),
      ),
    );
    await Promise.all(
      comments.map((c) =>
        commentsRepository.create({
          evaluation_id: copy.id,
          question_id: c.question_id,
          section_id: c.section_id,
          content: c.content,
          created_by: opts.created_by ?? null,
        }),
      ),
    );
    await Promise.all(
      notes.map((n) =>
        sectionNotesRepository.upsert({
          evaluation_id: copy.id,
          section_id: n.section_id,
          content: n.content ?? "",
          updated_by: opts.created_by ?? null,
        }),
      ),
    );
    await Promise.all(
      evidences.map((e) =>
        evidencesRepository.link({
          evaluation_id: copy.id,
          question_id: e.question_id,
          document_id: e.document_id,
          created_by: opts.created_by ?? null,
        }),
      ),
    );

    await activityRepository.log({
      evaluation_id: copy.id,
      user_id: opts.created_by ?? null,
      action: "evaluation_duplicated",
      metadata: { from: source.id },
    });

    return copy;
  },

  // ----- Comentarios -----
  comments: commentsRepository,

  // ----- Notas por categoría -----
  sectionNotes: sectionNotesRepository,

  // ----- Actividad / timeline -----
  activity: activityRepository,

  // ----- Evidencias -----
  evidences: evidencesRepository,

  /**
   * Sube un archivo al bucket de evidencias y registra el documento + evidencia.
   * El bucket debe crearse manualmente en Supabase Storage como privado.
   */
  async uploadEvidence(params: {
    file: File;
    evaluation_id: string;
    company_id: string;
    question_id?: string | null;
    created_by?: string | null;
  }) {
    const { file, evaluation_id, company_id, question_id, created_by } = params;
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const path = `${company_id}/${evaluation_id}/${Date.now()}_${safeName}`;

    const { error: upErr } = await supabase.storage.from(EVIDENCE_BUCKET).upload(path, file, {
      cacheControl: "3600",
      upsert: false,
      contentType: file.type || undefined,
    });
    if (upErr) throw upErr;

    const doc = await uploadedDocumentsRepository.create({
      company_id,
      evaluation_id,
      storage_path: path,
      filename: file.name,
      mime_type: file.type || null,
      size_bytes: file.size,
      created_by: created_by ?? null,
    });

    const ev = await evidencesRepository.link({
      evaluation_id,
      question_id: question_id ?? null,
      document_id: doc.id,
      created_by: created_by ?? null,
    });

    await activityRepository.log({
      evaluation_id,
      user_id: created_by ?? null,
      action: "evidence_uploaded",
      metadata: { filename: file.name, question_id: question_id ?? null },
    });

    return { document: doc, evidence: ev };
  },

  async removeEvidence(evidenceId: string, documentId: string, storagePath: string) {
    await evidencesRepository.unlink(evidenceId);
    await uploadedDocumentsRepository.remove(documentId);
    await supabase.storage.from(EVIDENCE_BUCKET).remove([storagePath]).catch(() => undefined);
  },
};
