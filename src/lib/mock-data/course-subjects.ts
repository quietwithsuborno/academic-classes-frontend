// Mock: কোর্সের বিষয় আর Question Bank-এর অধ্যায়/টপিক — D-04, D-05-এর filter আর "নিজে প্র্যাকটিস করো"।
// বিষয়ের স্তর backend-এ আসবে (CR-14); এখন তালিকায় না থাকা কোর্সে কোর্সের নামটাই একমাত্র বিষয়।

import type { CourseSubject, QuestionBankSubject } from "@/lib/types";
import { getMockCourseDetail } from "./course-details";

const subjectsBySlug: Record<string, CourseSubject[]> = {
  "ssc-physics-full-course": [{ id: "physics", name: { bn: "পদার্থবিজ্ঞান", en: "Physics" } }],
  "ssc-general-math": [
    { id: "math", name: { bn: "গণিত", en: "Mathematics" } },
    { id: "higher-math", name: { bn: "উচ্চতর গণিত", en: "Higher Mathematics" } },
  ],
  "ssc-english-grammar": [{ id: "english", name: { bn: "ইংরেজি", en: "English" } }],
};

export function getMockCourseSubjects(courseSlug: string): CourseSubject[] {
  const known = subjectsBySlug[courseSlug];
  if (known) return known;
  const course = getMockCourseDetail(courseSlug)?.course;
  return course ? [{ id: courseSlug, name: course.title }] : [];
}

/** Backend এলে `/question-bank/subjects?course=`; mock-এ অধ্যায় = কোর্সের অধ্যায়, টপিক = লেকচারের নাম */
export function getMockQuestionBank(courseSlugs: string[]): QuestionBankSubject[] {
  return courseSlugs.flatMap((courseSlug) => {
    const chapters = getMockCourseDetail(courseSlug)?.detail.chapters ?? [];
    return getMockCourseSubjects(courseSlug).map((subject) => ({
      ...subject,
      courseSlug,
      chapters: chapters.map((chapter, index) => ({
        id: `${subject.id}-${index + 1}`,
        number: index + 1,
        title: chapter.title,
        topics: chapter.lectures.map((lecture) => ({ id: `${subject.id}-${lecture.id}`, title: lecture.title })),
      })),
      boardQuestionCount: 36,
    }));
  });
}
