import type { PaymentStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

/** অবস্থার রং: সফল সবুজ (ফ্রি কোর্সের মতো emerald, P-03); যাচাই চলছে secondary; মেলেনি/হয়নি destructive */
const tone: Record<PaymentStatus, string> = {
  paid: "bg-emerald-700/10 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-400",
  checking: "bg-secondary text-secondary-foreground",
  reviewing: "bg-secondary text-secondary-foreground",
  rejected: "bg-destructive/10 text-destructive",
  failed: "bg-destructive/10 text-destructive",
  expired: "bg-muted text-muted-foreground",
};

export function StatusBadge({ status, label, className }: { status: PaymentStatus; label: string; className?: string }) {
  return (
    <span className={cn("inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-xs font-bold", tone[status], className)}>
      {label}
    </span>
  );
}
