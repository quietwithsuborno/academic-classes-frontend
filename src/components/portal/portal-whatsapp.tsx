import { SocialIcon } from "@/components/layout/social-icon";
import { whatsappUrl } from "@/config/site";

// Portal-এর সব desktop screen-এ নিচে ডান কোণে গোল WhatsApp (D-B24): নতুন tab-এ support-এর WhatsApp।
// নম্বর site.ts থেকে (public site-এর মতো, পরে Admin setting)। Mobile/tablet-এ নেই — সেখানে tab bar (D-B08)।
// Public site-এর ঢেউ (D-56) এখানে নেই: পড়ার জায়গায় সারাক্ষণ নড়া জিনিস কম রাখা (D-39)।
export function PortalWhatsApp({ label }: { label: string }) {
  return (
    <a
      href={whatsappUrl()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="fixed right-[max(28px,env(safe-area-inset-right))] bottom-[calc(28px+env(safe-area-inset-bottom))] z-30 hidden size-[60px] items-center justify-center rounded-full bg-whatsapp text-white shadow-[0_6px_16px_rgb(0_0_0/0.30)] transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transition-none lg:flex print:hidden"
    >
      <SocialIcon name="whatsapp" tone="current" className="size-7" />
    </a>
  );
}
