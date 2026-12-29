import { createFileRoute } from "@tanstack/react-router";
import { FeatureGrid, PageHero, meta } from "@/components/jcb/PageShell";
import { JcbBadge, SectionHeading } from "@/components/jcb/primitives";
import { Button } from "@/components/ui/button";
import { longTermPlans } from "@/data/long-term";
import { t } from "@/i18n";
import { LongTermForm } from "@/modules/pedidos/components/LongTermForm";
import { eur } from "@/modules/reservas/pricing";

const l = t.longTerm;

export const Route = createFileRoute("/longa-duracao")({
  head: () => meta(l.title, l.description),
  component: LongaDuracao,
});

// Agrupa sempre os milhares ("1 500"), o que o formato pt-PT só faz a partir de 10 000.
const km = (n: number) => String(n).replace(/\B(?=(\d{3})+$)/g, " ");

function PlanPrice({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-baseline justify-between gap-2 border-t border-border py-2">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="font-display text-2xl font-extrabold">
        {eur(value)}
        <span className="font-sans text-xs font-normal text-muted-foreground">{l.perMonth}</span>
      </dd>
    </div>
  );
}

function LongaDuracao() {
  return (
    <>
      <PageHero eyebrow={l.eyebrow} title={l.heroTitle} intro={l.intro} />
      <section className="mx-auto max-w-7xl px-4 py-16">
        <SectionHeading eyebrow={l.modesEyebrow} title={l.modesTitle} />
        <div className="grid gap-4 md:grid-cols-2">
          {l.modes.map((m) => (
            <article
              key={m.title}
              className="rounded-[var(--radius-card)] border-l-4 border-brand bg-muted p-6"
            >
              <JcbBadge>{m.period}</JcbBadge>
              <h3 className="mt-3 text-3xl uppercase">{m.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{m.text}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="bg-cream py-16">
        <div className="mx-auto max-w-7xl px-4">
          <SectionHeading eyebrow={l.plansEyebrow} title={l.plansTitle} />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {longTermPlans.map((p) => (
              <article
                key={p.id}
                className="rounded-[var(--radius-card)] border border-border border-l-4 border-l-brand bg-card p-5"
              >
                <h3 className="text-2xl uppercase">{l.categories[p.id]}</h3>
                <p className="mb-4 mt-1 text-sm font-semibold">{l.kmIncluded(km(p.kmPerMonth))}</p>
                <dl>
                  <PlanPrice label={l.monthly} value={p.monthly} />
                  <PlanPrice label={l.renting} value={p.renting} />
                </dl>
              </article>
            ))}
          </div>
          <p className="mt-4 text-sm text-muted-foreground">{l.plansNote}</p>
          <Button asChild variant="cta" size="lg" className="mt-6">
            <a href="#proposta">{l.submit}</a>
          </Button>
        </div>
      </section>
      <section className="bg-ink py-16 text-ink-foreground">
        <div className="mx-auto max-w-7xl px-4">
          <SectionHeading eyebrow={l.renewalEyebrow} title={l.renewalTitle} light />
          <p className="mb-6 max-w-2xl text-lg opacity-90">{l.renewalText}</p>
          <ol className="grid gap-4 md:grid-cols-3">
            {l.renewalSteps.map((s, i) => (
              <li key={s.title} className="rounded-[var(--radius-card)] border border-brand p-6">
                <span className="font-display text-4xl font-black text-brand">{i + 1}</span>
                <h3 className="mt-2 text-2xl uppercase">{s.title}</h3>
                <p className="mt-1 text-sm opacity-80">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <section className="pt-16">
        <div className="mx-auto max-w-7xl px-4">
          <h2 className="text-4xl uppercase">{l.benefitsTitle}</h2>
        </div>
        <FeatureGrid items={l.benefits} />
      </section>
      <section id="proposta" className="scroll-mt-32 bg-cream py-16">
        <div className="mx-auto max-w-3xl px-4">
          <SectionHeading eyebrow={l.formEyebrow} title={l.formTitle} />
          <p className="mb-6 text-muted-foreground">{l.formIntro}</p>
          <LongTermForm />
        </div>
      </section>
    </>
  );
}
