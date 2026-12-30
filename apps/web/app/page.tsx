'use client';
import { Capacitor } from '@capacitor/core';
import dynamic from 'next/dynamic';
import { useEffect } from 'react';

// The game needs WebGL, IndexedDB and Web Audio, so nothing of it renders on the server.
const Game = dynamic(() => import('@/features/Game'), { ssr: false, loading: () => <div className="screen" /> });

export default function Page() {
  useEffect(() => {
    // The phone apps already carry every file.
    if (process.env.NODE_ENV === 'production' && !Capacitor.isNativePlatform()) navigator.serviceWorker?.register('/sw.js').catch(() => {});
  }, []);
  return <Game />;
}
