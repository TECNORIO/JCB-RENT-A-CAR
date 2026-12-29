import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
  FormStatus,
  Honeypot,
  SelectField,
  TextAreaField,
  TextField,
} from "@/components/jcb/form-fields";
import { Button } from "@/components/ui/button";
import { t } from "@/i18n";
import {
  durations,
  kmOptions,
  longTermCategories,
  longTermSchema,
  todayInPortugal,
  type LongTermValues,
} from "../schema";
import { useSendRequest } from "../useSendRequest";

const l = t.longTerm;

export function LongTermForm() {
  const { send, status } = useSendRequest();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<LongTermValues>({ resolver: zodResolver(longTermSchema) });

  async function onSubmit(v: LongTermValues) {
    if (await send({ ...v, kind: "longa_duracao" })) reset();
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      aria-label={l.formTitle}
      className="grid gap-4 sm:grid-cols-2"
    >
      <SelectField
        id="ld-categoria"
        label={l.category}
        options={longTermCategories.map((v) => ({ value: v, label: l.categories[v] }))}
        error={errors.categoria?.message}
        {...register("categoria")}
      />
      <SelectField
        id="ld-duracao"
        label={l.duration}
        options={durations.map((v) => ({ value: v, label: l.durations[v] }))}
        error={errors.duracao?.message}
        {...register("duracao")}
      />
      <SelectField
        id="ld-km"
        label={l.km}
        options={kmOptions.map((v) => ({ value: v, label: l.kmOptions[v] }))}
        error={errors.km?.message}
        {...register("km")}
      />
      <TextField
        id="ld-inicio"
        label={l.start}
        type="date"
        min={todayInPortugal()}
        error={errors.inicio?.message}
        {...register("inicio")}
      />
      <TextField
        id="ld-nome"
        label={t.forms.name}
        autoComplete="name"
        maxLength={100}
        error={errors.nome?.message}
        {...register("nome")}
      />
      <TextField
        id="ld-empresa"
        label={l.companyOptional}
        autoComplete="organization"
        maxLength={150}
        error={errors.empresa?.message}
        {...register("empresa")}
      />
      <TextField
        id="ld-email"
        label={t.forms.email}
        type="email"
        autoComplete="email"
        maxLength={255}
        error={errors.email?.message}
        {...register("email")}
      />
      <TextField
        id="ld-telefone"
        label={t.forms.phone}
        type="tel"
        autoComplete="tel"
        maxLength={20}
        error={errors.telefone?.message}
        {...register("telefone")}
      />
      <TextAreaField
        id="ld-mensagem"
        label={t.forms.notesOptional}
        rows={4}
        maxLength={1000}
        error={errors.mensagem?.message}
        {...register("mensagem")}
        wrapperClassName="sm:col-span-2"
      />
      <Honeypot id="ld-empresa-site" field={register("empresa_site")} />
      <div className="space-y-3 sm:col-span-2">
        <p className="text-xs text-muted-foreground">{t.forms.privacyNote}</p>
        <FormStatus status={status} />
        <Button type="submit" variant="cta" size="lg" disabled={isSubmitting}>
          {isSubmitting ? t.forms.sending : l.submit}
        </Button>
      </div>
    </form>
  );
}
