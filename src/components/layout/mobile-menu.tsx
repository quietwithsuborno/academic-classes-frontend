"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOutIcon, MenuIcon } from "lucide-react";
import { useMockLogout } from "@/components/auth/use-mock-logout";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { isActivePath } from "./nav-link";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

type Props = {
  items: { href: string; label: string }[];
  openLabel: string;
  title: string;
  /** থাকলে menu-র নিচে "লগআউট" (phone-এ student, D-117) */
  logoutLabel?: string;
};

// Mobile-এর ☰ menu: বাম দিক থেকে Sheet খোলে, ভেতরে কোর্সসমূহ ও মেন্টর।
// Link চাপলে Sheet নিজে থেকে বন্ধ হয় (SheetClose)।
// Tablet (md) থেকে ☰ লুকানো, কারণ সেখানে একই link header-এই দেখা যায় (D-58)।
// চালু page-এর link pink পটভূমিতে, aria-current="page" (D-60)।
export function MobileMenu({ items, openLabel, title, logoutLabel }: Props) {
  const pathname = usePathname();
  const { logout, isPending } = useMockLogout();

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          type="button"
          variant="outline"
          aria-label={openLabel}
          className="size-11 shrink-0 md:hidden"
        >
          <MenuIcon className="size-[22px]" />
        </Button>
      </SheetTrigger>

      <SheetContent side="left" className="w-72" aria-describedby={undefined}>
        <SheetHeader>
          <SheetTitle>{title}</SheetTitle>
        </SheetHeader>
        <nav aria-label={title} className="flex flex-col gap-1 px-4">
          {items.map((item) => {
            const active = isActivePath(pathname, item.href);
            return (
              <SheetClose asChild key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex min-h-11 items-center rounded-lg px-3 text-base font-medium transition-colors hover:bg-accent hover:text-accent-foreground",
                    active && "bg-secondary font-semibold text-primary"
                  )}
                >
                  {item.label}
                </Link>
              </SheetClose>
            );
          })}
        </nav>
        {logoutLabel && (
          <div className="mt-auto border-t px-4 py-4">
            <SheetClose asChild>
              <button
                type="button"
                onClick={logout}
                disabled={isPending}
                className="flex min-h-11 w-full items-center gap-2.5 rounded-lg px-3 text-base font-medium transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-60"
              >
                <LogOutIcon aria-hidden="true" className="size-5" />
                {logoutLabel}
              </button>
            </SheetClose>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
