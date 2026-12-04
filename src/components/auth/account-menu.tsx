"use client";

import { DropdownMenu } from "radix-ui";
import { LogOutIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { requestAuthFocus, useAuthFocusTarget } from "./auth-focus";
import { useMockLogout } from "./use-mock-logout";

// Header-এর profile-এর ছবি (user ও student, spec 18 Nov): চাপলে ছোট menu — নাম আর "লগআউট"।
// Spec-এ "আমার প্রোফাইল"-ও আছে, কিন্তু সেই page (dashboard-এর ভেতরে) এখনো নেই, তাই পরে।
// Radix DropdownMenu: ↑↓ দিয়ে চলা, Esc-এ বন্ধ, বন্ধ হলে focus ছবিতে ফেরে।
export function AccountMenu({
  name,
  labels,
  className,
}: {
  name: string;
  labels: { trigger: string; logout: string };
  className?: string;
}) {
  const { logout, isPending } = useMockLogout();
  // Login-এর পর এই ছবি focus নেয় ("লগইন" button আর থাকে না, A1-5)
  const triggerRef = useAuthFocusTarget<HTMLButtonElement>("account");

  return (
    <DropdownMenu.Root modal={false}>
      <DropdownMenu.Trigger
        ref={triggerRef}
        data-auth-target="account"
        aria-label={labels.trigger}
        className={cn(
          // ৪৪px চাপার জায়গা, ভেতরে ৪০px গোল ছবি (আগের মাপ, D-12)
          "group flex size-11 shrink-0 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
          className
        )}
      >
        <span
          aria-hidden="true"
          className="grid size-10 place-items-center rounded-full bg-secondary font-semibold text-secondary-foreground transition-shadow group-hover:ring-2 group-hover:ring-primary/40 group-data-[state=open]:ring-2 group-data-[state=open]:ring-primary"
        >
          {name.charAt(0)}
        </span>
      </DropdownMenu.Trigger>

      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={8}
          className="z-50 min-w-48 rounded-[10px] border bg-popover p-1.5 text-popover-foreground shadow-lg data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0 motion-reduce:animate-none!"
        >
          <DropdownMenu.Label className="truncate px-3 py-2 text-sm font-semibold">{name}</DropdownMenu.Label>
          <DropdownMenu.Separator className="my-1 h-px bg-border" />
          <DropdownMenu.Item
            disabled={isPending}
            onSelect={() => {
              requestAuthFocus("login"); // ছবি আর থাকবে না; focus "লগইন"-এ
              logout();
            }}
            className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-md px-3 text-[15px] outline-none data-[disabled]:opacity-60 data-[highlighted]:bg-secondary data-[highlighted]:text-secondary-foreground"
          >
            <LogOutIcon aria-hidden="true" className="size-[18px]" />
            {labels.logout}
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
