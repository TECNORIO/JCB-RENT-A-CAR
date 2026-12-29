import { createFileRoute } from "@tanstack/react-router";
import { CalendarHeart, CalendarRange, Check, Plane, Truck } from "lucide-react";
import { useRef, useState } from "react";
import { PageHero, meta } from "@/components/jcb/PageShell";
import { SectionDivider, SectionHeading } from "@/components/jcb/primitives";
import { Button } from "@/components/ui/button";
import { t } from "@/i18n";
import { DriverQuoteForm } from "@/modules/pedidos/components/DriverQuoteForm";
import { driverServices, type DriverService } from "@/modules/pedidos/schema";

const w = t.withDriver;

export const Route = createFileRoute("/com-condutor")({
  head: () => meta(w.title, w.description),
  component: ComCondutor,
});

const icons = {
  transfers: Plane,
  eventos: CalendarHeart,
  longa_duracao: CalendarRange,
  mudancas: Truck,
};

function ComCondutor() {
  const [service, setService] = useState<DriverService>();
  const formRef = useRef<HTMLElement>(null);

  function choose(s: DriverService) {
    setService(s);
    formRef.current?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <>
      <PageHero eyebrow={w.eyebrow} title={w.heroTitle} intro={w.description} />
      <section className="mx-auto max-w-7xl px-4 py-16">
        <SectionHeading eyebrow={w.servicesEyebrow} title={w.servicesTitle} />
        <div className="grid gap-4 md:grid-cols-2">
          {driverServices.map((id) => {
            const I = icons[id];
            const s = w.services[id];
            return (
              <article
                key={id}
                className="flex flex-col rounded-[var(--radius-card)] border-l-4 border-brand bg-muted p-6"
              >
                <I className="mb-3 size-9" aria-hidden="true" />
                <h3 className="text-3xl uppercase">{s.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{s.text}</p>
                <ul className="mb-5 mt-3 space-y-1 text-sm font-medium">
                  {s.details.map((d) => (
                    <li key={d} className="flex gap-2">
                      <Check className="size-4 shrink-0" aria-hidden="true" />
                      {d}
                    </li>
                  ))}
                </ul>
                <Button
                  variant="cta"
                  className="mt-auto self-start"
                  aria-label={`${w.requestQuote}: ${s.title}`}
                  onClick={() => choose(id)}
                >
                  {w.requestQuote}
                </Button>
              </article>
            );
          })}
        </div>
      </section>
      <section className="bg-ink py-12 text-ink-foreground">
        <div className="mx-auto max-w-7xl px-4">
          <h2 className="text-4xl uppercase">{w.ratesTitle}</h2>
          <SectionDivider className="my-4" />
          <p className="max-w-2xl opacity-90">{w.ratesText}</p>
        </div>
      </section>
      <section ref={formRef} className="scroll-mt-32 py-16">
        <div className="mx-auto max-w-3xl px-4">
          <SectionHeading eyebrow={w.formEyebrow} title={w.formTitle} />
          <p className="mb-6 text-muted-foreground">{w.formIntro}</p>
          <DriverQuoteForm service={service} />
        </div>
      </section>
    </>
  );
}
