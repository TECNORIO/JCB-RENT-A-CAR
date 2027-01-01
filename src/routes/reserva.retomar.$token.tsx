import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { t } from "@/i18n";
import { loadDraft } from "@/modules/reservas/booking.functions";
import { bookingSearchSchema } from "@/modules/reservas/search";

// Link de retoma enviado por e-mail: carrega o rascunho e reabre o wizard com o itinerário e a viatura.
export const Route = createFileRoute("/reserva/retomar/$token")({
  loader: async ({ params }) => {
    try {
      return await loadDraft({ data: params.token });
    } catch {
      return null;
    }
  },
  component: Retomar,
});

function Retomar() {
  const draft = Route.useLoaderData();
  const navigate = useNavigate();
  useEffect(() => {
    if (!draft) return;
    sessionStorage.setItem(
      `jcb:rascunho:${draft.draftId}`,
      JSON.stringify({
        step: draft.step,
        protection: draft.protection,
        extras: draft.extras,
        paymentMode: draft.paymentMode,
      }),
    );
    const search = bookingSearchSchema.parse({ ...draft.search, viatura: draft.vehicleId });
    void navigate({
      to: "/reserva",
      replace: true,
      search: { ...search, rascunho: draft.draftId },
    });
  }, [draft, navigate]);
  return (
    <div className="mx-auto max-w-3xl px-4 py-20 text-center">
      <p className="text-lg font-semibold">{draft ? t.draft.resumed : t.draft.expired}</p>
    </div>
  );
}
