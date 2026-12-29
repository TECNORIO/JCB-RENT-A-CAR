import { createFileRoute, Link } from "@tanstack/react-router";
import { BadgeEuro, Clock, MapPinned, ShieldCheck, Star, Truck, KeyRound } from "lucide-react";
import heroCar from "@/assets/hero-car.jpg";
import vanCargo from "@/assets/van-cargo.jpg";
import { BookingWidget } from "@/components/jcb/BookingWidget";
import { JcbBadge, SectionDivider, SectionHeading } from "@/components/jcb/primitives";
import { t } from "@/i18n";
import { PointsRules } from "@/modules/clientes/PointsRules";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: t.home.metaTitle },
      { name: "description", content: t.home.metaDescription },
      { property: "og:title", content: t.home.ogTitle },
      { property: "og:description", content: t.home.ogDescription },
    ],
  }),
  component: Home,
});

const highlights = [
  { icon: BadgeEuro, ...t.home.highlights.price },
  { icon: MapPinned, ...t.home.highlights.delivery },
  { icon: KeyRound, ...t.home.highlights.kiosk },
  { icon: ShieldCheck, ...t.home.highlights.protection },
];

function Home() {
  return (
    <>
      <section className="relative overflow-hidden bg-ink text-ink-foreground">
        <img
          src={heroCar}
          alt=""
          width={1536}
          height={1024}
          className="grayscale-img absolute inset-0 h-full w-full object-cover opacity-50 lg:left-[15%] lg:w-[70%] lg:opacity-70"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/70 to-ink/30" />
        <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-12 lg:grid-cols-[1fr_26rem] lg:py-20">
          <div className="flex flex-col justify-center">
            <JcbBadge className="mb-4 self-start">{t.home.badge}</JcbBadge>
            <h1 className="text-5xl uppercase md:text-7xl">
              {t.home.heroLine1}
              <br />
              <span className="text-brand">{t.home.heroLine2}</span>
            </h1>
            <SectionDivider className="my-6 w-24" />
            <p className="max-w-lg text-lg opacity-90">{t.home.heroText}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild variant="outlineBrand" size="lg">
                <Link to="/frota">{t.common.seeFleet}</Link>
              </Button>
              <Button asChild variant="link" size="lg" className="text-ink-foreground">
                <Link to="/com-condutor">{t.home.withDriverLink}</Link>
              </Button>
            </div>
          </div>
          <div className="lg:sticky lg:top-28 lg:self-start">
            <BookingWidget />
          </div>
        </div>
      </section>

      <section className="bg-background py-16">
        <div className="mx-auto max-w-7xl px-4">
          <SectionHeading eyebrow={t.home.highlightsEyebrow} title={t.home.highlightsTitle} />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {highlights.map(({ icon: I, title, text }) => (
              <div
                key={title}
                className="rounded-[var(--radius-card)] border-l-4 border-brand bg-muted p-5"
              >
                <I className="mb-3 size-8" />
                <h3 className="text-2xl uppercase">{title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-ink py-16 text-ink-foreground">
        <div className="mx-auto max-w-7xl px-4">
          <SectionHeading eyebrow={t.home.promosEyebrow} title={t.home.promosTitle} light />
          <div className="grid gap-4 md:grid-cols-3">
            {t.home.promos.map((p) => (
              <article
                key={p.title}
                className="rounded-[var(--radius-card)] border border-brand p-6"
              >
                <JcbBadge>{p.tag}</JcbBadge>
                <h3 className="mt-4 text-3xl uppercase">{p.title}</h3>
                <p className="mt-2 text-sm opacity-80">{p.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-cream py-16">
        <div className="mx-auto max-w-7xl px-4">
          <SectionHeading eyebrow={t.home.reviewsEyebrow} title={t.home.reviewsTitle} />
          <div className="grid gap-4 md:grid-cols-3">
            {t.home.reviews.map((r) => (
              <figure key={r.name} className="rounded-[var(--radius-card)] bg-card p-6 shadow-sm">
                <div
                  className="mb-3 flex gap-0.5 text-brand-hover"
                  role="img"
                  aria-label={t.home.starsLabel}
                >
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="size-4 fill-current" />
                  ))}
                </div>
                <blockquote className="text-sm">“{r.text}”</blockquote>
                <figcaption className="mt-4 text-sm font-semibold">
                  {r.name} <span className="font-normal text-muted-foreground">· {r.city}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="jcb-pontos" className="bg-brand py-16 text-brand-foreground">
        <div className="mx-auto max-w-7xl px-4">
          <p className="mb-2 text-sm font-semibold uppercase tracking-widest">{t.points.eyebrow}</p>
          <h2 id="jcb-pontos" className="text-4xl uppercase md:text-5xl">
            {t.points.title}
          </h2>
          <p className="mb-8 mt-4 max-w-2xl text-lg">{t.points.intro}</p>
          <PointsRules />
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Button asChild variant="ink" size="lg">
              <Link to="/conta">{t.points.cta}</Link>
            </Button>
            <p className="text-sm font-semibold">{t.points.accountOnly}</p>
          </div>
        </div>
      </section>

      <section className="bg-ink text-ink-foreground">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-16 md:grid-cols-2">
          <div>
            <SectionHeading eyebrow={t.home.businessEyebrow} title={t.home.businessTitle} light />
            <ul className="space-y-2 text-sm opacity-90">
              <li className="flex gap-2">
                <Truck className="size-5 text-brand" />
                {t.home.businessVans}
              </li>
              <li className="flex gap-2">
                <Clock className="size-5 text-brand" />
                {t.home.businessLongTerm}
              </li>
              <li className="flex gap-2">
                <BadgeEuro className="size-5 text-brand" />
                {t.home.businessBilling}
              </li>
            </ul>
            <Button asChild variant="cta" size="lg" className="mt-8">
              <Link to="/empresas">{t.common.requestProposal}</Link>
            </Button>
          </div>
          <img
            src={vanCargo}
            alt={t.home.vanAlt}
            loading="lazy"
            width={1024}
            height={768}
            className="grayscale-img rounded-[var(--radius-card)] border-b-4 border-brand"
          />
        </div>
      </section>
    </>
  );
}
