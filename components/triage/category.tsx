import { ShoppingBag, LifeBuoy, Receipt, Handshake, ShieldX } from "lucide-react";
import type { Category } from "@/lib/triage/schema";
import { cn } from "@/lib/utils";
export const categoryMeta = {
  sales: { label: "Sales", Icon: ShoppingBag },
  support: { label: "Support", Icon: LifeBuoy },
  billing: { label: "Billing", Icon: Receipt },
  partnership: { label: "Partnership", Icon: Handshake },
  spam: { label: "Spam", Icon: ShieldX },
};
export function CategoryChip({
  category,
  compact = false,
}: {
  category: Category;
  compact?: boolean;
}) {
  const { label, Icon } = categoryMeta[category];
  return (
    <span className={cn("category-chip", `category-${category}`, compact && "compact")}>
      <Icon size={12} aria-hidden="true" />
      {label}
    </span>
  );
}
export function UrgencyDots({ value }: { value: number }) {
  return (
    <span
      className={cn("urgency-dots", value >= 4 && "urgent")}
      role="img"
      aria-label={`Urgency ${value} of 5`}
    >
      {Array.from({ length: 5 }, (_, i) => (
        <span key={i} className={i < value ? "filled" : ""} />
      ))}
    </span>
  );
}
