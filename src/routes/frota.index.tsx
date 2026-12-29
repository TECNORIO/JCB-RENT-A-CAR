import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { z } from "zod";
import { fleetQuery } from "@/modules/frota/queries";
import { VehicleCard } from "@/components/jcb/VehicleCard";
import { SectionHeading } from "@/components/jcb/primitives";
import { Button } from "@/components/ui/button";
import { t } from "@/i18n";
import { cn } from "@/lib/utils";

const searchSchema = z.object({
  categoria: z.enum(["carros", "carrinhas", "outros"]).optional(),
  tipo: z.enum(["comercial", "ligeiro"]).optional(),
  transmissao: z.enum(["manual", "automatica"]).optional(),
  lugares: z.coerce.number().int().optional(),
});

export const Route = createFileRoute("/frota/")({
  validateSearch: searchSchema,
  loader: ({ context }) => context.queryClient.ensureQueryData(fleetQuery()),
  head: () => ({
    meta: [
      { title: t.fleet.metaTitle },
      { name: "description", content: t.fleet.metaDescription },
      { property: "og:title", content: t.fleet.ogTitle },
      { property: "og:description", content: t.fleet.ogDescription },
    ],
  }),
  component: FleetPage,
});

type Filters = z.infer<typeof searchSchema>;

function Chip<K extends keyof Filters>({
  k,
  value,
  label,
  current,
}: {
  k: K;
  value: Filters[K];
  label: string;
  current: Filters;
}) {
  const active = current[k] === value;
  return (
    <Link
      to="/frota"
      search={(prev) => ({ ...prev, [k]: active ? undefined : value })}
      className={cn(
        "rounded-[var(--radius-btn)] border-2 px-3 py-1.5 text-sm font-semibold",
        active ? "border-brand bg-ink text-brand" : "border-border bg-muted hover:border-brand",
      )}
    >
      {label}
    </Link>
  );
}

function FleetPage() {
  const filters = Route.useSearch();
  const { data } = useSuspenseQuery(fleetQuery());
  const list = data.filter(
    (v) =>
      (!filters.categoria || v.category === filters.categoria) &&
      (!filters.tipo || v.type === filters.tipo) &&
      (!filters.transmissao || v.transmission === filters.transmissao) &&
      (!filters.lugares || v.seats >= filters.lugares),
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <SectionHeading eyebrow={t.fleet.eyebrow} title={t.fleet.title} />
      <div className="mb-8 space-y-3 rounded-[var(--radius-card)] bg-muted/60 p-4">
        <FilterRow label={t.fleet.type}>
          <Chip k="tipo" value="comercial" label={t.widget.commercial} current={filters} />
          <Chip k="tipo" value="ligeiro" label={t.widget.passenger} current={filters} />
        </FilterRow>
        <FilterRow label={t.fleet.category}>
          <Chip k="categoria" value="carros" label={t.header.cars} current={filters} />
          <Chip k="categoria" value="carrinhas" label={t.header.vans} current={filters} />
          <Chip k="categoria" value="outros" label={t.header.others} current={filters} />
        </FilterRow>
        <FilterRow label={t.fleet.transmission}>
          <Chip k="transmissao" value="manual" label={t.vehicle.manual} current={filters} />
          <Chip k="transmissao" value="automatica" label={t.vehicle.automatic} current={filters} />
        </FilterRow>
        <FilterRow label={t.fleet.seats}>
          <Chip k="lugares" value={2} label="2+" current={filters} />
          <Chip k="lugares" value={5} label="5+" current={filters} />
          <Chip k="lugares" value={7} label="7+" current={filters} />
        </FilterRow>
      </div>
      <p className="mb-4 text-sm text-muted-foreground">{t.fleet.count(list.length)}</p>
      {list.length === 0 ? (
        <div className="rounded-[var(--radius-card)] bg-muted p-8 text-center">
          <p className="mb-4">{t.fleet.empty}</p>
          <Button asChild variant="ink">
            <Link to="/frota">{t.fleet.clear}</Link>
          </Button>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((v) => (
            <VehicleCard
              key={v.id}
              vehicle={v}
              action={
                <Button asChild variant="cta" size="sm">
                  <Link to="/frota/$id" params={{ id: v.id }}>
                    {t.fleet.details}
                  </Link>
                </Button>
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}

function FilterRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="w-28 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </span>
      {children}
    </div>
  );
}
