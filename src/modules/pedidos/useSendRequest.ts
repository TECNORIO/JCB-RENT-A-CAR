import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { company } from "@/data/company";
import { t } from "@/i18n";
import { submitRequest } from "@/lib/requests.functions";
import type { RequestInput } from "./schema";

export type SendStatus = "idle" | "sent" | "failed";

export function useSendRequest() {
  const submit = useServerFn(submitRequest);
  const [status, setStatus] = useState<SendStatus>("idle");

  async function send(data: RequestInput): Promise<boolean> {
    setStatus("idle");
    const ok = await submit({ data }).then(
      (r) => r.ok,
      () => false,
    );
    setStatus(ok ? "sent" : "failed");
    if (ok) toast.success(t.forms.success);
    else toast.error(t.forms.failure(company.phones[0]));
    return ok;
  }
  return { send, status };
}
