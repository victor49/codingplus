import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { evaluationService } from "@/services/evaluation.service";
import {
  answersRepository,
  evidencesRepository,
  commentsRepository,
  sectionNotesRepository,
  activityRepository,
  type UpsertAnswerInput,
} from "@/repositories/evaluations.repo";
import type { EvaluationStatus } from "@/types/enums";

export function useEvaluations(filters?: { companyId?: string; status?: EvaluationStatus }) {
  return useQuery({
    queryKey: ["evaluations", filters ?? {}],
    queryFn: () => evaluationService.list(filters),
  });
}

export function useEvaluation(id: string | undefined) {
  return useQuery({
    queryKey: ["evaluations", id],
    queryFn: () => evaluationService.get(id!),
    enabled: Boolean(id),
  });
}

export function useEvaluationAnswers(evaluationId: string | undefined) {
  return useQuery({
    queryKey: ["evaluations", evaluationId, "answers"],
    queryFn: () => answersRepository.listByEvaluation(evaluationId!),
    enabled: Boolean(evaluationId),
  });
}

export function useEvaluationEvidences(evaluationId: string | undefined) {
  return useQuery({
    queryKey: ["evaluations", evaluationId, "evidences"],
    queryFn: () => evidencesRepository.listByEvaluation(evaluationId!),
    enabled: Boolean(evaluationId),
  });
}

export function useEvaluationComments(evaluationId: string | undefined) {
  return useQuery({
    queryKey: ["evaluations", evaluationId, "comments"],
    queryFn: () => commentsRepository.listByEvaluation(evaluationId!),
    enabled: Boolean(evaluationId),
  });
}

export function useEvaluationSectionNotes(evaluationId: string | undefined) {
  return useQuery({
    queryKey: ["evaluations", evaluationId, "section_notes"],
    queryFn: () => sectionNotesRepository.listByEvaluation(evaluationId!),
    enabled: Boolean(evaluationId),
  });
}

export function useEvaluationActivity(evaluationId: string | undefined) {
  return useQuery({
    queryKey: ["evaluations", evaluationId, "activity"],
    queryFn: () => activityRepository.listByEvaluation(evaluationId!),
    enabled: Boolean(evaluationId),
  });
}

export function useUpsertAnswer(evaluationId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: UpsertAnswerInput) => evaluationService.upsertAnswer(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["evaluations", evaluationId, "answers"] }),
  });
}

export function useDuplicateEvaluation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: { id: string; name?: string; created_by?: string | null }) =>
      evaluationService.duplicate(input.id, { name: input.name, created_by: input.created_by }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["evaluations"] }),
  });
}

export function useFinalizeEvaluation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: { id: string; score: number }) => evaluationService.finalize(input.id, input.score),
    onSuccess: (_d, v) => {
      qc.invalidateQueries({ queryKey: ["evaluations"] });
      qc.invalidateQueries({ queryKey: ["evaluations", v.id] });
    },
  });
}
