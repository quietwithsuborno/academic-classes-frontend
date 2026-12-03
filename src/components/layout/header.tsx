import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { LayoutDashboardIcon, ShoppingCartIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { mainNav, routes, siteConfig } from "@/config/site";
import { isLocale, defaultLocale } from "@/i18n/config";
import { getMockAuth } from "@/lib/mock-data/auth";
import { LanguageToggle } from "./language-toggle";
import { Logo } from "./logo";
import { ExtraNavLinks } from "./extra-nav-links";
import { MobileMenu } from "./mobile-menu";
import { NavLink } from "./nav-link";
import { ThemeToggle } from "./theme-toggle";

// Sticky header (Spec B-01), wireframe 01/02/06/07।
// Server component: ভাষা, লেখা আর login অবস্থা এখানে পড়া হয়,
// শুধু যে অংশে click লাগে (ভাষা, theme, ☰) সেগুলো client component।
// lg (1024px)-এর নিচে mobile layout, উপরে desktop layout (D-10)।
// Mobile layout-এর ভেতরে tablet (md, 768–1023px): ☰ লুকানো, logo বাঁয়ে আর nav link দেখা যায় (D-58)।
export async function Header() {
  const rawLocale = await getLocale();
  const locale = isLocale(rawLocale) ? rawLocale : defaultLocale;
  const t = await getTranslations("Header");
  const th = await getTranslations("Hero"); // বই ও স্টেশনারি, ই-বুক-এর লেখা hero-র সাথে একই
  const auth = getMockAuth();

  const navItems = mainNav.map((item) => ({
    href: item.href,
    label: t(`nav.${item.labelKey}`),
  }));

  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      {/* ---------- Mobile ---------- */}
      <div className="flex items-center gap-1.5 px-3 py-2.5 sm:gap-2 lg:hidden">
        <MobileMenu
          items={navItems}
          openLabel={t("openMenu")}
          title={t("menuTitle")}
        />
        {/* Phone-এ ☰ + logo মাঝখানে; tablet (md, 768px) থেকে ☰ নেই, logo বাঁয়ে, পরে nav link (D-58) */}
        {/* Phone-এ logo একটু ছোট (৩২px উঁচু, ~৮৮px চওড়া), visitor আর student-এ একই মাপ (D-63);
            tablet থেকে আগের ৪০px। `[&_img]` দিয়ে শুধু header-এর logo, footer-এরটা না। */}
        <Logo className="flex-1 justify-center md:flex-none md:shrink-0 md:justify-start [&_img]:h-8 md:[&_img]:h-10" />
        <nav
          aria-label={t("mainNav")}
          className="hidden flex-1 gap-[22px] pl-3 text-base font-medium md:flex"
        >
          {navItems.map((item) => (
            <NavLink
              key={item.href}
              href={item.href}
              label={item.label}
              className="flex min-h-11 items-center"
            />
          ))}
        </nav>
        {/* Student-এর ড্যাশবোর্ড (D-62): phone-এ শুধু icon (৪৪px গোল-কোণা pink বাক্স), যাতে
            logo জায়গা পায়; tablet থেকে icon + লেখা। একই icon ভাসমান button আর desktop
            header-এর ড্যাশবোর্ডেও, তাই চেনা। Phone-এ লেখা sr-only: screen reader পড়ে। */}
        {auth.status === "student" && (
          <Button
            asChild
            className="size-11 shrink-0 p-0 text-sm font-semibold md:w-auto md:gap-1.5 md:px-2.5"
          >
            <Link href={routes.dashboard} title={t("dashboard")}>
              <LayoutDashboardIcon aria-hidden="true" className="size-[22px] md:size-[18px]" />
              <span className="sr-only md:not-sr-only">{t("dashboard")}</span>
            </Link>
          </Button>
        )}
        <LanguageToggle
          locale={locale}
          variant="compact"
          label={t("switchLanguage")}
        />
        <ThemeToggle label={t("toggleTheme")} />
        <CartLink label={t("cart")} />
      </div>

      {/* ---------- Desktop ---------- */}
      <div className="mx-auto hidden max-w-[1200px] items-center gap-6 px-6 py-3.5 lg:flex">
        <Logo className="shrink-0" />

        <nav
          aria-label={t("mainNav")}
          className="flex flex-1 gap-[22px] text-base font-medium"
        >
          {navItems.map((item) => (
            <NavLink key={item.href} href={item.href} label={item.label} />
          ))}
          {/* Home ছাড়া সব page-এ: বই ও স্টেশনারি ↗, ই-বুক (L-B13, D-72) */}
          <ExtraNavLinks
            books={{
              href: siteConfig.externalLinks.booksAndStationery,
              label: th("booksAndStationery"),
              externalLabel: th("booksExternalLabel"),
            }}
            ebook={{ href: routes.ebooks, label: th("ebook") }}
          />
        </nav>

        <div className="flex items-center gap-3">
          <LanguageToggle
            locale={locale}
            variant="full"
            label={t("switchLanguage")}
          />
          <ThemeToggle label={t("toggleTheme")} />
          <CartLink label={t("cart")} />

          {auth.status === "student" ? (
            <>
              <Button asChild className="h-11 px-[18px] text-base font-semibold">
                <Link href={routes.dashboard}>
                  <LayoutDashboardIcon className="size-[18px]" />
                  {t("dashboard")}
                </Link>
              </Button>
              {/* D-12: আপাতত শুধু দেখায়, click করলে কিছু হয় না */}
              <span
                role="img"
                aria-label={`${t("profile")}: ${auth.user.name}`}
                className="grid size-10 shrink-0 place-items-center rounded-full bg-secondary font-semibold text-secondary-foreground"
              >
                {auth.user.name.charAt(0)}
              </span>
            </>
          ) : (
            // A-03 login popup পরে যুক্ত হবে; আপাতত click করলে কিছু হয় না
            <Button type="button" className="h-11 px-[22px] text-base font-semibold">
              {t("login")}
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}

function CartLink({ label }: { label: string }) {
  return (
    <Button asChild variant="outline" className="size-11 shrink-0">
      <Link href={routes.cart} aria-label={label}>
        <ShoppingCartIcon className="size-[22px]" />
      </Link>
    </Button>
  );
}
