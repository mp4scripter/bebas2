"use client";

import { useRef, useState } from "react";
import { motion } from "motion/react";
import Bloom from "./Bloom";
import { Eyebrow, GoldButton, StageShell } from "./ui";

type Props = {
  lead: string;
  letter: string;
  whatsapp: string | null;
  still?: boolean;
  onNext?: () => void;
  nextLabel?: string;
};

export default function LetterStage({ lead, letter, whatsapp, still, onNext, nextLabel }: Props) {
  const [opened, setOpened] = useState(false);
  const letterRef = useRef<HTMLDivElement>(null);
  const [opening, setOpening] = useState(false);
  const showLetter = still || opened;
  const paragraphs = letter.split(/\n{2,}/).filter((p) => p.trim());
  const step = still ? 0 : 0.55;
  const endDelay = paragraphs.length * step + 0.3;

  // Amplop terbuka dulu, baru suratnya tampil
  const open = () => setOpening(true);
  const reveal = () => {
    setOpened(true);
    setTimeout(() => letterRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 120);
  };

  return (
    <StageShell>
      <Eyebrow>Surat penutup</Eyebrow>
      <h2 className="mt-4 font-serif text-[34px] font-medium italic leading-[1.1]">
        Tapi kamu bukan cuma cantik…
      </h2>
      <p className="mt-4 whitespace-pre-line font-serif text-[22px] leading-snug text-ink/90">{lead}</p>

      {!showLetter && (
        <div className="mt-8 flex flex-col items-center gap-6">
          <div aria-hidden className="relative h-32 w-52" style={{ perspective: 700 }}>
            <div className="absolute inset-0 rounded-md bg-[#efd9b4]" />
            <motion.div
              className="absolute inset-x-3 top-3 h-28 rounded bg-[#fffdf7] shadow"
              animate={{ y: opening ? -70 : 0 }}
              transition={{ delay: 0.55, duration: 0.7 }}
              onAnimationComplete={() => opening && reveal()}
            />
            <div className="absolute inset-0 rounded-md bg-[#f6e6c8]" style={{ clipPath: "polygon(0 0, 50% 55%, 100% 0, 100% 100%, 0 100%)" }} />
            <motion.div
              className="absolute inset-x-0 top-0 h-[55%] origin-top bg-[#e9cd9d]"
              style={{ clipPath: "polygon(0 0, 100% 0, 50% 100%)" }}
              animate={{ rotateX: opening ? 180 : 0, zIndex: opening ? 0 : 2 }}
              transition={{ duration: 0.55 }}
            />
          </div>
          <GoldButton onClick={open} disabled={opening}>Buka suratnya ✉</GoldButton>
        </div>
      )}

      {showLetter && (
        <motion.div
          ref={letterRef}
          initial={still ? false : { opacity: 0, y: 24, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="paper relative mt-8 w-full scroll-mt-6 rounded-xl border border-[#efe2c8] bg-[#fffdf7] px-6 py-7 text-left shadow-[0_22px_44px_-24px_rgba(120,70,40,0.45)]"
        >
          <Bloom className="absolute -left-4 -top-4 h-14 w-14" />
          <Bloom className="absolute -bottom-4 -right-4 h-14 w-14 rotate-180" />
          {paragraphs.map((p, i) => (
            <motion.p
              key={i}
              initial={still ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 + i * step, duration: 0.7 }}
              className={`mb-4 whitespace-pre-line leading-[1.5] last:mb-0 ${
                i === paragraphs.length - 1 && paragraphs.length > 1 ? "font-hand text-[26px]" : "font-serif text-[21px]"
              }`}
            >
              {p}
            </motion.p>
          ))}
        </motion.div>
      )}

      {showLetter && (
        <motion.div
          initial={still ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 + endDelay }}
          className="mt-7 flex flex-col items-center gap-3"
        >
          {!still &&
            Array.from({ length: 14 }, (_, i) => (
              <motion.span
                key={i}
                aria-hidden
                className="pointer-events-none fixed left-1/2 top-1/3 z-20 h-3 w-2 rounded-full bg-[#f4a9c0]"
                initial={{ x: 0, y: 0, opacity: 0 }}
                animate={{ x: Math.cos(i) * 170, y: 160 + Math.sin(i * 2) * 120, rotate: i * 70, opacity: [0, 1, 0] }}
                transition={{ delay: 0.5 + endDelay, duration: 1.8 }}
              />
            ))}
          {whatsapp && (
            <a
              href={still ? undefined : `https://wa.me/${whatsapp}?text=${encodeURIComponent("Aku sudah buka kadonya 🥹")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-ink px-7 py-3 text-sm font-semibold text-white shadow-[0_12px_26px_-14px_rgba(74,31,46,0.9)] transition active:scale-95"
            >
              Balas lewat WhatsApp
            </a>
          )}
          {onNext && !still && (
            <button type="button" onClick={onNext} className="text-sm font-medium text-ink-soft underline-offset-4 hover:underline">
              {nextLabel}
            </button>
          )}
        </motion.div>
      )}
    </StageShell>
  );
}
