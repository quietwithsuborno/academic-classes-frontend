// পরীক্ষা page-এর server → client data: সব লেখা server-এ চালু ভাষায় তৈরি (D-32)

type InCourse = { courseSlug: string; subjectId: string };

export type LiveExamItem = InCourse & {
  id: string;
  startsAt: number;
  endsAt: number;
  dayKey: string;
  dayHeading: string;
  title: string;
  formatLabel: string;
  windowText: string;
  /** "২৫টি প্রশ্ন", "মোট ২৫ নম্বর"… */
  facts: string[];
  href: string;
  submitted: {
    text: string;
    mcqScore: string | null;
    /** CQ-এর রেজাল্ট কবে; শুধু MCQ হলে null */
    cqNote: string | null;
    resultHref: string | null;
  } | null;
};

export type PracticeItem = InCourse & {
  id: string;
  href: string;
  chapterKey: string;
  chapterHeading: string;
  lectureText: string;
  pendingTitle: string;
  pendingMeta: string;
  meta: string;
  /** null = বাকি */
  bestText: string | null;
};

export type SelfPracticeItem = InCourse & {
  id: string;
  href: string;
  title: string;
  meta: string;
  date: string;
  scoreText: string | null;
};

export type Option = { id: string; label: string };

export type BankSubject = {
  id: string;
  name: string;
  courseSlug: string;
  boardQuestionCount: number;
  chapters: (Option & { short: string; topics: Option[] })[];
};
