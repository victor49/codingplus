import { z } from "zod";

export const evaluationInfoSchema = z.object({
  name: z.string().trim().min(3, "Mínimo 3 caracteres").max(120),
  company_id: z.string().uuid("Empresa requerida"),
  questionnaire_id: z.string().uuid("Cuestionario requerido"),
  evaluator_id: z.string().uuid().nullable().optional(),
  notes: z.string().trim().max(2000).optional().default(""),
  scheduled_at: z.string().optional().nullable(),
});
export type EvaluationInfoInput = z.infer<typeof evaluationInfoSchema>;

export const commentSchema = z.object({
  content: z.string().trim().min(1, "Comentario vacío").max(2000),
});
export type CommentInput = z.infer<typeof commentSchema>;

export const sectionNoteSchema = z.object({
  content: z.string().trim().max(4000).optional().default(""),
});
