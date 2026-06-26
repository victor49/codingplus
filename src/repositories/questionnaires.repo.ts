import { supabase } from "@/lib/supabase";
import type { FullQuestionnaire, Questionnaire, ComplianceLevel } from "@/types/domain";

export const questionnairesRepository = {
  async list(): Promise<Questionnaire[]> {
    const { data, error } = await supabase
      .from("questionnaires")
      .select("*")
      .eq("status", "active")
      .order("is_default", { ascending: false })
      .order("version", { ascending: false });
    if (error) throw error;
    return (data ?? []) as unknown as Questionnaire[];
  },

  async getFull(id: string): Promise<FullQuestionnaire | null> {
    const { data, error } = await supabase
      .from("questionnaires")
      .select(
        `*, sections:sections(*, questions:questions(*, options:question_options(*)))`,
      )
      .eq("id", id)
      .maybeSingle();
    if (error) throw error;
    if (!data) return null;

    const q = data as unknown as FullQuestionnaire;
    q.sections = (q.sections ?? [])
      .filter((s) => s.status !== "archived")
      .sort((a, b) => a.order - b.order)
      .map((s) => ({
        ...s,
        questions: (s.questions ?? [])
          .filter((qq) => qq.status !== "archived")
          .sort((a, b) => a.order - b.order)
          .map((qq) => ({
            ...qq,
            options: (qq.options ?? []).sort((a, b) => a.order - b.order),
          })),
      }));
    return q;
  },

  async getLevels(questionnaireId: string): Promise<ComplianceLevel[]> {
    const { data, error } = await supabase
      .from("compliance_levels")
      .select("*")
      .or(`questionnaire_id.eq.${questionnaireId},questionnaire_id.is.null`)
      .order("order", { ascending: true });
    if (error) throw error;
    return (data ?? []) as unknown as ComplianceLevel[];
  },
};
