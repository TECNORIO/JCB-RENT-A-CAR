import type { ComponentProps } from "react";
import type { UseFormRegisterReturn } from "react-hook-form";
import { company } from "@/data/company";
import { t } from "@/i18n";
import { cn } from "@/lib/utils";
import type { SendStatus } from "@/modules/pedidos/useSendRequest";

export const fieldCls =
  "h-11 w-full rounded-[var(--radius-card)] border border-input bg-muted px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring aria-[invalid=true]:border-destructive";
export const labelCls =
  "mb-1 block text-xs font-semibold uppercase tracking-wider text-muted-foreground";

type Base = { id: string; label: string; error?: string | undefined; wrapperClassName?: string };

function Wrapper({
  id,
  label,
  error,
  wrapperClassName,
  children,
}: Base & { children: React.ReactNode }) {
  return (
    <div className={wrapperClassName}>
      <label htmlFor={id} className={labelCls}>
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-erro`} className="mt-1 text-xs font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

const aria = (id: string, error?: string) => ({
  "aria-invalid": !!error,
  ...(error ? { "aria-describedby": `${id}-erro` } : {}),
});

export function TextField({
  id,
  label,
  error,
  wrapperClassName,
  className,
  ...props
}: Base & Omit<ComponentProps<"input">, "id">) {
  return (
    <Wrapper
      id={id}
      label={label}
      error={error}
      {...(wrapperClassName ? { wrapperClassName } : {})}
    >
      <input id={id} {...aria(id, error)} {...props} className={cn(fieldCls, className)} />
    </Wrapper>
  );
}

export function SelectField({
  id,
  label,
  error,
  wrapperClassName,
  options,
  ...props
}: Base & Omit<ComponentProps<"select">, "id"> & { options: { value: string; label: string }[] }) {
  return (
    <Wrapper
      id={id}
      label={label}
      error={error}
      {...(wrapperClassName ? { wrapperClassName } : {})}
    >
      <select id={id} {...aria(id, error)} {...props} className={fieldCls}>
        <option value="">{t.forms.select}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </Wrapper>
  );
}

export function TextAreaField({
  id,
  label,
  error,
  wrapperClassName,
  ...props
}: Base & Omit<ComponentProps<"textarea">, "id">) {
  return (
    <Wrapper
      id={id}
      label={label}
      error={error}
      {...(wrapperClassName ? { wrapperClassName } : {})}
    >
      <textarea id={id} {...aria(id, error)} {...props} className={cn(fieldCls, "h-auto py-2")} />
    </Wrapper>
  );
}

export function Honeypot({ id, field }: { id: string; field: UseFormRegisterReturn }) {
  return (
    <div className="absolute -left-[9999px]" aria-hidden="true">
      <label htmlFor={id}>{t.forms.honeypot}</label>
      <input id={id} tabIndex={-1} autoComplete="off" {...field} />
    </div>
  );
}

export function FormStatus({ status }: { status: SendStatus }) {
  if (status === "idle") return null;
  const ok = status === "sent";
  return (
    <p
      role={ok ? "status" : "alert"}
      className={cn(
        "rounded-[var(--radius-card)] border-l-4 bg-muted p-3 text-sm",
        ok ? "border-available" : "border-destructive text-destructive",
      )}
    >
      {ok ? t.forms.success : t.forms.failure(company.phones[0])}
    </p>
  );
}
