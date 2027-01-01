import { createMindeeOcr } from "./mindee.server";
import { mockOcr } from "./mock.server";
import type { OcrAdapter } from "./types";

const key = process.env["OCR_API_KEY"];
export const ocr: OcrAdapter = key ? createMindeeOcr(key) : mockOcr;
