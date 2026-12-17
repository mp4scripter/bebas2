"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";

export function GoldButton({ className = "", ...p }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...p}
      className={`rounded-full bg-gradient-to-b from-[#efc986] to-[#d79f4f] px-7 py-3 text-sm font-semibold text-ink shadow-[0_12px_26px_-12px_rgba(190,125,55,0.9)] transition active:scale-95 disabled:opacity-60 ${className}`}
    />
  );
}

export function Eyebrow({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <p className={`text-[11px] font-semibold uppercase tracking-[0.24em] text-rose ${className}`}>
      {children}
    </p>
  );
}

/** Kerangka tiap stage: kolom di tengah, bisa discroll di layar kecil. */
export function StageShell({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto flex min-h-full w-full max-w-[440px] flex-col items-center justify-center px-6 py-10 text-center">
      {children}
    </div>
  );
}
