// Mock: লগইন করা শিক্ষার্থী কোন course-এ enrolled, কোনটা cart-এ, কোন লেকচার দেখা শেষ।
// শুধু `auth.ts`-এর MOCK_AUTH_STATUS "student" হলে খাটে; visitor হলে সব false।
// নানা অবস্থা দেখতে নিচের তালিকা বদলান। Backend এলে API থেকে আসবে।

import { getMockAuth } from "@/lib/mock-data/auth";
import type { CourseAccess } from "@/lib/types";

/** Enrolled course আর তার দেখা শেষ লেকচার */
const enrolledCourses: Record<string, string[]> = {
  "ssc-physics-full-course": ["ssc-phy-l1", "ssc-phy-l2"],
};

/** Cart-এ থাকা course (enrolled না) */
const cartCourseSlugs = ["hsc-physics-1st-paper"];

/** ম্যানুয়াল পেমেন্ট দিয়েছে, যাচাই বাকি (spec 3.4) */
const paymentPendingSlugs = ["ssc-chemistry-full-course"];

const noAccess: CourseAccess = { enrolled: false, inCart: false, paymentPending: false, watchedLectureIds: [] };

export function getMockCourseAccess(courseSlug: string): CourseAccess {
  if (getMockAuth().status !== "student") return noAccess;
  const watched = enrolledCourses[courseSlug];
  if (watched) return { ...noAccess, enrolled: true, watchedLectureIds: watched };
  if (paymentPendingSlugs.includes(courseSlug)) return { ...noAccess, paymentPending: true };
  return { ...noAccess, inCart: cartCourseSlugs.includes(courseSlug) };
}
