"use client";

import { useState } from "react";
import { motion } from "motion/react";
import Bloom from "./Bloom";
import { Eyebrow, GoldButton, StageShell } from "./ui";

type Props = {
  praises: string[];
  still?: boolean;
  onNext?: () => void;
  nextLabel?: string;
};

export default function PraiseStage({ praises, still, onNext, nextLabel }: Props) {
  const [opened, setOpened] = useState<number[]>([]);
  const isOpen = (i: number) => still || opened.includes(i);
  const all = praises.every((_, i) => isOpen(i));

  return (
    <StageShell>
      <Eyebrow>Kartu pujian</Eyebrow>
      <h2 className="mt-4 mb-7 font-serif text-[32px] font-medium leading-[1.1]">
        Kalau aku harus jelasin kamu hari ini…
      </h2>

      <div className="flex w-full flex-col gap-3 text-left">
        {praises.map((text, i) => {
          const open = isOpen(i);
          return (
            <motion.button
              key={i}
              type="button"
              initial={still ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0, rotateY: open && !still ? [-90, 0] : 0 }}
              transition={{ delay: still || open ? 0 : i * 0.08, duration: 0.55 }}
              style={{ transformPerspective: 900 }}
              onClick={() => !still && !open && setOpened((o) => [...o, i])}
              tabIndex={still ? -1 : 0}
              aria-expanded={open}
              className={`relative block w-full rounded-2xl border px-5 py-4 text-left transition-colors ${
                open ? "border-gold/50 bg-white/85" : "border-gold-soft bg-white/55 active:scale-[0.99]"
              }`}
            >
              <Bloom className="absolute -right-2 -top-3 h-9 w-9" />
              {open && (
                <span aria-hidden className="absolute bottom-1 right-3 -rotate-12 rounded-full border border-rose/50 px-2 font-hand text-sm text-rose/70">
                  asli ♡
                </span>
              )}
              <span className="flex items-center justify-between pr-6">
                <span className="font-hand text-lg text-rose">
                  Koleksi No. {String(i + 1).padStart(2, "0")}/{String(praises.length).padStart(2, "0")}
                </span>
                <span className="text-[11px] text-ink-soft">{open ? "✦" : "ketuk untuk buka"}</span>
              </span>
              <span
                aria-hidden={!open}
                className={`grid transition-all duration-500 ease-out ${
                  open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                }`}
              >
                <span className="block overflow-hidden">
                  <span className="block pb-4 pt-2 font-serif text-[22px] leading-snug">{text}</span>
                </span>
              </span>
            </motion.button>
          );
        })}
      </div>

      <div className="mt-8 h-12">
        {all && !still && onNext && (
          <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
            <GoldButton onClick={onNext}>{nextLabel}</GoldButton>
          </motion.div>
        )}
      </div>
    </StageShell>
  );
}
