import { createFileRoute } from "@tanstack/react-router";
import { LegalSections, PageHero, meta } from "@/components/jcb/PageShell";
import { t } from "@/i18n";

const c = t.legal.contract;

export const Route = createFileRoute("/contrato")({
  head: () => meta(c.title, c.description),
  component: Contrato,
});

function Contrato() {
  return (
    <>
      <PageHero title={c.title} />
      <LegalSections sections={c.sections} />
    </>
  );
}
