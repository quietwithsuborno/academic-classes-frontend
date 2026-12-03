"use client";

import { useState, type ReactNode } from "react";
import { PlayIcon } from "lucide-react";
import { YOUTUBE_IFRAME_ALLOW, youTubeEmbedUrl } from "@/lib/youtube";

// কেনার card-এর ব্যানারে overview ভিডিও (C-B12, C-B13; P3-7)।
// Facade পদ্ধতি: শুরুতে শুধু ব্যানার ছবি (children, server-এ তৈরি `next/image`) আর আমাদের play icon;
// YouTube-এর ভারী player page খোলার সময় নামে না। ব্যানারের যেকোনো জায়গায় চাপলে সেখানেই iframe বসে
// আর ভিডিও চালু হয় (popup না)। একবার চালু হলে play icon আর তার animation আর নেই।
// Mobile/desktop-এর মাপ (১৬:৯, নিচু screen-এ ২১:৯) বাইরের মোড়ক ঠিক করে; এখানে শুধু পুরো জায়গা ভরা।
export function BannerVideo({
  videoId,
  title,
  playLabel,
  children,
}: {
  videoId: string;
  /** iframe-এর শিরোনাম (screen reader), যেমন "[কোর্সের নাম] — ওভারভিউ ভিডিও" */
  title: string;
  /** "কোর্সের ওভারভিউ ভিডিও চালু করুন" */
  playLabel: string;
  children: ReactNode;
}) {
  const [playing, setPlaying] = useState(false);

  if (playing) {
    return (
      <iframe
        src={youTubeEmbedUrl(videoId)}
        title={title}
        allow={YOUTUBE_IFRAME_ALLOW}
        allowFullScreen
        className="absolute inset-0 size-full border-0 bg-black"
      />
    );
  }

  return (
    <>
      {children}
      <button
        type="button"
        aria-label={playLabel}
        onClick={() => setPlaying(true)}
        className="group/play absolute inset-0 flex items-center justify-center bg-black/10 transition-colors hover:bg-black/20 focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-primary"
      >
        <span className="relative flex size-16 items-center justify-center">
          {/* বলয়: ধীরে বড় হয়ে মিলিয়ে যায়; reduce-motion-এ animation নেই, শুধু স্থির হালকা বলয় (C-B13) */}
          <span
            aria-hidden="true"
            className="absolute inset-0 scale-[1.2] rounded-full bg-white/40 animate-play-ring motion-reduce:animate-none"
          />
          <span
            aria-hidden="true"
            className="relative flex size-16 items-center justify-center rounded-full bg-white text-primary shadow-[0_6px_20px_rgb(0_0_0/0.25)] animate-play-breathe group-hover/play:scale-105 motion-reduce:animate-none"
          >
            {/* ত্রিভুজ চোখে মাঝখানে দেখাতে সামান্য ডানে সরানো */}
            <PlayIcon className="ml-1 size-7 fill-current" />
          </span>
        </span>
      </button>
    </>
  );
}
