"use server";

import { cookies } from "next/headers";
import { getLocale } from "next-intl/server";
import { defaultLocale, isLocale } from "@/i18n/config";
import type { LoginResult } from "@/lib/types";
import {
  MOCK_AUTH_COOKIE,
  MOCK_CART_COOKIE,
  MOCK_DEVICE_LIMIT,
  MOCK_ENROLLED_COOKIE,
  MOCK_LOGIN_AS,
  getMockAccount,
  mockAccountSeed,
} from "./auth";
import { getMockCourses } from "./courses";
import {
  MOCK_DEVICE_CHANGES_COOKIE,
  buildDeviceLimitPrompt,
  getMockDeviceChangesLeft,
  isMockDeviceId,
} from "./devices";
import { MOCK_PROFILE_COOKIE, mockProfileSeed } from "./profile";

// Mock login/logout আর account-এর কাজ (D-114, D-123): login popup, avatar menu, কেনার card থেকে ডাকা হয়।
// Backend এলে: Google OAuth → আমাদের session (spec A-B21), cart আর enroll-এর API; এই function-গুলো তখন বদলাবে।

const cookieOptions = { path: "/", maxAge: 60 * 60 * 24 * 30, sameSite: "lax", httpOnly: true } as const;

/** Mock account-এর cookie বসিয়ে login (Google-এর পরের ধাপ) */
async function completeMockLogin(): Promise<LoginResult> {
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

/** তৃতীয় device-এ login আটকাবে কি না: শুধু student (A-B20), আর `MOCK_DEVICE_LIMIT` চালু থাকলে */
function isDeviceLimited(): boolean {
  return MOCK_DEVICE_LIMIT && mockAccountSeed[MOCK_LOGIN_AS].enrolled.length > 0;
}

async function currentLocale() {
  const locale = await getLocale();
  return isLocale(locale) ? locale : defaultLocale;
}

/**
 * Google-এর পরে login। ফেরত দেয়:
 * - login হলে: কোন ধরনের account (student হলে client Dashboard-এ পাঠায়, D-B17), আর A-04 তথ্যের popup আসবে
 *   কি না (তাহলে login-এর আগে চাওয়া কাজ popup-এর পরে চলে, D-124);
 * - student আগেই ২টা device-এ থাকলে: login হয় না, A-05 popup-এর data (A-B17)।
 */
export async function mockLogin(): Promise<LoginResult> {
  if (isDeviceLimited()) {
    return { status: "device-limit", prompt: await buildDeviceLimitPrompt(await currentLocale()) };
  }
  return completeMockLogin();
}

/**
 * A-05-এর "লগআউট করো" (A-B19): সেই device-এর session বন্ধ, এই device-এ login, বাকি এক কমে — আলাদা
 * নিশ্চিতকরণ নেই। বাকি ০ বা অচেনা device হলে login হয় না, popup-এর নতুন data ফেরত (A-B24; client-এর
 * ধূসর button-এ ভরসা না করে server-এও যাচাই)।
 */
export async function mockReplaceDevice(deviceId: string): Promise<LoginResult> {
  if (!isDeviceLimited()) return completeMockLogin();
  const changesLeft = await getMockDeviceChangesLeft();
  if (changesLeft <= 0 || !isMockDeviceId(deviceId)) {
    return { status: "device-limit", prompt: await buildDeviceLimitPrompt(await currentLocale()) };
  }
  // Logout-এ মোছে না (A-B23), তাই মেয়াদ লম্বা
  (await cookies()).set(MOCK_DEVICE_CHANGES_COOKIE, String(changesLeft - 1), {
    ...cookieOptions,
    maxAge: 60 * 60 * 24 * 365,
  });
  return completeMockLogin();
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
