import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { getLocale, getTranslations } from "next-intl/server";
import { ClipboardXIcon } from "lucide-react";
import { CourseSwitcher, type CourseSwitcherItem } from "@/components/portal/course-switcher";
import { readSubjectFilter, SubjectFilterChip } from "@/components/portal/subject-filter";
import { ResultList, type ResultRowData } from "@/components/results/result-list";
import { ResultSummary } from "@/components/results/result-summary";
import { routes, siteConfig } from "@/config/site";
import { defaultLocale, isLocale, type Locale } from "@/i18n/config";
import { formatNumber, formatPercent } from "@/lib/format";
import { localize } from "@/lib/localized";
import { requireStudent } from "@/lib/mock-data/auth";
import { getMockCourses } from "@/lib/mock-data/courses";
import { getMockResults } from "@/lib/mock-data/results";
import { formatDayMonth } from "@/lib/schedule-format";
import type { LiveExamResult } from "@/lib/types";

type Props = { searchParams: Promise<{ course?: string | string[]; subject?: string | string[] }> };

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Results");
  return { title: `${t("pageTitle")} | ${siteConfig.name}` };
}

// Portal-এর page-এর ভেতরের navigation-ও cookie-নির্ভর আর blocking (D-142)
export const instant = false;

// URL-এর `?course=` (D-09-এর "এই কোর্সের" link) পড়া অংশ Suspense-এর ভেতরে (cacheComponents, D-78)
export default function ResultsPage({ searchParams }: Props) {
  return (
    <Suspense
      fallback={<div aria-busy="true" className="h-[480px] animate-pulse rounded-xl border bg-card motion-reduce:animate-none" />}
    >
      <ResultsContent searchParams={searchParams} />
    </Suspense>
  );
}

