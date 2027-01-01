// Documentos do cliente no passo 3: guarda no Storage privado, corre OCR e devolve campos
// para pré-preencher o formulário, com avisos (idade, anos de carta, validade).
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { DocumentKind, OcrFields } from "@/integrations/ocr/types";
import { ageAt, MIN_DRIVER_AGE, MIN_LICENCE_YEARS } from "./rules";

const MAX_BYTES = 8 * 1024 * 1024;

export const ocrInputSchema = z.object({
  draftId: z.string().uuid().optional(),
  kind: z.enum(["cc", "carta", "morada", "passaporte"]),
  mime: z.enum(["image/jpeg", "image/png", "image/webp", "application/pdf"]),
  base64: z.string().min(16),
  pickupDate: z.string().optional(), // para validar idade/anos de carta à data do levantamento
});
export type OcrInput = z.infer<typeof ocrInputSchema>;

export interface OcrOutcome {
  documentId: string | null;
  fields: OcrFields;
  confidence: number;
  warnings: string[];
  checks: { ageOk: boolean | null; licenceOk: boolean | null; expired: boolean | null };
}

export function checkFields(kind: DocumentKind, f: OcrFields, at: Date) {
  const ageOk = f.birthDate ? ageAt(f.birthDate, at) >= MIN_DRIVER_AGE : null;
  const licenceOk =
    kind === "carta" && f.licenceIssueDate
      ? (at.getTime() - new Date(f.licenceIssueDate).getTime()) / (365.25 * 86_400_000) >=
        MIN_LICENCE_YEARS
      : null;
  const expired = f.expiryDate ? new Date(f.expiryDate) < at : null;
  return { ageOk, licenceOk, expired };
}

export const ocrDocument = createServerFn({ method: "POST" })
  .validator((raw: unknown) => ocrInputSchema.parse(raw))
  .handler(async ({ data }): Promise<OcrOutcome> => {
    const bytes = Uint8Array.from(Buffer.from(data.base64, "base64"));
    if (bytes.byteLength > MAX_BYTES) throw new Error("ficheiro_demasiado_grande");
    const at = data.pickupDate ? new Date(data.pickupDate) : new Date();

    const { putFile } = await import("@/integrations/storage/index.server");
    const { ocr } = await import("@/integrations/ocr/index.server");
    const ext = data.mime === "application/pdf" ? "pdf" : data.mime.split("/")[1];
    const key = `${data.draftId ?? "anon"}/${data.kind}-${Date.now()}.${ext}`;
    const storagePath = await putFile("documents", key, bytes, data.mime);
    const result = await ocr.extract({ bytes, mime: data.mime, kind: data.kind });
    const checks = checkFields(data.kind, result.fields, at);
    const warnings = [...result.warnings];
    if (checks.ageOk === false)
      warnings.push(`O titular não tem ${MIN_DRIVER_AGE} anos à data do levantamento.`);
    if (checks.licenceOk === false)
      warnings.push(`A carta tem menos de ${MIN_LICENCE_YEARS} anos.`);
    if (checks.expired) warnings.push("O documento está caducado.");

    let documentId: string | null = null;
    const { hasDatabase } = await import("@/lib/db.server");
    if (hasDatabase()) {
      const { sql } = await import("@/lib/db.server");
      const db = sql();
      const [row] = await db<Array<{ id: string }>>`
        insert into core.customer_documents (booking_id, kind, storage_path, mime, bytes, ocr, ocr_provider, ocr_model_version, status)
        values (${data.draftId ?? null}::uuid, ${data.kind}::core.document_kind, ${storagePath}, ${data.mime}, ${bytes.byteLength},
                ${db.json({ fields: result.fields, confidence: result.confidence, warnings, checks })},
                ${result.provider}, ${result.modelVersion}, 'carregado')
        returning id`;
      documentId = row?.id ?? null;
    }
    return { documentId, fields: result.fields, confidence: result.confidence, warnings, checks };
  });
