"use client";

import { useState, type ReactNode } from "react";
import { DownloadIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export type RoutineCourseTab = {
  slug: string;
  name: string;
  download: { href: string; label: string };
  /** Server-এ তৈরি: নোটিশ আর টেবিল */
  panel: ReactNode;
};

// রুটিন page-এর উপরের অংশ আর কোর্স বদল (RT-B02, RT-B05): শিরোনাম + ডানে গাঢ় "রুটিন ডাউনলোড" (বাছাই করা
// কোর্সের), নিচে কোর্সের chip (`aria-pressed`, একটাই কোর্স হলে নেই; mobile-এ পাশে scroll), তারপর সেই কোর্সের
// নোটিশ ও টেবিল। সব কোর্সের panel HTML-এ আছে, না-বাছাগুলো `hidden` — chip বদলাতে server-এ যেতে হয় না।
export function RoutineView({
  title,
  downloadText,
  groupLabel,
  courses,
}: {
  title: string;
  downloadText: string;
  groupLabel: string;
  courses: RoutineCourseTab[];
}) {
  const [selected, setSelected] = useState(courses[0]?.slug);
  const current = courses.find((course) => course.slug === selected) ?? courses[0];

  return (
    <div className="flex flex-col gap-3 lg:gap-[18px]">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-[22px] font-bold lg:text-[28px]">{title}</h1>
        <a
          href={current.download.href}
          download
          aria-label={current.download.label}
          className="flex h-11 shrink-0 items-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-bold text-primary-foreground shadow-[0_4px_12px_rgb(0_0_0/0.22)] transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <DownloadIcon aria-hidden="true" className="size-[18px]" />
          {downloadText}
        </a>
      </div>

      {courses.length > 1 && (
        <div
          role="group"
          aria-label={groupLabel}
          className="-mx-4 flex gap-2 overflow-x-auto px-4 py-0.5 md:mx-0 md:flex-wrap md:overflow-visible md:px-0"
        >
          {courses.map((course) => {
            const active = course.slug === current.slug;
            return (
              <button
                key={course.slug}
                type="button"
                aria-pressed={active}
                onClick={() => setSelected(course.slug)}
                className={cn(
                  "min-h-11 shrink-0 rounded-full border-[1.5px] px-4 text-sm transition-colors",
                  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                  active
                    ? "border-primary bg-primary font-semibold text-primary-foreground"
                    : "border-input bg-card hover:border-primary/60 hover:text-primary"
                )}
              >
                {course.name}
              </button>
            );
          })}
        </div>
      )}

      {courses.map((course) => (
        <div key={course.slug} hidden={course.slug !== current.slug}>
          {course.panel}
        </div>
      ))}
    </div>
  );
}
