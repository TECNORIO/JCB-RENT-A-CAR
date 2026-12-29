import { createFileRoute, Link } from "@tanstack/react-router";
import { FeatureGrid, PageHero, meta } from "@/components/jcb/PageShell";
import { t } from "@/i18n";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/empresas")({
  head: () => meta(t.business.title, t.business.description),
  component: Empresas,
});

function Empresas() {
  return (
    <>
      <PageHero
        eyebrow={t.business.title}
        title={t.business.heroTitle}
        intro={t.business.description}
      />
      <FeatureGrid items={t.business.items} />
      <div className="mx-auto max-w-7xl px-4 pb-16">
        <Button asChild variant="cta" size="lg">
          <Link to="/contacto">{t.common.requestProposal}</Link>
        </Button>
      </div>
    </>
  );
}
