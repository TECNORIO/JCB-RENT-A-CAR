import { createFileRoute } from "@tanstack/react-router";
import { LegalSections, PageHero, meta } from "@/components/jcb/PageShell";
import { YOUNG_DRIVER_FEE_MAX, YOUNG_DRIVER_FEE_PER_DAY } from "@/modules/reservas/rules";
import { t } from "@/i18n";

const c = t.legal.terms;

export const Route = createFileRoute("/termos")({
  head: () => meta(c.title, c.description),
  component: Termos,
});

function Termos() {
  return (
    <>
      <PageHero title={c.title} />
      <LegalSections sections={c.sections(YOUNG_DRIVER_FEE_PER_DAY, YOUNG_DRIVER_FEE_MAX)} />
    </>
  );
}
