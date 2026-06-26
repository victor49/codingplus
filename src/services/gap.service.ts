import type { FullQuestionnaire, EvaluationAnswer } from "@/types/domain";
import type { AnswerValue } from "@/types/enums";

export interface GapItem {
  question_id: string;
  section_id: string;
  section_title: string;
  question_text: string;
  answer: AnswerValue;
  weight: number;
}

/** Detecta brechas: respuestas no / no_sé / parcial. */
export const gapService = {
  detect(questionnaire: FullQuestionnaire, answers: EvaluationAnswer[]): GapItem[] {
    const byQ = new Map(answers.map((a) => [a.question_id, a]));
    const gaps: GapItem[] = [];
    for (const s of questionnaire.sections) {
      for (const q of s.questions) {
        const ans = byQ.get(q.id);
        if (!ans) continue;
        if (ans.answer === "yes") continue;
        gaps.push({
          question_id: q.id,
          section_id: s.id,
          section_title: s.title,
          question_text: q.text,
          answer: ans.answer,
          weight: q.weight,
        });
      }
    }
    return gaps.sort((a, b) => b.weight - a.weight);
  },
};
