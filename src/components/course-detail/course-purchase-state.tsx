"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";

type CoursePurchaseState = {
  inCart: boolean;
  /** Visitor-এ কিছু করে না (login popup A-03 পরে, developer-এর সিদ্ধান্ত P3-1) */
  addToCart: () => void;
  /** কেনার card-এর button screen-এর উপর দিয়ে বেরিয়ে গেছে — mobile-এর ভাসমান button তখন দেখা দেয় (C-B04) */
  cardPassed: boolean;
  setCardPassed: (passed: boolean) => void;
};

const CoursePurchaseContext = createContext<CoursePurchaseState | null>(null);

// P-03-এর কেনার card আর mobile-এর ভাসমান button দুজনেরই যা জানা দরকার (spec 3.4, C-B04):
// - Cart: card-এ "কার্টে যোগ করুন" চাপলে card-এ "কার্টে আছে ✓", ভাসমান ২য় button "কার্ট দেখো"।
//   TODO(C-01): আসল cart store/API এলে এই mock state বাদ; header-এর cart-এর সংখ্যাও তখন বাড়বে।
// - Card পার হয়েছে কিনা: `PurchaseCardWatch` (card-এর ভেতরে) জানায়, ভাসমান button শোনে।
export function CoursePurchaseProvider({
  initialInCart,
  canAddToCart,
  children,
}: {
  initialInCart: boolean;
  /** Login করা থাকলে true */
  canAddToCart: boolean;
  children: ReactNode;
}) {
  const [inCart, setInCart] = useState(initialInCart);
  const [cardPassed, setCardPassed] = useState(false);
  const addToCart = () => {
    if (canAddToCart) setInCart(true);
  };
  return (
    <CoursePurchaseContext.Provider value={{ inCart, addToCart, cardPassed, setCardPassed }}>
      {children}
    </CoursePurchaseContext.Provider>
  );
}

export function useCoursePurchase() {
  const state = useContext(CoursePurchaseContext);
  if (!state) throw new Error("useCoursePurchase: CoursePurchaseProvider-এর ভেতরে ব্যবহার করতে হবে");
  return state;
}

/**
 * কেনার card-এর একদম শেষে বসানো অদৃশ্য দাগ। দাগটা header-এর নিচের ~১০০px রেখার উপরে চলে গেলে
 * "card পার হয়েছে" (rootMargin -১৬০px = sticky header ৬৪px + ~১০০px; ততক্ষণে কেনার button চোখের বাইরে,
 * আর ছোট page-এ — যেমন ফ্রি course — একদম নিচে গিয়েও যেন ওঠে)।
 *
 * কেন card-এর ভেতরে, `document.getElementById` দিয়ে বাইরে থেকে না (P3-8-এ পাওয়া): dev-এ page খোলার
 * ~১ সেকেন্ড পর card-এর DOM node একবার বদলে যায় (streaming)। বাইরের observer আগে চললে মুছে যাওয়া
 * পুরোনো node দেখতে থাকত, button কখনো উঠত কখনো না। এই component card-এর সাথেই নতুন করে mount হয়,
 * তাই সবসময় আসল node দেখে। IntersectionObserver, scroll listener না (D-39)।
 */
export function PurchaseCardWatch() {
  const { setCardPassed } = useCoursePurchase();
  const markerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const marker = markerRef.current;
    if (!marker) return;
    const observer = new IntersectionObserver(
      (entries) => {
        // দ্রুত scroll-এ একসাথে কয়েকটা entry আসতে পারে; শেষেরটাই নতুন অবস্থা
        const entry = entries[entries.length - 1];
        const rootTop = entry.rootBounds?.top ?? 0;
        // শুধু উপরে বেরোলে, নিচে না: card page-এর একদম উপরে, নিচে থাকা মানে এখনো পৌঁছায়নি
        setCardPassed(!entry.isIntersecting && entry.boundingClientRect.top < rootTop);
      },
      { rootMargin: "-160px 0px 0px 0px" }
    );
    observer.observe(marker);
    return () => observer.disconnect();
  }, [setCardPassed]);

  return <div ref={markerRef} aria-hidden="true" className="h-px" />;
}
