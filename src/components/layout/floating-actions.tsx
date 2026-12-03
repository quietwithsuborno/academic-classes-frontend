import { getTranslations } from "next-intl/server";
import { quickActions, whatsappUrl } from "@/config/site";
import { getMockAuth } from "@/lib/mock-data/auth";
import { FloatingDock, type FloatingDockAction } from "./floating-dock";

// ভাসমান WhatsApp + mobile-এর ভাসমান ৩ button (Spec 2.4, B-02, B-03, B-04, B-07)।
// Server-এ: login অবস্থা দেখে কোন ৩টা button (visitor/student), আর চালু ভাষায় লেখা।
// Client-এ (FloatingDock): কখন দেখাবে (IntersectionObserver) আর animation।
export async function FloatingActions({
  triggerId = null,
}: {
  /** Home: "stats" (সংখ্যার সারি পার হলে); না দিলে প্রথমবার scroll করলেই (P-02, D-71) */
  triggerId?: string | null;
}) {
  const t = await getTranslations("QuickActions");
  const auth = getMockAuth();

  const actions: FloatingDockAction[] = quickActions[auth.status].map((action) => ({
    key: action.key,
    href: action.href,
    emphasis: action.emphasis,
    label: t(action.key),
  }));

  return (
    <FloatingDock
      triggerId={triggerId}
      actions={actions}
      variant={auth.status}
      navLabel={t("navLabel")}
      whatsapp={{ href: whatsappUrl(), label: t("whatsapp") }}
    />
  );
}
