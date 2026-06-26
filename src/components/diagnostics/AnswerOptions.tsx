import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { QuestionOption } from "@/types/domain";
import type { AnswerValue } from "@/types/enums";

const STYLE: Record<AnswerValue, string> = {
  yes: "border-green-500/40 data-[selected=true]:bg-green-500/10 data-[selected=true]:text-green-700 dark:data-[selected=true]:text-green-300",
  partial: "border-yellow-500/40 data-[selected=true]:bg-yellow-500/10 data-[selected=true]:text-yellow-700 dark:data-[selected=true]:text-yellow-300",
  no: "border-red-500/40 data-[selected=true]:bg-red-500/10 data-[selected=true]:text-red-700 dark:data-[selected=true]:text-red-300",
  unknown: "border-muted-foreground/30 data-[selected=true]:bg-muted",
};

interface Props {
  options: QuestionOption[];
  value: AnswerValue | null;
  onChange: (option: QuestionOption) => void;
  disabled?: boolean;
}

export function AnswerOptions({ options, value, onChange, disabled }: Props) {
  return (
    <div role="radiogroup" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {options.map((o) => {
        const selected = value === o.value;
        return (
          <Button
            key={o.id}
            type="button"
            variant="outline"
            role="radio"
            aria-checked={selected}
            data-selected={selected}
            disabled={disabled}
            onClick={() => onChange(o)}
            className={cn("h-auto justify-center py-3 text-sm font-medium", STYLE[o.value])}
          >
            {o.label}
          </Button>
        );
      })}
    </div>
  );
}
