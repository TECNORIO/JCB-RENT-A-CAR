import { zodResolver } from "@hookform/resolvers/zod";
import { createFileRoute } from "@tanstack/react-router";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { FormStatus, Honeypot, TextAreaField, TextField } from "@/components/jcb/form-fields";
import { PageHero, meta } from "@/components/jcb/PageShell";
import { Button } from "@/components/ui/button";
import { company, telHref } from "@/data/company";
import { t } from "@/i18n";
import { contactSchema, type ContactValues } from "@/modules/pedidos/schema";
import { useSendRequest } from "@/modules/pedidos/useSendRequest";

const c = t.contact;

export const Route = createFileRoute("/contacto")({
  validateSearch: z.object({ assunto: z.enum(["sugestao", "geral"]).optional() }),
  head: () => meta(c.title, c.metaDescription),
  component: Contacto,
});

function Contacto() {
  const { assunto } = Route.useSearch();
  const { send, status } = useSendRequest();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { mensagem: assunto === "sugestao" ? c.suggestionPrefill : "" },
  });

  async function onSubmit(v: ContactValues) {
    if (await send({ ...v, kind: "contacto" })) reset();
  }

  return (
    <>
      <PageHero
        eyebrow={c.title}
        title={assunto === "sugestao" ? c.suggestionTitle : c.talkToUs}
        intro={c.intro}
      />
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 lg:grid-cols-2">
        <form
          noValidate
          onSubmit={handleSubmit(onSubmit)}
          aria-label={c.title}
          className="space-y-4"
        >
          <TextField
            id="ct-nome"
            label={t.forms.name}
            autoComplete="name"
            maxLength={100}
            error={errors.nome?.message}
            {...register("nome")}
          />
          <TextField
            id="ct-email"
            label={t.forms.email}
            type="email"
            autoComplete="email"
            maxLength={255}
            error={errors.email?.message}
            {...register("email")}
          />
          <TextField
            id="ct-telefone"
            label={t.forms.phoneOptional}
            type="tel"
            autoComplete="tel"
            maxLength={20}
            error={errors.telefone?.message}
            {...register("telefone")}
          />
          <Honeypot id="ct-empresa" field={register("empresa_site")} />
          <TextAreaField
            id="ct-msg"
            label={t.forms.message}
            rows={6}
            maxLength={1000}
            error={errors.mensagem?.message}
            {...register("mensagem")}
          />
          <p className="text-xs text-muted-foreground">{t.forms.privacyNote}</p>
          <FormStatus status={status} />
          <Button type="submit" variant="cta" size="lg" disabled={isSubmitting}>
            {isSubmitting ? t.forms.sending : c.submit}
          </Button>
          <p className="text-sm text-muted-foreground">
            {c.emailAlternative}
            <a
              href={`mailto:${company.email}`}
              className="font-semibold text-foreground underline decoration-brand decoration-2 underline-offset-4"
            >
              {company.email}
            </a>
            .
          </p>
        </form>
        <div className="space-y-4">
          <div className="rounded-[var(--radius-card)] border-l-4 border-brand bg-muted p-5 text-sm">
            <p className="flex gap-2 font-semibold">
              <MapPin className="size-4 shrink-0" />
              {company.address}
            </p>
            <ul className="mt-3 space-y-1">
              {company.phones.map((p) => (
                <li key={p}>
                  <a href={telHref(p)} className="flex gap-2 hover:underline">
                    <Phone className="size-4" />
                    {p}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href={company.whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  className="flex gap-2 hover:underline"
                >
                  <MessageCircle className="size-4" />
                  WhatsApp {company.whatsappNumber}
                </a>
              </li>
              <li>
                <a href={`mailto:${company.email}`} className="flex gap-2 hover:underline">
                  <Mail className="size-4" />
                  {company.email}
                </a>
              </li>
            </ul>
          </div>
          <iframe
            title={c.mapTitle}
            src={company.mapEmbedSrc}
            className="grayscale-img h-80 w-full rounded-[var(--radius-card)] border-b-4 border-brand"
            loading="lazy"
          />
        </div>
      </div>
    </>
  );
}
