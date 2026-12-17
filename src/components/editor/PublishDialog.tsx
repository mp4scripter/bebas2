"use client";

import { useState } from "react";

export default function PublishDialog({ url, onClose }: { url: string; onClose: () => void }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const el = document.getElementById("gift-url") as HTMLInputElement | null;
      el?.select();
      document.execCommand("copy");
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-ink/60 p-4">
      <div className="w-full max-w-[400px] rounded-2xl bg-paper p-6 text-center shadow-2xl">
        <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-rose">Selesai</p>
        <h2 className="mt-2 font-serif text-3xl font-medium leading-tight">Kadonya sudah jadi ✦</h2>
        <p className="mt-2 text-sm text-ink-soft">Kirim link ini ke dia. Tanpa login, langsung bisa dibuka.</p>

        <input
          id="gift-url"
          readOnly
          value={url}
          onFocus={(e) => e.currentTarget.select()}
          className="mt-5 w-full rounded-lg border border-line bg-white px-3.5 py-2.5 text-center text-sm text-ink"
        />

        <div className="mt-4 flex gap-3">
          <button
            type="button"
            onClick={copy}
            className="flex-1 rounded-xl bg-ink py-3 text-sm font-semibold text-white transition active:scale-[0.99]"
          >
            {copied ? "Tersalin ✓" : "Salin link"}
          </button>
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 rounded-xl bg-gradient-to-b from-[#efc986] to-[#d79f4f] py-3 text-sm font-semibold text-ink"
          >
            Buka kado
          </a>
        </div>
        <button type="button" onClick={onClose} className="mt-4 text-xs font-medium text-ink-soft underline-offset-4 hover:underline">
          Tutup
        </button>
      </div>
    </div>
  );
}
