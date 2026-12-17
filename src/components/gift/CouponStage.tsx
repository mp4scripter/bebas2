"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { GoldButton, StageShell } from "./ui";

type Props = { coupons: string[]; whatsapp: string | null; still?: boolean; onNext?: () => void; nextLabel?: string };

export default function CouponStage({ coupons, whatsapp, still, onNext, nextLabel }: Props) {
  const [claimed, setClaimed] = useState<number[]>([]);
  const claim = (i: number) => {
    if (still) return;
    setClaimed((c) => [...c, i]);
    if (whatsapp)
      window.open(`https://wa.me/${whatsapp}?text=${encodeURIComponent(`Aku mau klaim kupon: ${coupons[i]}`)}`, "_blank", "noopener");
  };

  return (
    <StageShell>
      <h1 className="mb-6 font-serif text-[30px] font-medium leading-tight">Kupon janji buat kamu</h1>
      {!coupons.length && <p className="mb-6 text-sm text-ink-soft">Belum ada kupon.</p>}
      <ul className="mb-8 w-full space-y-3">
        {coupons.map((title, i) => (
          <li key={i} className="relative flex items-stretch rounded-lg border border-gold/60 bg-white/80 text-left shadow-sm">
            <p className="min-w-0 flex-1 break-words px-5 py-4 font-serif text-lg leading-snug">{title}</p>
            <div className="flex w-24 shrink-0 items-center justify-center border-l-2 border-dashed border-gold/60">
              {claimed.includes(i) ? (
                <motion.span
                  role="status"
                  initial={{ scale: 2.2, opacity: 0, rotate: -12 }}
                  animate={{ scale: 1, opacity: 1, rotate: -12 }}
                  className="rounded border-2 border-rose px-2 py-1 text-xs font-bold text-rose"
                >
                  Diklaim
                </motion.span>
              ) : (
                <button type="button" onClick={() => claim(i)} tabIndex={still ? -1 : 0} aria-label={`Klaim ${title}`} className="h-full w-full text-sm font-semibold text-rose">
                  Klaim
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
      {onNext && <GoldButton onClick={onNext}>{nextLabel}</GoldButton>}
    </StageShell>
  );
}
