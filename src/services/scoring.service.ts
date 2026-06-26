import type { FullQuestionnaire, EvaluationAnswer, ComplianceLevel } from "@/types/domain";
import type { AnswerValue } from "@/types/enums";
import { DEFAULT_COMPLIANCE_LEVELS } from "@/constants/compliance";

export interface QuestionScore {
  question_id: string;
  weight: number;
  percentage: number;
  contribution: number;
}

export interface SectionScore {
  section_id: string;
  title: string;
  weight: number;
  total_questions: number;
  answered: number;
  score: number; // 0-100
}

export interface OverallScore {
  score: number; // 0-100
  total_questions: number;
  answered: number;
  by_answer: Record<AnswerValue, number>;
  sections: SectionScore[];
  level: ComplianceLevel | null;
}

const safe = (n: number) => (Number.isFinite(n) ? n : 0);

/**
 * Motor de cálculo. 100 % parametrizable:
 *   score = Σ (peso_pregunta * %_respuesta) / Σ peso_pregunta
 *   por categoría y luego ponderado por peso de categoría.
 */
export const scoringService = {
  computeQuestionScore(weight: number, percentage: number): QuestionScore {
    const w = safe(weight);
    const p = safe(percentage);
    return {
      question_id: "",
      weight: w,
      percentage: p,
      contribution: (w * p) / 100,
    };
  },

  computeSectionScore(
    section: FullQuestionnaire["sections"][number],
    answersByQuestion: Map<string, EvaluationAnswer>,
  ): SectionScore {
    let weighted = 0;
    let totalWeight = 0;
    let answered = 0;

    for (const q of section.questions) {
      const w = safe(q.weight) || 1;
      totalWeight += w;
      const ans = answersByQuestion.get(q.id);
      if (ans) {
        answered += 1;
        weighted += w * safe(ans.answer_percentage_snapshot);
      }
    }

    const score = totalWeight > 0 ? weighted / totalWeight : 0;
    return {
      section_id: section.id,
      title: section.title,
      weight: safe(section.weight) || 1,
      total_questions: section.questions.length,
      answered,
      score: Math.round(score * 100) / 100,
    };
  },

  computeOverall(
    questionnaire: FullQuestionnaire,
    answers: EvaluationAnswer[],
    levels: ComplianceLevel[],
  ): OverallScore {
    const byQ = new Map(answers.map((a) => [a.question_id, a]));

    const sections = questionnaire.sections.map((s) => scoringService.computeSectionScore(s, byQ));

    const totalSectionWeight = sections.reduce((sum, s) => sum + s.weight, 0);
    const weightedScore = totalSectionWeight > 0
      ? sections.reduce((sum, s) => sum + s.score * s.weight, 0) / totalSectionWeight
      : 0;

    const totalQuestions = sections.reduce((sum, s) => sum + s.total_questions, 0);
    const answered = sections.reduce((sum, s) => sum + s.answered, 0);

    const byAnswer: Record<AnswerValue, number> = { yes: 0, partial: 0, no: 0, unknown: 0 };
    for (const a of answers) byAnswer[a.answer] = (byAnswer[a.answer] ?? 0) + 1;

    const score = Math.round(weightedScore * 100) / 100;
    return {
      score,
      total_questions: totalQuestions,
      answered,
      by_answer: byAnswer,
      sections,
      level: scoringService.findLevel(score, levels),
    };
  },

  findLevel(score: number, levels: ComplianceLevel[]): ComplianceLevel | null {
    const source = levels.length > 0
      ? levels
      : DEFAULT_COMPLIANCE_LEVELS.map((l, i) => ({
          ...l,
          id: `default-${i}`,
          questionnaire_id: null,
          created_at: "",
          updated_at: "",
        }));
    return source.find((l) => score >= l.min_score && score <= l.max_score) ?? null;
  },
};
