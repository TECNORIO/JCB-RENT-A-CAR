import { ptPT } from "./pt-PT";

export type Messages = typeof ptPT;
// Ponto único de troca de idioma: EN/ES implementarão o tipo Messages.
export const t: Messages = ptPT;
