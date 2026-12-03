// পুরো project-এ ব্যবহার হওয়া shared TypeScript type।
// Backend (NestJS) এলে API-র response এই type-এর সাথে মিলিয়ে নেওয়া হবে।

import type { Locale } from "@/i18n/config";

export type { Locale };

// ---------- Login অবস্থা ----------

/**
 * কোন ধরনের user page দেখছে।
 * UI-16 (login করা কিন্তু enrolled নয়)-এর উত্তর এলে এখানে নতুন ধরন যোগ হবে।
 */
export type AuthStatus = "visitor" | "student";

export interface StudentUser {
  id: string;
  name: string;
  /** ছবি না থাকলে null; তখন নামের প্রথম অক্ষর দেখানো হবে */
  avatarUrl: string | null;
}

export type AuthState =
  | { status: "visitor" }
  | { status: "student"; user: StudentUser };

// ---------- Navigation ----------

/**
 * লেখা সরাসরি না রেখে messages/*.json-এর key রাখা হয়,
 * যাতে একই data দিয়ে বাংলা ও English দুটোই দেখানো যায়।
 */
export type NavLabelKey = "courses" | "mentors";

export interface NavItem {
  labelKey: NavLabelKey;
  href: string;
}

// ---------- Mobile-এর ভাসমান button (Spec 2.4) ----------

export type QuickActionKey =
  | "login"
  | "courses"
  | "cart"
  | "dashboard"
  | "enrolledCourses"
  | "examLeaderboard";

export interface QuickAction {
  key: QuickActionKey;
  /** null মানে link না, button (যেমন login popup A-03 খোলে) */
  href: string | null;
  /** primary = গাঢ় রঙের (প্রথম button), outline = বাকি দুটো */
  emphasis: "primary" | "outline";
}

// ---------- Banner slider (Spec section 2, FR-WEB-05) ----------

export interface Banner {
  id: string;
  /** ছবি Admin upload করবেন; home-এর hero-তে 16:9, course list-এ 16:7 (L-B12) */
  imageUrl: string;
  /** ছবির বর্ণনা (screen reader-এর জন্য); Admin-এর লেখা, যে ভাষায় লেখা সেভাবেই দেখায় */
  alt: string;
  /** Banner চাপলে কোথায় যাবে (যেমন কোনো course); না থাকলে null */
  href: string | null;
}

// ---------- সংখ্যার সারি (Spec section 5) ----------

export type StatKey = "students" | "courses" | "mentors" | "videoLectures";

export interface Stat {
  key: StatKey;
  /** System নিজে গুনবে, দিনে একবার হালনাগাদ (Spec section 5) */
  value: number;
}

// ---------- দুই ভাষার লেখা (D-30) ----------

/**
 * Admin-এর লেখা যে content দুই ভাষায় রাখা হয়।
 * `en` ঐচ্ছিক: Admin English না লিখলে English mode-এও বাংলাটা দেখায়।
 */
export interface LocalizedText {
  bn: string;
  en?: string;
}

// ---------- শ্রেণি (Spec section 6, D-04) ----------

export interface Grade {
  id: string;
  /** URL ও filter-এ ব্যবহারের ছোট নাম, যেমন "ssc" */
  slug: string;
  /** Admin-এর লেখা নাম, দুই ভাষায় (D-30) */
  name: LocalizedText;
  /** এক লাইনের ছোট বর্ণনা, দুই ভাষায় (D-30) */
  description: LocalizedText;
  /** Admin-এর upload করা icon; না থাকলে সাধারণ icon দেখানো হয় */
  iconUrl: string | null;
  /** ছোট সংখ্যা আগে দেখায় */
  sortOrder: number;
}

// ---------- কোর্স (Spec 2.3, 2.5) ----------

export interface Course {
  id: string;
  slug: string;
  /** কোন শ্রেণির (Grade.slug) */
  gradeSlug: string;
  /** Admin-এর লেখা নাম, দুই ভাষায় (D-30; client-এর সিদ্ধান্ত বাকি) */
  title: LocalizedText;
  imageUrl: string;
  /** টাকায়; ০ মানে ফ্রি কোর্স */
  price: number;
  lectureCount: number;
  /** ৫-এর মধ্যে, যেমন 4.8 */
  rating: number;
  enrolledCount: number;
}

// ---------- মেন্টর (Spec 2.3 #8, FR-WEB-02) ----------

export interface Mentor {
  id: string;
  /** Mentor Details page-এর (P-12) URL-এ ব্যবহারের ছোট নাম */
  slug: string;
  /** Admin-এর লেখা, দুই ভাষায় (D-30) */
  name: LocalizedText;
  /** কোন বিষয় পড়ান */
  subject: LocalizedText;
  /** কোন বিশ্ববিদ্যালয় থেকে graduation */
  university: LocalizedText;
  /** ছবি Admin upload করবেন; ১:১ অনুপাত */
  photoUrl: string;
  /** Home-এ ছোট সংখ্যা আগে দেখায় (কোন ৪ জন: খোলা প্রশ্ন UI-19) */
  sortOrder: number;
}

// ---------- শিক্ষার্থীদের মতামত (Spec 2.3 #9, FR-REV-01) ----------

/**
 * Course review থেকে Admin-এর বাছাই করা মতামত।
 * রিভিউয়ের লেখা আর নাম শিক্ষার্থী যেভাবে লিখেছে সেভাবেই থাকে (অনুবাদ হয় না)।
 */
export interface Testimonial {
  id: string;
  /** ১ থেকে ৫, পূর্ণসংখ্যা */
  rating: number;
  text: string;
  studentName: string;
  /** ছবি না থাকলে null; তখন নামের প্রথম অক্ষর দেখায় */
  studentAvatarUrl: string | null;
  /** কোন কোর্সের review (Course.slug); কোর্সের নাম সেখান থেকে চালু ভাষায় আসে */
  courseSlug: string;
}

// ---------- সাধারণ জিজ্ঞাসা (Spec 2.3 #10) ----------

export interface FaqItem {
  id: string;
  /** Admin-এর লেখা, দুই ভাষায় (D-30) */
  question: LocalizedText;
  answer: LocalizedText;
  /** ছোট সংখ্যা আগে; প্রথমটা page খোলার সময় খোলা থাকে */
  sortOrder: number;
}

// ---------- Hero-র লেখা (D-61) ----------

/**
 * Hero-র বাম পাশের লেখা। পরে Admin বদলাবেন, তাই code-এ না, data-তে।
 * `null` দিলে সেই অংশ দেখায় না (শুধু শিরোনাম বাধ্যতামূলক)।
 */
export interface HeroContent {
  /** শিরোনামের উপরের ছোট pill, যেমন "এসএসসি ও এইচএসসি" */
  eyebrow: LocalizedText | null;
  /** মূল শিরোনাম (page-এর h1) */
  title: LocalizedText;
  /**
   * শিরোনামের যে অংশ pink রঙে দেখাবে। শিরোনামের ভেতরে হুবহু থাকতে হবে;
   * না মিললে পুরো শিরোনাম সাধারণ রঙে দেখায়, ভাঙে না।
   */
  highlight: LocalizedText | null;
  /** শিরোনামের নিচের এক-দুই লাইনের বর্ণনা */
  subtitle: LocalizedText | null;
}
