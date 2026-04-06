import { useRef, useCallback, useEffect, useState } from "react";

const BASE = import.meta.env.BASE_URL;

function resolveUrl(path: string) {
  return BASE.replace(/\/$/, "") + path;
}

export function useGameAudio() {
  const [muted, setMuted] = useState(() => {
    try { return localStorage.getItem("rq_muted") === "1"; } catch { return false; }
  });

  const correctRef = useRef<HTMLAudioElement | null>(null);
  const wrongRef   = useRef<HTMLAudioElement | null>(null);
  const musicRef   = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    correctRef.current = new Audio(resolveUrl("/audio/correct.mp3"));
    wrongRef.current   = new Audio(resolveUrl("/audio/wrong.mp3"));
    musicRef.current   = new Audio(resolveUrl("/audio/nav-music.mp3"));
    correctRef.current.volume = 0.7;
    wrongRef.current.volume   = 0.7;
    if (musicRef.current) {
      musicRef.current.loop   = true;
      musicRef.current.volume = 0.25;
    }
    return () => {
      correctRef.current?.pause();
      wrongRef.current?.pause();
      musicRef.current?.pause();
    };
  }, []);

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      try { localStorage.setItem("rq_muted", next ? "1" : "0"); } catch { /* ignore */ }
      if (musicRef.current) {
        if (next) musicRef.current.pause();
        else musicRef.current.play().catch(() => {});
      }
      return next;
    });
  }, []);

  const playCorrect = useCallback(() => {
    if (muted || !correctRef.current) return;
    correctRef.current.currentTime = 0;
    correctRef.current.play().catch(() => {});
  }, [muted]);

  const playWrong = useCallback(() => {
    if (muted || !wrongRef.current) return;
    wrongRef.current.currentTime = 0;
    wrongRef.current.play().catch(() => {});
  }, [muted]);

  const startMusic = useCallback(() => {
    if (muted || !musicRef.current) return;
    musicRef.current.play().catch(() => {});
  }, [muted]);

  const stopMusic = useCallback(() => {
    musicRef.current?.pause();
  }, []);

  return { muted, toggleMute, playCorrect, playWrong, startMusic, stopMusic };
}
