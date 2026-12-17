"use client";

import { useRef, useState } from "react";
import CropModal from "./CropModal";

export type Photo = { blob: Blob; url: string };

const MAX_BYTES = 30 * 1024 * 1024;

export default function PhotoField({
  photo,
  onChange,
}: {
  photo: Photo | null;
  onChange: (p: Photo | null) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");

  const pick = (f: File | undefined) => {
    setError("");
    if (!f) return;
    if (!f.type.startsWith("image/")) return setError("File-nya harus berupa foto.");
    if (f.size > MAX_BYTES) return setError("Fotonya terlalu besar (maks. 30 MB).");
    setFile(f);
  };

  return (
    <div>
      <div className="flex items-end gap-4">
        <div className="flex flex-col items-center gap-1.5">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            aria-label={photo ? "Ganti foto" : "Tambah foto"}
            className="relative flex h-20 w-20 items-center justify-center overflow-hidden rounded-lg border border-dashed border-[#cdbfb8] bg-white text-xl text-rose transition hover:bg-rose-soft"
          >
            {photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photo.url} alt="Foto PAP" className="h-full w-full object-cover" />
            ) : (
              "+"
            )}
          </button>
          <span className="text-[11px] text-ink-soft">{photo ? "Ganti foto" : "Tambah foto"}</span>
        </div>
        {photo && (
          <button
            type="button"
            onClick={() => onChange(null)}
            className="mb-6 text-xs font-medium text-ink-soft underline-offset-4 hover:underline"
          >
            Hapus
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          pick(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      {error && <p className="mt-2 text-xs text-red-600">{error}</p>}

      {file && (
        <CropModal
          file={file}
          onCancel={() => setFile(null)}
          onDone={(blob) => {
            if (photo) URL.revokeObjectURL(photo.url);
            onChange({ blob, url: URL.createObjectURL(blob) });
            setFile(null);
          }}
        />
      )}
    </div>
  );
}
