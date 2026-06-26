export type AppRole = "admin" | "evaluador" | "cliente";

export type EntityStatus = "active" | "inactive" | "archived";

export type AnswerValue = "yes" | "partial" | "no" | "unknown";

export type EvaluationStatus = "draft" | "in_progress" | "completed" | "archived";

export const APP_ROLES: readonly AppRole[] = ["admin", "evaluador", "cliente"] as const;
