import { z } from "zod";
import { t } from "@/i18n";

export const locationKinds = ["balcao", "morada", "quiosque"] as const;
export type LocationKind = (typeof locationKinds)[number];
export const locationLabels: Record<LocationKind, string> = {
  balcao: t.locations.balcao,
  morada: t.locations.morada,
  quiosque: t.locations.quiosque,
};

export const bookingSearchSchema = z.object({
  lev: z.enum(locationKinds).optional(),
  levMorada: z.string().max(200).optional(),
  dev: z.enum(locationKinds).optional(),
  devMorada: z.string().max(200).optional(),
  levData: z.string().optional(), // ISO local "YYYY-MM-DDTHH:mm"
  devData: z.string().optional(),
  idade: z.coerce.number().int().min(0).max(120).optional(),
  carta: z.coerce.number().int().min(0).max(80).optional(), // anos de carta
  balcao: z.string().optional(), // id do balcão (quando há mais do que um ativo)
  tipo: z.enum(["comercial", "ligeiro"]).optional(),
  viatura: z.string().optional(),
});
export type BookingSearch = z.infer<typeof bookingSearchSchema>;

export function describeLocation(kind?: LocationKind, morada?: string) {
  if (!kind) return "—";
  return kind === "morada"
    ? t.locations.address(morada || t.locations.addressPending)
    : locationLabels[kind];
}
