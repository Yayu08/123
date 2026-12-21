import React, { useMemo } from 'react';

export interface FeedbackFxEvent {
  id: number;
  type: 'affection' | 'obsession';
}

interface FeedbackFxOverlayProps {
  fx: FeedbackFxEvent | null;
}

function seeded(seed: number, idx: number): number {
  const x = Math.sin((seed * 9301 + idx * 49297 + 233) * 0.017) * 10000;
  return x - Math.floor(x);
}

export function FeedbackFxOverlay({ fx }: FeedbackFxOverlayProps) {
  const particles = useMemo(() => {
    if (!fx) return { petals: [], motes: [], drops: [] };

    if (fx.type === 'affection') {
      const petals = Array.from({ length: 14 }, (_, i) => {
        const left = 18 + seeded(fx.id, i) * 64;
        const bottom = 14 + seeded(fx.id, i + 40) * 28;
        const driftX = (seeded(fx.id, i + 80) - 0.5) * 150;
        const rot = (seeded(fx.id, i + 120) - 0.5) * 420;
        const delay = seeded(fx.id, i + 160) * 0.42;
        const duration = 1.45 + seeded(fx.id, i + 200) * 0.7;
        const size = 10 + seeded(fx.id, i + 240) * 9;
        return { id: i, left, bottom, driftX, rot, delay, duration, size };
      });

      const motes = Array.from({ length: 12 }, (_, i) => {
        const left = 20 + seeded(fx.id, i + 300) * 60;
        const bottom = 16 + seeded(fx.id, i + 340) * 32;
        const driftX = (seeded(fx.id, i + 380) - 0.5) * 110;
        const delay = seeded(fx.id, i + 420) * 0.5;
        const duration = 1.35 + seeded(fx.id, i + 460) * 0.85;
        const size = 5 + seeded(fx.id, i + 500) * 6;
        return { id: i, left, bottom, driftX, delay, duration, size };
      });

      return { petals, motes, drops: [] };
    }

    const drops = Array.from({ length: 20 }, (_, i) => {
      const left = 26 + seeded(fx.id, i + 600) * 48;
      const top = 26 + seeded(fx.id, i + 640) * 32;
      const angle = seeded(fx.id, i + 680) * Math.PI * 2;
      const radius = 55 + seeded(fx.id, i + 720) * 135;
      const burstX = Math.cos(angle) * radius;
      const burstY = Math.sin(angle) * radius - 35;
      const delay = seeded(fx.id, i + 760) * 0.2;
      const duration = 0.75 + seeded(fx.id, i + 800) * 0.48;
      const size = 6 + seeded(fx.id, i + 840) * 9;
      return { id: i, left, top, burstX, burstY, delay, duration, size };
    });

    return { petals: [], motes: [], drops };
  }, [fx]);

  if (!fx) return null;

  return (
    <div
      key={fx.id}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-40 overflow-hidden"
    >
      {fx.type === 'affection' && (
        <>
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(56,189,248,0.12),rgba(225,29,72,0.08)_42%,transparent_72%)] transition-opacity duration-700" />
          {particles.petals.map((p) => (
            <span
              key={`petal-${p.id}`}
              className="absolute block"
              style={
                {
                  left: `${p.left}%`,
                  bottom: `${p.bottom}%`,
                  width: `${p.size}px`,
                  height: `${p.size * 1.35}px`,
                  borderRadius: '75% 15% 75% 15%',
                  background:
                    'linear-gradient(135deg, #fb7185 0%, #e11d48 52%, #881337 100%)',
                  boxShadow: '0 0 10px rgba(244,63,94,0.65)',
                  '--fx-drift-x': `${p.driftX}px`,
                  '--fx-rot': `${p.rot}deg`,
                  animation: `petalFloatUp ${p.duration}s cubic-bezier(0.22, 1, 0.36, 1) ${p.delay}s both`,
                } as React.CSSProperties
              }
            />
          ))}
          {particles.motes.map((m) => (
            <span
              key={`mote-${m.id}`}
              className="absolute block rounded-full"
              style={
                {
                  left: `${m.left}%`,
                  bottom: `${m.bottom}%`,
                  width: `${m.size}px`,
                  height: `${m.size}px`,
                  background:
                    'radial-gradient(circle, #e0f2fe 0%, #38bdf8 55%, rgba(14,165,233,0) 100%)',
                  boxShadow: '0 0 14px rgba(56,189,248,0.9)',
                  '--fx-drift-x': `${m.driftX}px`,
                  animation: `blueMoteFloatUp ${m.duration}s ease-out ${m.delay}s both`,
                } as React.CSSProperties
              }
            />
          ))}
        </>
      )}

      {fx.type === 'obsession' && (
        <>
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(153,27,27,0.28),rgba(69,10,10,0.2)_55%,transparent_80%)] fx-crimson-flash" />
          {particles.drops.map((d) => (
            <span
              key={`drop-${d.id}`}
              className="absolute block"
              style={
                {
                  left: `${d.left}%`,
                  top: `${d.top}%`,
                  width: `${d.size}px`,
                  height: `${d.size * 1.45}px`,
                  borderRadius: '50% 50% 50% 50% / 35% 35% 65% 65%',
                  background:
                    'linear-gradient(180deg, #f43f5e 0%, #b91c1c 48%, #450a0a 100%)',
                  boxShadow: '0 0 10px rgba(220,38,38,0.85)',
                  '--fx-burst-x': `${d.burstX}px`,
                  '--fx-burst-y': `${d.burstY}px`,
                  animation: `bloodBurstDrop ${d.duration}s cubic-bezier(0.25, 0.46, 0.45, 0.94) ${d.delay}s both`,
                } as React.CSSProperties
              }
            />
          ))}
        </>
      )}
    </div>
  );
}
