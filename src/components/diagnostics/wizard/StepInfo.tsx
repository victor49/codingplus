import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { evaluationInfoSchema, type EvaluationInfoInput } from "@/schemas/evaluation.schema";
import { useCompanies } from "@/hooks/useCompanies";
import { useQuestionnaires } from "@/hooks/useQuestionnaires";
import { useAuth } from "@/contexts/AuthContext";

interface Props {
  defaultValues?: Partial<EvaluationInfoInput>;
  onSubmit: (data: EvaluationInfoInput) => void;
  formId: string;
}

export function StepInfo({ defaultValues, onSubmit, formId }: Props) {
  const { user } = useAuth();
  const companies = useCompanies();
  const questionnaires = useQuestionnaires();

  const form = useForm<EvaluationInfoInput>({
    resolver: zodResolver(evaluationInfoSchema),
    defaultValues: {
      name: "",
      notes: "",
      evaluator_id: user?.id ?? null,
      ...defaultValues,
    },
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Información del diagnóstico</CardTitle>
        <CardDescription>Identifica esta evaluación y selecciona el cuestionario a aplicar.</CardDescription>
      </CardHeader>
      <CardContent>
        <form id={formId} className="grid gap-5 sm:grid-cols-2" onSubmit={form.handleSubmit(onSubmit)}>
          <div className="sm:col-span-2 space-y-2">
            <Label htmlFor="name">Nombre de la evaluación</Label>
            <Input id="name" {...form.register("name")} placeholder="Diagnóstico anual 2026" />
            {form.formState.errors.name && (
              <p className="text-xs text-destructive">{form.formState.errors.name.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label>Empresa</Label>
            <Select
              value={form.watch("company_id") ?? ""}
              onValueChange={(v) => form.setValue("company_id", v, { shouldValidate: true })}
            >
              <SelectTrigger><SelectValue placeholder="Selecciona una empresa" /></SelectTrigger>
              <SelectContent>
                {(companies.data ?? []).map((c) => (
                  <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {form.formState.errors.company_id && (
              <p className="text-xs text-destructive">{form.formState.errors.company_id.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label>Cuestionario</Label>
            <Select
              value={form.watch("questionnaire_id") ?? ""}
              onValueChange={(v) => form.setValue("questionnaire_id", v, { shouldValidate: true })}
            >
              <SelectTrigger><SelectValue placeholder="Selecciona un cuestionario" /></SelectTrigger>
              <SelectContent>
                {(questionnaires.data ?? []).map((q) => (
                  <SelectItem key={q.id} value={q.id}>
                    {q.title} · v{q.version}{q.is_default ? " (predeterminado)" : ""}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {form.formState.errors.questionnaire_id && (
              <p className="text-xs text-destructive">{form.formState.errors.questionnaire_id.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="scheduled_at">Fecha</Label>
            <Input id="scheduled_at" type="date" {...form.register("scheduled_at")} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="evaluator">Evaluador</Label>
            <Input id="evaluator" disabled value={user?.email ?? "—"} />
            <p className="text-xs text-muted-foreground">Se asigna el usuario actual por defecto.</p>
          </div>

          <div className="sm:col-span-2 space-y-2">
            <Label htmlFor="notes">Observaciones</Label>
            <Textarea id="notes" rows={3} {...form.register("notes")} placeholder="Contexto, alcance, etc." />
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
