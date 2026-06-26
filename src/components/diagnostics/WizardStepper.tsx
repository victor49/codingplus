import { CheckCircle2, Circle, CircleDot } from "lucide-react";
import { cn } from "@/lib/utils";

export interface WizardStep {
  key: string;
  label: string;
  description?: string;
}

interface Props {
  steps: WizardStep[];
  current: number;
  onSelect?: (index: number) => void;
}

export function WizardStepper({ steps, current, onSelect }: Props) {
  return (
    <ol className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
      {steps.map((s, i) => {
        const done = i < current;
        const active = i === current;
        const Icon = done ? CheckCircle2 : active ? CircleDot : Circle;
        return (
          <li key={s.key} className="flex flex-1 items-center gap-3">
            <button
              type="button"
              onClick={() => onSelect?.(i)}
              className={cn(
                "flex items-center gap-2 rounded-md px-2 py-1 text-sm transition-colors",
                active ? "text-primary" : done ? "text-foreground" : "text-muted-foreground",
                "hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              )}
              aria-current={active ? "step" : undefined}
            >
              <Icon className={cn("h-4 w-4", active && "text-primary")} />
              <span className="font-medium">{s.label}</span>
            </button>
            {i < steps.length - 1 && <div className="hidden h-px flex-1 bg-border sm:block" aria-hidden />}
          </li>
        );
      })}
    </ol>
  );
}
