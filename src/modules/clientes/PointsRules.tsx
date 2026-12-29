import { CalendarClock, Gift, MessageSquareText, Wallet } from "lucide-react";
import { t } from "@/i18n";
import {
  POINTS_PER_EURO_ONLINE,
  POINTS_PER_REWARD,
  POINTS_VALIDITY_MONTHS,
  REVIEW_POINTS,
  REWARD_EUROS,
} from "./points";

const rules = [
  { icon: Wallet, title: t.points.earnTitle(POINTS_PER_EURO_ONLINE), text: t.points.earnText },
  {
    icon: Gift,
    title: t.points.redeemTitle(POINTS_PER_REWARD, REWARD_EUROS),
    text: t.points.redeemText,
  },
  {
    icon: MessageSquareText,
    title: t.points.reviewTitle(REVIEW_POINTS),
    text: t.points.reviewText,
  },
  {
    icon: CalendarClock,
    title: t.points.validityTitle(POINTS_VALIDITY_MONTHS),
    text: t.points.validityText,
  },
];

export function PointsRules() {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {rules.map(({ icon: I, title, text }) => (
        <li key={title} className="rounded-[var(--radius-card)] bg-ink p-5 text-ink-foreground">
          <I className="mb-3 size-8 text-brand" aria-hidden="true" />
          <h3 className="text-3xl uppercase">{title}</h3>
          <p className="mt-1 text-sm opacity-80">{text}</p>
        </li>
      ))}
    </ul>
  );
}
