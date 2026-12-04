import type { ReactNode } from "react";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { routes } from "@/config/site";
import { LoginDialogProvider } from "./login-dialog";

// Root layout-এ: popup-এর লেখা server-এ চালু ভাষায় বানিয়ে client provider-এ পাঠানো (D-21, D-32)।
// ভাষা বদলালে (`router.refresh()`, D-20) এখান থেকে নতুন লেখা আসে (A-B10)।
export async function LoginDialogRoot({ children }: { children: ReactNode }) {
  const t = await getTranslations("Login");

  return (
    <LoginDialogProvider
      labels={{
        title: t("title"),
        google: t("google"),
        close: t("close"),
        terms: t.rich("terms", {
          terms: (chunks) => <Link href={routes.terms}>{chunks}</Link>,
          privacy: (chunks) => <Link href={routes.privacyPolicy}>{chunks}</Link>,
        }),
      }}
    >
      {children}
    </LoginDialogProvider>
  );
}
