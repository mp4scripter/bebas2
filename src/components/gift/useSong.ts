import { useCallback, useEffect, useRef, useState } from "react";

/** Lagu latar: file baru dimuat setelah ketukan pertama. */
export function useSong(url?: string) {
  const audio = useRef<HTMLAudioElement | null>(null);
  const fader = useRef<ReturnType<typeof setInterval>>(undefined);
  const wanted = useRef(false);
  const [playing, setPlaying] = useState(false);

  const fade = useCallback((on: boolean) => {
    const a = audio.current;
    if (!a) return;
    clearInterval(fader.current);
    if (on) a.play().catch(() => setPlaying(false));
    fader.current = setInterval(() => {
      a.volume = Math.min(1, Math.max(0, a.volume + (on ? 0.08 : -0.12)));
      if (on ? a.volume === 1 : a.volume === 0) {
        clearInterval(fader.current);
        if (!on) a.pause();
      }
    }, 60);
  }, []);

  const toggle = () => {
    if (!url) return;
    if (!audio.current) {
      audio.current = new Audio(url);
      audio.current.loop = true;
      audio.current.volume = 0;
    }
    wanted.current = !playing;
    setPlaying(!playing);
    fade(!playing);
  };

  useEffect(() => {
    const onHide = () => {
      if (document.hidden) audio.current?.pause();
      else if (wanted.current) fade(true);
    };
    document.addEventListener("visibilitychange", onHide);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      clearInterval(fader.current);
      audio.current?.pause();
      audio.current = null;
    };
  }, [fade, url]);

  return { playing, toggle, started: () => !!audio.current };
}
