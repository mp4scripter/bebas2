"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import Frame from "./Frame";
import { Eyebrow, GoldButton, StageShell } from "./ui";
import { EXAMPLE_PHOTO_NOTE } from "@/lib/defaults";

type Props = {
  photoUrl: string | null;
  title: string;
  notes: string[];
  still?: boolean;
  onNext?: () => void;
  nextLabel?: string;
};

// "Senyumnya." -> nama temuan tanpa tanda baca di ujung
const clean = (note: string) => note.trim().replace(/[.!?…,]+$/, "");
const lower = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);
const upper = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
const BONUS = [
  ["Level pesona", "tak terhingga"],
  ["Status", "karya langka"],
];

export default function GalleryStage({ photoUrl, title, notes, still, onNext, nextLabel }: Props) {
  const [phase, setPhase] = useState<"idle" | "scanning" | "done">("idle");
  const [step, setStep] = useState(0);
  const reduced = useReducedMotion();
  const found = notes.map(clean).filter(Boolean);
  const count = found.length;
  // 4–6 detik, sebanding dengan jumlah catatan
  const seconds = reduced ? 1 : Math.min(6, Math.max(4, 2.5 + count * 0.6));
  const phaseNow = still ? "done" : phase;
  const covered = still ? !photoUrl : phase === "idle";
  const shown = phaseNow === "done" ? count : step;

  useEffect(() => {
    if (still || phase !== "scanning") return;
    const timer = setTimeout(
      () => (step >= count ? setPhase("done") : setStep(step + 1)),
      (seconds * 1000) / (count + 1),
    );
    return () => clearTimeout(timer);
  }, [still, phase, step, count, seconds]);

  return (
    <StageShell>
      <Eyebrow>Galeri pribadi · khusus kamu</Eyebrow>
      <h1 className="mt-4 mb-8 font-serif text-[34px] font-medium leading-[1.1]">
        Sepertinya ada masterpiece yang baru masuk.
      </h1>

      <Frame photoUrl={photoUrl}>
        {/* Selubung: menutup foto sampai di-scan, menyusut dari atas ke bawah */}
        <motion.div
          className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#ffd9e3] to-[#f9e8cf]"
          initial={false}
          animate={{ clipPath: covered ? "inset(0% 0 0 0)" : "inset(100% 0 0 0)" }}
          transition={{ duration: phaseNow === "scanning" ? seconds : 0, ease: "linear" }}
        >
          <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#c8527c" strokeWidth="1.4" opacity=".35">
            <rect x="3" y="4" width="18" height="16" rx="2.5" />
            <circle cx="9" cy="10" r="1.6" />
            <path d="m4 18 5-5 4 4 3-3 4 4" />
          </svg>
          <span className="px-6 text-[11px] text-rose/50">{EXAMPLE_PHOTO_NOTE}</span>
        </motion.div>

        {phaseNow === "scanning" && !reduced && (
          <motion.div
            className="scan-line pointer-events-none absolute inset-x-0 h-10"
            initial={{ top: "-8%" }}
            animate={{ top: "100%" }}
            transition={{ duration: seconds, ease: "linear" }}
          />
        )}
      </Frame>

      <div className="mt-6 min-h-[92px] w-full">
        <p aria-live="polite" className="text-sm text-ink-soft">
          {phaseNow === "idle" && "Lagi ngecek PAP terbaru... Tunggu sebentar."}
          {phaseNow === "scanning" &&
            (step < count ? `Memindai ${lower(found[step])}…` : "Menyusun hasil pemindaian…")}
          {phaseNow === "done" && `Hasil pemindaian: ${count} hal istimewa ditemukan`}
        </p>

        {phaseNow !== "idle" && (
          <ul className="mx-auto mt-3 max-w-xs border-y border-dashed border-gold/60 bg-white/70 px-4 py-2 text-left text-[13px]">
            {[
              ...found.slice(0, shown).map((n) => [upper(n), "ditemukan"]),
              ...(phaseNow === "done" ? BONUS : []),
            ].map(([label, value], i) => (
              <motion.li
                key={i}
                initial={still ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-start gap-2 py-1"
              >
                <motion.span
                  aria-hidden
                  className="text-rose"
                  initial={still ? false : { scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 380, damping: 14 }}
                >
                  ✓
                </motion.span>
                <span className="min-w-0 flex-1 break-words">{label}</span>
                <span className="shrink-0 font-serif italic text-ink-soft">{value}</span>
              </motion.li>
            ))}
          </ul>
        )}

        {phaseNow === "done" && (
          <motion.div
            initial={still ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mx-auto mt-4 w-fit max-w-full rounded-md border border-[#a8853f] bg-gradient-to-br from-[#f7e7bd] via-[#e9cf8f] to-[#f5e2b0] px-7 py-3 text-[#4a3716] shadow-md"
          >
            <p className="font-serif text-2xl font-semibold leading-tight">{title}</p>
            <p className="mt-1 font-serif text-sm italic">Koleksi pribadi</p>
          </motion.div>
        )}
      </div>

      <div className="mt-2 h-12">
        {phaseNow === "idle" && (
          <GoldButton onClick={() => {
            if (still) return;
            setStep(0);
            setPhase("scanning");
          }} tabIndex={still ? -1 : 0}>
            Mulai scan ✦
          </GoldButton>
        )}
        {phaseNow === "done" && onNext && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
            <GoldButton onClick={onNext}>{nextLabel}</GoldButton>
          </motion.div>
        )}
      </div>
    </StageShell>
  );
}
