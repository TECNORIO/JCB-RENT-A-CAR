import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import type { CustomerDetails } from "@/modules/clientes/types";
import { t } from "@/i18n";
import type { DocumentKind, OcrFields } from "@/integrations/ocr/types";
import { DocumentUploader } from "./DocumentUploader";
import { ageAt, MIN_DRIVER_AGE, MIN_LICENCE_YEARS } from "../rules";
import { cn } from "@/lib/utils";

function validNif(nif: string) {
  if (!/^\d{9}$/.test(nif)) return false;
  const sum = nif
    .slice(0, 8)
    .split("")
    .reduce((s, d, i) => s + Number(d) * (9 - i), 0);
  const check = 11 - (sum % 11);
  return Number(nif[8]) === (check >= 10 ? 0 : check);
}

export const customerSchema = z.object({
  nome: z.string().trim().min(3, t.customer.errors.nome).max(120),
  email: z.string().trim().email(t.customer.errors.email).max(255),
  telemovel: z
    .string()
    .trim()
    .regex(/^(\+351\s?)?9\d{8}$/, t.customer.errors.telemovel),
  dataNascimento: z.string().min(1, t.customer.errors.dataNascimento),
  documentoId: z.string().trim().min(5, t.customer.errors.documentoId).max(30),
  cartaConducao: z.string().trim().min(5, t.customer.errors.cartaConducao).max(30),
  morada: z.string().trim().min(5, t.customer.errors.morada).max(200),
  moradaFaturacao: z.string().trim().max(200),
  nif: z.string().trim().refine(validNif, t.customer.errors.nif),
  termos: z.literal(true, { errorMap: () => ({ message: t.customer.errors.termos }) }),
});
/** Confirma as idades mínimas na data de levantamento. */
export const customerSchemaFor = (pickup: Date, vehicleMinAge: number) =>
  customerSchema.superRefine((c, ctx) => {
    const age = ageAt(c.dataNascimento, pickup);
    if (age >= Math.max(MIN_DRIVER_AGE, vehicleMinAge)) return;
    ctx.addIssue({
      code: "custom",
      path: ["dataNascimento"],
      message:
        age < MIN_DRIVER_AGE
          ? t.rules.minAge(MIN_DRIVER_AGE)
          : t.customer.errors.vehicleMinAge(vehicleMinAge),
    });
  });
type FormValues = z.infer<typeof customerSchema>;

const fields: {
  name: keyof CustomerDetails;
  label: string;
  type?: string;
  full?: boolean;
  autoComplete?: string;
}[] = [
  { name: "nome", label: t.customer.nome, full: true, autoComplete: "name" },
  { name: "email", label: t.customer.email, type: "email", autoComplete: "email" },
  { name: "telemovel", label: t.customer.telemovel, type: "tel", autoComplete: "tel" },
  { name: "dataNascimento", label: t.customer.dataNascimento, type: "date", autoComplete: "bday" },
  { name: "nif", label: t.customer.nif },
  { name: "documentoId", label: t.customer.documentoId },
  { name: "cartaConducao", label: t.customer.cartaConducao },
  { name: "morada", label: t.customer.morada, full: true, autoComplete: "street-address" },
  { name: "moradaFaturacao", label: t.customer.moradaFaturacao, full: true },
];

export function CustomerForm({
  pickup,
  vehicleMinAge,
  defaultValues,
  onSubmit,
  draftId,
}: {
  pickup: Date;
  vehicleMinAge: number;
  defaultValues?: Partial<CustomerDetails> | undefined;
  onSubmit: (c: CustomerDetails) => void;
  draftId?: string | undefined;
}) {
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(customerSchemaFor(pickup, vehicleMinAge)),
    defaultValues: defaultValues as Partial<FormValues>,
  });

  // Pré-preenchimento a partir do OCR: só campos vazios, nunca sobrepõe o que o cliente escreveu.
  function applyOcr(kind: DocumentKind, f: OcrFields) {
    const set = (name: keyof FormValues, v: string | undefined) => {
      if (!v) return;
      const el = document.getElementById(`c-${name}`) as HTMLInputElement | null;
      if (el && el.value) return;
      setValue(name, v, { shouldDirty: true, shouldValidate: false });
    };
    set("nome", f.fullName);
    set("dataNascimento", f.birthDate);
    if (kind === "carta") set("cartaConducao", f.licenceNumber);
    else set("documentoId", f.documentNumber);
    set("morada", f.address);
    set("nif", f.nif);
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit(({ termos: _t, ...c }) =>
        onSubmit({ ...c, moradaFaturacao: c.moradaFaturacao || c.morada }),
      )}
      className="space-y-4"
    >
      <DocumentUploader draftId={draftId} pickup={pickup} onFields={applyOcr} />
      <div className="grid gap-4 sm:grid-cols-2">
        {fields.map((f) => (
          <div key={f.name} className={cn(f.full && "sm:col-span-2")}>
            <label
              htmlFor={`c-${f.name}`}
              className="mb-1 block text-xs font-semibold uppercase tracking-wider text-muted-foreground"
            >
              {f.label}
            </label>
            <input
              id={`c-${f.name}`}
              type={f.type ?? "text"}
              autoComplete={f.autoComplete}
              {...register(f.name)}
              aria-invalid={!!errors[f.name]}
              className="h-11 w-full rounded-[var(--radius-card)] border border-input bg-muted px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring aria-[invalid=true]:border-destructive"
            />
            {errors[f.name] && (
              <p className="mt-1 text-xs font-medium text-destructive">{errors[f.name]?.message}</p>
            )}
          </div>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">
        {t.widget.licenceNotice(MIN_LICENCE_YEARS)} {t.customer.documentsNote}
      </p>
      <label className="flex items-start gap-2 text-sm">
        <input
          type="checkbox"
          {...register("termos")}
          className="mt-0.5 size-4 accent-[var(--ink)]"
        />
        <span>
          {t.customer.acceptBefore}
          <a href="/termos" target="_blank" className="underline">
            {t.footer.terms}
          </a>
          {t.customer.acceptMiddle}
          <a href="/cancelamento" target="_blank" className="underline">
            {t.footer.cancellation}
          </a>
          {t.customer.acceptAnd}
          <a href="/privacidade" target="_blank" className="underline">
            {t.footer.privacy}
          </a>
          {t.customer.acceptEnd}
        </span>
      </label>
      {errors.termos && (
        <p className="text-xs font-medium text-destructive">{errors.termos.message}</p>
      )}
      <Button type="submit" variant="cta" size="lg">
        {t.customer.submit}
      </Button>
    </form>
  );
}
