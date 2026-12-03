"use client";

import { useRef } from "react";
import { flushSync } from "react-dom";
import Link from "next/link";
import { CheckIcon, ClockIcon, PlayIcon, ShoppingCartIcon } from "lucide-react";
import { VideoButton, type VideoRequest } from "@/components/video/video-dialog";
import { useCoursePurchase } from "./course-purchase-state";

/** কেনার card-এর নিচের অংশ, অবস্থা অনুযায়ী (spec 3.4); সব লেখা server-এ তৈরি (D-32) */
export type PurchaseActionsData =
  | {
      kind: "paid";
      /** Login না থাকলে null: আপাতত কিছু করে না (A-03) */
      buyNowHref: string | null;
      cartHref: string;
      howToBuyVideo: VideoRequest | null;
      labels: { buyNow: string; addToCart: string; inCart: string; viewCart: string; howToBuy: string };
    }
  | { kind: "free"; labels: { freeEnroll: string } }
  | { kind: "pending"; title: string; text: string; statusHref: string; statusLabel: string }
  | { kind: "enrolled"; note: string; startLabel: string };

const primaryButton =
  "flex h-[52px] w-full items-center justify-center gap-2 rounded-md bg-primary text-[17px] font-semibold text-primary-foreground shadow-[0_6px_16px_rgb(204_0_102/0.22)] transition-[translate,box-shadow] duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transition-none motion-reduce:hover:translate-y-0";
const outlineButton =
  "flex h-[52px] w-full items-center justify-center gap-2 rounded-md border-[1.5px] border-primary bg-card text-[17px] font-semibold text-primary transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

export function PurchaseActions({ data }: { data: PurchaseActionsData }) {
  return (
    <div className="flex flex-col gap-3 pt-1">
      {data.kind === "paid" && <PaidActions data={data} />}

      {/* ফ্রি course (UI-29): এক চাপে enroll — backend আর login (A-03) ছাড়া আপাতত কিছু করে না */}
      {data.kind === "free" && (
        <button type="button" className={primaryButton}>
          {data.labels.freeEnroll}
        </button>
      )}

      {/* ম্যানুয়াল পেমেন্ট যাচাই বাকি (FR-PAY-05, 06): কেনার button নেই */}
      {data.kind === "pending" && (
        <>
          <div role="status" className="flex gap-3 rounded-[10px] bg-secondary p-3.5 text-secondary-foreground">
            <ClockIcon aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
            <div className="flex flex-col gap-1">
              <p className="text-[16px] font-bold">{data.title}</p>
              <p className="text-sm leading-relaxed">{data.text}</p>
            </div>
          </div>
          <Link href={data.statusHref} className={outlineButton}>
            {data.statusLabel}
          </Link>
        </>
      )}

      {/* Enrolled: "ক্লাস শুরু করো"/"ক্লাস চালিয়ে যাও"। লেকচার দেখার page-এর route এখনো নেই,
          তাই সিলেবাসের "দেখো"-র মতো আপাতত কিছু করে না (P3-3)। */}
      {data.kind === "enrolled" && (
        <>
          <p className="flex items-center justify-center gap-2 text-[16px] font-semibold text-emerald-700 dark:text-emerald-400">
            <CheckIcon aria-hidden="true" className="size-5" strokeWidth={2.5} />
            {data.note}
          </p>
          <button type="button" className={primaryButton}>
            <PlayIcon aria-hidden="true" className="size-5 fill-current" />
            {data.startLabel}
          </button>
        </>
      )}
    </div>
  );
}

function PaidActions({ data }: { data: Extract<PurchaseActionsData, { kind: "paid" }> }) {
  const { inCart, addToCart } = useCoursePurchase();
  // "কার্টে যোগ" চাপার পর button-টা link হয়ে যায়; focus যেন হারিয়ে না যায়, তাই নতুন link-এ ফেরানো
  const cartLinkRef = useRef<HTMLAnchorElement>(null);

  return (
    <>
      {data.buyNowHref ? (
        // C-B07: cart-এ যোগ করে কেনার ধাপে (checkout C-02-এর route এখনো নেই, তাই cart)
        <Link href={data.buyNowHref} onClick={addToCart} className={primaryButton}>
          {data.labels.buyNow}
        </Link>
      ) : (
        <button type="button" className={primaryButton}>
          {data.labels.buyNow}
        </button>
      )}

      {inCart ? (
        // C-B06: "কার্টে আছে ✓ · কার্ট দেখো" → C-01
        <Link ref={cartLinkRef} href={data.cartHref} className={outlineButton}>
          <CheckIcon aria-hidden="true" className="size-5" strokeWidth={2.5} />
          {data.labels.inCart}
          <span aria-hidden="true" className="font-normal">
            ·
          </span>
          <span className="underline underline-offset-4">{data.labels.viewCart}</span>
        </Link>
      ) : (
        <button
          type="button"
          onClick={() => {
            flushSync(addToCart);
            cartLinkRef.current?.focus();
          }}
          className={outlineButton}
        >
          <ShoppingCartIcon aria-hidden="true" className="size-5" />
          {data.labels.addToCart}
        </button>
      )}

      {data.howToBuyVideo && (
        <VideoButton
          video={data.howToBuyVideo}
          className="flex min-h-11 items-center justify-center gap-1.5 rounded-md text-[15px] font-semibold hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <PlayIcon aria-hidden="true" className="size-4 fill-current" />
          {data.labels.howToBuy}
        </VideoButton>
      )}
    </>
  );
}
