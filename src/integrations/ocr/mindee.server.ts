import type { DocumentKind, OcrAdapter, OcrFields, OcrResult } from "./types";

// Mindee (UE, chave simples) — International ID para CC/passaporte, Driver License para carta.
// Docs: https://developers.mindee.com/docs — endpoints "predict" síncronos.
const ENDPOINT: Record<DocumentKind, string> = {
  cc: "https://api.mindee.net/v1/products/mindee/international_id/v2/predict",
  passaporte: "https://api.mindee.net/v1/products/mindee/passport/v1/predict",
  carta: "https://api.mindee.net/v1/products/mindee/driver_license/v1/predict",
  morada: "https://api.mindee.net/v1/products/mindee/proof_of_address/v1/predict",
};

type Pred = Record<
  string,
  { value?: string | null; values?: Array<{ value?: string }>; confidence?: number }
>;

function val(p: Pred, key: string): string | undefined {
  const f = p[key];
  if (!f) return undefined;
  if (typeof f.value === "string" && f.value) return f.value;
  if (Array.isArray(f.values))
    return f.values
      .map((v) => v.value)
      .filter(Boolean)
      .join(" ");
  return undefined;
}

function clean(o: Record<string, string | string[] | undefined>): OcrFields {
  return Object.fromEntries(
    Object.entries(o).filter(([, v]) => v !== undefined && v !== ""),
  ) as OcrFields;
}

function mapFields(kind: DocumentKind, p: Pred): OcrFields {
  const given = val(p, "given_names");
  const surnames = val(p, "surnames");
  const fullName = [given, surnames].filter(Boolean).join(" ") || val(p, "name");
  switch (kind) {
    case "cc":
    case "passaporte":
      return clean({
        fullName,
        birthDate: val(p, "birth_date"),
        documentNumber: val(p, "document_number"),
        expiryDate: val(p, "expiry_date"),
        nationality: val(p, "nationality"),
        address: val(p, "address"),
      });
    case "carta":
      return clean({
        fullName,
        birthDate: val(p, "date_of_birth"),
        licenceNumber: val(p, "id"),
        licenceIssueDate: val(p, "issued_date"),
        expiryDate: val(p, "expiry_date"),
        licenceCategories: val(p, "category")?.split(/[,\s]+/),
      });
    case "morada":
      return clean({ fullName: val(p, "recipient_name"), address: val(p, "recipient_address") });
  }
}

export function createMindeeOcr(apiKey: string): OcrAdapter {
  return {
    async extract({ bytes, mime, kind }): Promise<OcrResult> {
      const form = new FormData();
      form.append(
        "document",
        new Blob([Buffer.from(bytes)], { type: mime }),
        `documento.${mime.split("/")[1] ?? "jpg"}`,
      );
      const res = await fetch(ENDPOINT[kind], {
        method: "POST",
        headers: { Authorization: `Token ${apiKey}` },
        body: form,
      });
      if (!res.ok) {
        return {
          provider: "mindee",
          modelVersion: "?",
          fields: {},
          confidence: 0,
          warnings: [`OCR indisponível (${res.status}).`],
        };
      }
      const data = (await res.json()) as {
        document?: { inference?: { product?: { version?: string }; prediction?: Pred } };
      };
      const pred = data.document?.inference?.prediction ?? {};
      const confs = Object.values(pred)
        .map((f) => f?.confidence ?? 0)
        .filter((c) => c > 0);
      const confidence = confs.length
        ? Math.round((confs.reduce((a, b) => a + b, 0) / confs.length) * 100) / 100
        : 0;
      return {
        provider: "mindee",
        modelVersion: data.document?.inference?.product?.version ?? "?",
        fields: mapFields(kind, pred),
        confidence,
        warnings: confidence < 0.7 ? ["Leitura com baixa confiança: confirme os campos."] : [],
      };
    },
  };
}
