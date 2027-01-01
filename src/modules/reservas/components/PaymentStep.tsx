import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { loadStripe, type Stripe } from "@stripe/stripe-js/pure";
import { useMutation } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { t } from "@/i18n";
import { simulatePayment, type SubmitResult } from "../submit.functions";

const publishableKey = (import.meta.env["VITE_STRIPE_PUBLISHABLE_KEY"] as string | undefined) ?? "";
let stripePromise: Promise<Stripe | null> | undefined;
function getStripe() {
  if (!stripePromise) stripePromise = loadStripe(publishableKey);
  return stripePromise;
}

/** Depois de submitBooking: cobra com o Payment Element (Stripe) ou simula (dev) e avança para a confirmação. */
export function PaymentStep({
  submission,
  onDone,
}: {
  submission: SubmitResult;
  onDone: (ref: string) => void;
}) {
  if (submission.provider === "mock")
    return <MockPayment submission={submission} onDone={onDone} />;
  const secret = submission.payment?.clientSecret ?? submission.deposit?.clientSecret ?? null;
  if (!publishableKey || !secret)
    return <p className="text-sm text-destructive">{t.payment.stripeMissing}</p>;
  return (
    <Elements
      stripe={getStripe()}
      options={{
        clientSecret: secret,
        locale: "pt",
        appearance: { theme: "flat", variables: { colorPrimary: "#FFD700" } },
      }}
    >
      <StripeForm submission={submission} onDone={onDone} />
    </Elements>
  );
}

function MockPayment({
  submission,
  onDone,
}: {
  submission: SubmitResult;
  onDone: (ref: string) => void;
}) {
  const sim = useMutation({
    mutationFn: () => simulatePayment({ data: { bookingId: submission.bookingId } }),
    onSuccess: (r) => onDone(r.ref ?? submission.ref),
  });
  return (
    <div className="space-y-3 rounded-[var(--radius-card)] border-l-4 border-[var(--cta)] bg-card p-4">
      <p className="text-sm font-semibold">{t.payment.simulated}</p>
      <Button variant="cta" size="xl" disabled={sim.isPending} onClick={() => sim.mutate()}>
        {sim.isPending ? t.payment.processing : t.payment.simulateButton}
      </Button>
      {sim.isError && <p className="text-sm text-destructive">{t.payment.failed}</p>}
    </div>
  );
}

function StripeForm({
  submission,
  onDone,
}: {
  submission: SubmitResult;
  onDone: (ref: string) => void;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const returnUrl = useMemo(
    () => `${window.location.origin}/reserva/confirmacao?ref=${submission.ref}`,
    [submission.ref],
  );

  async function pay() {
    if (!stripe || !elements) return;
    setBusy(true);
    setError(null);
    const { error: err } = await stripe.confirmPayment({
      elements,
      confirmParams: { return_url: returnUrl },
      redirect: "if_required",
    });
    setBusy(false);
    if (err) {
      setError(err.message ?? t.payment.failed);
      return;
    }
    onDone(submission.ref); // a confirmação final chega pelo webhook; a página de confirmação consulta o estado
  }

  return (
    <div className="space-y-4">
      <PaymentElement options={{ layout: "tabs" }} />
      {error && <p className="text-sm text-destructive">{error}</p>}
      <Button variant="cta" size="xl" disabled={!stripe || busy} onClick={() => void pay()}>
        {busy
          ? t.payment.processing
          : t.booking.payAndConfirm(
              `${(submission.payNow || submission.total).toFixed(2).replace(".", ",")} €`,
            )}
      </Button>
    </div>
  );
}
