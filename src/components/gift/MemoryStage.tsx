"use client";

import { motion } from "motion/react";
import { GoldButton, StageShell } from "./ui";
import type { Memory } from "@/lib/types";

type Props = { memories: Memory[]; still?: boolean; onNext?: () => void; nextLabel?: string };

export default function MemoryStage({ memories, still, onNext, nextLabel }: Props) {
  return (
    <StageShell>
      <h1 className="mb-8 font-serif text-[30px] font-medium leading-tight">Kenangan kita</h1>
      {!memories.length && <p className="mb-6 text-sm text-ink-soft">Belum ada momen.</p>}
      {memories.map((m, i) => (
        <motion.article
          key={i}
          initial={still ? false : { opacity: 0, y: 30, rotate: 0 }}
          whileInView={{ opacity: 1, y: 0, rotate: i % 2 ? 2 : -2 }}
          viewport={{ once: true, amount: 0.3 }}
          className="relative mb-8 w-full max-w-[300px] bg-white p-3 pb-5 shadow-lg"
        >
          <span aria-hidden className="absolute -top-3 left-1/2 h-6 w-24 -translate-x-1/2 -rotate-3 bg-[#f4c6d2]/80" />
          {m.photoUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={m.photoUrl} alt={m.title || "Foto kenangan"} loading="lazy" className="mb-3 w-full" />
          )}
          <h2 className="font-hand text-2xl">{m.title}</h2>
          <p className="font-serif text-sm italic text-ink-soft">{m.date}</p>
          <p className="mt-2 break-words font-hand text-lg leading-snug">{m.story}</p>
        </motion.article>
      ))}
      {onNext && <GoldButton onClick={onNext}>{nextLabel}</GoldButton>}
    </StageShell>
  );
}
