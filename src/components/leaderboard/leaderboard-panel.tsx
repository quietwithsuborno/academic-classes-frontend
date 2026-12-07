"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import { ChevronDownIcon } from "lucide-react";
import { RankingList, type RankingLabels, type RankingRow } from "@/components/leaderboard/ranking-list";
import { cn } from "@/lib/utils";

/** "তোমার অবস্থান" (LB-B05); student তালিকায় না থাকলে শুধু একটা বার্তা */
export type PositionData =
  | { rankText: string; amongText: string; stats: { label: string; value: string }[] }
  | { message: string };

export type LeaderboardViewData = { position: PositionData; columns: string[]; rows: RankingRow[] };

type Mode = "course" | "exam";

type Labels = RankingLabels & { basis: string; course: string; exam: string; chooseExam: string; position: string };

function Position({ data, label }: { data: PositionData; label: string }) {
  return (
    <section
      aria-label={label}
      className="flex flex-col gap-2.5 rounded-xl border-[1.5px] border-primary bg-card p-3.5 shadow-[0_6px_18px_rgb(0_0_0/0.12)] lg:flex-row lg:items-center lg:gap-8 lg:p-[18px] dark:shadow-[0_6px_18px_rgb(0_0_0/0.45)]"
    >
      {"message" in data ? (
        <p className="text-[15px] font-medium">{data.message}</p>
      ) : (
        <>
          <p className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-sm text-muted-foreground">
            <span className="w-full lg:w-auto">{label}</span>
            <span className="text-[32px] leading-none font-bold text-foreground lg:text-[40px]">{data.rankText}</span>
            <span>{data.amongText}</span>
          </p>
          <dl className="flex flex-wrap gap-x-4 gap-y-2 lg:gap-x-8">
            {data.stats.map((stat) => (
              <div key={stat.label} className="flex flex-col">
                <dt className="text-xs text-muted-foreground">{stat.label}</dt>
                <dd className="text-[15px] font-bold lg:text-[17px]">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </>
      )}
    </section>
  );
}

// এক কোর্সের লিডারবোর্ড (LB-B01): "পুরো কোর্স / পরীক্ষা অনুযায়ী" switch (←→ দিয়েও), পরীক্ষা বাছার dropdown, তারপর
// "তোমার অবস্থান" আর মেধাক্রম। সব লেখা server-এ তৈরি।
export function LeaderboardPanel({
  course,
  exams,
  initialExamId,
  labels,
}: {
  course: LeaderboardViewData;
  /** প্রকাশিত পরীক্ষা, নতুনটা আগে; অন্তত একটা */
  exams: { id: string; label: string; view: LeaderboardViewData }[];
  /** রেজাল্ট page থেকে এলে (LB-B03) */
  initialExamId?: string;
  labels: Labels;
}) {
  const id = useId();
  const [mode, setMode] = useState<Mode>(initialExamId ? "exam" : "course");
  const [examId, setExamId] = useState(initialExamId ?? exams[0].id);
  const tabRefs = useRef<Partial<Record<Mode, HTMLButtonElement | null>>>({});

  const tabs: { mode: Mode; label: string }[] = [
    { mode: "course", label: labels.course },
    { mode: "exam", label: labels.exam },
  ];
  const view = mode === "course" ? course : (exams.find((exam) => exam.id === examId) ?? exams[0]).view;

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    const next: Mode = mode === "course" ? "exam" : "course";
    setMode(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <div className="flex flex-col gap-3 lg:gap-[18px]">
      <div role="tablist" aria-label={labels.basis} className="flex gap-1 rounded-xl border-[1.5px] p-1 md:self-start">
        {tabs.map((tab) => {
          const active = tab.mode === mode;
          return (
            <button
              key={tab.mode}
              ref={(node) => {
                tabRefs.current[tab.mode] = node;
              }}
              type="button"
              role="tab"
              id={`${id}-${tab.mode}`}
              aria-selected={active}
              aria-controls={`${id}-panel`}
              tabIndex={active ? 0 : -1}
              onClick={() => setMode(tab.mode)}
              onKeyDown={onKeyDown}
              className={cn(
                "min-h-11 flex-1 rounded-lg px-[18px] text-[15px] transition-colors md:flex-none",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                active ? "bg-primary font-bold text-primary-foreground" : "font-medium hover:bg-accent hover:text-primary"
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        id={`${id}-panel`}
        aria-labelledby={`${id}-${mode}`}
        className="flex flex-col gap-3 lg:gap-[18px]"
      >
        {mode === "exam" && (
          <label className="flex flex-col gap-1 md:w-[360px]">
            <span className="text-[13px] text-muted-foreground">{labels.chooseExam}</span>
            <span className="relative">
              <select
                value={examId}
                onChange={(event) => setExamId(event.target.value)}
                className="h-11 w-full appearance-none truncate rounded-lg border-[1.5px] border-input bg-background pr-10 pl-3 text-[15px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                {exams.map((exam) => (
                  <option key={exam.id} value={exam.id} className="bg-background text-foreground">
                    {exam.label}
                  </option>
                ))}
              </select>
              <ChevronDownIcon
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 right-3 size-[18px] -translate-y-1/2 text-muted-foreground"
              />
            </span>
          </label>
        )}
        <Position data={view.position} label={labels.position} />
        <RankingList key={mode === "course" ? "course" : examId} rows={view.rows} columns={view.columns} labels={labels} />
      </div>
    </div>
  );
}
