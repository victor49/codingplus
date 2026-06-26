import { useQuery } from "@tanstack/react-query";
import { questionnaireService } from "@/services/questionnaire.service";

export function useQuestionnaires() {
  return useQuery({
    queryKey: ["questionnaires"],
    queryFn: () => questionnaireService.list(),
  });
}

export function useFullQuestionnaire(id: string | undefined) {
  return useQuery({
    queryKey: ["questionnaires", "full", id],
    queryFn: () => questionnaireService.getFull(id!),
    enabled: Boolean(id),
  });
}

export function useComplianceLevels(questionnaireId: string | undefined) {
  return useQuery({
    queryKey: ["compliance_levels", questionnaireId],
    queryFn: () => questionnaireService.getLevels(questionnaireId!),
    enabled: Boolean(questionnaireId),
  });
}
