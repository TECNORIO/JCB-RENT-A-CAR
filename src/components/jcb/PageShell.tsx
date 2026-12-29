import { Fragment, type ReactNode } from "react";
import { t } from "@/i18n";
import { SectionDivider } from "./primitives";

export function PageHero({
  eyebrow,
  title,
  intro,
}: {
  eyebrow?: string;
  title: string;
  intro?: string;
}) {
  return (
    <section className="bg-ink text-ink-foreground">
      <div className="mx-auto max-w-7xl px-4 py-14">
        {eyebrow && (
          <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-brand">
            {eyebrow}
          </p>
        )}
        <h1 className="text-5xl uppercase md:text-6xl">{title}</h1>
        <SectionDivider className="mt-5 w-24" />
        {intro && <p className="mt-5 max-w-2xl text-lg opacity-90">{intro}</p>}
      </div>
    </section>
  );
}

export function Prose({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 [&_h2]:mb-2 [&_h2]:mt-8 [&_h2]:text-3xl [&_h2]:uppercase [&_li]:ml-5 [&_li]:list-disc [&_p]:mb-3 [&_p]:text-muted-foreground [&_ul]:mb-3 [&_ul]:text-muted-foreground">
      {children}
    </div>
  );
}

export function LegalSections({ sections }: { sections: { title: string; text: string }[] }) {
  return (
    <Prose>
      {sections.map((s) => (
        <Fragment key={s.title}>
          <h2>{s.title}</h2>
          <p>{s.text}</p>
        </Fragment>
      ))}
    </Prose>
  );
}

export function FeatureGrid({ items }: { items: { title: string; text: string }[] }) {
  return (
    <div className="mx-auto grid max-w-7xl gap-4 px-4 py-12 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((i) => (
        <div
          key={i.title}
          className="rounded-[var(--radius-card)] border-l-4 border-brand bg-muted p-5"
        >
          <h2 className="text-2xl uppercase">{i.title}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{i.text}</p>
        </div>
      ))}
    </div>
  );
}

export const meta = (title: string, description: string) => ({
  meta: [
    { title: t.common.pageTitle(title) },
    { name: "description", content: description },
    { property: "og:title", content: t.common.pageTitle(title) },
    { property: "og:description", content: description },
  ],
});
