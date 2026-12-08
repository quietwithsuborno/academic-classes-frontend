// Mock: কোন কোর্সে student কোন লেকচার শেষ করেছে আর কোথায় থেমেছে। কোর্সের অগ্রগতির সব সংখ্যা (D-01, D-02, D-09, D-11,
// P-03) এখান থেকে গোনা, তাই সব page-এ মেলে (SD-B06)। তালিকায় না থাকলে কিছুই দেখেনি।
// Backend এলে `/me/courses/:slug/progress`; লেকচার শেষ করার কাজ D-10-এর সাথে আসবে।

import { getMockCourseDetail } from "./course-details";

type MockProgress = {
  completed: string[];
  /** কোন লেকচারে কোন সেকেন্ডে থেমেছে */
  resumeAt: Record<string, number>;
  /** বিষয় → শেষ দেখা লেকচার */
  lastLecture: Record<string, string>;
  lastSubjectId: string | null;
  hoursAgo: number;
};

const ids = (prefix: string, count: number, from = 1) => Array.from({ length: count }, (_, index) => `${prefix}-l${from + index}`);

const progressBySlug: Record<string, MockProgress> = {
  "ssc-physics-full-course": {
    completed: [...ids("ssc-phy", 4), "ssc-phy-l6"],
    resumeAt: { "ssc-phy-l5": 750 },
    lastLecture: { physics: "ssc-phy-l5" },
    lastSubjectId: "physics",
    hoursAgo: 3,
  },
  // প্রকাশ হওয়া সব লেকচার শেষ, পরেরটা আগামীকাল (CC-B06-এর "এখনো প্রকাশ হয়নি")
  "ssc-general-math": {
    completed: [...ids("ssc-general-math", 8), "ssc-general-math-l13"],
    resumeAt: {},
    lastLecture: { math: "ssc-general-math-l8", "higher-math": "ssc-general-math-l13" },
    lastSubjectId: "math",
    hoursAgo: 26,
  },
  "ssc-science-combo": {
    completed: [...ids("combo-physics", 4), ...ids("combo-chemistry", 3), "combo-biology-l1", ...ids("combo-math", 6)],
    resumeAt: { "combo-physics-l5": 1080, "combo-biology-l2": 300 },
    lastLecture: {
      "combo-physics": "combo-physics-l5",
      "combo-chemistry": "combo-chemistry-l3",
      "combo-biology": "combo-biology-l2",
      "combo-math": "combo-math-l6",
    },
    lastSubjectId: "combo-physics",
    hoursAgo: 50,
  },
  "ssc-ict-basics": {
    completed: ids("ssc-ict-basics", 9),
    resumeAt: {},
    lastLecture: { "ssc-ict-basics": "ssc-ict-basics-l9" },
    lastSubjectId: "ssc-ict-basics",
    hoursAgo: 200 * 24,
  },
  "ssc-bangla-1st-paper": {
    completed: ids("ssc-bangla-1st-paper", 6),
    resumeAt: {},
    lastLecture: { "ssc-bangla-1st-paper": "ssc-bangla-1st-paper-l6" },
    lastSubjectId: "ssc-bangla-1st-paper",
    hoursAgo: 300 * 24,
  },
};

const noProgress: MockProgress = { completed: [], resumeAt: {}, lastLecture: {}, lastSubjectId: null, hoursAgo: 0.1 };

export function getMockLectureProgress(courseSlug: string): MockProgress {
  return progressBySlug[courseSlug] ?? noProgress;
}

/** পুরো কোর্সের % = শেষ করা লেকচার / মোট লেকচার */
export function getMockProgressPercent(courseSlug: string): number {
  const total = getMockCourseDetail(courseSlug)?.detail.chapters.reduce((sum, chapter) => sum + chapter.lectures.length, 0) ?? 0;
  return total > 0 ? Math.round((getMockLectureProgress(courseSlug).completed.length / total) * 100) : 0;
}
