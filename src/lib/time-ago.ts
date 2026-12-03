import type { Locale } from "@/i18n/config";

/**
 * কোনো তারিখ এখন থেকে কত আগে: "আজ", "৩ দিন আগে", "২ মাস আগে", "১ বছর আগে" (English-এ "3 days ago")।
 * ৩০ দিনের নিচে দিন, ৩৬৫-এর নিচে মাস, তার বেশি বছর।
 *
 * এখনকার সময় (`Date.now()`) এখানে পড়া হয়, component-এর ভেতরে না: React Compiler-এর lint
 * render-এর ভেতরে সরাসরি `Date.now()`-কে "impure" ধরে (প্রতিবার আলাদা ফল)। Server component-এ
 * ব্যবহারের আগে `await connection()` দিতে হয়, যাতে Next.js এটা প্রতি request-এ হিসাব করে (D-93)।
 */
export function formatTimeAgo(iso: string, locale: Locale): string {
  const relative = new Intl.RelativeTimeFormat(locale === "bn" ? "bn-BD" : "en", { numeric: "auto" });
  const days = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 86_400_000));
  if (days < 30) return relative.format(-days, "day");
  if (days < 365) return relative.format(-Math.round(days / 30), "month");
  return relative.format(-Math.round(days / 365), "year");
}
