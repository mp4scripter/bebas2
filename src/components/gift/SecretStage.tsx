"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { motion } from "motion/react";
import { GoldButton, StageShell } from "./ui";

type Props = { secret: string; still?: boolean; onNext?: () => void; nextLabel?: string };

export default function SecretStage({ secret, still, onNext, nextLabel }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [done, setDone] = useState(false);
  const open = done || !!still;

  useEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (!ctx) return;
    const g = ctx.createLinearGradient(0, 0, 300, 180);
    ["#d9b56a", "#f7e7bd", "#c99a45", "#efd596"].forEach((c, i) => g.addColorStop(i / 3, c));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 300, 180);
    for (let i = 0; i < 700; i++) {
      ctx.fillStyle = i % 2 ? "#ffffff55" : "#8a682033";
      ctx.fillRect((i * 97) % 300, (i * 53) % 180, 2, 2);
    }
    ctx.fillStyle = "#4a3716";
    ctx.font = "600 18px serif";
    ctx.textAlign = "center";
    ctx.fillText("Gesek di sini ✦", 150, 96);
  }, []);

  const scratch = (e: PointerEvent<HTMLCanvasElement>) => {
    const el = ref.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx || (e.type === "pointermove" && !e.buttons)) return;
    const r = el.getBoundingClientRect();
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(((e.clientX - r.left) * 300) / r.width, ((e.clientY - r.top) * 180) / r.height, 22, 0, Math.PI * 2);
    ctx.fill();
  };
  // Dihitung saat jari diangkat saja supaya gesekan tetap mulus
  const check = () => {
    const data = ref.current?.getContext("2d")?.getImageData(0, 0, 300, 180).data;
    if (!data) return;
    let clear = 0;
    let total = 0;
    for (let i = 3; i < data.length; i += 64, total++) if (!data[i]) clear++;
    if (clear / total >= 0.55) setDone(true);
  };

  return (
    <StageShell>
      <h1 className="mb-6 font-serif text-[30px] font-medium">Satu rahasia terakhir</h1>
      <div className="relative mb-4 h-[180px] w-[300px] overflow-hidden rounded-2xl border border-gold bg-white shadow-lg">
        <p aria-hidden={!open} aria-live="polite" className="flex h-full items-center justify-center break-words p-5 font-hand text-2xl leading-snug">
          {secret || "Belum ada pesan."}
        </p>
        <canvas
          ref={ref}
          width={300}
          height={180}
          aria-label="Kartu gesek berisi pesan rahasia"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            scratch(e);
          }}
          onPointerMove={scratch}
          onPointerUp={check}
          className={`absolute inset-0 h-full w-full cursor-pointer touch-none transition-opacity duration-700 ${open ? "pointer-events-none opacity-0" : ""}`}
        />
      </div>
      {!open && (
        <button type="button" onClick={() => setDone(true)} className="mb-4 text-sm underline underline-offset-4">
          Buka saja
        </button>
      )}
      {done &&
        Array.from({ length: 16 }, (_, i) => (
          <motion.span
            key={i}
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-1/2 h-3 w-2 rounded-full bg-[#f4a9c0]"
            initial={{ x: 0, y: 0, opacity: 1 }}
            animate={{ x: Math.cos(i * 0.4) * 170, y: Math.sin(i * 0.4) * 200 + 80, rotate: i * 50, opacity: 0 }}
            transition={{ duration: 1.6 }}
          />
        ))}
      {open && onNext && <GoldButton onClick={onNext}>{nextLabel}</GoldButton>}
    </StageShell>
  );
}
