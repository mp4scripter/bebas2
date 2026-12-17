"use client";

import type { ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";

export type SectionState = "done" | "idle";

function StatusIcon({ done, open }: { done: boolean; open: boolean }) {
  if (done) {
    return (
      <span className="flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full bg-ink">
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="m2.5 6.3 2.4 2.4 4.6-5" />
        </svg>
      </span>
    );
  }
  return (
    <span className={`flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full border-2 ${open ? "border-ink" : "border-[#d9cfc8]"}`}>
      {open && <span className="h-2 w-2 rounded-full bg-ink" />}
    </span>
  );
}

export default function Section({
  id,
  title,
  subtitle,
  right,
  done,
  open,
  onToggle,
  onFocus,
  children,
}: {
  id: string;
  title: string;
  subtitle: string;
  right: string;
  done: boolean;
  open: boolean;
  onToggle: () => void;
  onFocus: () => void;
  children: ReactNode;
}) {
  return (
    <section
      id={`sec-${id}`}
      onFocusCapture={onFocus}
      className="scroll-mt-4 rounded-2xl border border-line bg-paper shadow-[0_1px_0_rgba(74,31,46,0.03)] transition-shadow hover:shadow-[0_10px_24px_-18px_rgba(74,31,46,0.35)]"
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex w-full items-center gap-3 px-4 py-4 text-left"
      >
        <StatusIcon done={done} open={open} />
        <span className="flex-1 text-[15px] font-semibold">
          <span aria-hidden className="mr-2 text-rose">
            {({ intro: "☄", pap: "▣", notes: "✎", praise: "❝", memory: "❀", coupon: "✂", letter: "✉", secret: "✦", song: "♫" } as Record<string, string>)[id]}
          </span>
          {title}
        </span>
        <span className="text-xs text-ink-soft">{right}</span>
        <svg
          width="14"
          height="14"
          viewBox="0 0 14 14"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`shrink-0 text-ink-soft transition-transform ${open ? "rotate-180" : ""}`}
        >
          <path d="m3 5 4 4 4-4" />
        </svg>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="body"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: "easeOut" }}
            className="overflow-hidden"
          >
            <p className="border-b border-line px-4 pb-3 text-xs text-ink-soft">{subtitle}</p>
            <div className="space-y-4 px-4 pb-5 pt-4">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
