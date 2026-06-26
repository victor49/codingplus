import { CheckCircle2, Loader2, AlertTriangle, CloudOff } from "lucide-react";
import type { AutosaveState } from "@/hooks/useAutosave";
import { cn } from "@/lib/utils";

interface Props {
  state: AutosaveState;
  className?: string;
}

const TEXT: Record<AutosaveState, string> = {
  idle: "Cambios sincronizados",
  saving: "Guardando…",
  saved: "Guardado correctamente",
  error: "Error al guardar",
};

const ICON: Record<AutosaveState, typeof Loader2> = {
  idle: CloudOff,
  saving: Loader2,
  saved: CheckCircle2,
  error: AlertTriangle,
};

const COLOR: Record<AutosaveState, string> = {
  idle: "text-muted-foreground",
  saving: "text-primary",
  saved: "text-green-600",
  error: "text-destructive",
};

export function AutosaveIndicator({ state, className }: Props) {
  const Icon = ICON[state];
  return (
    <div className={cn("flex items-center gap-2 text-xs font-medium", COLOR[state], className)} aria-live="polite">
      <Icon className={cn("h-3.5 w-3.5", state === "saving" && "animate-spin")} />
      <span>{TEXT[state]}</span>
    </div>
  );
}
