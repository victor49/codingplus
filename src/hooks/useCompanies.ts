import { useQuery } from "@tanstack/react-query";
import { companiesRepository } from "@/repositories/companies.repo";

export function useCompanies() {
  return useQuery({
    queryKey: ["companies"],
    queryFn: () => companiesRepository.list(),
  });
}

export function useCompany(id: string | undefined) {
  return useQuery({
    queryKey: ["companies", id],
    queryFn: () => companiesRepository.get(id!),
    enabled: Boolean(id),
  });
}
