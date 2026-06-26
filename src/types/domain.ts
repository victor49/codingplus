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
  created_at: string;
  updated_at: string;
  created_by: string | null;
}

export interface Section {
  id: string;
  questionnaire_id: string;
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
  help_text: string | null;
  weight: number;
  order: number;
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

export interface Evaluation {
  id: string;
  company_id: string;
  questionnaire_id: string;
  questionnaire_version: number;
  evaluator_id: string | null;
  title: string | null;
  status: EvaluationStatus;
  score: number | null;
  started_at: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
  created_by: string | null;
}

export interface EvaluationAnswer {
  id: string;
  evaluation_id: string;
  question_id: string;
  question_text_snapshot: string;
  question_weight_snapshot: number;
  answer: AnswerValue;
  answer_percentage_snapshot: number;
  notes: string | null;
  created_at: string;
  updated_at: string;
}
