import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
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
  driverQuoteSchema,
  driverServices,
  todayInPortugal,
  type DriverQuoteValues,
  type DriverService,
} from "../schema";
import { useSendRequest } from "../useSendRequest";

const w = t.withDriver;
const services = driverServices.map((value) => ({ value, label: w.services[value].title }));

export function DriverQuoteForm({ service }: { service: DriverService | undefined }) {
  const { send, status } = useSendRequest();
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<DriverQuoteValues>({ resolver: zodResolver(driverQuoteSchema) });
  const moving = watch("servico") === "mudancas";

  useEffect(() => {
    if (service) setValue("servico", service, { shouldValidate: true });
  }, [service, setValue]);

  async function onSubmit(v: DriverQuoteValues) {
    if (await send({ ...v, kind: "com_condutor" })) reset();
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      aria-label={w.formTitle}
      className="grid gap-4 sm:grid-cols-2"
    >
      <SelectField
        id="cc-servico"
        label={w.service}
        options={services}
        error={errors.servico?.message}
        {...register("servico")}
        wrapperClassName="sm:col-span-2"
      />
      <TextField
        id="cc-data"
        label={w.date}
        type="date"
        min={todayInPortugal()}
        error={errors.data?.message}
        {...register("data")}
      />
      <TextField
        id="cc-hora"
        label={w.time}
        type="time"
        error={errors.hora?.message}
        {...register("hora")}
      />
      <TextField
        id="cc-origem"
        label={w.origin}
        placeholder={w.placePlaceholder}
        maxLength={200}
        error={errors.origem?.message}
        {...register("origem")}
      />
      <TextField
        id="cc-destino"
        label={w.destination}
        placeholder={w.placePlaceholder}
        maxLength={200}
        error={errors.destino?.message}
        {...register("destino")}
      />
      <TextField
        id="cc-quantidade"
        label={moving ? w.volume : w.people}
        inputMode={moving ? "text" : "numeric"}
        maxLength={120}
        placeholder={moving ? w.volumePlaceholder : ""}
        error={errors.quantidade?.message}
        {...register("quantidade")}
        wrapperClassName="sm:col-span-2"
      />
      <TextField
        id="cc-nome"
        label={t.forms.name}
        autoComplete="name"
        maxLength={100}
        error={errors.nome?.message}
        {...register("nome")}
        wrapperClassName="sm:col-span-2"
      />
      <TextField
        id="cc-email"
        label={t.forms.email}
        type="email"
        autoComplete="email"
        maxLength={255}
        error={errors.email?.message}
        {...register("email")}
      />
      <TextField
        id="cc-telefone"
        label={t.forms.phone}
        type="tel"
        autoComplete="tel"
        maxLength={20}
        error={errors.telefone?.message}
        {...register("telefone")}
      />
      <TextAreaField
        id="cc-mensagem"
        label={t.forms.notesOptional}
        rows={4}
        maxLength={1000}
        error={errors.mensagem?.message}
        {...register("mensagem")}
        wrapperClassName="sm:col-span-2"
      />
      <Honeypot id="cc-empresa-site" field={register("empresa_site")} />
      <div className="space-y-3 sm:col-span-2">
        <p className="text-xs text-muted-foreground">{t.forms.privacyNote}</p>
        <FormStatus status={status} />
        <Button type="submit" variant="cta" size="lg" disabled={isSubmitting}>
          {isSubmitting ? t.forms.sending : w.submit}
        </Button>
      </div>
    </form>
  );
}
