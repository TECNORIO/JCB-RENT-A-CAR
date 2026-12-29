import { Link } from "@tanstack/react-router";
import { ShieldAlert } from "lucide-react";
import { t } from "@/i18n";

export function CancellationNotice() {
  return (
    <aside className="rounded-[var(--radius-card)] border-l-4 border-brand bg-muted p-4 text-sm">
      <p className="mb-2 flex items-center gap-2 font-bold">
        <ShieldAlert className="size-4" />
        {t.cancellationNotice.title}
      </p>
      <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
        {t.cancellationNotice.items.map((i) => (
          <li key={i}>{i}</li>
        ))}
      </ul>
      <Link
        to="/cancelamento"
        className="mt-2 inline-block font-semibold underline decoration-brand decoration-2 underline-offset-4"
      >
        {t.cancellationNotice.link}
      </Link>
    </aside>
  );
}
