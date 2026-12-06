"use client";

import { DownloadIcon } from "lucide-react";

// মার্কশিটের "PDF ডাউনলোড" (RS-B06): এখন browser-এর print — "Save as PDF" বেছে নিলে এক page-এর মার্কশিট
// (print-এ portal-এর বার/menu লুকানো, উপরে logo ও প্রতিষ্ঠানের নাম)। Backend এলে সাজানো PDF-এর link (D-150)।
export function PrintButton({ text, label }: { text: string; label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={() => window.print()}
      className="flex h-11 w-full items-center justify-center gap-1.5 rounded-lg bg-primary px-3.5 text-[15px] font-semibold whitespace-nowrap text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary md:w-auto"
    >
      <DownloadIcon aria-hidden="true" className="size-[18px]" />
      {text}
    </button>
  );
}
