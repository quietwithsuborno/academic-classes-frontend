"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  BookOpenIcon,
  LayoutDashboardIcon,
  LogInIcon,
  MonitorPlayIcon,
  ShoppingCartIcon,
  TrophyIcon,
  type LucideIcon,
} from "lucide-react";
import { SocialIcon } from "@/components/layout/social-icon";
import { cn } from "@/lib/utils";
import type { AuthStatus, QuickActionKey } from "@/lib/types";

export type FloatingDockAction = {
  key: QuickActionKey;
  /** null = link না, button (লগইন → A-03 popup, পরে) */
  href: string | null;
  emphasis: "primary" | "outline";
  label: string;
};

// Icon component server থেকে পাঠানো যায় না (function), তাই key দেখে এখানেই বাছা হয়
const icons: Record<QuickActionKey, LucideIcon> = {
  login: LogInIcon,
  courses: MonitorPlayIcon,
  cart: ShoppingCartIcon,
  dashboard: LayoutDashboardIcon,
  enrolledCourses: BookOpenIcon,
  examLeaderboard: TrophyIcon,
};

export function FloatingDock({
  triggerId,
  actions,
  variant,
  navLabel,
  whatsapp,
}: {
  /**
   * কখন দেখা দেবে:
   * - id দিলে (home: "stats") সেই section থেকে footer পর্যন্ত এলাকা screen-এর উপরের ৬০%-এ এলে (D-55)
   * - null দিলে (P-02) প্রথমবার একটু scroll করলেই (L-B08, D-71)
   */
  triggerId: string | null;
  actions: FloatingDockAction[];
  variant: AuthStatus;
  navLabel: string;
  whatsapp: { href: string; label: string };
}) {
  // Server আর browser দুই জায়গায় শুরুতে লুকানো, তাই hydration mismatch নেই
  const [visible, setVisible] = useState(false);
  // "scroll" ধরনের জন্য page-এর একদম উপরের অদৃশ্য ৪৮px-এর দাগ (নিচে render হয়)
  const topSentinel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // ---- P-02-এর ধরন (D-71): page-এর মাথার অদৃশ্য দাগ screen থেকে সরে গেলেই দেখা ----
    // ৪৮px-এর বেশি নামলে দাগটা আর দেখা যায় না → button ওঠে; একদম উপরে ফিরলে আবার লুকায়।
    // Scroll event না, IntersectionObserver (D-39)।
    if (triggerId === null) {
      const sentinel = topSentinel.current;
      if (!sentinel) return;
      const observer = new IntersectionObserver(([entry]) => {
        setVisible(!entry.isIntersecting);
      });
      observer.observe(sentinel);
      return () => observer.disconnect();
    }

    // ---- Home-এর ধরন (D-55) ----
    const start = document.getElementById(triggerId);
    if (!start) return;

    // নজর রাখা হয় সংখ্যার সারি থেকে page-এর শেষ পর্যন্ত সব অংশে: সারি, তার পরের সব section,
    // আর footer (D-55)। এগুলো মিলে একটানা একটা এলাকা। এর কোনো অংশ screen-এর উপরের ৬০%-এ
    // (rootMargin-এর নিচের -40%) থাকলেই button দেখা যায়, না থাকলে লুকায়।
    // ফলে নামা আর ওঠা দুই দিকেই একই জায়গায় দেখা দেয়/লুকায়, আর দ্রুত লাফ দিলেও ভুল হয় না।
    // প্রথম screen-এ সারি নিচের ৪০%-এ থাকে, তাই page খুলেই ওঠে না (B-02)।
    const targets: Element[] = [];
    for (let el: Element | null = start; el; el = el.nextElementSibling) targets.push(el);
    const footer = document.querySelector("footer");
    if (footer) targets.push(footer);

    const inView = new Set<Element>();
    // setState শুধু observer-এর callback-এ, effect-এর শরীরে না (lint নিয়ম)
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) inView.add(entry.target);
          else inView.delete(entry.target);
        }
        setVisible(inView.size > 0);
      },
      { rootMargin: "0px 0px -40% 0px" }
    );
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, [triggerId]);

  const isStudent = variant === "student";

  return (
    <>
      {/* P-02-এর অদৃশ্য দাগ: কোনো positioned parent নেই, তাই page-এর একদম মাথায় বসে */}
      {triggerId === null && (
        <div
          ref={topSentinel}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-12"
        />
      )}

      {/* ---------- Mobile-এর ৩ button (desktop-এ নেই) ---------- */}
      <nav
        aria-label={navLabel}
        className={cn(
          "fixed inset-x-0 bottom-0 z-30 grid grid-cols-3 gap-2.5 px-3.5 pt-4 pb-[18px] lg:hidden",
          // Button-এর পেছনের page ঝাপসা (D-57): আধা-স্বচ্ছ পটভূমি + backdrop blur।
          // উপরের ১৬px-এ mask দিয়ে ঝাপসা ধীরে মিলিয়ে যায়, তাই কঠিন দাগ বা "বার" মনে হয় না।
          // ৮৫% ঘন পটভূমি + ১৬px blur: নিচের লেখা পড়া যায় না, শুধু ঝাপসা রঙের আভা।
          // backdrop-filter না চিনলে (খুব পুরোনো browser) ৯৫% ঘন, প্রায় অস্বচ্ছ।
          // আরও ঘন/পাতলা লাগলে শুধু এই দুটো সংখ্যা: /85 আর /95।
          "bg-background/95 supports-[backdrop-filter]:bg-background/85 supports-[backdrop-filter]:backdrop-blur-lg",
          "[mask-image:linear-gradient(to_bottom,transparent,black_16px)]",
          "transition-[translate,opacity,visibility] duration-300 ease-out motion-reduce:transition-none",
          // লুকানো অবস্থায় invisible: চোখে না, Tab-এ না, screen reader-এ না
          visible ? "visible translate-y-0 opacity-100" : "invisible translate-y-full opacity-0"
        )}
      >
        {actions.map((action) => {
          const Icon = icons[action.key];
          const className = cn(
            "flex flex-col items-center justify-center gap-1 rounded-2xl px-1 text-center leading-tight font-semibold",
            isStudent ? "h-16 text-[13px]" : "h-[60px] text-sm",
            "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
            action.emphasis === "primary"
              ? "bg-primary text-primary-foreground shadow-[0_6px_16px_rgb(204_0_102/0.35)]"
              : "border-[1.5px] border-primary bg-card text-primary shadow-[0_6px_16px_rgb(0_0_0/0.18)]"
          );
          const content = (
            <>
              <Icon aria-hidden="true" className="size-[22px]" />
              {action.label}
            </>
          );

          // লগইন: A-03 popup পরে আসবে, তাই আপাতত button (header-এর লগইনের মতো, কাজ করে না)
          return action.href === null ? (
            <button key={action.key} type="button" className={className}>
              {content}
            </button>
          ) : (
            <Link key={action.key} href={action.href} className={className}>
              {content}
            </Link>
          );
        })}
      </nav>

      {/* ---------- ভাসমান WhatsApp (mobile ও desktop) ---------- */}
      {/*
        Mobile: শুরুতে নিচ থেকে ২০px উপরে; ৩ button উঠলে তাদের উপরে সরে যায়
        (visitor: নিচ থেকে ৯২px, student: ৯৬px — wireframe 03/04)। সরা transform দিয়ে (D-39)।
        Desktop: সবসময় ডান-নিচে।
      */}
      <a
        href={whatsapp.href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={whatsapp.label}
        className={cn(
          "fixed right-4 bottom-5 z-30 flex size-[58px] items-center justify-center rounded-full bg-whatsapp text-white shadow-[0_6px_16px_rgb(0_0_0/0.30)]",
          "transition-[translate] duration-300 ease-out motion-reduce:transition-none",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
          visible && (isStudent ? "-translate-y-[76px]" : "-translate-y-[72px]"),
          "lg:right-7 lg:bottom-7 lg:size-[60px] lg:translate-y-0"
        )}
      >
        {/* ঢেউ (D-56): ৩ সেকেন্ড পর পর একটা সবুজ বৃত্ত বাইরে ছড়িয়ে মিলিয়ে যায়।
            শুধু transform + opacity (globals.css-এর keyframe); reduce-motion-এ লুকানো। */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 animate-whatsapp-pulse rounded-full bg-whatsapp opacity-0 motion-reduce:hidden"
        />
        <SocialIcon name="whatsapp" tone="current" className="size-7" />
      </a>
    </>
  );
}
