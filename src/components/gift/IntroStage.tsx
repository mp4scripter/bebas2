"use client";

import { motion, useReducedMotion } from "motion/react";
import { GoldButton, StageShell } from "./ui";
import type { IntroStyle } from "@/lib/types";

type Props = { style: IntroStyle; line: string; still?: boolean; onNext?: () => void; nextLabel?: string };

export default function IntroStage({ style, line, still, onNext, nextLabel }: Props) {
  const off = useReducedMotion() || still;
  return (
    <StageShell>
      <div aria-hidden className="relative h-56 w-full">
        {style === "meteor" && !off && (
          <motion.span
            className="absolute left-1/2 top-1/2 h-1 w-28 origin-right rounded-full bg-gradient-to-r from-transparent to-[#d79f4f]"
            style={{ marginLeft: -112, rotate: 35 }}
            initial={{ x: -180, y: -126, opacity: 0 }}
            animate={{ x: 0, y: 0, opacity: [0, 1, 0] }}
            transition={{ duration: 1.1, ease: "easeIn" }}
          />
        )}
        {Array.from({ length: 8 }, (_, i) => {
          const a = (i * Math.PI) / 4;
          const bloom = style !== "stars";
          const x = Math.cos(a) * (bloom ? 30 : 60 + (i % 3) * 30);
          const y = Math.sin(a) * (bloom ? 30 : 40 + (i % 2) * 40);
          return (
            <motion.span
              key={i}
              className="absolute left-1/2 top-1/2 -ml-5 -mt-5 flex h-10 w-10 items-center justify-center text-2xl text-[#c99a45]"
              initial={off ? false : { x, y: style === "petals" ? y - 220 : y, scale: style === "petals" ? 1 : 0, opacity: 0 }}
              animate={{ x, y, scale: 1, opacity: style === "stars" && !off ? [0, 1, 0.4, 1] : 1 }}
              transition={{ delay: (style === "meteor" ? 1 : 0.2) + i * 0.08, duration: style === "stars" ? 1.8 : 0.9 }}
            >
              {bloom ? (
                <span className="h-10 w-6 rounded-full bg-gradient-to-b from-[#f7b8cb] to-[#fde3e9]" style={{ transform: `rotate(${i * 45 + 90}deg)` }} />
              ) : (
                "✦"
              )}
            </motion.span>
          );
        })}
        {style !== "stars" && (
          <span className="absolute left-1/2 top-1/2 -ml-3 -mt-3 h-6 w-6 rounded-full bg-[#e9cf8f]" />
        )}
      </div>
      <h1 className="mb-8 font-serif text-[30px] font-medium leading-snug">{line || "Ada sesuatu buat kamu."}</h1>
      {onNext && <GoldButton onClick={onNext} tabIndex={still ? -1 : 0}>{nextLabel}</GoldButton>}
    </StageShell>
  );
}
