// Pedidos recebidos pelos formulários. Os mesmos esquemas validam no browser e no servidor.
import { z } from "zod";
import { t } from "@/i18n";

const e = t.forms.errors;

export const driverServices = ["transfers", "eventos", "longa_duracao", "mudancas"] as const;
export type DriverService = (typeof driverServices)[number];
export const longTermCategories = ["economico", "familiar", "comercial_pequeno", "furgao"] as const;
export type LongTermCategory = (typeof longTermCategories)[number];
export const durations = ["1", "3", "6", "12", "24", "36"] as const;
export const kmOptions = ["1500", "2500", "4000", "mais"] as const;

/** Data de hoje em Portugal, "YYYY-MM-DD", igual no browser e no servidor. */
export const todayInPortugal = () =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Lisbon" }).format(new Date());

const option = <T extends readonly [string, ...string[]]>(values: T) =>
  z.enum(values, { errorMap: () => ({ message: e.required }) });
const required = (max: number) => z.string().trim().min(2, e.required).max(max);
const phone = z
  .string()
  .trim()
  .regex(/^\+?[\d\s]{9,20}$/, e.phone);
const futureDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, e.date)
  .refine((d) => d >= todayInPortugal(), e.date);

const person = {
  nome: z.string().trim().min(2, e.name).max(100),
  email: z.string().trim().email(e.email).max(255),
  empresa_site: z.string().max(500).optional(), // honeypot: guardado, nunca notificado
};

export const contactSchema = z.object({
  ...person,
  telefone: z.union([z.literal(""), phone]).optional(),
  mensagem: z.string().trim().min(10, e.message).max(1000),
});

const driverFields = z.object({
  ...person,
  telefone: phone,
  servico: option(driverServices),
  data: futureDate,
  hora: z.string().regex(/^\d{2}:\d{2}$/, e.time),
  origem: required(200),
  destino: required(200),
  quantidade: z.string().trim().min(1, e.required).max(120),
  mensagem: z.string().trim().max(1000).optional(),
});

function checkPeople(v: { servico: DriverService; quantidade: string }, ctx: z.RefinementCtx) {
  if (v.servico !== "mudancas" && !/^[1-9]\d?$/.test(v.quantidade))
    ctx.addIssue({ code: "custom", path: ["quantidade"], message: e.people });
}
export const driverQuoteSchema = driverFields.superRefine(checkPeople);

export const longTermSchema = z.object({
  ...person,
  telefone: phone,
  empresa: z.string().trim().max(150).optional(),
  categoria: option(longTermCategories),
  duracao: option(durations),
  km: option(kmOptions),
  inicio: futureDate,
  mensagem: z.string().trim().max(1000).optional(),
});

export const requestSchema = z
  .discriminatedUnion("kind", [
    contactSchema.extend({ kind: z.literal("contacto") }),
    driverFields.extend({ kind: z.literal("com_condutor") }),
    longTermSchema.extend({ kind: z.literal("longa_duracao") }),
  ])
  .superRefine((v, ctx) => {
    if (v.kind === "com_condutor") checkPeople(v, ctx);
  });

export type ContactValues = z.infer<typeof contactSchema>;
export type DriverQuoteValues = z.infer<typeof driverQuoteSchema>;
export type LongTermValues = z.infer<typeof longTermSchema>;
export type RequestInput = z.infer<typeof requestSchema>;

/** Detalhes específicos de cada pedido, já com os rótulos visíveis. */
export function describeRequest(r: RequestInput): Record<string, string> {
  if (r.kind === "com_condutor")
    return {
      [t.withDriver.service]: t.withDriver.services[r.servico].title,
      [t.withDriver.date]: r.data,
      [t.withDriver.time]: r.hora,
      [t.withDriver.origin]: r.origem,
      [t.withDriver.destination]: r.destino,
      [r.servico === "mudancas" ? t.withDriver.volume : t.withDriver.people]: r.quantidade,
    };
  if (r.kind === "longa_duracao")
    return {
      [t.longTerm.category]: t.longTerm.categories[r.categoria],
      [t.longTerm.duration]: t.longTerm.durations[r.duracao],
      [t.longTerm.km]: t.longTerm.kmOptions[r.km],
      [t.longTerm.start]: r.inicio,
      ...(r.empresa ? { [t.longTerm.companyOptional]: r.empresa } : {}),
    };
  return {};
}
