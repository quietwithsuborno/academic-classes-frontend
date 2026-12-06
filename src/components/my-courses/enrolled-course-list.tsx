import Image from "next/image";
import Link from "next/link";
import { CalendarCheckIcon, ClockIcon, LockIcon } from "lucide-react";
import { ProgressBar } from "@/components/common/progress-bar";
import { cn } from "@/lib/utils";

export type EnrolledCourseCard = {
  slug: string;
  name: string;
  imageUrl: string;
  progressPercent: number;
  percentText: string;
  /** কোর্সের ভেতরের page (D-09) — ছবি/নাম আর "চালিয়ে যাও" */
  href: string;
} & (
  | { status: "active"; detailsHref: string }
  /** পুরোনো: "শেষ হয়েছে জুন ২০২৬"; দেখা না গেলে তালা আর ধূসর button (MC-B05) */
  | { status: "old"; endedText: string; canWatch: boolean }
);

type Labels = {
  progress: string;
  continue: string;
  details: string;
  watchLectures: string;
  watchExpired: string;
  empty: string;
};

// Student-এর কোর্সের card (MC-B02, MC-B03, MC-B05, MC-B09): ব্যানার, নাম, অগ্রগতি ও %, button; মোটা border ও ছায়া,
// যাতে "আরো কোর্স"-এর চেয়ে বেশি চোখে পড়ে। তিন রূপ (একই HTML, শুধু CSS):
// - Mobile: ১৪২px চওড়া খাড়া card, পাশে scroll (তৃতীয়টার অংশ দেখা যায়);
// - Tablet ও ছোট desktop (১২৮০px-এর নিচে): এক সারিতে ২টা খাড়া card;
// - বড় desktop: এক সারিতে ২টা চওড়া-চ্যাপ্টা card, বামে বড় ব্যানার (wireframe 01/02)।
// চলমান: "চালিয়ে যাও" (গাঢ়) + "বিস্তারিত দেখো" (border); পুরোনো: "লেকচার দেখো" বা "দেখার সময় শেষ"।
export function EnrolledCourseList({ courses, labels }: { courses: EnrolledCourseCard[]; labels: Labels }) {
  if (courses.length === 0) {
    // একটা tab খালি হলে ছোট লেখা (MC-B06)
    return <p className="rounded-xl border border-dashed px-4 py-8 text-center text-muted-foreground">{labels.empty}</p>;
  }

  return (
    <ul className="-mx-4 flex snap-x gap-2.5 overflow-x-auto px-4 pt-1.5 pb-2 md:mx-0 md:grid md:grid-cols-2 md:gap-4 md:overflow-visible md:p-0">
      {courses.map((course) => (
        <li key={course.slug} className="w-[142px] shrink-0 snap-start md:w-auto">
          <article
            className={cn(
              "flex h-full flex-col gap-2 rounded-xl border-[1.5px] border-primary/45 bg-card p-2 shadow-[0_4px_14px_rgb(0_0_0/0.10)] transition-colors hover:border-primary",
              "md:gap-3 md:p-3 xl:flex-row xl:items-center xl:gap-[18px] xl:p-3.5",
              "dark:shadow-[0_4px_14px_rgb(0_0_0/0.45)]"
            )}
          >
            <Link
              href={course.href}
              tabIndex={-1}
              aria-hidden="true"
              className="relative block aspect-video shrink-0 overflow-hidden rounded-lg bg-muted xl:w-[180px] min-[1400px]:w-[220px]"
            >
              <Image
                src={course.imageUrl}
                alt=""
                fill
                sizes="(min-width: 1400px) 220px, (min-width: 1280px) 180px, (min-width: 768px) 45vw, 142px"
                className="object-cover"
              />
            </Link>
            <div className="flex min-w-0 flex-1 flex-col gap-2 md:gap-2.5">
              <h3 className="text-sm leading-snug font-bold md:text-[17px] xl:text-[19px]">
                <Link href={course.href} className="hover:text-primary">
                  {course.name}
                </Link>
              </h3>
              <span className="flex items-center gap-2.5">
                <ProgressBar value={course.progressPercent} label={labels.progress} className="flex-1" />
                <span className="text-sm font-bold whitespace-nowrap">{course.percentText}</span>
              </span>
              {course.status === "old" && (
                <span className="flex items-center gap-1.5 text-xs text-muted-foreground md:gap-2 md:text-sm">
                  <CalendarCheckIcon aria-hidden="true" className="size-4 shrink-0" />
                  {course.endedText}
                </span>
              )}
              {/* Mobile-এ button card-এর নিচে বসাতে ফাঁকা জায়গা */}
              <span className="flex-1 md:hidden" />
              {course.status === "active" ? (
                <span className="flex flex-col gap-1.5 md:grid md:max-w-[400px] md:grid-cols-2 md:gap-2.5">
                  <Link href={course.href} className={cn(buttonClass, "bg-primary text-primary-foreground hover:bg-primary/90")}>
                    {labels.continue}
                  </Link>
                  <Link
                    href={course.detailsHref}
                    className={cn(buttonClass, "border-[1.5px] border-primary bg-background text-primary hover:bg-accent")}
                  >
                    {labels.details}
                  </Link>
                </span>
              ) : course.canWatch ? (
                <Link
                  href={course.href}
                  className={cn(buttonClass, "gap-1.5 border-[1.5px] border-primary bg-background text-primary hover:bg-accent md:max-w-[220px]")}
                >
                  <ClockIcon aria-hidden="true" className="size-4" />
                  {labels.watchLectures}
                </Link>
              ) : (
                <span aria-disabled="true" className={cn(buttonClass, "gap-1.5 bg-muted text-muted-foreground md:max-w-[220px]")}>
                  <LockIcon aria-hidden="true" className="size-4" />
                  {labels.watchExpired}
                </span>
              )}
            </div>
          </article>
        </li>
      ))}
    </ul>
  );
}

const buttonClass =
  "flex h-10 w-full items-center justify-center rounded-lg px-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary md:h-[46px] md:text-[15px]";
