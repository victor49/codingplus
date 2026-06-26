import { supabase } from "@/lib/supabase";
import type {
  Evaluation,
  EvaluationAnswer,
  EvaluationComment,
  EvaluationEvidence,
  EvaluationSectionNote,
  EvaluationActivity,
  UploadedDocument,
} from "@/types/domain";
import type { AnswerValue, EvaluationStatus } from "@/types/enums";

export interface EvaluationCreateInput {
  name: string;
  company_id: string;
  questionnaire_id: string;
  questionnaire_version: number;
  evaluator_id?: string | null;
  notes?: string | null;
  scheduled_at?: string | null;
  created_by?: string | null;
}

export const evaluationsRepository = {
  async list(filters?: { companyId?: string; status?: EvaluationStatus }) {
    let q = supabase.from("evaluations").select("*").order("created_at", { ascending: false });
    if (filters?.companyId) q = q.eq("company_id", filters.companyId);
    if (filters?.status) q = q.eq("status", filters.status);
    const { data, error } = await q;
    if (error) throw error;
    return (data ?? []) as unknown as Evaluation[];
  },

  async get(id: string) {
    const { data, error } = await supabase.from("evaluations").select("*").eq("id", id).maybeSingle();
    if (error) throw error;
    return (data as unknown as Evaluation) ?? null;
  },

  async create(input: EvaluationCreateInput) {
    const { data, error } = await supabase
      .from("evaluations")
      .insert({
        name: input.name,
        title: input.name,
        company_id: input.company_id,
        questionnaire_id: input.questionnaire_id,
        questionnaire_version: input.questionnaire_version,
        evaluator_id: input.evaluator_id ?? null,
        notes: input.notes ?? null,
        scheduled_at: input.scheduled_at ?? null,
        created_by: input.created_by ?? null,
        status: "draft" as EvaluationStatus,
        started_at: new Date().toISOString(),
      })
      .select("*")
      .single();
    if (error) throw error;
    return data as unknown as Evaluation;
  },

  async update(id: string, patch: Partial<Evaluation>) {
    const { data, error } = await supabase
      .from("evaluations")
      .update({ ...patch, last_saved_at: new Date().toISOString() })
      .eq("id", id)
      .select("*")
      .single();
    if (error) throw error;
    return data as unknown as Evaluation;
  },

  async setStatus(id: string, status: EvaluationStatus, score?: number | null) {
    const patch: Partial<Evaluation> = { status };
    if (status === "completed") patch.completed_at = new Date().toISOString();
    if (typeof score === "number") patch.score = score;
    return evaluationsRepository.update(id, patch);
  },
};

// ---------------------------------------------------------------------------
// ANSWERS
// ---------------------------------------------------------------------------
export interface UpsertAnswerInput {
  evaluation_id: string;
  question_id: string;
  section_id: string;
  question_text_snapshot: string;
  question_weight_snapshot: number;
  answer: AnswerValue;
  answer_percentage_snapshot: number;
  notes?: string | null;
  answered_by?: string | null;
}

export const answersRepository = {
  async listByEvaluation(evaluationId: string) {
    const { data, error } = await supabase
      .from("evaluation_answers")
      .select("*")
      .eq("evaluation_id", evaluationId);
    if (error) throw error;
    return (data ?? []) as unknown as EvaluationAnswer[];
  },

  async upsert(input: UpsertAnswerInput) {
    const { data, error } = await supabase
      .from("evaluation_answers")
      .upsert(input, { onConflict: "evaluation_id,question_id" })
      .select("*")
      .single();
    if (error) throw error;
    return data as unknown as EvaluationAnswer;
  },

  async remove(evaluationId: string, questionId: string) {
    const { error } = await supabase
      .from("evaluation_answers")
      .delete()
      .eq("evaluation_id", evaluationId)
      .eq("question_id", questionId);
    if (error) throw error;
  },
};

// ---------------------------------------------------------------------------
// COMMENTS
// ---------------------------------------------------------------------------
export const commentsRepository = {
  async listByEvaluation(evaluationId: string) {
    const { data, error } = await supabase
      .from("evaluation_comments")
      .select("*")
      .eq("evaluation_id", evaluationId)
      .order("created_at", { ascending: false });
    if (error) throw error;
    return (data ?? []) as unknown as EvaluationComment[];
  },

  async create(input: Omit<EvaluationComment, "id" | "created_at">) {
    const { data, error } = await supabase
      .from("evaluation_comments")
      .insert(input)
      .select("*")
      .single();
    if (error) throw error;
    return data as unknown as EvaluationComment;
  },
};

// ---------------------------------------------------------------------------
// EVIDENCES & DOCUMENTS
// ---------------------------------------------------------------------------
export const evidencesRepository = {
  async listByEvaluation(evaluationId: string) {
    const { data, error } = await supabase
      .from("evaluation_evidences")
      .select("*, document:uploaded_documents(*)")
      .eq("evaluation_id", evaluationId);
    if (error) throw error;
    return (data ?? []) as unknown as Array<EvaluationEvidence & { document: UploadedDocument }>;
  },

  async link(input: Omit<EvaluationEvidence, "id" | "created_at">) {
    const { data, error } = await supabase
      .from("evaluation_evidences")
      .insert(input)
      .select("*")
      .single();
    if (error) throw error;
    return data as unknown as EvaluationEvidence;
  },

  async unlink(id: string) {
    const { error } = await supabase.from("evaluation_evidences").delete().eq("id", id);
    if (error) throw error;
  },
};

export const uploadedDocumentsRepository = {
  async create(input: Omit<UploadedDocument, "id" | "created_at" | "updated_at" | "status"> & { status?: string }) {
    const { data, error } = await supabase
      .from("uploaded_documents")
      .insert({ ...input, status: input.status ?? "active" })
      .select("*")
      .single();
    if (error) throw error;
    return data as unknown as UploadedDocument;
  },
  async remove(id: string) {
    const { error } = await supabase.from("uploaded_documents").delete().eq("id", id);
    if (error) throw error;
  },
};

// ---------------------------------------------------------------------------
// SECTION NOTES
// ---------------------------------------------------------------------------
export const sectionNotesRepository = {
  async listByEvaluation(evaluationId: string) {
    const { data, error } = await supabase
      .from("evaluation_section_notes")
      .select("*")
      .eq("evaluation_id", evaluationId);
    if (error) throw error;
    return (data ?? []) as unknown as EvaluationSectionNote[];
  },
  async upsert(input: { evaluation_id: string; section_id: string; content: string; updated_by?: string | null }) {
    const { data, error } = await supabase
      .from("evaluation_section_notes")
      .upsert(input, { onConflict: "evaluation_id,section_id" })
      .select("*")
      .single();
    if (error) throw error;
    return data as unknown as EvaluationSectionNote;
  },
};

// ---------------------------------------------------------------------------
// ACTIVITY
// ---------------------------------------------------------------------------
export const activityRepository = {
  async listByEvaluation(evaluationId: string) {
    const { data, error } = await supabase
      .from("evaluation_activity")
      .select("*")
      .eq("evaluation_id", evaluationId)
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) throw error;
    return (data ?? []) as unknown as EvaluationActivity[];
  },
  async log(input: { evaluation_id: string; user_id?: string | null; action: string; metadata?: Record<string, unknown> }) {
    const { error } = await supabase.from("evaluation_activity").insert({
      evaluation_id: input.evaluation_id,
      user_id: input.user_id ?? null,
      action: input.action,
      metadata: input.metadata ?? {},
    });
    if (error) throw error;
  },
};
