import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { t } from "@/i18n";
import type { DocumentKind, OcrFields } from "@/integrations/ocr/types";
import { ocrDocument, type OcrOutcome } from "../documents.functions";

const KINDS: DocumentKind[] = ["cc", "carta", "morada"];

function toBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(",")[1] ?? "");
    r.onerror = () => reject(r.error);
    r.readAsDataURL(file);
  });
}

/** Carregamento dos três documentos com OCR; devolve os campos lidos para pré-preencher o formulário. */
export function DocumentUploader({
  draftId,
  pickup,
  onFields,
}: {
  draftId?: string | undefined;
  pickup: Date;
  onFields: (kind: DocumentKind, f: OcrFields, outcome: OcrOutcome) => void;
}) {
  const [state, setState] = useState<Partial<Record<DocumentKind, OcrOutcome | "a_ler">>>({});
  const upload = useMutation({
    mutationFn: async ({ kind, file }: { kind: DocumentKind; file: File }) => {
      const base64 = await toBase64(file);
      const mime = file.type as "image/jpeg" | "image/png" | "image/webp" | "application/pdf";
      return ocrDocument({
        data: {
          kind,
          mime,
          base64,
          pickupDate: pickup.toISOString(),
          ...(draftId ? { draftId } : {}),
        },
      });
    },
  });

  async function onPick(kind: DocumentKind, file: File | undefined) {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp", "application/pdf"].includes(file.type)) return;
    setState((s) => ({ ...s, [kind]: "a_ler" }));
    try {
      const outcome = await upload.mutateAsync({ kind, file });
      setState((s) => ({ ...s, [kind]: outcome }));
      onFields(kind, outcome.fields, outcome);
    } catch {
      setState((s) => {
        const next = { ...s };
        delete next[kind];
        return next;
      });
    }
  }

  return (
    <fieldset className="rounded-[var(--radius-card)] border border-input bg-card p-4">
      <legend className="px-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {t.documents.title}
      </legend>
      <p className="mb-3 text-xs text-muted-foreground">{t.documents.help}</p>
      <div className="grid gap-3 sm:grid-cols-3">
        {KINDS.map((kind) => {
          const st = state[kind];
          return (
            <label
              key={kind}
              className="flex cursor-pointer flex-col gap-1 rounded-[var(--radius-card)] border border-dashed border-input p-3 text-sm hover:border-[var(--cta)]"
            >
              <span className="font-semibold">{t.documents.kinds[kind]}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,application/pdf"
                capture="environment"
                className="text-xs"
                aria-label={t.documents.kinds[kind]}
                onChange={(e) => void onPick(kind, e.target.files?.[0])}
              />
              {st === "a_ler" && (
                <span className="text-xs text-muted-foreground">{t.documents.reading}</span>
              )}
              {st && st !== "a_ler" && (
                <span className="text-xs">
                  {st.confidence > 0
                    ? t.documents.read(Math.round(st.confidence * 100))
                    : t.documents.saved}
                  {st.warnings.map((w) => (
                    <span key={w} className="block font-medium text-destructive">
                      {w}
                    </span>
                  ))}
                </span>
              )}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
