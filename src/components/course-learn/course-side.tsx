import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { ChevronRightIcon } from "lucide-react";
import { PortalIcon } from "@/components/portal/portal-icon";
import { routes } from "@/config/site";
import { allLectures } from "@/lib/course-learning";
import { formatNumber } from "@/lib/format";
import { localize } from "@/lib/localized";
import { formatMonthYear } from "@/lib/schedule-format";
import { cn } from "@/lib/utils";
import type { LoadedCourse } from "./load-course";

const box = "rounded-xl border bg-card px-4 pt-3.5 pb-1.5";
const heading = "pb-2.5 text-base font-bold";

/** এই কোর্স বাছাই করা অবস্থায় খোলে */
async function courseLinks(slug: string) {
  const t = await getTranslations("Portal.nav");
  return (["routine", "exams", "homework", "results"] as const).map((key) => ({
    key,
    href: `${routes[key]}?course=${slug}`,
    label: t(key),
  }));
}

/** "কোর্সের তথ্য" আর "এই কোর্সের" link (CC-B01): বড় desktop-এ ডানে, tablet-এ তথ্যটা নিচে, mobile-এ নেই */
export async function CourseSide({ data, top }: { data: LoadedCourse; top?: React.ReactNode }) {
  const { course, learning, locale } = data;
  const t = await getTranslations("CourseLearn.info");
  const n = (value: number) => formatNumber(value, locale);
  const lectures = allLectures(learning);
  const lectureCount = n(lectures.length);
  const practiceCount = n(lectures.filter((lecture) => lecture.practice).length);
  const hours = n(Math.round(lectures.reduce((sum, lecture) => sum + (lecture.durationMinutes ?? 0), 0) / 60));
  const chapterCount = n(learning.subjects.reduce((sum, subject) => sum + subject.chapters.length, 0));
  const [mentor, ...otherMentors] = learning.mentorNames.map((name) => localize(name, locale));
  const endMonth = learning.endsAt && formatMonthYear(learning.endsAt, locale);

  const rows: [label: string, value: string | null][] =
    learning.layout === 4
      ? [
          [t("classes"), t("count", { count: lectureCount })],
          [t("practice"), t("count", { count: practiceCount })],
          [
            t("mentor"),
            mentor && otherMentors.length > 0 ? t("mentorMore", { name: mentor, count: n(otherMentors.length) }) : mentor,
          ],
        ]
      : [
          [t("chapters"), t("count", { count: chapterCount })],
          [t("lectures"), t("lectureValue", { count: lectureCount, hours })],
          [t("practice"), t("count", { count: practiceCount })],
        ];
  rows.push(learning.access === "active" ? [t("runs"), endMonth && t("until", { date: endMonth })] : [t("ended"), endMonth]);

  return (
    <aside className="hidden flex-col gap-4 md:flex">
      {top}
      <section aria-labelledby="course-info-title" className={box}>
        <h2 id="course-info-title" className={heading}>
          {t("title")}
        </h2>
        <dl className="text-sm">
          {rows.map(
            ([label, value]) =>
              value && (
                <div key={label} className="flex justify-between gap-3 border-t py-2.5">
                  <dt className="shrink-0 text-muted-foreground">{label}</dt>
                  <dd className="text-right font-semibold">{value}</dd>
                </div>
              )
          )}
        </dl>
      </section>
      <nav aria-labelledby="course-links-title" className={cn("hidden xl:block", box)}>
        <h2 id="course-links-title" className={heading}>
          {t("links")}
        </h2>
        <ul>
          {(await courseLinks(course.slug)).map((link) => (
            <li key={link.key} className="border-t">
              <Link
                href={link.href}
                className="flex min-h-11 items-center gap-2.5 rounded px-1 text-[15px] hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
              >
                <PortalIcon name={link.key} className="size-[18px]" />
                <span className="flex-1">{link.label}</span>
                <ChevronRightIcon aria-hidden="true" className="size-4" />
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}

/** Mobile থেকে ছোট desktop: "এই কোর্সের" link এক সারি chip */
export async function CourseLinkChips({ slug }: { slug: string }) {
  const t = await getTranslations("CourseLearn.info");
  return (
    <nav aria-label={t("links")} className="xl:hidden">
      <ul className="-mx-4 flex gap-2 overflow-x-auto px-4 py-0.5 [scrollbar-width:none] md:mx-0 md:px-0.5">
        {(await courseLinks(slug)).map((link) => (
          <li key={link.key} className="shrink-0">
            <Link
              href={link.href}
              className="flex min-h-11 items-center gap-2 rounded-full border-[1.5px] border-input bg-card px-4 text-sm transition-colors hover:border-primary/60 hover:text-primary focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
            >
              <PortalIcon name={link.key} className="size-4" />
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
