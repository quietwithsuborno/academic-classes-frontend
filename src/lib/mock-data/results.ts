// Mock: Student-এর লাইভ পরীক্ষার রেজাল্ট আর মার্কশিট (D-06)। নমুনা student-এর দুই লাইভ কোর্স (D-147)।
// Backend এলে: `/me/results?course=`, `/me/results/:examId/marksheet`, `/me/leaderboard/summary`।
//
// পরীক্ষার তারিখ আজ থেকে গোনা (রুটিনের আগের পরীক্ষার সাথে মেলে, D-143), তাই শুধু page-এর
// `await connection()`-এর পরে ডাকতে হবে (D-96)।

import { dayKey } from "@/lib/schedule-format";
import type { CourseResultSummary, LiveExamResult, LocalizedText, Marksheet } from "@/lib/types";
import { getMockAccount, getMockAuth } from "./auth";
import { getMockEnrolledCourses } from "./enrolled-courses";

const DAY = 24 * 60 * 60_000;

/** বাংলাদেশের সময়ে আজ থেকে `daysAhead` দিন পরের "HH:MM" (ISO) */
function dhakaTime(now: number, daysAhead: number, clock: string) {
  return new Date(`${dayKey(now + daysAhead * DAY)}T${clock}:00+06:00`).toISOString();
}

const PHYSICS = "ssc-physics-full-course";
const MATH = "ssc-general-math";

type MockExam = {
  examId: string;
  courseSlug: string;
  title: LocalizedText;
  format: LiveExamResult["format"];
  daysAgo: number;
  clock: string;
} & (
  | { status: "published"; isNew: boolean; publishedAfterDays: number; marksheet: Pick<Marksheet, "rank" | "participants" | "highestScore" | "mcq" | "cq"> }
  | { status: "reviewing" }
  | { status: "absent" }
);

const exams: MockExam[] = [
  // ---------- পদার্থবিজ্ঞান ----------
  {
    examId: "ex_phy_model_2",
    courseSlug: PHYSICS,
    title: { bn: "অধ্যায় ১–২ মডেল টেস্ট", en: "Chapters 1–2 model test" },
    format: "mcq-cq",
    daysAgo: 1,
    clock: "10:00",
    status: "reviewing",
  },
  {
    // রুটিনের আগের পরীক্ষা `rt_phy_3`
    examId: "rt_phy_3",
    courseSlug: PHYSICS,
    title: { bn: "অধ্যায় ১–২ MCQ পরীক্ষা", en: "Chapters 1–2 MCQ exam" },
    format: "mcq",
    daysAgo: 2,
    clock: "21:00",
    status: "published",
    isNew: true,
    publishedAfterDays: 0,
    marksheet: {
      rank: 5,
      participants: 120,
      highestScore: 25,
      mcq: { questionCount: 25, correct: 23, wrong: 2, skipped: 0, markPerCorrect: 1, negativePerWrong: 0.5, score: 22, totalMarks: 25 },
      cq: null,
    },
  },
  {
    examId: "ex_phy_written_1",
    courseSlug: PHYSICS,
    title: { bn: "অধ্যায় ১ লিখিত পরীক্ষা", en: "Chapter 1 written exam" },
    format: "cq",
    daysAgo: 9,
    clock: "21:00",
    status: "published",
    isNew: false,
    publishedAfterDays: 2,
    marksheet: {
      rank: 8,
      participants: 108,
      highestScore: 38,
      mcq: null,
      cq: {
        questions: [9, 8, 7, 8].map((score, index) => ({ number: index + 1, score, totalMarks: 10 })),
        score: 32,
        totalMarks: 40,
        teacherComment: "৩ নম্বর প্রশ্নে একক লেখোনি, তাই ২ নম্বর কাটা। বাকি উত্তর গোছানো।",
        hasAnnotatedScript: true,
      },
    },
  },
  {
    examId: "ex_phy_model_1",
    courseSlug: PHYSICS,
    title: { bn: "অধ্যায় ১ মডেল টেস্ট", en: "Chapter 1 model test" },
    format: "mcq-cq",
    daysAgo: 12,
    clock: "10:00",
    status: "published",
    isNew: false,
    publishedAfterDays: 2,
    marksheet: {
      rank: 12,
      participants: 115,
      highestScore: 92,
      mcq: { questionCount: 30, correct: 24, wrong: 4, skipped: 2, markPerCorrect: 1, negativePerWrong: 0.25, score: 23, totalMarks: 30 },
      cq: {
        questions: [9, 8, 7, 10, 6, 5, 6].map((score, index) => ({ number: index + 1, score, totalMarks: 10 })),
        score: 51,
        totalMarks: 70,
        teacherComment: "৬ নম্বর প্রশ্নে চিত্র দাওনি; চিত্রসহ লিখলে পুরো নম্বর পেতে।",
        hasAnnotatedScript: true,
      },
    },
  },
  {
    examId: "ex_phy_weekly_1",
    courseSlug: PHYSICS,
    title: { bn: "অধ্যায় ১ সাপ্তাহিক পরীক্ষা", en: "Chapter 1 weekly exam" },
    format: "mcq",
    daysAgo: 15,
    clock: "21:00",
    status: "absent",
  },
  // ---------- গণিত ----------
  {
    // রুটিনের আগের পরীক্ষা `rt_math_2`
    examId: "rt_math_2",
    courseSlug: MATH,
    title: { bn: "বাস্তব সংখ্যা MCQ পরীক্ষা", en: "Real numbers MCQ exam" },
    format: "mcq",
    daysAgo: 3,
    clock: "08:00",
    status: "published",
    isNew: false,
    publishedAfterDays: 0,
    marksheet: {
      rank: 9,
      participants: 96,
      highestScore: 20,
      mcq: { questionCount: 20, correct: 18, wrong: 2, skipped: 0, markPerCorrect: 1, negativePerWrong: 0.5, score: 17, totalMarks: 20 },
      cq: null,
    },
  },
  {
    examId: "ex_math_written_1",
    courseSlug: MATH,
    title: { bn: "অধ্যায় ১ লিখিত পরীক্ষা", en: "Chapter 1 written exam" },
    format: "cq",
    daysAgo: 10,
    clock: "19:00",
    status: "published",
    isNew: false,
    publishedAfterDays: 1,
    marksheet: {
      rank: 18,
      participants: 90,
      highestScore: 29,
      mcq: null,
      cq: {
        questions: [8, 7, 9].map((score, index) => ({ number: index + 1, score, totalMarks: 10 })),
        score: 24,
        totalMarks: 30,
        teacherComment: null,
        hasAnnotatedScript: false,
      },
    },
  },
];

