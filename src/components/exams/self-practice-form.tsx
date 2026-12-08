"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { ChevronDownIcon } from "lucide-react";
import { PortalSelect } from "@/components/portal/course-subject-filter";
import { filledButton } from "@/components/portal/portal-buttons";
import { routes } from "@/config/site";
import { fillText } from "@/lib/fill-text";
import { formatNumber } from "@/lib/format";
import { toEnglishDigits } from "@/lib/profile-validation";
import type { Difficulty, Locale, QuestionKind } from "@/lib/types";
import { cn } from "@/lib/utils";
import type { BankSubject } from "./exam-data";
import { Chip, MultiSelect, selectBoxClass } from "./multi-select";

export type SelfPracticeLabels = {
  title: string;
  subject: string;
  chapter: string;
  topic: string;
  difficulty: string;
  multiple: string;
  choose: string;
  chapterFirst: string;
  kinds: string;
  kindsHint: string;
  countPlaceholder: string;
  countLabel: string;
  board: string;
  boardHint: string;
  total: string;
  start: string;
  kind: Record<QuestionKind, string>;
  level: Record<Difficulty, string>;
};

const KINDS: QuestionKind[] = ["creative", "mcq", "short", "knowledge", "comprehension", "math"];
const LEVELS: Difficulty[] = ["easy", "medium", "hard"];

