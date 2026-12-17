"use client";

import type { ReactNode } from "react";

export const inputCls =
  "w-full rounded-lg border border-line bg-white px-3.5 py-2.5 text-[16px] text-ink placeholder:text-ink-soft/50 focus:border-ink/40 focus:outline-none focus:ring-2 focus:ring-rose/20 sm:text-sm";

export function Label({ children, htmlFor }: { children: ReactNode; htmlFor?: string }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium">
      {children}
    </label>
  );
}

export function Hint({ children, error }: { children: ReactNode; error?: boolean }) {
  return <p className={`mt-1.5 text-xs leading-relaxed ${error ? "text-red-600" : "text-ink-soft"}`}>{children}</p>;
}

export function Divider({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-center gap-3 pt-1">
      <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-rose">{children}</span>
      <span className="h-px flex-1 bg-line" />
    </div>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 rounded-full border transition-colors ${
        checked ? "border-ink bg-ink" : "border-line bg-[#ece5df]"
      }`}
    >
      <span
        className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? "left-[22px]" : "left-0.5"}`}
      />
    </button>
  );
}

export function PreviewButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-2 rounded-lg border border-rose/40 px-4 py-2.5 text-xs font-semibold text-rose transition hover:bg-rose-soft"
    >
      <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor">
        <path d="M1 0.5 9.5 5 1 9.5z" />
      </svg>
      Lihat tampilan isi
    </button>
  );
}

export function NextButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center justify-center gap-2 rounded-xl bg-ink px-4 py-3.5 text-sm font-semibold text-white transition active:scale-[0.99]"
    >
      {label}
      <span className="text-gold">→</span>
    </button>
  );
}