const leaderboardRanks: Record<string, number | null> = { [PHYSICS]: 12, [MATH]: 18 };

async function isSeedStudent() {
  return (await getMockAccount())?.account === "student";
}

async function activeCourseSlugs() {
  return new Set(
    (await getMockEnrolledCourses()).filter((course) => course.status === "active").map((course) => course.courseSlug)
  );
}

function toResult(exam: MockExam, now: number): LiveExamResult {
  const base = {
    examId: exam.examId,
    courseSlug: exam.courseSlug,
    title: exam.title,
    format: exam.format,
    examDate: dhakaTime(now, -exam.daysAgo, exam.clock),
  };
  if (exam.status === "published") {
    const { rank, participants, mcq, cq } = exam.marksheet;
    return {
      ...base,
      status: "published",
      score: (mcq?.score ?? 0) + (cq?.score ?? 0),
      totalMarks: (mcq?.totalMarks ?? 0) + (cq?.totalMarks ?? 0),
      rank,
      participants,
      isNew: exam.isNew,
    };
  }
  return exam.status === "reviewing"
    ? { ...base, status: "reviewing", resultInDays: { min: 1, max: 2 } }
    : { ...base, status: "absent" };
}

/** Student-এর চলমান লাইভ কোর্সের রেজাল্ট, কোর্স ধরে; প্রতিটার তালিকা নতুনটা আগে */
export async function getMockResults(): Promise<{ summary: CourseResultSummary; results: LiveExamResult[] }[]> {
  if (!(await isSeedStudent())) return [];
  const active = await activeCourseSlugs();
  const now = Date.now();
  return Object.keys(leaderboardRanks)
    .filter((slug) => active.has(slug))
    .map((slug) => ({
      summary: { courseSlug: slug, leaderboardRank: leaderboardRanks[slug] },
      results: exams
        .filter((exam) => exam.courseSlug === slug)
        .map((exam) => toResult(exam, now))
        .sort((a, b) => b.examDate.localeCompare(a.examDate)),
    }));
}

/** একটা প্রকাশিত পরীক্ষার মার্কশিট; না পেলে বা প্রকাশ না হলে null (page তখন 404) */
export async function getMockMarksheet(examId: string): Promise<Marksheet | null> {
  if (!(await isSeedStudent())) return null;
  const exam = exams.find((item) => item.examId === examId);
  if (!exam || exam.status !== "published" || !(await activeCourseSlugs()).has(exam.courseSlug)) return null;
  const auth = await getMockAuth();
  const now = Date.now();
  const { mcq, cq } = exam.marksheet;
  return {
    examId: exam.examId,
    courseSlug: exam.courseSlug,
    title: exam.title,
    format: exam.format,
    examDate: dhakaTime(now, -exam.daysAgo, exam.clock),
    publishedAt: dhakaTime(now, -exam.daysAgo + exam.publishedAfterDays, "18:00"),
    studentName: auth.status === "visitor" ? "" : auth.user.name,
    score: (mcq?.score ?? 0) + (cq?.score ?? 0),
    totalMarks: (mcq?.totalMarks ?? 0) + (cq?.totalMarks ?? 0),
    ...exam.marksheet,
  };
}
