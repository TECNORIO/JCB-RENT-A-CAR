import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Check } from "lucide-react";
import { vehicleQuery } from "@/modules/frota/queries";
import { eur, extras } from "@/modules/reservas/pricing";
import { JcbBadge, SectionDivider } from "@/components/jcb/primitives";
import { Button } from "@/components/ui/button";
import { t } from "@/i18n";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/frota/$id")({
  loader: async ({ context, params }) => {
    const v = await context.queryClient.ensureQueryData(vehicleQuery(params.id));
    if (!v) throw notFound();
    return v;
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: t.vehiclePage.metaTitle(loaderData.name) },
          {
            name: "description",
            content: t.vehiclePage.metaDescription(loaderData.name, loaderData.pricePerDay),
          },
          { property: "og:title", content: t.common.pageTitle(loaderData.name) },
          {
            property: "og:description",
            content: t.vehiclePage.ogDescription(loaderData.group, loaderData.pricePerDay),
          },
        ]
      : [{ title: t.vehiclePage.unavailableTitle }, { name: "robots", content: "noindex" }],
  }),
  notFoundComponent: () => (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <h1 className="text-4xl uppercase">{t.vehiclePage.notFound}</h1>
      <Button asChild variant="cta" className="mt-6">
        <Link to="/frota">{t.common.seeFleet}</Link>
      </Button>
    </div>
  ),
  component: VehiclePage,
});

function VehiclePage() {
  const { id } = Route.useParams();
  const { data: v } = useSuspenseQuery(vehicleQuery(id));
  const [img, setImg] = useState(0);
  if (!v) return null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <Link
        to="/frota"
        className="text-sm font-semibold underline decoration-brand decoration-2 underline-offset-4"
      >
        {t.vehiclePage.back}
      </Link>
      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        <div>
          <img
            src={v.images[img]}
            alt={v.name}
            width={1024}
            height={768}
            className="grayscale-img aspect-[4/3] w-full rounded-[var(--radius-card)] border-b-4 border-brand object-cover"
          />
          <div className="mt-3 flex gap-3">
            {v.images.map((src, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setImg(i)}
                aria-label={t.vehiclePage.image(i + 1)}
                className={cn(
                  "w-24 overflow-hidden rounded-[var(--radius-card)] border-2",
                  i === img ? "border-brand" : "border-transparent",
                )}
              >
                <img
                  src={src}
                  alt=""
                  loading="lazy"
                  className="grayscale-img aspect-[4/3] object-cover"
                />
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            {v.group}
          </p>
          <h1 className="text-5xl uppercase">{v.name}</h1>
          <div className="mt-2 flex gap-2">
            {v.popular && <JcbBadge>{t.common.mostPopular}</JcbBadge>}
            <span
              className={cn(
                "text-sm font-semibold",
                v.available ? "text-available" : "text-unavailable",
              )}
            >
              {v.available ? `● ${t.vehicle.available}` : `● ${t.vehicle.unavailable}`}
            </span>
          </div>
          <SectionDivider className="my-6" />
          <dl className="grid grid-cols-2 gap-3">
            {[
              [t.vehiclePage.basePrice, `${eur(v.pricePerDay)}${t.common.perDay}`],
              [t.vehiclePage.baseDeductible, eur(v.deductible)],
              [t.vehiclePage.deposit, eur(v.deposit)],
              [t.vehiclePage.minAge, t.common.years(v.minAge)],
              [t.vehiclePage.seatsDoors, `${v.seats} / ${v.doors}`],
              [
                t.fleet.transmission,
                v.transmission === "manual" ? t.vehicle.manual : t.vehicle.automatic,
              ],
              [t.vehiclePage.fuel, v.fuel],
              [t.vehiclePage.luggage, v.luggage],
            ].map(([k, val]) => (
              <div key={k} className="rounded-[var(--radius-card)] bg-muted p-3">
                <dt className="text-xs uppercase tracking-wider text-muted-foreground">{k}</dt>
                <dd className="font-semibold">{val}</dd>
              </div>
            ))}
          </dl>
          <h2 className="mt-8 text-2xl uppercase">{t.vehiclePage.features}</h2>
          <ul className="mt-2 grid grid-cols-2 gap-1 text-sm">
            {v.features.map((f) => (
              <li key={f} className="flex gap-2">
                <Check className="size-4 text-available" />
                {f}
              </li>
            ))}
          </ul>
          <h2 className="mt-8 text-2xl uppercase">{t.vehiclePage.extras}</h2>
          <ul className="mt-2 space-y-1 text-sm">
            {extras.map((e) => (
              <li key={e.id} className="flex justify-between border-b border-border py-1">
                <span>{e.name}</span>
                <span className="text-muted-foreground">
                  {eur(e.perDay)}
                  {t.common.perDay}
                </span>
              </li>
            ))}
          </ul>
          <Button
            asChild
            variant="cta"
            size="lg"
            className="mt-8 w-full sm:w-auto"
            disabled={!v.available}
          >
            <Link to="/reserva" search={{ tipo: v.type, viatura: v.id }}>
              {t.vehiclePage.book}
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
