"use client";

import { useEffect } from "react";
import GiftPlayer from "@/components/gift/GiftPlayer";
import type { PreviewData, Stage } from "@/lib/types";

/** Layar penuh untuk memainkan kado (penuh atau satu bagian). */
export default function GiftOverlay({
  data,
  only,
  onClose,
}: {
  data: PreviewData;
  only?: Stage;
  onClose: () => void;
}) {
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 bg-cream">
      <GiftPlayer data={data} only={only} />
      <button
        type="button"
        onClick={onClose}
        className="absolute right-4 top-4 z-10 rounded-full bg-white/80 px-4 py-2 text-xs font-semibold text-ink shadow backdrop-blur"
      >
        ✕ Tutup
      </button>
    </div>
  );
}
