// Mock: Dashboard (D-01)-এর data — সারাংশের সংখ্যা, নোটিশ, লাইভ ক্লাস/পরীক্ষা, সাম্প্রতিক কার্যক্রম,
// ঘণ্টার অপঠিত সংখ্যা। সব শুধু student-এর (portal-এ পাহারা আছে, D-135)।
// Backend এলে: `/me/dashboard/summary`, `/me/notices`, `/me/live-sessions`, `/me/activities`, `/me/notifications`।
//
// সময়গুলো এখনকার সময় থেকে বানানো (যাতে "এখন চলছে" সবসময় চলমান দেখায়), তাই শুধু page-এর
// `await connection()`-এর পরে ডাকতে হবে (D-96)।

import type { DashboardActivity, DashboardSummary, LiveSession, Notice } from "@/lib/types";
import { getMockAccount } from "./auth";
import { getMockEnrolledCourses } from "./enrolled-courses";
import { getMockPracticeExams } from "./exams";
import { countPendingHomework } from "./homework";
import { mockCoursePosition } from "./leaderboard";
import { liveCourseSlugs } from "./live-exams";
import { getMockStudentRoutines, routineEntryEnd } from "./routine";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;

/** নমুনা student account-এর বাড়তি data আছে কি না; ফ্রি এনরোল করে student হওয়া নতুন account-এ এগুলো ফাঁকা */
async function isSeedStudent() {
  return (await getMockAccount())?.account === "student";
}

export async function getMockDashboardSummary(): Promise<DashboardSummary> {
  const activeCourseCount = (await getMockEnrolledCourses()).filter((course) => course.status === "active").length;
  if (!(await isSeedStudent())) {
    return { activeCourseCount, homeworkPending: 0, practiceExamsPending: 0, averageScorePercent: null, leaderboard: null };
  }
  return {
    activeCourseCount,
    // D-05 আর D-04-এর একই data থেকে, যাতে সংখ্যা মেলে
    homeworkPending: await countPendingHomework(),
    practiceExamsPending: (await getMockPracticeExams()).filter((exam) => exam.bestScore === null).length,
    averageScorePercent: 72,
    // প্রথম লাইভ কোর্সের লিডারবোর্ডে (D-07)
    leaderboard: mockCoursePosition(liveCourseSlugs[0]),
  };
}

/** ঘণ্টার অপঠিত সংখ্যা (D-B14, D-B19) — সব ধরনের notification, নোটিশ box-এর চেয়ে বেশি হতে পারে */
export async function getMockUnreadNotificationCount(): Promise<number> {
  return (await isSeedStudent()) ? 3 : 1;
}

/** নোটিশ, নতুন আগে (D-B18) */
export async function getMockNotices(limit: number): Promise<Notice[]> {
  const now = Date.now();
  const notices: Notice[] = [
    {
      id: "ntc_3",
      title: { bn: "কালকের ক্লাস রাত ৯টার বদলে ১০টায় হবে", en: "Tomorrow's class moves from 9 PM to 10 PM" },
      author: { kind: "teacher", teacherName: { bn: "তানভীর হাসান", en: "Tanvir Hasan" }, courseSlug: "ssc-physics-full-course" },
      publishedAt: new Date(now - HOUR).toISOString(),
      read: false,
    },
    {
      id: "ntc_2",
      title: { bn: "শুক্রবার সব কোর্সের ক্লাস বন্ধ থাকবে", en: "All classes are off on Friday" },
      author: { kind: "admin" },
      publishedAt: new Date(now - 5 * HOUR).toISOString(),
      read: false,
    },
    {
      id: "ntc_1",
      title: { bn: "অধ্যায় ৪-এর নোট আপলোড করা হয়েছে", en: "Chapter 4 notes have been uploaded" },
      author: { kind: "teacher", teacherName: { bn: "নুসরাত জাহান", en: "Nusrat Jahan" }, courseSlug: "ssc-general-math" },
      publishedAt: new Date(now - 30 * HOUR).toISOString(),
      read: true,
    },
  ];
  // Admin-এর সাধারণ নোটিশ সবাই পায়; শিক্ষকের নোটিশ শুধু সেই কোর্সের student
  const enrolled = new Set((await getMockEnrolledCourses()).map((course) => course.courseSlug));
  return notices
    .filter((notice) => notice.author.kind === "admin" || enrolled.has(notice.author.courseSlug))
    .slice(0, limit);
}

/**
 * Student-এর কোর্সের লাইভ ক্লাস ও পরীক্ষা, শুরুর সময়ের ক্রমে। "এখন চলছে" = শুরু হয়েছে, শেষ হয়নি;
 * "আসন্ন" = এখনো শুরু হয়নি (D-B06, D-B23)। রুটিনের data থেকেই আসবে (D-03)।
 */
export async function getMockLiveSessions(): Promise<LiveSession[]> {
  // রুটিন (D-03) থেকে: যা এখনো শেষ হয়নি, সব কোর্স মিলিয়ে সময়ের ক্রমে (D-143)
  const routines = await getMockStudentRoutines();
  const now = Date.now();
  return routines
    .flatMap((routine) => routine.entries)
    // জমা দেওয়া পরীক্ষা আর "এখন চলছে"-তে না
    .filter((entry) => Date.parse(routineEntryEnd(entry)) > now && !(entry.kind === "live-exam" && entry.submittedAt))
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt))
    .map((entry): LiveSession => {
      const base = { id: entry.id, courseSlug: entry.courseSlug, startsAt: entry.startsAt, endsAt: routineEntryEnd(entry) };
      return entry.kind === "live-class"
        ? {
            ...base,
            kind: "class",
            title: { bn: `${entry.subject.bn} · ${entry.topic.bn}`, en: `${entry.subject.en ?? entry.subject.bn} · ${entry.topic.en ?? entry.topic.bn}` },
            teacherName: entry.mentorName,
          }
        : { ...base, kind: "exam", title: entry.topic, questionCount: entry.questionCount, durationMinutes: entry.durationMinutes };
    });
}

/** সাম্প্রতিক কার্যক্রম, নতুন আগে (D-B10) */
export async function getMockActivities(limit: number): Promise<DashboardActivity[]> {
  if (!(await isSeedStudent())) return [];
  const now = Date.now();
  const activities: DashboardActivity[] = [
    {
      id: "act_1",
      kind: "result",
      courseSlug: "ssc-physics-full-course",
      examTitle: { bn: "ভৌত রাশি ও পরিমাপ পরীক্ষার", en: "Physical quantities and measurement exam" },
      score: 18,
      total: 25,
      at: new Date(now - 2 * HOUR).toISOString(),
    },
    {
      id: "act_2",
      kind: "homework-comment",
      courseSlug: "ssc-general-math",
      comment: "সমাধানের ধাপগুলো ঠিক আছে, তবে শেষ লাইনে এককটা লিখতে ভুলে গেছ…",
      at: new Date(now - 22 * HOUR).toISOString(),
    },
    {
      id: "act_3",
      kind: "lecture-complete",
      courseSlug: "ssc-physics-full-course",
      lectureTitle: { bn: "দ্রুতি, বেগ ও ত্বরণ", en: "Speed, Velocity and Acceleration" },
      at: new Date(now - 26 * HOUR).toISOString(),
    },
  ];
  return activities.slice(0, limit);
}
