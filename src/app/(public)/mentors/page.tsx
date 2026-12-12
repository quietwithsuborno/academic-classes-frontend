import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { UsersRoundIcon } from "lucide-react";
import { FloatingActions } from "@/components/layout/floating-actions";
import { toMentorCard } from "@/components/mentor/mentor-card-data";
import { MentorList } from "@/components/mentor-list/mentor-list";
import { MENTOR_LIST_PAGE_SIZE, routes, siteConfig } from "@/config/site";
import { defaultLocale, isLocale } from "@/i18n/config";
import { formatNumber } from "@/lib/format";
import { localize } from "@/lib/localized";
import { getMockMentors } from "@/lib/mock-data/mentors";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Mentors");
  return { title: `${t("title")} | ${siteConfig.name}` };
}

// P-04 মেন্টর তালিকা (spec 26; canvas 01–06): "আমাদের মেন্টর", মোট সংখ্যা, বিষয়ের button, Home-এর একই card।
// কেউ প্রকাশিত না থাকলে শুধু "শিগগিরই আসছে" (ML-B05)। Login লাগে না।
export default async function MentorsPage() {
  const rawLocale = await getLocale();
  const locale = isLocale(rawLocale) ? rawLocale : defaultLocale;
  const t = await getTranslations("Mentors");
  const n = (value: number) => formatNumber(value, locale);

  const mentors = getMockMentors();
  // যে বিষয়ে মেন্টর আছেন, প্রথম মেন্টরের ক্রমে
  const subjects = [...new Map(mentors.map((mentor) => [mentor.subjectSlug, localize(mentor.subject, locale)]))].map(
    ([slug, name]) => ({ slug, name })
  );
  const counts: Record<string, string> = { "": t("count", { count: n(mentors.length) }) };
  for (const subject of subjects) {
    const count = mentors.filter((mentor) => mentor.subjectSlug === subject.slug).length;
    counts[subject.slug] = t("countSubject", { subject: subject.name, count: n(count) });
  }

  return (
    <>
      <main className="mx-auto max-w-[1200px] px-4 pt-6 pb-10 lg:px-6 lg:pt-10 lg:pb-16">
        <h1 className="text-[22px] font-bold lg:text-[30px]">{t("title")}</h1>
        {mentors.length === 0 ? (
          <div className="mt-6 flex flex-col items-center gap-3 rounded-[10px] border bg-card px-6 py-12 text-center">
            <UsersRoundIcon aria-hidden="true" className="size-10 text-primary" />
            <h2 className="text-lg font-bold">{t("empty.title")}</h2>
            <p className="text-muted-foreground">{t("empty.text")}</p>
            <Link
              href={routes.courses}
              className="mt-1 flex h-11 items-center rounded-md bg-primary px-5 font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              {t("empty.action")}
            </Link>
          </div>
        ) : (
          // URL পড়ে (useSearchParams), তাই Suspense-এর ভেতরে; page প্রতি request-এ render (D-09)
          <Suspense>
            <MentorList
              mentors={mentors.map((mentor) => ({ ...toMentorCard(mentor, locale), subjectSlug: mentor.subjectSlug }))}
              subjects={subjects}
              pageSize={MENTOR_LIST_PAGE_SIZE}
              labels={{
                group: t("subjectGroup"),
                all: t("all"),
                counts,
                more: Array.from({ length: mentors.length + 1 }, (_, count) => t("more", { count: n(count) })),
              }}
            />
          </Suspense>
        )}
      </main>
      <FloatingActions />
    </>
  );
}
