import { cn } from "@/lib/utils";
import { t } from "@/i18n";
import { Check } from "lucide-react";
import type { ReactNode } from "react";

export function SectionDivider({ className }: { className?: string }) {
  return <div role="presentation" className={cn("h-[3px] w-16 bg-brand", className)} />;
}

export function JcbBadge({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-[var(--radius-card)] bg-brand px-2 py-0.5 text-xs font-bold uppercase tracking-wide text-brand-foreground",
        className,
      )}
    >
      {children}
    </span>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  light,
}: {
  eyebrow?: string;
  title: string;
  light?: boolean;
}) {
  return (
    <div className="mb-8">
      {eyebrow && (
        <p
          className={cn(
            "mb-2 text-sm font-semibold uppercase tracking-widest",
            light ? "text-brand" : "text-muted-foreground",
          )}
        >
          {eyebrow}
        </p>
      )}
      <h2 className="text-4xl uppercase md:text-5xl">{title}</h2>
      <SectionDivider className="mt-4" />
    </div>
  );
}

export function StepProgress({
  steps,
  current,
  maxReached,
  onSelect,
}: {
  steps: string[];
  current: number;
  maxReached: number;
  onSelect: (i: number) => void;
}) {
  return (
    <nav aria-label={t.booking.progressLabel}>
      <ol className="grid grid-cols-4 gap-2">
        {steps.map((s, i) => {
          const done = i < current;
          const active = i === current;
          const enabled = i <= maxReached;
          return (
            <li key={s}>
              <button
                type="button"
                disabled={!enabled}
                onClick={() => onSelect(i)}
                aria-current={active ? "step" : undefined}
                className="group w-full text-left disabled:cursor-not-allowed"
              >
                <div
                  className={cn("h-1.5 rounded-full", done || active ? "bg-brand" : "bg-border")}
                />
                <div className="mt-2 flex items-center gap-2">
                  <span
                    className={cn(
                      "flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                      active
                        ? "bg-ink text-brand"
                        : done
                          ? "bg-brand text-brand-foreground"
                          : "bg-muted text-muted-foreground",
                    )}
                  >
                    {done ? <Check className="size-3.5" /> : i + 1}
                  </span>
                  <span
                    className={cn(
                      "hidden text-sm font-semibold sm:inline",
                      active ? "text-foreground" : "text-muted-foreground",
                      enabled && "group-hover:underline",
                    )}
                  >
                    {s}
                  </span>
                </div>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
