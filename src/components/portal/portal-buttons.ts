import { cn } from "@/lib/utils";

// D-04 ও D-05-এর button-এর রূপ এক জায়গায়: ৪৬px উঁচু, গাঢ় / border / বন্ধ
const base =
  "flex h-[46px] items-center justify-center gap-2 rounded-lg px-4 text-[15px] font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

export const filledButton = cn(
  base,
  "bg-primary text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground"
);
export const outlineButton = cn(base, "border-[1.5px] border-primary bg-background text-primary hover:bg-accent");
export const disabledButton = cn(base, "bg-muted text-muted-foreground");
