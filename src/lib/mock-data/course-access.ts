// Mock: লগইন করা শিক্ষার্থী কোন course-এ enrolled, কোনটা cart-এ, কোন লেকচার দেখা শেষ।
// Enrolled আর cart আসে mock account-এর cookie থেকে (`auth.ts`, D-123); visitor হলে সব false।
// Backend এলে API থেকে আসবে।

import { getMockAccount } from "@/lib/mock-data/auth";
import { getMockLectureProgress } from "@/lib/mock-data/lecture-progress";
import type { CourseAccess } from "@/lib/types";

/** ম্যানুয়াল পেমেন্ট দিয়েছে, যাচাই বাকি (spec 3.4) — শুধু নমুনা student account-এ */
const paymentPendingSlugs = ["ssc-chemistry-full-course"];

const noAccess: CourseAccess = { enrolled: false, inCart: false, paymentPending: false, watchedLectureIds: [] };

export async function getMockCourseAccess(courseSlug: string): Promise<CourseAccess> {
  const data = await getMockAccount();
  if (!data) return noAccess;
  if (data.enrolled.includes(courseSlug)) {
    return { ...noAccess, enrolled: true, watchedLectureIds: getMockLectureProgress(courseSlug).completed };
  }
  if (data.account === "student" && paymentPendingSlugs.includes(courseSlug)) return { ...noAccess, paymentPending: true };
  return { ...noAccess, inCart: data.cart.includes(courseSlug) };
}