// D-06 রেজাল্ট (spec 11, wireframe 01/03): শুধু লাইভ পরীক্ষা (RS-B02), কোর্স ধরে আলাদা (chip), উপরে ৩টি সারাংশ,
// নিচে রেজাল্টের তালিকা নতুনটা আগে। প্রকাশিত / খাতা দেখা চলছে / অংশ নাওনি — অবস্থা ধরে নম্বর, মেধাক্রম আর button
// (RS-B03); সব লেখা এখানে, server-এ।
async function ResultsContent({ searchParams }: Props) {
  await requireStudent();
  const params = await searchParams;
  const courseParam = String(params.course ?? "");
  // পরীক্ষার তারিখ আজ থেকে গোনা (D-96)
  await connection();
  const rawLocale = await getLocale();
  const locale: Locale = isLocale(rawLocale) ? rawLocale : defaultLocale;
  const t = await getTranslations("Results");
  // D-09-এর "এই বিষয়ের রেজাল্ট" (D-198): সেই কোর্সে শুধু এই বিষয়ের পরীক্ষা; দিয়েছ/গড়ও এই বিষয়ের, লিডারবোর্ড কোর্সের
  const subjectFilter = readSubjectFilter(params.course, params.subject, locale);
  const n = (value: number) => formatNumber(value, locale);

  const courses = await getMockResults();
  const courseNames = new Map(getMockCourses().map((course) => [course.slug, localize(course.title, locale)]));

  // কোনো লাইভ কোর্স নেই
  if (courses.length === 0) {
    return (
      <div className="flex flex-col gap-3 lg:gap-[18px]">
        <h1 className="text-[22px] font-bold lg:text-[28px]">{t("pageTitle")}</h1>
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed px-4 py-10 text-center">
          <ClipboardXIcon aria-hidden="true" className="size-8 text-muted-foreground" />
          <p className="text-muted-foreground">{t("noCourses")}</p>
          <Link
            href={routes.exams}
            className="flex min-h-11 items-center rounded-lg border-[1.5px] border-primary px-4 text-sm font-semibold text-primary transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            {t("goToExams")}
          </Link>
        </div>
      </div>
    );
  }

  const toRow = (result: LiveExamResult): ResultRowData => {
    const base = {
      id: result.examId,
      date: formatDayMonth(result.examDate, locale),
      title: localize(result.title, locale),
      formatLabel: t(`format.${result.format}`),
      mcqScore: null,
      secondary: { label: t("solution"), href: routes.solution(result.examId) },
    };
    if (result.status === "published") {
      const rank = n(result.rank);
      const participants = n(result.participants);
      return {
        ...base,
        badge: result.isNew ? { label: t("status.new"), tone: "new" } : null,
        score: {
          main: t("outOf", { score: n(result.score), total: n(result.totalMarks) }),
          percent: formatPercent(Math.round((result.score / result.totalMarks) * 100), locale),
        },
        note: null,
        rank: {
          text: t("outOf", { score: rank, total: participants }),
          href: routes.examLeaderboard(result.examId),
          label: t("rankLink", { rank, participants }),
        },
        primary: { label: t("marksheet"), href: routes.marksheet(result.examId), tone: "filled" },
      };
    }
    if (result.status === "reviewing") {
      return {
        ...base,
        badge: { label: t("status.reviewing"), tone: "reviewing" },
        score: null,
        // MCQ-এর নম্বর সাথে সাথে, CQ-এর রেজাল্ট খাতা দেখার পরে (D-159)
        mcqScore:
          result.mcqScore && t("mcqScore", { score: n(result.mcqScore.score), total: n(result.mcqScore.total) }),
        note: t(result.mcqScore ? "cqResultIn" : "resultIn", {
          minText: n(result.resultInDays.min),
          maxText: n(result.resultInDays.max),
        }),
        rank: null,
        // মার্কশিট আর মেধাক্রম পুরো রেজাল্ট প্রকাশের পরে
        primary: { label: t("marksheetLater"), href: null, tone: "filled" },
      };
    }
    return {
      ...base,
      badge: { label: t("status.absent"), tone: "absent" },
      score: null,
      note: null,
      rank: null,
      // অংশ না নেওয়া পরীক্ষা প্র্যাকটিস হিসেবে (UI-67, অস্থায়ী)
      primary: { label: t("practice"), href: routes.practiceExams, tone: "outline" },
    };
  };

  const listLabels = (course: string) => ({
    table: t("tableLabel", { course }),
    columns: {
      date: t("columns.date"),
      exam: t("columns.exam"),
      score: t("columns.score"),
      rank: t("columns.rank"),
      action: t("columns.action"),
    },
    rankLabel: t("rankLabel"),
    dash: "—",
    dashLabel: t("noValue"),
  });

  const items: CourseSwitcherItem[] = courses.map(({ summary, results: allResults }) => {
    const name = courseNames.get(summary.courseSlug) ?? summary.courseSlug;
    const filter = subjectFilter?.courseSlug === summary.courseSlug ? subjectFilter : null;
    const results = filter ? allResults.filter((result) => result.subjectId === filter.subjectId) : allResults;
    const published = results.filter((result) => result.status === "published");
    // গড়: প্রকাশিত পরীক্ষার % এর গড়; "দিয়েছ": অংশ নেওয়া সব (খাতা দেখা চলছে-সহ)
    const average =
      published.length > 0
        ? Math.round(published.reduce((sum, result) => sum + (result.score / result.totalMarks) * 100, 0) / published.length)
        : null;
    const attempted = results.filter((result) => result.status !== "absent").length;
    return {
      slug: summary.courseSlug,
      name,
      panel: (
        <div className="flex flex-col gap-3 lg:gap-[18px]">
          {filter && <SubjectFilterChip filter={filter} clearHref={`${routes.results}?course=${summary.courseSlug}`} />}
          <ResultSummary
            data={{
              attempted: { value: n(attempted), label: t("summary.attempted") },
              average: { value: average === null ? "—" : formatPercent(average, locale), label: t("summary.average") },
              leaderboard: {
                value: summary.leaderboardRank === null ? "—" : t("summary.rank", { rankText: n(summary.leaderboardRank) }),
                label: t("summary.leaderboard"),
                href: routes.leaderboard,
              },
            }}
          />
          {results.length > 0 ? (
            <ResultList rows={results.map(toRow)} labels={listLabels(name)} />
          ) : (
            <p className="rounded-xl border border-dashed px-4 py-8 text-center text-muted-foreground">{t("empty")}</p>
          )}
        </div>
      ),
    };
  });

  return <CourseSwitcher key={`${courseParam}/${subjectFilter?.subjectId ?? ""}`} initialSlug={courseParam || undefined} title={t("pageTitle")} groupLabel={t("coursesGroup")} courses={items} />;
}
