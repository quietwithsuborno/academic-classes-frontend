import type { Locale } from "@/i18n/config";

// রুটিনের তারিখ-সময় দেখানোর helper (P-03-এর রুটিন tab, C-B16)।
// সব হিসাব বাংলাদেশের সময়ে (Asia/Dhaka), user-এর computer যেখানেই থাকুক।
// এখনকার সময় (`Date.now()`) এখানে পড়া হয়, component-এ না (lint `react-hooks/purity`, D-93)।

const TIME_ZONE = "Asia/Dhaka";

const intlLocale = (locale: Locale) => (locale === "bn" ? "bn-BD" : "en");

/** "সন্ধ্যা ৭:০০" / "7:00 PM" (wireframe-এর মতো বাংলায় দিনের ভাগ আগে) */
export function formatClock(iso: string, locale: Locale): string {
  const date = new Date(iso);
  if (locale !== "bn") {
    return new Intl.DateTimeFormat("en", { hour: "numeric", minute: "2-digit", timeZone: TIME_ZONE }).format(date);
  }
  const parts = new Intl.DateTimeFormat("bn-BD", {
    hour: "numeric",
    minute: "2-digit",
    dayPeriod: "short",
    timeZone: TIME_ZONE,
  }).formatToParts(date);
  // ICU কখনো "রাত্রি" দেয়; wireframe আর সাধারণ কথায় "রাত"
  const period = (parts.find((part) => part.type === "dayPeriod")?.value ?? "").replace("রাত্রি", "রাত");
  const hour = parts.find((part) => part.type === "hour")?.value ?? "";
  const minute = parts.find((part) => part.type === "minute")?.value ?? "";
  return `${period} ${hour}:${minute}`.trim();
}

/** "বৃহস্পতিবার, ৩ ডিসেম্বর" / "Thursday, December 3" */
export function formatWeekdayDate(iso: string, locale: Locale): string {
  const parts = new Intl.DateTimeFormat(intlLocale(locale), {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: TIME_ZONE,
  }).formatToParts(new Date(iso));
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? "";
  return locale === "bn"
    ? `${get("weekday")}, ${get("day")} ${get("month")}`
    : `${get("weekday")}, ${get("month")} ${get("day")}`;
}

/** "৩ ডিসেম্বর, সন্ধ্যা ৭:০০" */
export function formatDateTime(iso: string, locale: Locale): string {
  const day = new Intl.DateTimeFormat(intlLocale(locale), { day: "numeric", month: "long", timeZone: TIME_ZONE }).format(
    new Date(iso)
  );
  return `${day}, ${formatClock(iso, locale)}`;
}

/** বাংলাদেশের সময়ে দিনটা ("2026-12-03"), দিন ধরে ভাগ করতে */
export function dayKey(iso: string | number): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(new Date(iso));
}

/** আজ থেকে কয়দিন পরে (০ = আজ, ১ = আগামীকাল, −১ = গতকাল), বাংলাদেশের দিন ধরে */
export function daysFromToday(iso: string): number {
  const toUtcDay = (key: string) => Date.parse(`${key}T00:00:00Z`);
  return Math.round((toUtcDay(dayKey(iso)) - toUtcDay(dayKey(Date.now()))) / 86_400_000);
}

/** সময়টা এখন থেকে আগে কিনা */
export function isPast(iso: string): boolean {
  return new Date(iso).getTime() < Date.now();
}

/** কয় দিন আগে ঘটেছে (০ = ২৪ ঘণ্টার মধ্যে) */
export function daysAgo(iso: string): number {
  return Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
}