// "নিজে প্র্যাকটিস করো" (EX-B05 #২): বিষয় → অধ্যায় → টপিক, কঠিনতা, প্রশ্নের ধরন ও সংখ্যা। সব ঘর পূরণ না হলে
// "প্র্যাকটিস শুরু করো" দেখা যায় না। "বোর্ড পরীক্ষার কাঠামো" বাছলে ধরন ও সংখ্যার ঘর বন্ধ, মোট আসে বিষয়ের কাঠামো থেকে।
export function SelfPracticeForm({
  subjects,
  labels,
  locale,
}: {
  subjects: BankSubject[];
  labels: SelfPracticeLabels;
  locale: Locale;
}) {
  const id = useId();
  const [subjectId, setSubjectId] = useState(subjects[0].id);
  const [chapterIds, setChapterIds] = useState<string[]>([]);
  const [topicIds, setTopicIds] = useState<string[]>([]);
  const [levels, setLevels] = useState<string[]>([]);
  /** টিক দেওয়া ধরন → কয়টি (এখনো না লিখলে null) */
  const [counts, setCounts] = useState<Partial<Record<QuestionKind, number | null>>>({});
  const [board, setBoard] = useState(false);
  const [kindsOpen, setKindsOpen] = useState(false);

  const subject = subjects.find((item) => item.id === subjectId) ?? subjects[0];
  const topicsOf = (chapters: string[]) =>
    subject.chapters.filter((chapter) => chapters.includes(chapter.id)).flatMap((chapter) => chapter.topics);
  const topics = topicsOf(chapterIds);
  const n = (value: number) => formatNumber(value, locale);
  const moreText = (count: number) => `+${n(count)}`;

  const changeSubject = (value: string) => {
    setSubjectId(value);
    setChapterIds([]);
    setTopicIds([]);
  };
  // বাদ দেওয়া অধ্যায়ের টপিকও বাদ
  const changeChapters = (next: string[]) => {
    const allowed = topicsOf(next).map((topic) => topic.id);
    setChapterIds(next);
    setTopicIds((current) => current.filter((topicId) => allowed.includes(topicId)));
  };
  const toggleKind = (kind: QuestionKind) =>
    setCounts((current) => ({ ...current, [kind]: current[kind] === undefined ? null : undefined }));
  const changeCount = (kind: QuestionKind, text: string) => {
    const digits = toEnglishDigits(text).replace(/\D/g, "").slice(0, 2);
    setCounts((current) => ({ ...current, [kind]: Number(digits) || null }));
  };

  const ticked = KINDS.filter((kind) => counts[kind] !== undefined);
  const total = board ? subject.boardQuestionCount : ticked.reduce((sum, kind) => sum + (counts[kind] ?? 0), 0);
  const kindsReady = board || (ticked.length > 0 && ticked.every((kind) => counts[kind]));
  const ready = chapterIds.length > 0 && topicIds.length > 0 && levels.length > 0 && kindsReady;

  const query = new URLSearchParams({
    course: subject.courseSlug,
    subject: subject.id,
    chapters: chapterIds.join(","),
    topics: topicIds.join(","),
    levels: levels.join(","),
    questions: board ? "board" : ticked.map((kind) => `${kind}:${counts[kind]}`).join(","),
  }).toString();

  return (
    <section aria-labelledby={`${id}-title`} className="flex flex-col gap-3 rounded-xl border bg-card p-4">
      <h2 id={`${id}-title`} className="text-[17px] font-bold">
        {labels.title}
      </h2>
      <div className="grid gap-3.5 md:grid-cols-2 xl:grid-cols-4">
        <PortalSelect label={labels.subject} value={subject.id} onChange={changeSubject}>
          {subjects.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </PortalSelect>
        <MultiSelect
          label={labels.chapter}
          hint={labels.multiple}
          placeholder={labels.choose}
          options={subject.chapters}
          selected={chapterIds}
          onChange={changeChapters}
          moreText={moreText}
        />
        <MultiSelect
          label={labels.topic}
          hint={labels.multiple}
          placeholder={topics.length > 0 ? labels.choose : labels.chapterFirst}
          options={topics}
          selected={topicIds}
          onChange={setTopicIds}
          moreText={moreText}
        />
        <MultiSelect
          label={labels.difficulty}
          hint={labels.multiple}
          placeholder={labels.choose}
          options={LEVELS.map((level) => ({ id: level, label: labels.level[level] }))}
          selected={levels}
          onChange={setLevels}
          moreText={moreText}
        />
      </div>

      <div className="flex flex-col gap-1">
        <span id={`${id}-kinds-label`} className="text-[13px] font-semibold">
          {labels.kinds}
        </span>
        <button
          type="button"
          id={`${id}-kinds-button`}
          aria-expanded={kindsOpen}
          aria-controls={`${id}-kinds`}
          aria-labelledby={`${id}-kinds-label ${id}-kinds-button`}
          onClick={() => setKindsOpen((open) => !open)}
          className={cn(selectBoxClass, kindsOpen && "rounded-b-none border-primary")}
        >
          {board ? (
            <Chip>{labels.board}</Chip>
          ) : ticked.length === 0 ? (
            <span className="pl-1 text-[15px] text-muted-foreground">{labels.choose}</span>
          ) : (
            ticked.map((kind) => {
              const count = counts[kind];
              return <Chip key={kind}>{count ? `${labels.kind[kind]} ${n(count)}` : labels.kind[kind]}</Chip>;
            })
          )}
          <ChevronDownIcon
            aria-hidden="true"
            className={cn("absolute top-[13px] right-2.5 size-[18px] text-muted-foreground", kindsOpen && "rotate-180")}
          />
        </button>
        <div
          id={`${id}-kinds`}
          role="group"
          aria-labelledby={`${id}-kinds-label`}
          hidden={!kindsOpen}
          className="-mt-1 rounded-b-lg border border-t-0 border-primary bg-background p-2 shadow-[0_8px_20px_rgb(0_0_0/0.10)]"
        >
          <p className="px-2.5 pt-0.5 pb-2 text-[13px] text-muted-foreground">{labels.kindsHint}</p>
          <ul className="grid gap-x-4 gap-y-1 md:grid-cols-2">
            {KINDS.map((kind) => {
              const count = counts[kind];
              const on = count !== undefined;
              return (
                <li
                  key={kind}
                  className={cn(
                    "flex items-center gap-2.5 rounded-lg px-2.5 py-[3px]",
                    on && !board && "bg-muted",
                    board && "opacity-50"
                  )}
                >
                  <label className={cn("flex min-h-11 min-w-0 flex-1 items-center gap-2.5 text-[15px]", on && "font-semibold")}>
                    <input
                      type="checkbox"
                      checked={on}
                      disabled={board}
                      onChange={() => toggleKind(kind)}
                      className="size-5 shrink-0 accent-primary"
                    />
                    {labels.kind[kind]}
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    value={count ? n(count) : ""}
                    placeholder={labels.countPlaceholder}
                    disabled={!on || board}
                    onChange={(event) => changeCount(kind, event.target.value)}
                    aria-label={fillText(labels.countLabel, { kind: labels.kind[kind] })}
                    className="h-11 w-[70px] rounded-md border border-input bg-background px-2 text-center text-[15px] focus-visible:outline-2 focus-visible:outline-primary disabled:border-border disabled:bg-muted"
                  />
                </li>
              );
            })}
          </ul>
          <label className="mt-1 flex min-h-11 cursor-pointer items-start gap-2.5 border-t px-2.5 py-2.5 text-[15px]">
            <input
              type="checkbox"
              checked={board}
              onChange={(event) => setBoard(event.target.checked)}
              className="mt-0.5 size-5 shrink-0 accent-primary"
            />
            <span className="flex flex-col gap-0.5">
              {labels.board}
              <span className="text-[13px] text-muted-foreground">{labels.boardHint}</span>
            </span>
          </label>
        </div>
      </div>

      {total > 0 && (
        <div className="flex flex-col items-center gap-2 md:flex-row md:justify-end md:gap-4">
          <p aria-live="polite" className="text-sm text-muted-foreground">
            {fillText(labels.total, { count: n(total) })}
          </p>
          {ready && (
            <Link href={routes.newPractice(query)} prefetch={false} className={cn(filledButton, "w-full md:w-[220px]")}>
              {labels.start}
            </Link>
          )}
        </div>
      )}
    </section>
  );
}
