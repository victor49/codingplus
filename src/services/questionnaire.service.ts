import { questionnairesRepository } from "@/repositories/questionnaires.repo";
import type { FullQuestionnaire } from "@/types/domain";

export const questionnaireService = {
  list: () => questionnairesRepository.list(),
  getFull: (id: string): Promise<FullQuestionnaire | null> => questionnairesRepository.getFull(id),
  getLevels: (id: string) => questionnairesRepository.getLevels(id),
};
