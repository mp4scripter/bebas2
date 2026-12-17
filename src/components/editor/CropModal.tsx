"use client";

import { useEffect, useRef, useState } from "react";

const RATIO = 1.25; // tinggi = 1.25 × lebar (4:5)
const OUT_W = 1080;
const OUT_H = 1350;

type Pos = { x: number; y: number };

export default function CropModal({
  file,
  onCancel,
  onDone,
}: {
  file: File;
  onCancel: () => void;
  onDone: (blob: Blob) => void;
}) {
  const [src, setSrc] = useState("");
  const [nat, setNat] = useState<{ w: number; h: number } | null>(null);
  const [fw, setFw] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [pos, setPos] = useState<Pos>({ x: 0, y: 0 });
  const [error, setError] = useState("");
  const imgRef = useRef<HTMLImageElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ sx: number; sy: number; px: number; py: number } | null>(null);

  useEffect(() => {
    const url = URL.createObjectURL(file);
    setSrc(url);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      URL.revokeObjectURL(url);
      document.body.style.overflow = prev;
    };
  }, [file]);

  const fh = fw * RATIO;
  const base = nat && fw ? Math.max(fw / nat.w, fh / nat.h) : 1;
  const scale = base * zoom;

  const clamp = (x: number, y: number, s: number): Pos => {
    if (!nat) return { x, y };
    return {
      x: Math.min(0, Math.max(fw - nat.w * s, x)),
      y: Math.min(0, Math.max(fh - nat.h * s, y)),
    };
  };

  const onLoad = () => {
    const img = imgRef.current;
    const frame = frameRef.current;
    if (!img || !frame) return;
    const w = frame.clientWidth;
    const h = w * RATIO;
    const n = { w: img.naturalWidth, h: img.naturalHeight };
    const s = Math.max(w / n.w, h / n.h);
    setNat(n);
    setFw(w);
    setPos({ x: (w - n.w * s) / 2, y: (h - n.h * s) / 2 });
  };

  const applyZoom = (z: number) => {
    if (!nat) return;
    const cx = (fw / 2 - pos.x) / scale;
    const cy = (fh / 2 - pos.y) / scale;
    const ns = base * z;
    setZoom(z);
    setPos(clamp(fw / 2 - cx * ns, fh / 2 - cy * ns, ns));
  };

  const confirm = () => {
    const img = imgRef.current;
    if (!img || !nat) return;
    const canvas = document.createElement("canvas");
    canvas.width = OUT_W;
    canvas.height = OUT_H;
    const ctx = canvas.getContext("2d");
    if (!ctx) return setError("Browser kamu belum bisa memproses foto ini.");
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, -pos.x / scale, -pos.y / scale, fw / scale, fh / scale, 0, 0, OUT_W, OUT_H);
    canvas.toBlob(
      (b) => (b ? onDone(b) : setError("Gagal memproses foto. Coba foto lain.")),
      "image/jpeg",
      0.88,
    );
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-ink/60 p-4">
      <div className="w-full max-w-[380px] rounded-2xl bg-paper p-5 shadow-2xl">
        <h3 className="text-base font-semibold">Atur posisi foto</h3>
        <p className="mt-1 text-xs text-ink-soft">Geser dan zoom supaya pas di bingkai museum 4:5.</p>

        <div
          ref={frameRef}
          className="relative mx-auto mt-4 aspect-[4/5] w-[min(280px,68vw)] cursor-grab touch-none select-none overflow-hidden rounded-xl bg-[#eee5df] active:cursor-grabbing"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            drag.current = { sx: e.clientX, sy: e.clientY, px: pos.x, py: pos.y };
          }}
          onPointerMove={(e) => {
            const d = drag.current;
            if (!d) return;
            setPos(clamp(d.px + e.clientX - d.sx, d.py + e.clientY - d.sy, scale));
          }}
          onPointerUp={() => (drag.current = null)}
          onPointerCancel={() => (drag.current = null)}
          onWheel={(e) => applyZoom(Math.min(4, Math.max(1, zoom - e.deltaY * 0.002)))}
        >
          {src && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              ref={imgRef}
              src={src}
              alt=""
              draggable={false}
              onLoad={onLoad}
              onError={() => setError("Format foto ini belum bisa dibuka. Coba JPG atau PNG.")}
              className="pointer-events-none absolute left-0 top-0 origin-top-left"
              style={{
                maxWidth: "none",
                width: nat ? nat.w * scale : undefined,
                height: nat ? nat.h * scale : undefined,
                transform: `translate(${pos.x}px, ${pos.y}px)`,
                opacity: nat ? 1 : 0,
              }}
            />
          )}
          <div className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-inset ring-white/60" />
        </div>

        <div className="mt-4 flex items-center gap-3">
          <span className="text-xs text-ink-soft">Zoom</span>
          <input
            type="range"
            min={1}
            max={4}
            step={0.01}
            value={zoom}
            onChange={(e) => applyZoom(Number(e.target.value))}
            className="h-1.5 flex-1 accent-[#4a1f2e]"
            aria-label="Zoom foto"
          />
        </div>

        {error && <p className="mt-3 text-xs text-red-600">{error}</p>}

        <div className="mt-5 flex gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 rounded-xl border border-line py-3 text-sm font-semibold text-ink-soft"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={confirm}
            disabled={!nat}
            className="flex-1 rounded-xl bg-ink py-3 text-sm font-semibold text-white disabled:opacity-50"
          >
            Pakai foto ini
          </button>
        </div>
      </div>
    </div>
  );
}
