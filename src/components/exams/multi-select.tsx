"use client";

import { useId } from "react";
import { ChevronDownIcon } from "lucide-react";
import { Popover } from "radix-ui";
import type { Option } from "./exam-data";

export const selectBoxClass =
  "relative flex min-h-11 w-full flex-wrap items-center gap-1 rounded-lg border border-input bg-background py-[5px] pr-9 pl-2 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:bg-muted";

export function Chip({ children }: { children: string }) {
  return (
    <span className="max-w-full truncate rounded-md bg-secondary px-2 py-[3px] text-[13px] font-semibold text-secondary-foreground">
      {children}
    </span>
  );
}

const VISIBLE_CHIPS = 2;

// একাধিক বাছার dropdown (EX-B05): বাছাইগুলো ছোট chip, দুটোর বেশি হলে "+১"। ভেতরে checkbox-এর তালিকা (Radix Popover)।
export function MultiSelect({
  label,
  hint,
  placeholder,
  options,
  selected,
  onChange,
  moreText,
}: {
  label: string;
  hint: string;
  placeholder: string;
  options: (Option & { short?: string })[];
  selected: string[];
  onChange: (selected: string[]) => void;
  /** বাকি কয়টা → "+১" */
  moreText: (count: number) => string;
}) {
  const id = useId();
  const chosen = options.filter((option) => selected.includes(option.id));
  const toggle = (optionId: string) =>
    onChange(selected.includes(optionId) ? selected.filter((item) => item !== optionId) : [...selected, optionId]);

  return (
    <div className="flex min-w-0 flex-col gap-1">
      <span id={`${id}-label`} className="text-[13px] font-semibold">
        {label} <span className="font-normal text-muted-foreground">{hint}</span>
      </span>
      <Popover.Root>
        <Popover.Trigger
          id={`${id}-button`}
          aria-labelledby={`${id}-label ${id}-button`}
          disabled={options.length === 0}
          className={selectBoxClass}
        >
          {chosen.length === 0 && <span className="pl-1 text-[15px] text-muted-foreground">{placeholder}</span>}
          {chosen.slice(0, VISIBLE_CHIPS).map((option) => (
            <Chip key={option.id}>{option.short ?? option.label}</Chip>
          ))}
          {chosen.length > VISIBLE_CHIPS && <Chip>{moreText(chosen.length - VISIBLE_CHIPS)}</Chip>}
          <ChevronDownIcon aria-hidden="true" className="absolute top-[13px] right-2.5 size-[18px] text-muted-foreground" />
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Content
            align="start"
            sideOffset={4}
            // নিচের tab bar-এ ঢাকা না পড়তে
            collisionPadding={{ top: 80, bottom: 90, left: 12, right: 12 }}
            aria-labelledby={`${id}-label`}
            className="z-50 max-h-[min(340px,var(--radix-popover-content-available-height))] w-(--radix-popover-trigger-width) min-w-[220px] overflow-y-auto rounded-lg border bg-popover p-1.5 text-popover-foreground shadow-[0_8px_20px_rgb(0_0_0/0.15)] outline-none"
          >
            <ul>
              {options.map((option) => (
                <li key={option.id}>
                  <label className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 text-[15px] leading-snug hover:bg-accent">
                    <input
                      type="checkbox"
                      checked={selected.includes(option.id)}
                      onChange={() => toggle(option.id)}
                      className="size-5 shrink-0 accent-primary"
                    />
                    {option.label}
                  </label>
                </li>
              ))}
            </ul>
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
    </div>
  );
}
