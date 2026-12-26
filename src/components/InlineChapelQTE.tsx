import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, Shield } from 'lucide-react';
import { audioManager } from './AudioController';

interface InlineChapelQTEProps {
  title: string;
  warningSpeaker: string;
  warningLine: string;
  actionLabel: string;
  durationMs?: number;
  onResolve: (success: boolean) => void;
}

export function InlineChapelQTE({
  title,
  warningSpeaker,
  warningLine,
  actionLabel,
  durationMs = 4500,
  onResolve,
}: InlineChapelQTEProps) {
  const [remainingMs, setRemainingMs] = useState(durationMs);
  const resolvedRef = useRef(false);
  const onResolveRef = useRef(onResolve);
  onResolveRef.current = onResolve;

  const triggerResult = (success: boolean) => {
    if (resolvedRef.current) return;
    resolvedRef.current = true;
    if (success) {
      audioManager.playSwordClash();
    } else {
      audioManager.playHeartbeat();
    }
    onResolveRef.current(success);
  };

  useEffect(() => {
    audioManager.playHeartbeat();
    const start = Date.now();
    const timer = window.setInterval(() => {
      if (resolvedRef.current) {
        window.clearInterval(timer);
        return;
      }
      const left = Math.max(0, durationMs - (Date.now() - start));
      setRemainingMs(left);
      if (left <= 0) {
        window.clearInterval(timer);
        triggerResult(false);
      }
    }, 30);

    return () => window.clearInterval(timer);
  }, [durationMs]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (resolvedRef.current || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const key = e.key.toLowerCase();
      if (
        e.code === 'KeyR' ||
        e.code === 'Space' ||
        key === 'r' ||
        key === 'พ' ||
        key === ' '
      ) {
        e.preventDefault();
        triggerResult(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const pct = Math.max(0, Math.min(100, (remainingMs / durationMs) * 100));
  const secondsLeft = (remainingMs / 1000).toFixed(1);

  return (
    <div className="fixed inset-0 z-[65] pointer-events-none flex flex-col justify-end items-center p-3 sm:p-6 pb-8 sm:pb-12 font-serif">
      {/* Subtle crimson edge vignette ONLY — keeps the live Oedon Chapel scene fully visible */}
      <div className="fixed inset-0 pointer-events-none bg-[radial-gradient(circle_at_50%_45%,transparent_38%,rgba(136,19,55,0.48)_78%,rgba(76,5,25,0.78)_100%)] animate-pulse" />

      <div className="relative z-10 pointer-events-auto w-full max-w-xl bg-[#14070b]/88 border-2 border-rose-500/95 rounded-xl shadow-[0_0_40px_rgba(225,29,72,0.55)] p-4 sm:p-5 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 animate-bounce" />
            <h3 className="text-sm sm:text-base font-bold text-rose-100 leading-snug">
              {title}
            </h3>
          </div>
          <span className="shrink-0 font-mono text-sm font-bold px-2.5 py-0.5 rounded bg-rose-950/90 border border-rose-400/90 text-rose-100 tabular-nums">
            {secondsLeft}s
          </span>
        </div>

        <p className="text-xs sm:text-sm text-zinc-100 font-sans leading-relaxed">
          <span className="text-amber-300 font-semibold">{warningSpeaker}:</span>{' '}
          {warningLine}
        </p>

        {/* Countdown bar */}
        <div className="w-full h-2.5 bg-zinc-950/90 border border-rose-900/90 rounded-full overflow-hidden">
          <div
            className={`h-full transition-[width] duration-75 ${
              pct > 35
                ? 'bg-gradient-to-r from-amber-400 via-rose-500 to-rose-300'
                : 'bg-gradient-to-r from-red-700 to-rose-400'
            }`}
            style={{ width: `${pct}%` }}
          />
        </div>

        <button
          type="button"
          onClick={() => triggerResult(true)}
          className="w-full min-h-[50px] px-4 py-2.5 rounded-lg bg-gradient-to-r from-[#9f1239] via-rose-700 to-[#9f1239] hover:from-rose-600 hover:to-rose-600 border-2 border-amber-300 text-amber-50 font-bold text-sm sm:text-base shadow-[0_0_24px_rgba(245,158,11,0.45)] flex items-center justify-center gap-2.5 cursor-pointer transition active:scale-[0.98]"
        >
          <Shield className="w-5 h-5 text-amber-200 shrink-0" />
          <span>{actionLabel}</span>
          <kbd className="ml-1 px-2 py-0.5 rounded bg-black/55 border border-amber-200/80 text-amber-200 font-mono text-[11px] font-bold">
            [R / Space]
          </kbd>
        </button>
      </div>
    </div>
  );
}
