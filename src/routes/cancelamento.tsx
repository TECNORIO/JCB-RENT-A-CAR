import { createFileRoute } from "@tanstack/react-router";
import { LegalSections, PageHero, meta } from "@/components/jcb/PageShell";
import { t } from "@/i18n";

const c = t.legal.cancellation;

export const Route = createFileRoute("/cancelamento")({
  head: () => meta(c.title, c.description),
  component: Cancelamento,
});

function Cancelamento() {
  return (
    <>
      <PageHero title={c.title} />
      <LegalSections sections={c.sections} />
    </>
  );
}
