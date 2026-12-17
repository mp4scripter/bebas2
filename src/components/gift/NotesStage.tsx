"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import Frame from "./Frame";
import { Eyebrow, GoldButton, StageShell } from "./ui";

/** Posisi titik glow (% dari foto). Urutan dipilih supaya berapa pun jumlahnya tetap tersebar. */
const POINTS = [
  { x: 50, y: 62 },
  { x: 34, y: 38 },
  { x: 66, y: 38 },
  { x: 50, y: 18 },
  { x: 24, y: 62 },
  { x: 76, y: 62 },
];

type Props = {
  photoUrl: string | null;
  notes: string[];
  still?: boolean;
  onNext?: () => void;
  nextLabel?: string;
};

export default function NotesStage({ photoUrl, notes, still, onNext, nextLabel }: Props) {
  const [seen, setSeen] = useState<number[]>([]);
  const [current, setCurrent] = useState<number | null>(still ? 0 : null);
  const allSeen = seen.length >= notes.length;

  const tap = (i: number) => {
    if (still) return;
    navigator.vibrate?.(18);
    setCurrent(i);
    setSeen((s) => (s.includes(i) ? s : [...s, i]));
  };

  return (
    <StageShell>
      <Eyebrow>Hal kecil yang kamu notice</Eyebrow>
      <h2 className="mt-4 mb-7 font-serif text-[32px] font-medium leading-[1.1]">
        Ada hal-hal kecil yang aku perhatiin.
      </h2>

      <Frame photoUrl={photoUrl}>
        {notes.map((_, i) => {
          const p = POINTS[i % POINTS.length];
          const isSeen = still ? i === 0 : seen.includes(i);
          return (
            <button
              key={i}
              type="button"
              aria-label={`Catatan ${i + 1}`}
              onClick={() => tap(i)}
              tabIndex={still ? -1 : 0}
              className="absolute flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center"
              style={{ left: `${p.x}%`, top: `${p.y}%` }}
            >
              <span aria-hidden className="twinkle absolute right-0 top-0 text-sm text-white">✦</span>
              {!isSeen && <span className="glow-ring absolute h-4 w-4 rounded-full bg-white/90" style={{ animationDelay: `${i * 0.35}s` }} />}
              <span
                className={`relative h-4 w-4 rounded-full border-2 border-white shadow-[0_0_14px_3px_rgba(255,255,255,0.85)] transition-all ${
                  isSeen ? "scale-110 bg-rose" : "bg-gold"
                } ${current === i ? "ring-4 ring-white/60" : ""}`}
              />
            </button>
          );
        })}
      </Frame>

      <div className="mt-6 flex min-h-[132px] w-full flex-col items-center">
        <AnimatePresence mode="wait">
          {current === null ? (
            <motion.p key="hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="pt-3 text-sm text-ink-soft">
              Ketuk titik yang bersinar ✦
            </motion.p>
          ) : (
            <motion.div
              key={current}
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3 }}
              className="w-full rounded-2xl border border-gold-soft bg-white/75 px-5 py-4"
            >
              <Eyebrow className="!text-[10px]">Catatan {current + 1}</Eyebrow>
              <p className="mt-1.5 font-hand text-[28px] leading-tight">{notes[current]}</p>
            </motion.div>
          )}
        </AnimatePresence>
        {!still && (
          <p className="mt-3 text-xs text-ink-soft">
            {seen.length}/{notes.length} ditemukan
          </p>
        )}
      </div>

      <div className="mt-2 h-12">
        {allSeen && !still && onNext && (
          <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
            <GoldButton onClick={onNext}>{nextLabel}</GoldButton>
          </motion.div>
        )}
      </div>
    </StageShell>
  );
}
