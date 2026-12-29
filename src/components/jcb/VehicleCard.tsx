import { Link } from "@tanstack/react-router";
import { Fuel, Settings2, Users, Briefcase } from "lucide-react";
import type { Vehicle } from "@/data/fleet";
import { t } from "@/i18n";
import { eur } from "@/modules/reservas/pricing";
import { JcbBadge } from "./primitives";
import type { ReactNode } from "react";

export function VehicleCard({
  vehicle,
  action,
  priceLabel,
}: {
  vehicle: Vehicle;
  action?: ReactNode;
  priceLabel?: ReactNode;
}) {
  return (
    <article className="flex flex-col overflow-hidden rounded-[var(--radius-card)] border border-border border-l-4 border-l-brand bg-card">
      <div className="relative bg-muted">
        <img
          src={vehicle.images[0]}
          alt={vehicle.name}
          loading="lazy"
          width={1024}
          height={768}
          className="grayscale-img aspect-[4/3] w-full object-cover"
        />
        {vehicle.popular && (
          <JcbBadge className="absolute left-3 top-3">{t.common.mostPopular}</JcbBadge>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {vehicle.group}
          </p>
          <h3 className="text-2xl uppercase">
            <Link
              to="/frota/$id"
              params={{ id: vehicle.id }}
              className="hover:underline decoration-brand decoration-2"
            >
              {vehicle.name}
            </Link>
          </h3>
        </div>
        <ul className="grid grid-cols-2 gap-x-3 gap-y-1 text-sm text-muted-foreground">
          <li className="flex items-center gap-1.5">
            <Users className="size-4" />
            {t.vehicle.seats(vehicle.seats)}
          </li>
          <li className="flex items-center gap-1.5">
            <Settings2 className="size-4" />
            {vehicle.transmission === "manual" ? t.vehicle.manual : t.vehicle.automatic}
          </li>
          <li className="flex items-center gap-1.5">
            <Fuel className="size-4" />
            {vehicle.fuel}
          </li>
          <li className="flex items-center gap-1.5">
            <Briefcase className="size-4" />
            {vehicle.luggage}
          </li>
        </ul>
        <div className="flex items-center gap-2 text-sm">
          <span
            className={
              vehicle.available
                ? "size-2.5 rounded-full bg-available"
                : "size-2.5 rounded-full bg-unavailable"
            }
          />
          <span
            className={
              vehicle.available ? "font-medium text-available" : "font-medium text-unavailable"
            }
          >
            {vehicle.available ? t.vehicle.available : t.vehicle.unavailable}
          </span>
          <span className="ml-auto text-muted-foreground">
            {t.vehicle.minAgeShort(vehicle.minAge)}
          </span>
        </div>
        <div className="mt-auto flex items-end justify-between gap-3 border-t border-border pt-3">
          {priceLabel ?? (
            <div>
              <p className="text-xs text-muted-foreground">{t.vehicle.from}</p>
              <p className="font-display text-3xl font-extrabold">
                {eur(vehicle.pricePerDay)}
                <span className="text-sm font-sans font-normal text-muted-foreground">
                  {t.common.perDay}
                </span>
              </p>
            </div>
          )}
          {action}
        </div>
      </div>
    </article>
  );
}
