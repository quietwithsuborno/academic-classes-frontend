import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { UserRoundXIcon } from "lucide-react";
import { routes } from "@/config/site";

// P-12 মেন্টর পাওয়া যায়নি (MD-B09; canvas 17, 18): নেই বা Admin লুকিয়েছেন — সাধারণ 404-এর বদলে সব মেন্টরে ফেরার পথ
export default async function MentorNotFound() {
  const t = await getTranslations("MentorDetail");
  return (
    <main className="mx-auto flex min-h-[60vh] max-w-[1200px] flex-col items-center justify-center gap-3 px-4 py-16 text-center lg:px-6">
      <UserRoundXIcon aria-hidden="true" className="size-12 text-primary" />
      <h1 className="text-[22px] font-bold lg:text-[30px]">{t("notFound.title")}</h1>
      <p className="max-w-md text-muted-foreground">{t("notFound.text")}</p>
      <Link
        href={routes.mentors}
        className="mt-2 flex h-11 items-center rounded-md bg-primary px-5 font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        {t("viewAllMentors")}
      </Link>
    </main>
  );
}
