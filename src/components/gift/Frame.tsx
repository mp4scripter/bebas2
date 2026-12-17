"use client";

import type { ReactNode } from "react";
import Bloom from "./Bloom";

/** Bingkai museum emas, rasio foto 4:5. `children` ditumpuk di atas foto. */
export default function Frame({
  photoUrl,
  children,
  className = "",
}: {
  photoUrl: string | null;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div className={`frame-outer relative mx-auto w-[min(300px,76vw)] rounded-[28px] p-3.5 ${className}`}>
      <span aria-hidden className="shimmer" />
      <Bloom className="absolute -left-5 -top-5 z-10 h-16 w-16" />
      <Bloom className="absolute -bottom-5 -right-5 z-10 h-16 w-16 rotate-180" />
      <div className="rounded-[20px] bg-[#fffaf1] p-2">
        <div className="relative aspect-[4/5] overflow-hidden rounded-[13px] bg-gradient-to-br from-[#ffd9e3] to-[#f9e8cf]">
          {photoUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={photoUrl}
              alt=""
              draggable={false}
              className="absolute inset-0 h-full w-full select-none object-cover"
            />
          )}
          {children}
        </div>
      </div>
    </div>
  );
}
