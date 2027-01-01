export type DocumentKind = "cc" | "carta" | "morada" | "passaporte";

export interface OcrFields {
  fullName?: string;
  birthDate?: string; // YYYY-MM-DD
  documentNumber?: string;
  expiryDate?: string; // YYYY-MM-DD
  licenceNumber?: string;
  licenceIssueDate?: string; // YYYY-MM-DD
  licenceCategories?: string[];
  nif?: string;
  address?: string;
  nationality?: string;
}

export interface OcrResult {
  provider: string;
  modelVersion: string;
  fields: OcrFields;
  confidence: number; // 0–1
  warnings: string[];
}

export interface OcrAdapter {
  extract(file: { bytes: Uint8Array; mime: string; kind: DocumentKind }): Promise<OcrResult>;
}
