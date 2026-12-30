import { dayKey } from '@pelangi/game-core';
import { useEffect } from 'react';
import { useStore } from '@/services/store';

/** Counts the seconds the child is really playing, and writes them down every minute and when they stop. */
export function usePlayTime(childId: string | null) {
  const dispatch = useStore((s) => s.dispatch);
  useEffect(() => {
    if (!childId) return;
    let seconds = 0;
    const note = () => {
      if (seconds) dispatch({ type: 'time-played', day: dayKey(), seconds }, childId);
      seconds = 0;
    };
    const tick = setInterval(() => { if (!document.hidden && ++seconds >= 60) note(); }, 1000);
    const hide = () => { if (document.hidden) note(); };
    document.addEventListener('visibilitychange', hide);
    return () => { clearInterval(tick); document.removeEventListener('visibilitychange', hide); note(); };
  }, [childId, dispatch]);
}
