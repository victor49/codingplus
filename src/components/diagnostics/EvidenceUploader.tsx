import { useCallback, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { UploadCloud, X, FileText, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { evaluationService } from "@/services/evaluation.service";
import { useAuth } from "@/contexts/AuthContext";
import {
  ALLOWED_EVIDENCE_EXT,
  MAX_EVIDENCE_FILE_BYTES,
} from "@/constants/compliance";
import type { EvaluationEvidence, UploadedDocument } from "@/types/domain";
import { cn } from "@/lib/utils";

interface Props {
  evaluationId: string;
  companyId: string;
  questionId?: string | null;
  evidences: Array<EvaluationEvidence & { document: UploadedDocument }>;
  /** Modo solo-UI para el paso 2 del wizard (sin evaluación todavía). */
  uiOnly?: boolean;
}

function validateFile(file: File): string | null {
  if (file.size > MAX_EVIDENCE_FILE_BYTES) return "Archivo supera 25 MB";
  const ext = "." + (file.name.split(".").pop()?.toLowerCase() ?? "");
  if (!ALLOWED_EVIDENCE_EXT.includes(ext as (typeof ALLOWED_EVIDENCE_EXT)[number])) {
    return "Formato no permitido";
  }
  return null;
}

interface LocalFile {
  file: File;
  progress: number;
  status: "pending" | "uploading" | "done" | "error";
}

export function EvidenceUploader({ evaluationId, companyId, questionId, evidences, uiOnly }: Props) {
  const { user } = useAuth();
  const qc = useQueryClient();
  const inputRef = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const [local, setLocal] = useState<LocalFile[]>([]);

  const upload = useCallback(
    async (files: File[]) => {
      const entries: LocalFile[] = files.map((file) => ({ file, progress: 0, status: "pending" }));
      setLocal((curr) => [...curr, ...entries]);

      for (const entry of entries) {
        const err = validateFile(entry.file);
        if (err) {
          toast.error(`${entry.file.name}: ${err}`);
          setLocal((curr) => curr.map((l) => (l.file === entry.file ? { ...l, status: "error" } : l)));
          continue;
        }
        if (uiOnly) {
          setLocal((curr) => curr.map((l) => (l.file === entry.file ? { ...l, status: "done", progress: 100 } : l)));
          continue;
        }
        try {
          setLocal((curr) => curr.map((l) => (l.file === entry.file ? { ...l, status: "uploading", progress: 40 } : l)));
          await evaluationService.uploadEvidence({
            file: entry.file,
            evaluation_id: evaluationId,
            company_id: companyId,
            question_id: questionId ?? null,
            created_by: user?.id ?? null,
          });
          setLocal((curr) => curr.map((l) => (l.file === entry.file ? { ...l, status: "done", progress: 100 } : l)));
          qc.invalidateQueries({ queryKey: ["evaluations", evaluationId, "evidences"] });
        } catch (e) {
          console.error(e);
          toast.error(`Error subiendo ${entry.file.name}`);
          setLocal((curr) => curr.map((l) => (l.file === entry.file ? { ...l, status: "error" } : l)));
        }
      }
    },
    [evaluationId, companyId, questionId, qc, user?.id, uiOnly],
  );

  return (
    <div className="space-y-3">
      <div
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          const files = Array.from(e.dataTransfer.files);
          if (files.length) void upload(files);
        }}
        className={cn(
          "flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed p-6 text-center transition-colors",
          drag ? "border-primary bg-primary/5" : "border-muted-foreground/30",
        )}
      >
        <UploadCloud className="h-8 w-8 text-muted-foreground" />
        <p className="text-sm font-medium">Arrastra archivos o haz clic para seleccionar</p>
        <p className="text-xs text-muted-foreground">PDF, DOCX, DOC, XLSX, XLS, CSV · máx. 25 MB</p>
        <Button type="button" variant="outline" size="sm" onClick={() => inputRef.current?.click()}>
          Seleccionar archivos
        </Button>
        <input
          ref={inputRef}
          type="file"
          multiple
          hidden
          accept={ALLOWED_EVIDENCE_EXT.join(",")}
          onChange={(e) => {
            const files = e.target.files ? Array.from(e.target.files) : [];
            if (files.length) void upload(files);
            e.target.value = "";
          }}
        />
      </div>

      {(local.length > 0 || evidences.length > 0) && (
        <ul className="space-y-2">
          {evidences.map((e) => (
            <li key={e.id} className="flex items-center gap-3 rounded-md border bg-card p-2 text-sm">
              <FileText className="h-4 w-4 text-muted-foreground" />
              <div className="flex-1 min-w-0">
                <p className="truncate font-medium">{e.document.filename}</p>
                <p className="text-xs text-muted-foreground">
                  {((e.document.size_bytes ?? 0) / 1024 / 1024).toFixed(2)} MB · {e.document.mime_type ?? "—"}
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Eliminar evidencia"
                onClick={async () => {
                  await evaluationService.removeEvidence(e.id, e.document.id, e.document.storage_path);
                  qc.invalidateQueries({ queryKey: ["evaluations", evaluationId, "evidences"] });
                }}
              >
                <X className="h-4 w-4" />
              </Button>
            </li>
          ))}
          {local.map((l, i) => (
            <li key={`${l.file.name}-${i}`} className="flex items-center gap-3 rounded-md border bg-card p-2 text-sm">
              {l.status === "uploading" ? (
                <Loader2 className="h-4 w-4 animate-spin text-primary" />
              ) : (
                <FileText className="h-4 w-4 text-muted-foreground" />
              )}
              <div className="flex-1 min-w-0">
                <p className="truncate font-medium">{l.file.name}</p>
                <Progress value={l.progress} className="mt-1 h-1" />
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Quitar"
                onClick={() => setLocal((curr) => curr.filter((_, idx) => idx !== i))}
              >
                <X className="h-4 w-4" />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
