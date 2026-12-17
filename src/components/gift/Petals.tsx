"use client";

import { useSyncExternalStore } from "react";

const subscribe = (cb: () => void) => {
  document.addEventListener("visibilitychange", cb);
  return () => document.removeEventListener("visibilitychange", cb);
};

export default function Petals() {
  const hidden = useSyncExternalStore(subscribe, () => document.hidden, () => false);
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-10 overflow-hidden motion-reduce:hidden">
      {Array.from({ length: 10 }, (_, i) => (
        <span
          key={i}
          className="petal"
          style={{
            left: `${(i * 37) % 100}%`,
            animationDuration: `${11 + (i % 5) * 2}s`,
            animationDelay: `-${i * 1.7}s`,
            animationPlayState: hidden ? "paused" : "running",
          }}
        />
      ))}
      {Array.from({ length: 8 }, (_, i) => (
        <span
          key={`b${i}`}
          className={i < 6 ? "bokeh" : "heart"}
          style={{ left: `${(i * 53 + 7) % 94}%`, top: `${(i * 29 + 12) % 88}%`, animationDelay: `-${i * 2.3}s`, animationPlayState: hidden ? "paused" : "running" }}
        >
          {i < 6 ? "" : "♥"}
        </span>
      ))}
    </div>
  );
}
