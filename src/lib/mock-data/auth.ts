// Mock login অবস্থা আর account-এর data: backend ও আসল Google login আসা পর্যন্ত।
// সব থাকে cookie-তে (D-114, D-123), তাই server প্রথম render-এই সঠিক দেখায় (header-এর cart-এর সংখ্যা-সহ):
//   mock_auth     = কোন mock account-এ login ("user" বা "student"); না থাকলে visitor
//   mock_cart     = cart-এ থাকা course-এর slug, কমা দিয়ে
//   mock_enrolled = enrolled course-এর slug (কেনা বা ফ্রি এনরোল), কমা দিয়ে
//   mock_profile  = A-04-এর তথ্য আর popup বাকি কি না (JSON) — `profile.ts`
// অবস্থা হিসাব হয় data থেকে (spec D-B17): login করা + অন্তত একটা enrolled course = student, নাহলে user।
//
// Google button চাপলে কোন mock account-এ login, তা নিচের MOCK_LOGIN_AS-এ:
//   "user"    = নতুন account, কোনো কোর্স নেই (ফ্রি এনরোল বা কিনলে student হয়ে যায়)
//   "student" = আগে থেকে কোর্স আছে (নমুনা enrolled/cart নিচে) → login-এর পর Dashboard
// MOCK_DEVICE_LIMIT = true হলে student-এর Google login "তৃতীয় device" ধরা হয় → A-05 popup (`devices.ts`)।
// দুটোই শুধু শুরুর মান: development-এ বাঁ পাশের "Mock" panel থেকে বদলানো যায় (cookie, `mock-session.ts`, A-4)।

import { cookies } from "next/headers";
import type { AuthState, AuthUser, LoggedInStatus } from "@/lib/types";

export const MOCK_AUTH_COOKIE = "mock_auth";
export const MOCK_CART_COOKIE = "mock_cart";
export const MOCK_ENROLLED_COOKIE = "mock_enrolled";

/** Google button চাপলে এই mock account-এ login ("user" বা "student") */
export const MOCK_LOGIN_AS: LoggedInStatus = "user";

/** Student-এর login-এ device-এর সীমার popup (A-05) আসবে কি না; user-এ কখনো আসে না (A-B20) */
export const MOCK_DEVICE_LIMIT = true;

/** কোন mock account; নাম আর শুরুর data */
export type MockAccount = LoggedInStatus;

export const mockUsers: Record<MockAccount, AuthUser> = {
  user: { id: "usr_001", name: "তানিয়া ইসলাম", avatarUrl: null },
  student: { id: "stu_001", name: "রাফি আহমেদ", avatarUrl: null },
};

/** Login-এর সময় account-এর শুরুর data (student-এর নমুনা: একটা কেনা course, একটা cart-এ) */
export const mockAccountSeed: Record<MockAccount, { enrolled: string[]; cart: string[] }> = {
  user: { enrolled: [], cart: [] },
  student: { enrolled: ["ssc-physics-full-course"], cart: ["hsc-physics-1st-paper"] },
};

export function isMockAccount(value: unknown): value is MockAccount {
  return value === "user" || value === "student";
}

export function parseSlugList(value: string | undefined): string[] {
  return value ? value.split(",").filter(Boolean) : [];
}

/** Login করা mock account (না থাকলে null) — cart/enrolled-এর জন্য */
export async function getMockAccount(): Promise<{ account: MockAccount; enrolled: string[]; cart: string[] } | null> {
  const store = await cookies();
  const account = store.get(MOCK_AUTH_COOKIE)?.value;
  if (!isMockAccount(account)) return null;
  return {
    account,
    enrolled: parseSlugList(store.get(MOCK_ENROLLED_COOKIE)?.value),
    cart: parseSlugList(store.get(MOCK_CART_COOKIE)?.value),
  };
}

/** Backend এলে: session cookie দিয়ে `/auth/me` */
export async function getMockAuth(): Promise<AuthState> {
  const data = await getMockAccount();
  if (!data) return { status: "visitor" };
  return { status: data.enrolled.length > 0 ? "student" : "user", user: mockUsers[data.account] };
}

/** Header-এর cart-এর সংখ্যা (visitor-এ ০); backend এলে `/cart` */
export async function getMockCartCount(): Promise<number> {
  return (await getMockAccount())?.cart.length ?? 0;
}
