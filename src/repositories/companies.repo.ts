import { supabase } from "@/lib/supabase";
import type { Company } from "@/types/domain";

export const companiesRepository = {
  async list(): Promise<Company[]> {
    const { data, error } = await supabase
      .from("companies")
      .select("*")
      .eq("status", "active")
      .order("name", { ascending: true });
    if (error) throw error;
    return (data ?? []) as unknown as Company[];
  },
  async get(id: string): Promise<Company | null> {
    const { data, error } = await supabase.from("companies").select("*").eq("id", id).maybeSingle();
    if (error) throw error;
    return (data as unknown as Company) ?? null;
  },
};
