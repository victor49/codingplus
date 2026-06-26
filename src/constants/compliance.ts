import type { ComplianceLevel } from "@/types/domain";

/** Niveles por defecto cuando un cuestionario no define los suyos. */
export const DEFAULT_COMPLIANCE_LEVELS: Omit<ComplianceLevel, "id" | "created_at" | "updated_at" | "questionnaire_id">[] = [
  { label: "Crítico", min_score: 0, max_score: 39.99, color: "#dc2626", description: "Riesgo alto. Requiere acción inmediata.", order: 0 },
  { label: "Bajo", min_score: 40, max_score: 59.99, color: "#f97316", description: "Cumplimiento incipiente.", order: 1 },
  { label: "Medio", min_score: 60, max_score: 79.99, color: "#eab308", description: "Cumplimiento parcial.", order: 2 },
  { label: "Alto", min_score: 80, max_score: 100, color: "#16a34a", description: "Cumplimiento sólido.", order: 3 },
];

export const EVIDENCE_BUCKET = "evidences";

export const MAX_EVIDENCE_FILE_BYTES = 25 * 1024 * 1024; // 25 MB

export const ALLOWED_EVIDENCE_MIME = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "text/csv",
] as const;

export const ALLOWED_EVIDENCE_EXT = [".pdf", ".doc", ".docx", ".xls", ".xlsx", ".csv"] as const;

export const AUTOSAVE_DEBOUNCE_MS = 700;
