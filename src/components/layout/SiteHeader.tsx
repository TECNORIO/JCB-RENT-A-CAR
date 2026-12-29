import { useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { ChevronDown, Menu, User, X, CalendarSearch } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BookingWidget } from "@/components/jcb/BookingWidget";
import { t } from "@/i18n";
import { cn } from "@/lib/utils";

export function Logo() {
  return (
    <Link to="/" aria-label={t.common.logoLabel} className="flex items-center gap-2">
      <span className="rounded-[var(--radius-card)] bg-brand px-2.5 py-1 font-display text-4xl font-black leading-none text-brand-foreground md:text-5xl">
        JCB
      </span>
      <span className="font-display text-lg font-extrabold uppercase leading-[0.9] text-ink-foreground md:text-xl">
        {t.common.logoLine1}
        <br />
        {t.common.logoLine2}
      </span>
    </Link>
  );
}

const nav = [
  {
    label: t.header.fleet,
    to: "/frota" as const,
    children: [
      { label: t.header.cars, categoria: "carros" as const },
      { label: t.header.vans, categoria: "carrinhas" as const },
      { label: t.header.others, categoria: "outros" as const },
    ],
  },
  { label: t.header.longTerm, to: "/longa-duracao" as const },
  { label: t.header.business, to: "/empresas" as const },
  { label: t.header.withDriver, to: "/com-condutor" as const },
  { label: t.header.contact, to: "/contacto" as const },
];

const linkCls =
  "block px-3 py-2 text-sm font-semibold uppercase tracking-wide text-ink-foreground hover:text-brand";

function DesktopNav() {
  return (
    <nav aria-label={t.header.navLabel} className="hidden lg:block">
      <ul className="flex items-center">
        {nav.map((item) => (
          <li key={item.label} className="group relative">
            <Link
              to={item.to}
              className={cn(linkCls, "flex items-center gap-1")}
              activeProps={{ className: "text-brand" }}
            >
              {item.label}
              {item.children && <ChevronDown className="size-4" />}
            </Link>
            {item.children && (
              <ul className="invisible absolute left-0 top-full min-w-44 rounded-[var(--radius-card)] border-t-2 border-brand bg-ink py-2 opacity-0 shadow-lg transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                {item.children.map((c) => (
                  <li key={c.label}>
                    <Link to="/frota" search={{ categoria: c.categoria }} className={linkCls}>
                      {c.label}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}

function MobileNav({ onClose }: { onClose: () => void }) {
  return (
    <nav
      aria-label={t.header.navMobileLabel}
      className="border-t border-sidebar-border bg-ink lg:hidden"
    >
      <ul className="px-4 py-3">
        {nav.map((item) => (
          <li key={item.label}>
            <Link to={item.to} onClick={onClose} className={linkCls}>
              {item.label}
            </Link>
            {item.children && (
              <ul className="ml-4 border-l-2 border-brand">
                {item.children.map((c) => (
                  <li key={c.label}>
                    <Link
                      to="/frota"
                      search={{ categoria: c.categoria }}
                      onClick={onClose}
                      className={cn(linkCls, "normal-case")}
                    >
                      {c.label}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [bookOpen, setBookOpen] = useState(false);
  const path = useRouterState({ select: (s) => s.location.pathname });
  const showBar = path !== "/" && !path.startsWith("/reserva");

  return (
    <header className="sticky top-0 z-40">
      <div className="border-b-2 border-brand bg-ink">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4 md:h-24">
          <Logo />
          <DesktopNav />
          <div className="flex items-center gap-2">
            <Button asChild variant="cta" size="sm" className="h-10">
              <Link to="/entrar">
                <User />
                {t.header.signIn}
              </Link>
            </Button>
            <button
              type="button"
              className="p-2 text-ink-foreground lg:hidden"
              aria-label={open ? t.header.closeMenu : t.header.openMenu}
              aria-expanded={open}
              onClick={() => setOpen((o) => !o)}
            >
              {open ? <X className="size-6" /> : <Menu className="size-6" />}
            </button>
          </div>
        </div>
        {open && <MobileNav onClose={() => setOpen(false)} />}
      </div>
      {showBar && (
        <div className="bg-brand">
          <div className="mx-auto max-w-7xl px-4">
            <button
              type="button"
              onClick={() => setBookOpen((o) => !o)}
              aria-expanded={bookOpen}
              className="flex h-10 w-full items-center justify-center gap-2 text-sm font-bold uppercase tracking-wide text-brand-foreground"
            >
              <CalendarSearch className="size-4" />
              {bookOpen ? t.header.closeSearch : t.header.openSearch}
              <ChevronDown
                className={cn("size-4 transition-transform", bookOpen && "rotate-180")}
              />
            </button>
          </div>
          {bookOpen && (
            <div className="max-h-[calc(100vh-8rem)] overflow-y-auto bg-ink/95 py-4">
              <BookingWidget className="mx-auto max-w-md" />
            </div>
          )}
        </div>
      )}
    </header>
  );
}
