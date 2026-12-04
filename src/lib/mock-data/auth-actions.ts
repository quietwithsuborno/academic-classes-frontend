"use server";

import { cookies } from "next/headers";
import type { LoggedInStatus } from "@/lib/types";
import {
  MOCK_AUTH_COOKIE,
  MOCK_CART_COOKIE,
  MOCK_ENROLLED_COOKIE,
  MOCK_LOGIN_AS,
  getMockAccount,
  mockAccountSeed,
} from "./auth";
import { getMockCourses } from "./courses";
import { MOCK_PROFILE_COOKIE, mockProfileSeed } from "./profile";

// Mock login/logout আর account-এর কাজ (D-114, D-123): login popup, avatar menu, কেনার card থেকে ডাকা হয়।
// Backend এলে: Google OAuth → আমাদের session (spec A-B21), cart আর enroll-এর API; এই function-গুলো তখন বদলাবে।

const cookieOptions = { path: "/", maxAge: 60 * 60 * 24 * 30, sameSite: "lax", httpOnly: true } as const;

/**
 * Login করে ফেরত দেয়: কোন ধরনের account (student হলে client Dashboard-এ পাঠায়, D-B17), আর A-04 তথ্যের
 * popup আসবে কি না (তাহলে login-এর আগে চাওয়া কাজ popup-এর পরে চলে, D-124)
 */
export async function mockLogin(): Promise<{ status: LoggedInStatus; profilePending: boolean }> {
  const store = await cookies();
  const seed = mockAccountSeed[MOCK_LOGIN_AS];
  store.set(MOCK_AUTH_COOKIE, MOCK_LOGIN_AS, cookieOptions);
  store.set(MOCK_ENROLLED_COOKIE, seed.enrolled.join(","), cookieOptions);
  store.set(MOCK_CART_COOKIE, seed.cart.join(","), cookieOptions);
  // A-04-এর তথ্য: নতুন account-এ popup বাকি (D-125)
  store.set(MOCK_PROFILE_COOKIE, JSON.stringify(mockProfileSeed[MOCK_LOGIN_AS]), cookieOptions);
  return {
    status: seed.enrolled.length > 0 ? "student" : "user",
    profilePending: mockProfileSeed[MOCK_LOGIN_AS].popupPending,
  };
}

export async function mockLogout(): Promise<void> {
  const store = await cookies();
  store.delete(MOCK_AUTH_COOKIE);
  store.delete(MOCK_ENROLLED_COOKIE);
  store.delete(MOCK_CART_COOKIE);
  store.delete(MOCK_PROFILE_COOKIE);
}

/** Cart-এ যোগ (login ছাড়া কিছু করে না; আগে থেকে থাকলে বা enrolled হলে আবার যোগ হয় না) */
export async function mockAddToCart(courseSlug: string): Promise<void> {
  const data = await getMockAccount();
  if (!data || data.cart.includes(courseSlug) || data.enrolled.includes(courseSlug)) return;
  (await cookies()).set(MOCK_CART_COOKIE, [...data.cart, courseSlug].join(","), cookieOptions);
}

/**
 * ফ্রি course-এ এনরোল (DEC-06, D-121): course "আমার কোর্স"-এ যোগ হয়, আর enrolled তালিকা ফাঁকা না থাকায়
 * account student গণ্য হয় (Dashboard পায়, D-B17)। শুধু login করা অবস্থায় আর শুধু ফ্রি course-এ।
 */
export async function mockEnrollFree(courseSlug: string): Promise<void> {
  const data = await getMockAccount();
  const course = getMockCourses().find((item) => item.slug === courseSlug);
  if (!data || !course || course.price !== 0 || data.enrolled.includes(courseSlug)) return;
  const store = await cookies();
  store.set(MOCK_ENROLLED_COOKIE, [...data.enrolled, courseSlug].join(","), cookieOptions);
  store.set(MOCK_CART_COOKIE, data.cart.filter((slug) => slug !== courseSlug).join(","), cookieOptions);
}
