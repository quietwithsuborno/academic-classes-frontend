// Mock: পরীক্ষা page (D-04)। লাইভ ও আসন্ন পরীক্ষা রুটিনের mock থেকে, যাতে Dashboard, রুটিন আর এই page একই কথা বলে;
// প্র্যাকটিস কোর্সের লেকচার থেকে। সময় এখনকার থেকে বানানো, তাই `await connection()`-এর পরে ডাকতে হবে (D-96)।

import type { CourseLecture, ExamSetup, LiveExam, LocalizedText, PracticeExam, SelfPractice } from "@/lib/types";
import { getMockAccount } from "./auth";
import { getMockCourseSubjects, getMockSubjectChapters } from "./course-subjects";
import { getMockStudentRoutines, routineEntryEnd } from "./routine";

const DAY = 24 * 60 * 60_000;

type MockSetup = Omit<ExamSetup, "durationMinutes" | "mcqCount">;
const mcq = (totalMarks: number, negativePerWrong = 0.25): MockSetup => ({ format: "mcq", cqCount: 0, totalMarks, negativePerWrong });
const mcqCq = (cqCount: number, totalMarks: number): MockSetup => ({ format: "mcq-cq", cqCount, totalMarks, negativePerWrong: 0 });

/** রুটিনের entry-র id ধরে exam setting; না থাকলে শুধু MCQ, প্রতি প্রশ্নে ১ নম্বর */
const setups: Record<string, MockSetup> = {
  live_exam_submitted: mcqCq(4, 100),
  rt_math_hm_quiz: mcq(15, 0),
  rt_math_model: mcqCq(4, 100),
  rt_math_review: mcqCq(2, 50),
  rt_phy_7: mcqCq(5, 85),
};

export async function getMockLiveExams(): Promise<LiveExam[]> {
  const now = Date.now();
  return (await getMockStudentRoutines())
    .flatMap((routine) => routine.entries)
    .flatMap((entry): LiveExam[] => {
      const endsAt = routineEntryEnd(entry);
      if (entry.kind !== "live-exam" || Date.parse(endsAt) <= now) return [];
      const subjects = getMockCourseSubjects(entry.courseSlug);
      const setup = setups[entry.id] ?? mcq(entry.questionCount);
      const title: LocalizedText = {
        bn: `${entry.chapter.bn} ${entry.topic.bn}`,
        en: `${entry.chapter.en ?? entry.chapter.bn} ${entry.topic.en ?? entry.topic.bn}`,
      };
      const mcqCount = entry.questionCount - setup.cqCount;
      return [
        {
          examId: entry.id,
          courseSlug: entry.courseSlug,
          subjectId: subjects.find((subject) => subject.name.bn === entry.subject.bn)?.id ?? subjects[0]?.id ?? "",
          title,
          startsAt: entry.startsAt,
          endsAt,
          setup: { ...setup, mcqCount, durationMinutes: entry.durationMinutes },
          submission: entry.submittedAt
            ? {
                submittedAt: entry.submittedAt,
                mcqScore: mcqCount > 0 ? { score: Math.round(mcqCount * 0.8), total: mcqCount } : null,
                cqResultInDays: setup.cqCount > 0 ? { min: 1, max: 2 } : null,
              }
            : null,
        },
      ];
    })
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt));
}

/** লেকচারের প্র্যাকটিস: দেওয়া হলে সেরা নম্বর, না দিলে null (= "বাকি") */
const practiceByLecture: Record<string, { questionCount: number; bestScore: number | null }> = {
  "ssc-phy-l2": { questionCount: 10, bestScore: 8 },
  "ssc-phy-l3": { questionCount: 10, bestScore: 9 },
  "ssc-phy-l4": { questionCount: 15, bestScore: 11 },
  "ssc-phy-l5": { questionCount: 15, bestScore: null },
  "ssc-phy-l6": { questionCount: 10, bestScore: null },
  "ssc-general-math-l6": { questionCount: 10, bestScore: 7 },
  "ssc-general-math-l7": { questionCount: 10, bestScore: 9 },
  "combo-physics-l1": { questionCount: 10, bestScore: 8 },
  "ssc-ict-basics-l3": { questionCount: 10, bestScore: 10 },
  "ssc-bangla-1st-paper-l3": { questionCount: 10, bestScore: 6 },
};

/** D-09-এর প্র্যাকটিসের সারি: লেকচারে প্র্যাকটিস থাকলে তার প্রশ্নসংখ্যা আর সেরা নম্বর */
export function getMockLecturePractice(lecture: CourseLecture) {
  if (!lecture.hasPracticeExam) return null;
  return practiceByLecture[lecture.id] ?? { questionCount: 10, bestScore: null };
}

async function seedEnrolled(): Promise<string[]> {
  const account = await getMockAccount();
  return account?.account === "student" ? account.enrolled : [];
}

export async function getMockPracticeExams(): Promise<PracticeExam[]> {
  return (await seedEnrolled()).flatMap((courseSlug) =>
    getMockSubjectChapters(courseSlug).flatMap((subject) => subject.chapters.flatMap((chapter, chapterIndex) =>
      chapter.lectures.flatMap((lecture, lectureIndex): PracticeExam[] => {
        const practice = practiceByLecture[lecture.id];
        if (!practice) return [];
        return [
          {
            id: lecture.id,
            courseSlug,
            subjectId: subject.id,
            chapterNumber: chapterIndex + 1,
            chapterTitle: chapter.title,
            lectureNumber: lectureIndex + 1,
            lectureTitle: lecture.title,
            ...practice,
          },
        ];
      })
    ))
  );
}

/** নিজে করা প্র্যাকটিস, নতুনটা আগে */
export async function getMockSelfPractices(): Promise<SelfPractice[]> {
  const enrolled = await seedEnrolled();
  const at = (days: number) => new Date(Date.now() - days * DAY).toISOString();
  const items: SelfPractice[] = [
    { id: "sp_1", courseSlug: "ssc-physics-full-course", subjectId: "physics", chapterNumbers: [2, 3], questions: [{ kind: "mcq", count: 20 }], difficulties: ["medium", "hard"], takenAt: at(1), score: { score: 16, total: 20 } },
    { id: "sp_2", courseSlug: "ssc-physics-full-course", subjectId: "physics", chapterNumbers: [1, 2, 3], questions: "board", difficulties: ["easy", "medium", "hard"], takenAt: at(3), score: null },
    { id: "sp_3", courseSlug: "ssc-physics-full-course", subjectId: "physics", chapterNumbers: [1], questions: [{ kind: "creative", count: 2 }, { kind: "knowledge", count: 5 }], difficulties: ["easy"], takenAt: at(6), score: null },
    { id: "sp_4", courseSlug: "ssc-general-math", subjectId: "higher-math", chapterNumbers: [1], questions: [{ kind: "mcq", count: 10 }], difficulties: ["easy", "medium"], takenAt: at(4), score: { score: 7, total: 10 } },
  ];
  return items.filter((item) => enrolled.includes(item.courseSlug));
}
