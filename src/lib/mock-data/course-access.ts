// Mock: লগইন করা শিক্ষার্থী কোন course-এ enrolled, কোনটা cart-এ, কোন লেকচার দেখা শেষ।
// Enrolled আর cart আসে mock account-এর cookie থেকে (`auth.ts`, D-123); visitor হলে সব false।
// Backend এলে API থেকে আসবে।

import { getMockAccount } from "@/lib/mock-data/auth";
import type { CourseAccess } from "@/lib/types";

/** Enrolled course-এ দেখা শেষ লেকচার (নমুনা) */
const watchedLectures: Record<string, string[]> = {
  "ssc-physics-full-course": ["ssc-phy-l1", "ssc-phy-l2"],
};

/** ম্যানুয়াল পেমেন্ট দিয়েছে, যাচাই বাকি (spec 3.4) — শুধু নমুনা student account-এ */
const paymentPendingSlugs = ["ssc-chemistry-full-course"];

const noAccess: CourseAccess = { enrolled: false, inCart: false, paymentPending: false, watchedLectureIds: [] };

export async function getMockCourseAccess(courseSlug: string): Promise<CourseAccess> {
  const data = await getMockAccount();
  if (!data) return noAccess;
  if (data.enrolled.includes(courseSlug)) {
    return { ...noAccess, enrolled: true, watchedLectureIds: watchedLectures[courseSlug] ?? [] };
  }
  if (data.account === "student" && paymentPendingSlugs.includes(courseSlug)) return { ...noAccess, paymentPending: true };
  return { ...noAccess, inCart: data.cart.includes(courseSlug) };
}
