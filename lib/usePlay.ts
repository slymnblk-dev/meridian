'use client';
import { useEffect, useState } from 'react';
import { DAY } from './time';

/** Lets the desktop dial show another time of day, by slider or by playing through it. */
export function usePlay(minute: number) {
  const [picked, setPicked] = useState<number>();
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => setPicked((p) => ((p ?? 0) + 15) % DAY), 120);
    return () => clearInterval(timer);
  }, [playing]);
  return {
    shown: picked ?? minute, playing, moved: picked !== undefined,
    scrub: (m: number) => { setPlaying(false); setPicked(m); },
    toggle: () => { if (!playing) setPicked((p) => p ?? minute - (minute % 15)); setPlaying(!playing); },
    reset: () => { setPlaying(false); setPicked(undefined); },
  };
}
