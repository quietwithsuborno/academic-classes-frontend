"use client";

import { createContext, useContext, useRef, useState, type ReactNode } from "react";
import { Dialog } from "radix-ui";
import { LogInIcon, XIcon } from "lucide-react";
import { YOUTUBE_IFRAME_ALLOW, youTubeEmbedUrl } from "@/lib/youtube";

/** কোন ভিডিও চালাতে হবে; লেখা server-এ চালু ভাষায় তৈরি (D-32) */
export type VideoRequest = {
  /** YouTube-এর ১১ অক্ষরের ID (`getYouTubeId`) */
  videoId: string;
  /** Popup-এর শিরোনাম, যেমন "লেকচার ১ · পদার্থবিজ্ঞানের পরিচয়" */
  title: string;
  /** ফ্রি লেকচার: login ছাড়া দেখা যায় না (spec 3.2, developer-এর সিদ্ধান্ত); কেনার গাইড: লাগে না */
  requiresLogin?: boolean;
};

export type VideoDialogLabels = {
  close: string;
  loginTitle: string;
  loginText: string;
  loginButton: string;
};

const VideoDialogContext = createContext<((request: VideoRequest) => void) | null>(null);

/** Page-এর যেকোনো জায়গা থেকে popup player খোলা (কেনার card, সিলেবাস, পরে ভাসমান button — P3-8) */
export function useVideoDialog() {
  const open = useContext(VideoDialogContext);
  if (!open) throw new Error("useVideoDialog: VideoDialogProvider-এর ভেতরে ব্যবহার করতে হবে");
  return open;
}

// Popup player (P3-7; spec 3.2 "ফ্রি ভিডিও", 3.3 পেমেন্ট guide)।
// পুরো page-এ একটাই popup: যে button-ই চাপুক, এখানে ভিডিও চলে। Radix Dialog: Esc-এ বন্ধ, focus
// popup-এর ভেতরে আটকে থাকে, বন্ধ হলে focus আগের button-এ ফেরে, পেছনের page scroll হয় না।
// iframe শুধু popup খোলা থাকলে DOM-এ থাকে — বন্ধ করলে মুছে যায়, তাই ভিডিও/শব্দও থামে।
//
// Login: login দরকার এমন ভিডিওতে visitor চাপলে আগে login-এর বার্তা, তারপর ভিডিও (spec: "আগে
// login/registration-এর popup, তারপর ভিডিও")। আসল login popup (A-03) এখনো নেই, তাই আপাতত
// "লগইন করো" চাপলে mock হিসেবে logged-in ধরে সোজা ভিডিও চালায়; A-03 এলে এখানে সেটা খুলবে।
export function VideoDialogProvider({
  isLoggedIn,
  labels,
  children,
}: {
  isLoggedIn: boolean;
  labels: VideoDialogLabels;
  children: ReactNode;
}) {
  const [request, setRequest] = useState<VideoRequest | null>(null);
  // TODO(A-03): আসল login হলে এই mock state বাদ, auth store থেকে পড়া
  const [mockLoggedIn, setMockLoggedIn] = useState(isLoggedIn);
  const needsLogin = Boolean(request?.requiresLogin) && !mockLoggedIn;

  // Radix নিজে focus ফেরায় শুধু তার নিজের Dialog.Trigger-এ; আমাদের button-গুলো page-এর নানা জায়গায়,
  // তাই খোলার মুহূর্তের button মনে রেখে বন্ধ হলে সেখানে focus ফেরানো (keyboard-এ জায়গা না হারায়)।
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const openVideo = (next: VideoRequest) => {
    returnFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setRequest(next);
  };

  return (
    <VideoDialogContext.Provider value={openVideo}>
      {children}
      <Dialog.Root open={request !== null} onOpenChange={(open) => !open && setRequest(null)}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/80 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0 motion-reduce:animate-none" />
          <Dialog.Content
            onCloseAutoFocus={(event) => {
              const target = returnFocusRef.current;
              if (target?.isConnected) {
                event.preventDefault();
                target.focus();
              }
            }}
            className="fixed top-1/2 left-1/2 z-50 flex w-[min(960px,calc(100%-32px))] -translate-x-1/2 -translate-y-1/2 flex-col gap-3 outline-none data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 motion-reduce:animate-none"
          >
            {request && needsLogin && (
              <div className="mx-auto flex w-full max-w-[420px] flex-col items-center gap-3 rounded-xl border bg-card p-6 text-center text-card-foreground">
                <Dialog.Close
                  aria-label={labels.close}
                  className="-mt-2 -mr-2 flex size-11 items-center justify-center self-end rounded-md text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary"
                >
                  <XIcon aria-hidden="true" className="size-5" />
                </Dialog.Close>
                <span className="-mt-6 flex size-14 items-center justify-center rounded-full bg-secondary text-primary">
                  <LogInIcon aria-hidden="true" className="size-7" />
                </span>
                <Dialog.Title className="text-xl font-bold">{labels.loginTitle}</Dialog.Title>
                <Dialog.Description className="text-[15px] leading-relaxed text-muted-foreground">
                  {labels.loginText}
                </Dialog.Description>
                <button
                  type="button"
                  onClick={() => setMockLoggedIn(true)}
                  className="mt-1 flex h-12 w-full items-center justify-center rounded-md bg-primary text-base font-semibold text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  {labels.loginButton}
                </button>
              </div>
            )}

            {request && !needsLogin && (
              <>
                <div className="flex items-center justify-between gap-3">
                  <Dialog.Title className="min-w-0 truncate text-base font-semibold text-white lg:text-lg">
                    {request.title}
                  </Dialog.Title>
                  <Dialog.Close
                    aria-label={labels.close}
                    className="flex size-11 shrink-0 items-center justify-center rounded-md text-white/85 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-white"
                  >
                    <XIcon aria-hidden="true" className="size-6" />
                  </Dialog.Close>
                </div>
                {/* ভিডিওর নিজের কোনো বর্ণনা নেই; screen reader-এর জন্য শিরোনামই যথেষ্ট */}
                <Dialog.Description className="sr-only">{request.title}</Dialog.Description>
                <div className="aspect-video overflow-hidden rounded-lg bg-black shadow-2xl">
                  <iframe
                    src={youTubeEmbedUrl(request.videoId)}
                    title={request.title}
                    allow={YOUTUBE_IFRAME_ALLOW}
                    allowFullScreen
                    className="size-full border-0"
                  />
                </div>
              </>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </VideoDialogContext.Provider>
  );
}

/** Server component-এর ভেতরে popup খোলার button (যেমন কেনার card-এর "কীভাবে কিনবেন?") */
export function VideoButton({
  video,
  className,
  children,
}: {
  video: VideoRequest;
  className?: string;
  children: ReactNode;
}) {
  const open = useVideoDialog();
  return (
    <button type="button" aria-haspopup="dialog" onClick={() => open(video)} className={className}>
      {children}
    </button>
  );
}
