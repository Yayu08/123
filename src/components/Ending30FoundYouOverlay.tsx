import React, { useEffect, useState } from 'react';
import { audioManager } from './AudioController';

interface Ending30FoundYouOverlayProps {
  onComplete: () => void;
}

const ROUTE_30_CG = '/assets/aistudio/Route_30_eb88d743.jpeg';

export function Ending30FoundYouOverlay({ onComplete }: Ending30FoundYouOverlayProps) {
  const [cgSrc, setCgSrc] = useState(ROUTE_30_CG);
  const [phase, setPhase] = useState<'glitch' | 'reveal' | 'climax'>('glitch');
  const [showButton, setShowButton] = useState(false);
  const [jitter, setJitter] = useState({ x: 0, y: 0, skew: 0, flash: 'none' as 'none' | 'red' | 'black' });

  useEffect(() => {
    audioManager.playFoundYouGlitch();

    const t1 = window.setTimeout(() => {
      setPhase('reveal');
      audioManager.playEldritchFleshWhisper(0.95);
    }, 500);

    const t2 = window.setTimeout(() => {
      setPhase('climax');
      audioManager.playFoundYouGlitch();
    }, 1250);

    const t3 = window.setTimeout(() => {
      setShowButton(true);
    }, 2600);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, []);

  // Screen-shake glitch + alternating crimson/black strobe flicker
  useEffect(() => {
    const interval = window.setInterval(() => {
      const intensity = phase === 'glitch' ? 16 : phase === 'reveal' ? 10 : 5;
      const roll = Math.random();
      const flash: 'none' | 'red' | 'black' =
        phase === 'glitch'
          ? roll < 0.35
            ? 'red'
            : roll < 0.65
            ? 'black'
            : 'none'
          : phase === 'reveal'
          ? roll < 0.22
            ? 'red'
            : roll < 0.38
            ? 'black'
            : 'none'
          : roll < 0.12
          ? 'red'
          : roll < 0.18
          ? 'black'
          : 'none';

      const shouldBurst = phase === 'glitch' || Math.random() < 0.55;
      setJitter({
        x: shouldBurst ? Math.round((Math.random() - 0.5) * intensity * 2) : 0,
        y: shouldBurst ? Math.round((Math.random() - 0.5) * intensity * 1.4) : 0,
        skew: shouldBurst && Math.random() < 0.35 ? Math.round((Math.random() - 0.5) * 6) : 0,
        flash,
      });
    }, 85);

    return () => window.clearInterval(interval);
  }, [phase]);

  return (
    <div className="fixed inset-0 z-[100] bg-black overflow-hidden flex flex-col items-center justify-center font-serif select-none">
      {/* Full-screen Ending #30 CG Artwork with shake + glitch transform */}
      <div
        className="absolute inset-0 transition-transform duration-75"
        style={{
          transform: `translate(${jitter.x}px, ${jitter.y}px) skewX(${jitter.skew}deg) scale(${
            phase === 'glitch' ? 1.08 : 1.03
          })`,
        }}
      >
        <img
          src={cgSrc}
          alt="ฉากจบที่ 30: เจอแล้ว (FOUND YOU)"
          referrerPolicy="no-referrer"
          draggable={false}
          onError={() => {
            if (cgSrc.startsWith('/assets/') && !cgSrc.startsWith('/public/')) {
              setCgSrc('/public' + cgSrc);
            }
          }}
          style={{ imageRendering: 'pixelated' }}
          className="w-full h-full object-cover object-center"
        />

        {/* Chromatic red duplicate glitch ghost layer */}
        {(phase === 'glitch' || jitter.flash === 'red') && (
          <img
            src={cgSrc}
            alt=""
            aria-hidden="true"
            draggable={false}
            style={{
              imageRendering: 'pixelated',
              transform: `translate(${-jitter.x * 1.2}px, ${jitter.y * 0.6}px)`,
              filter: 'hue-rotate(-30deg) saturate(3) contrast(1.5)',
            }}
            className="absolute inset-0 w-full h-full object-cover object-center opacity-35 mix-blend-screen pointer-events-none"
          />
        )}
      </div>

      {/* Alternating red-black strobe overlay */}
      <div
        className="absolute inset-0 pointer-events-none transition-opacity duration-75"
        style={{
          backgroundColor:
            jitter.flash === 'red'
              ? 'rgba(190, 18, 60, 0.42)'
              : jitter.flash === 'black'
              ? 'rgba(0, 0, 0, 0.72)'
              : 'rgba(0, 0, 0, 0.12)',
        }}
      />

      {/* Horizontal glitch scanlines & red-black tears */}
      <div
        className={`absolute inset-0 pointer-events-none ${
          phase === 'glitch' ? 'opacity-85' : 'opacity-45'
        }`}
        style={{
          backgroundImage:
            'repeating-linear-gradient(0deg, rgba(225,29,72,0.18) 0px, rgba(225,29,72,0.18) 2px, transparent 2px, transparent 6px), repeating-linear-gradient(90deg, rgba(0,0,0,0.22) 0px, transparent 4px)',
        }}
      />

      {phase !== 'climax' && (
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute left-0 right-0 top-[20%] h-5 bg-rose-600/35 mix-blend-screen animate-pulse" />
          <div className="absolute left-0 right-0 top-[52%] h-7 bg-black/65" />
          <div className="absolute left-0 right-0 top-[76%] h-4 bg-red-700/40 mix-blend-screen animate-pulse" />
        </div>
      )}

      {/* Dramatic vignette */}
      <div className="absolute inset-0 pointer-events-none shadow-[inset_0_0_120px_rgba(0,0,0,0.92)]" />

      {/* Center giant blood-red text: "เจอแล้ว" */}
      <div
        className="relative z-30 flex flex-col items-center justify-center px-4 text-center pointer-events-none"
        style={{
          transform: `translate(${Math.round(jitter.x * 0.45)}px, ${Math.round(jitter.y * 0.45)}px)`,
        }}
      >
        <h1
          className="text-6xl sm:text-8xl md:text-9xl font-black tracking-[0.18em] text-[#ff1a3c] leading-none"
          style={{
            textShadow:
              '-5px 0 0 rgba(0,0,0,0.95), 5px 0 0 rgba(127,29,29,0.95), 0 0 38px rgba(225,29,72,0.95), 0 0 85px rgba(153,27,27,0.9)',
          }}
        >
          เจอแล้ว
        </h1>
        <p className="mt-4 text-xs sm:text-sm font-mono uppercase tracking-[0.28em] text-rose-100/95 bg-black/75 border border-rose-700/80 px-4 py-1.5 rounded shadow-[0_0_24px_rgba(225,29,72,0.5)]">
          FOUND YOU · ฉากจบที่ 30/30
        </p>
      </div>

      {showButton && (
        <button
          type="button"
          onClick={onComplete}
          className="relative z-40 mt-10 px-7 py-3 rounded-lg bg-black/88 hover:bg-rose-900 border-2 border-rose-500 text-rose-100 text-xs sm:text-sm font-mono tracking-wider shadow-[0_0_30px_rgba(225,29,72,0.75)] transition cursor-pointer animate-fadeIn"
        >
          เปิดบันทึกฉากจบที่ 30
        </button>
      )}
    </div>
  );
}
