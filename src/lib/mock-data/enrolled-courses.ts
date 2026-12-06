// Mock: student-এর ভর্তি হওয়া কোর্স (D-02) আর প্রতি কোর্সে শেষ দেখা লেকচার (D-01-এর "চালিয়ে যাও")।
// চলমান কোর্স = mock account-এর enrolled cookie (`auth.ts`, D-123) — ফ্রি এনরোল করলে নতুন কোর্স ০% নিয়ে আসে।
// পুরোনো কোর্স (ইতিহাস) শুধু নমুনা student account-এ। Backend এলে `/me/courses`, `/me/courses/continue`।
//
// "কত আগে খোলা"-র সময় এখনকার সময় থেকে বানানো, তাই এই file-এর function শুধু page-এর `await connection()`-এর
// পরে ডাকতে হবে (D-96)।

import type { ContinueWatchingItem, EnrolledCourse } from "@/lib/types";
import { getMockAccount } from "./auth";
import { getMockCourseDetail } from "./course-details";

const HOUR = 3_600_000;

/** চলমান কোর্সে কোথায় থেমেছিল (নমুনা); তালিকায় না থাকলে প্রথম লেকচার, ০% (D-B04) */
const progressBySlug: Record<
  string,
  { progressPercent: number; chapterIndex: number; lectureIndex: number; resumeAtSeconds: number; hoursAgo: number }
> = {
  "ssc-physics-full-course": { progressPercent: 35, chapterIndex: 2, lectureIndex: 0, resumeAtSeconds: 750, hoursAgo: 3 },
  "ssc-general-math": { progressPercent: 80, chapterIndex: 0, lectureIndex: 1, resumeAtSeconds: 250, hoursAgo: 26 },
};

/** পুরোনো কোর্স (নমুনা student): একটা এখনো দেখা যায়, একটার দেখার সময় শেষ (MC-B05) */
const oldCourses: Omit<EnrolledCourse, "lastOpenedAt">[] = [
  {
    courseSlug: "ssc-ict-basics",
    status: "old",
    progressPercent: 100,
    endedAt: "2026-06-30T00:00:00+06:00",
    canWatch: true,
  },
  {
    courseSlug: "ssc-bangla-1st-paper",
    status: "old",
    progressPercent: 72,
    endedAt: "2025-02-28T00:00:00+06:00",
    canWatch: false,
  },
];

/** সব ভর্তি কোর্স, সবচেয়ে সম্প্রতি খোলা আগে (MC-B02)। Student না হলে ফাঁকা। */
export async function getMockEnrolledCourses(): Promise<EnrolledCourse[]> {
  const data = await getMockAccount();
  if (!data) return [];
  const now = Date.now();
  // Cookie-র ক্রম = ভর্তির ক্রম; নমুনা না থাকা (নতুন ফ্রি এনরোল) কোর্স সবচেয়ে নতুন ধরা
  const active: EnrolledCourse[] = data.enrolled.map((courseSlug) => {
    const progress = progressBySlug[courseSlug];
    return {
      courseSlug,
      status: "active",
      progressPercent: progress?.progressPercent ?? 0,
      lastOpenedAt: new Date(now - (progress?.hoursAgo ?? 0.1) * HOUR).toISOString(),
      endedAt: null,
      canWatch: true,
    };
  });
  const old: EnrolledCourse[] =
    data.account === "student"
      ? oldCourses.map((course, index) => ({
          ...course,
          lastOpenedAt: new Date(now - (200 + index * 100) * 24 * HOUR).toISOString(),
        }))
      : [];
  return [...active, ...old].sort((a, b) => b.lastOpenedAt.localeCompare(a.lastOpenedAt));
}

/** প্রতি চলমান কোর্সে শেষ দেখা লেকচার, সম্প্রতি দেখা আগে (D-B04) */
export async function getMockContinueWatching(): Promise<ContinueWatchingItem[]> {
  const courses = (await getMockEnrolledCourses()).filter((course) => course.status === "active");
  return courses.flatMap((course) => {
    const chapters = getMockCourseDetail(course.courseSlug)?.detail.chapters ?? [];
    const progress = progressBySlug[course.courseSlug];
    const chapterIndex = Math.min(progress?.chapterIndex ?? 0, Math.max(chapters.length - 1, 0));
    const chapter = chapters[chapterIndex];
    const lecture = chapter?.lectures[Math.min(progress?.lectureIndex ?? 0, chapter.lectures.length - 1)];
    if (!lecture) return [];
    return [
      {
        courseSlug: course.courseSlug,
        chapterNumber: chapterIndex + 1,
        lectureId: lecture.id,
        lectureTitle: lecture.title,
        progressPercent: course.progressPercent,
        resumeAtSeconds: progress?.resumeAtSeconds ?? 0,
      },
    ];
  });
}
