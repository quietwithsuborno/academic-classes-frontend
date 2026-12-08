import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import { ClockIcon, LockIcon } from "lucide-react";
import { ProgressBar } from "@/components/common/progress-bar";
import { allLectures, progressOf } from "@/lib/course-learning";
import { formatNumber, formatPercent } from "@/lib/format";
import { localize } from "@/lib/localized";
import { getMockGrades } from "@/lib/mock-data/grades";
import { formatMonthYear } from "@/lib/schedule-format";
import { cn } from "@/lib/utils";
import type { LoadedCourse } from "./load-course";

/** D-09 (CC-B01) আর D-11 (SD-B02)-এর উপরের box: tag, কোর্সের নাম, পুরো কোর্সের অগ্রগতি; D-09-এ নিচে button */
export async function CourseHeader({
  data,
  page,
  children,
}: {
  data: LoadedCourse;
  page: "learn" | "subjects";
  children?: ReactNode;
}) {
  const { course, learning, locale } = data;
  const t = await getTranslations("CourseLearn");
  const { completed, total, percent } = progressOf(allLectures(learning));
  const grade = getMockGrades().find((item) => item.slug === course.gradeSlug);
  const live = learning.layout === 4;
  const countText = t(live ? "done.class" : "done.lecture", {
    completed: formatNumber(completed, locale),
    total: formatNumber(total, locale),
  });
  const percentText = formatPercent(percent, locale);
  const tag = "rounded bg-muted px-2 py-0.5 text-[13px]";

  return (
    <section aria-labelledby="course-title" className="flex flex-col gap-3 rounded-xl border bg-card p-3.5 lg:p-5">
      <p className="flex flex-wrap gap-1.5">
        {grade && <span className={tag}>{localize(grade.name, locale)}</span>}
        <span className={cn(tag, live && "bg-primary font-semibold text-primary-foreground")}>
          {live && <span aria-hidden="true">● </span>}
          {t(live ? "live" : "recorded")}
        </span>
        {course.price === 0 && <span className={tag}>{t("free")}</span>}
      </p>
      <h1 id="course-title" className="text-[22px] leading-snug font-bold lg:text-[28px]">
        {localize(course.title, locale)}
      </h1>
      <p className="flex items-center gap-3">
        <ProgressBar value={percent} label={t("progress")} className="min-w-12 flex-1" />
        <span className="shrink-0 text-sm font-semibold">
          {page === "learn" ? (
            `${countText} · ${percentText}`
          ) : (
            <>
              {t("wholeCourse", { percent: percentText })}
              <span className="hidden md:inline"> · {countText}</span>
            </>
          )}
        </span>
      </p>
      {children}
    </section>
  );
}

/** পুরোনো কোর্স বা পেমেন্ট যাচাই চলার banner (CC-B08, CC-B09); চলমান কোর্সে কিছু না */
export async function CourseBanner({ data }: { data: LoadedCourse }) {
  const { learning, locale } = data;
  if (learning.access === "active") return null;
  const t = await getTranslations("CourseLearn.banner");
  const ended = learning.endsAt && t("ended", { date: formatMonthYear(learning.endsAt, locale) });
  const rest =
    learning.access === "payment-pending"
      ? t("paymentPending")
      : learning.access === "expired"
        ? t("expired")
        : learning.watchUntil && t("watchUntil", { date: formatMonthYear(learning.watchUntil, locale) });
  const Icon = learning.access === "expired" ? LockIcon : ClockIcon;
  return (
    <p className="flex items-start gap-2.5 rounded-xl bg-muted px-4 py-3 text-[15px] font-semibold">
      <Icon aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
      <span>{[ended, rest].filter(Boolean).join(" ")}</span>
    </p>
  );
}
