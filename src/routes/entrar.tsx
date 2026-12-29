import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHero, meta } from "@/components/jcb/PageShell";
import { t } from "@/i18n";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/entrar")({
  head: () => meta(t.signIn.title, t.signIn.description),
  component: Entrar,
});

function Entrar() {
  return (
    <>
      <PageHero title={t.signIn.title} intro={t.signIn.intro} />
      <div className="mx-auto max-w-md px-4 py-12 text-center">
        <Button asChild variant="cta" size="lg">
          <Link to="/reserva">{t.common.makeBooking}</Link>
        </Button>
        <Link
          to="/conta"
          className="mt-6 block text-sm font-semibold underline decoration-brand decoration-2 underline-offset-4"
        >
          {t.signIn.seePoints}
        </Link>
      </div>
    </>
  );
}
