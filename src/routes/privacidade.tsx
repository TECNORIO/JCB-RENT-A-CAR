import { createFileRoute } from "@tanstack/react-router";
import { LegalSections, PageHero, meta } from "@/components/jcb/PageShell";
import { company } from "@/data/company";
import { t } from "@/i18n";

const c = t.legal.privacy;

export const Route = createFileRoute("/privacidade")({
  head: () => meta(c.title, c.description),
  component: Privacidade,
});

function Privacidade() {
  return (
    <>
      <PageHero title={c.title} />
      <LegalSections sections={c.sections(company.legalName, company.address, company.email)} />
    </>
  );
}
