import type { AnswerValue, AppRole, EntityStatus, EvaluationStatus } from "./enums";

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  phone: string | null;
  created_at: string;
  updated_at: string;
}

export interface UserRole {
  id: string;
  user_id: string;
  role: AppRole;
  created_at: string;
}

export interface Company {
  id: string;
  name: string;
  nit: string;
  economic_sector: string | null;
  employees_count: number | null;
  email: string | null;
  phone: string | null;
  city: string | null;
  department: string | null;
  status: EntityStatus;
  created_at: string;
  updated_at: string;
  created_by: string | null;
}

export interface CompanyUser {
  id: string;
  company_id: string;
  user_id: string;
  role: AppRole;
  created_at: string;
}

export interface Questionnaire {
  id: string;
  title: string;
  description: string | null;
  version: number;
  status: EntityStatus;
  is_default: boolean;
  created_at: string;
  updated_at: string;
  created_by: string | null;
}

export interface Section {
  id: string;
  questionnaire_id: string;
  code: string | null;
  title: string;
  description: string | null;
  order: number;
  weight: number;
  status: EntityStatus;
  created_at: string;
  updated_at: string;
}

export interface Question {
  id: string;
  section_id: string;
  text: string;
  description: string | null;
  help_text: string | null;
  legal_basis: string | null;
  weight: number;
  order: number;
  is_required: boolean;
  status: EntityStatus;
  created_at: string;
  updated_at: string;
}

export interface QuestionOption {
  id: string;
  question_id: string;
  value: AnswerValue;
  label: string;
  percentage: number;
  order: number;
}

/** Cuestionario hidratado para el wizard. */
export interface FullQuestionnaire extends Questionnaire {
  sections: Array<Section & { questions: Array<Question & { options: QuestionOption[] }> }>;
}

export interface Evaluation {
  id: string;
  company_id: string;
  questionnaire_id: string;
  questionnaire_version: number;
  evaluator_id: string | null;
  title: string | null;
  name: string | null;
  notes: string | null;
  status: EvaluationStatus;
  score: number | null;
  scheduled_at: string | null;
  started_at: string | null;
  completed_at: string | null;
  last_saved_at: string | null;
  duplicated_from: string | null;
  created_at: string;
  updated_at: string;
  created_by: string | null;
}

export interface EvaluationAnswer {
  id: string;
  evaluation_id: string;
  question_id: string;
  section_id: string | null;
  question_text_snapshot: string;
  question_weight_snapshot: number;
  answer: AnswerValue;
  answer_percentage_snapshot: number;
  notes: string | null;
  answered_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface EvaluationComment {
  id: string;
  evaluation_id: string;
  question_id: string | null;
  section_id: string | null;
  content: string;
  created_at: string;
  created_by: string | null;
}

export interface EvaluationEvidence {
  id: string;
  evaluation_id: string;
  question_id: string | null;
  document_id: string;
  created_at: string;
  created_by: string | null;
}

export interface EvaluationSectionNote {
  id: string;
  evaluation_id: string;
  section_id: string;
  content: string | null;
  created_at: string;
  updated_at: string;
  updated_by: string | null;
}

export interface EvaluationActivity {
  id: string;
  evaluation_id: string;
  user_id: string | null;
  action: string;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface UploadedDocument {
  id: string;
  company_id: string;
  evaluation_id: string | null;
  storage_path: string;
  filename: string;
  mime_type: string | null;
  size_bytes: number | null;
  status: EntityStatus;
  created_at: string;
  updated_at: string;
  created_by: string | null;
}

export interface ComplianceLevel {
  id: string;
  questionnaire_id: string | null;
  label: string;
  min_score: number;
  max_score: number;
  color: string | null;
  description: string | null;
  order: number;
  created_at: string;
  updated_at: string;
}
