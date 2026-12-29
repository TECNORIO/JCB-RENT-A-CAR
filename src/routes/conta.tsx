import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHero, meta } from "@/components/jcb/PageShell";
import { SectionHeading } from "@/components/jcb/primitives";
import { Button } from "@/components/ui/button";
import { t } from "@/i18n";
import { PointsRules } from "@/modules/clientes/PointsRules";
import {
  discountForPoints,
  pointsToNextReward,
  REVIEW_POINTS,
  REWARD_EUROS,
} from "@/modules/clientes/points";
import { eur } from "@/modules/reservas/pricing";

export const Route = createFileRoute("/conta")({
  head: () => meta(t.account.title, t.account.metaDescription),
  component: Conta,
});

// Dados de demonstração até existirem contas de cliente.
const movements = [
  { label: t.account.movementRows.clio, points: 110 },
  { label: t.account.movementRows.review, points: REVIEW_POINTS },
  { label: t.account.movementRows.transit, points: 180 },
];
const balance = movements.reduce((sum, m) => sum + m.points, 0);

function Conta() {
  return (
    <>
      <PageHero eyebrow={t.account.eyebrow} title={t.account.title} intro={t.account.intro} />
      <div className="mx-auto max-w-7xl px-4 py-12">
        <p
          role="note"
          className="mb-6 rounded-[var(--radius-card)] border-l-4 border-brand bg-muted p-3 text-sm font-medium"
        >
          {t.account.demoNotice}
        </p>
        <div className="grid gap-6 lg:grid-cols-[22rem_1fr]">
          <section className="rounded-[var(--radius-card)] bg-brand p-6 text-brand-foreground">
            <h2 className="text-xl uppercase">{t.account.balance}</h2>
            <p className="mt-2 font-display text-6xl font-black">
              {t.account.balancePoints(balance)}
            </p>
            <p className="mt-2 font-semibold">
              {t.account.balanceValue(eur(discountForPoints(balance)))}
            </p>
            <p className="mt-1 text-sm">
              {t.account.nextReward(pointsToNextReward(balance), eur(REWARD_EUROS))}
            </p>
          </section>
          <section className="rounded-[var(--radius-card)] border border-border p-6">
            <h2 className="text-xl uppercase">{t.account.movements}</h2>
            <ul className="mt-3 divide-y divide-border text-sm">
              {movements.map((m) => (
                <li key={m.label} className="flex justify-between gap-4 py-3">
                  <span>{m.label}</span>
                  <strong className="shrink-0">+{m.points}</strong>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
      <section className="bg-cream py-16">
        <div className="mx-auto max-w-7xl px-4">
          <SectionHeading eyebrow={t.points.name} title={t.account.howTitle} />
          <PointsRules />
          <p className="mt-6 text-sm font-semibold">{t.points.accountOnly}</p>
          <Button asChild variant="cta" size="lg" className="mt-6">
            <Link to="/reserva">{t.common.makeBooking}</Link>
          </Button>
        </div>
      </section>
    </>
  );
}
