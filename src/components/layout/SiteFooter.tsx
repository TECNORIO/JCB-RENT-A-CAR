import { Link } from "@tanstack/react-router";
import { Facebook, Instagram, Linkedin, Mail, MapPin, Phone } from "lucide-react";
import { company, telHref } from "@/data/company";
import { t } from "@/i18n";
import { Logo } from "./SiteHeader";

const legal = [
  { label: t.footer.contract, to: "/contrato" as const },
  { label: t.footer.terms, to: "/termos" as const },
  { label: t.footer.cancellation, to: "/cancelamento" as const },
  { label: t.footer.privacy, to: "/privacidade" as const },
];

function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20.5 12H12.5M20.5 12a8.5 8.5 0 1 1-2.6-6.1" />
    </svg>
  );
}

// Ligações provisórias: substituir "#" pelos endereços oficiais.
const social = [
  { I: Facebook, l: "Facebook", h: "#" },
  { I: Instagram, l: "Instagram", h: "#" },
  { I: Linkedin, l: "LinkedIn", h: "#" },
  { I: GoogleIcon, l: "Google", h: "#" },
];

export function SiteFooter() {
  return (
    <footer className="border-t-4 border-brand bg-ink text-ink-foreground">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-4">
        <div className="md:col-span-1">
          <Logo />
          <p className="mt-4 text-sm opacity-80">{t.footer.tagline}</p>
        </div>
        <div>
          <h3 className="mb-3 text-lg uppercase text-brand">{t.footer.legalTitle}</h3>
          <ul className="space-y-2 text-sm">
            {legal.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="hover:text-brand">
                  {l.label}
                </Link>
              </li>
            ))}
            <li>
              <a
                href={company.complaintsBookHref}
                target="_blank"
                rel="noreferrer"
                className="hover:text-brand"
              >
                {t.footer.complaintsBook}
              </a>
            </li>
          </ul>
        </div>
        <div>
          <h3 className="mb-3 text-lg uppercase text-brand">{t.footer.contactsTitle}</h3>
          <ul className="space-y-2 text-sm">
            {company.phones.map((p) => (
              <li key={p}>
                <a href={telHref(p)} className="flex items-center gap-2 hover:text-brand">
                  <Phone className="size-4" />
                  {p}
                </a>
              </li>
            ))}
            <li>
              <a
                href={`mailto:${company.email}`}
                className="flex items-center gap-2 hover:text-brand"
              >
                <Mail className="size-4 shrink-0" />
                {company.email}
              </a>
            </li>
            <li className="flex gap-2">
              <MapPin className="size-4 shrink-0" />
              {company.address}
            </li>
          </ul>
        </div>
        <div>
          <h3 className="mb-3 text-lg uppercase text-brand">{t.footer.followTitle}</h3>
          <div className="flex gap-3">
            {social.map(({ I, l, h }) => (
              <a
                key={l}
                href={h}
                aria-label={l}
                className="flex size-10 items-center justify-center rounded-[var(--radius-btn)] border border-brand text-brand hover:bg-brand hover:text-brand-foreground"
              >
                <I className="size-5" />
              </a>
            ))}
          </div>
        </div>
      </div>
      <div className="border-t border-sidebar-border py-4 text-center text-xs opacity-70">
        {t.footer.rights(new Date().getFullYear())}
      </div>
    </footer>
  );
}

export function WhatsAppButton() {
  return (
    <a
      href={company.whatsappHref}
      target="_blank"
      rel="noreferrer"
      aria-label={t.footer.whatsappLabel}
      className="fixed bottom-5 right-5 z-50 flex size-14 items-center justify-center rounded-full border-2 border-brand bg-available text-ink-foreground shadow-lg transition-transform hover:scale-105"
    >
      <svg viewBox="0 0 24 24" className="size-7" fill="currentColor" aria-hidden="true">
        <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35zM12.05 21.5h-.01a9.5 9.5 0 0 1-4.83-1.32l-.35-.21-3.59.94.96-3.5-.23-.36a9.45 9.45 0 0 1-1.45-5.04c0-5.23 4.26-9.49 9.5-9.49a9.43 9.43 0 0 1 9.49 9.5c0 5.23-4.26 9.48-9.49 9.48zM20.13 3.86A11.36 11.36 0 0 0 12.05.5C5.76.5.64 5.62.64 11.92c0 2.01.53 3.97 1.53 5.7L.54 23.5l6.02-1.58a11.4 11.4 0 0 0 5.48 1.4h.01c6.29 0 11.41-5.12 11.41-11.42 0-3.05-1.19-5.92-3.33-8.04z" />
      </svg>
    </a>
  );
}
