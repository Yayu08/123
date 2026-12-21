import React, { useEffect, useRef, useState } from 'react';
import { audioManager } from './AudioController';

interface EldritchInsightOverlayProps {
  insight: number;
  isMuted?: boolean;
}

interface StrandConfig {
  id: string;
  src: string;
  className: string;
  style: React.CSSProperties;
  minInsight: 30 | 70;
}

interface PixelEyeConfig {
  id: string;
  topPx: number;
  left?: string;
  right?: string;
  widthPx: number;
  rotateDeg?: number;
  minInsight: 30 | 70;
  phaseDelayMs: number;
}

interface WhisperSpawn {
  id: number;
  text: string;
  top: string;
  left?: string;
  right?: string;
  align: 'left' | 'right';
}

/** Only 3–4 slender corner tentacles (wide unobstructed center, subtle opacity 0.45–0.65) */
const SLENDER_STRANDS: StrandConfig[] = [
  {
    id: 'strand_bl',
    src: '/assets/aistudio/eldritch/tentacle_strand_1.png',
    className: 'fx-strand-bl',
    style: {
      bottom: '-34px',
      left: '-22px',
      width: 'clamp(74px, 9.5vw, 132px)',
      transformOrigin: '25% 98%',
    },
    minInsight: 30,
  },
  {
    id: 'strand_tr',
    src: '/assets/aistudio/eldritch/tentacle_strand_3.png',
    className: 'fx-strand-tr',
    style: {
      top: '-38px',
      right: '-24px',
      width: 'clamp(70px, 9vw, 126px)',
      transformOrigin: '75% 4%',
    },
    minInsight: 30,
  },
  {
    id: 'strand_tl',
    src: '/assets/aistudio/eldritch/tentacle_strand_4.png',
    className: 'fx-strand-tl',
    style: {
      top: '-28px',
      left: '-26px',
      width: 'clamp(68px, 8.2vw, 114px)',
      transformOrigin: '20% 8%',
    },
    minInsight: 30,
  },
  {
    id: 'strand_br',
    src: '/assets/aistudio/eldritch/tentacle_strand_5.png',
    className: 'fx-strand-br',
    style: {
      bottom: '-30px',
      right: '-22px',
      width: 'clamp(72px, 8.8vw, 120px)',
      transformOrigin: '75% 95%',
    },
    minInsight: 70,
  },
];

/** Strictly 1–2 subtle peeking 16-bit 3-layer eyes safely below top HUD bar (top >= 85px) */
const PEEKING_EYES: PixelEyeConfig[] = [
  {
    id: 'eye_upper_left',
    topPx: 108,
    left: '26px',
    widthPx: 62,
    rotateDeg: 8,
    minInsight: 30,
    phaseDelayMs: 300,
  },
  {
    id: 'eye_upper_right',
    topPx: 136,
    right: '30px',
    widthPx: 66,
    rotateDeg: -10,
    minInsight: 70,
    phaseDelayMs: 1100,
  },
];

const WHISPER_LINES = [
  '...ดวงตาข้างในกำลังลืมขึ้นแล้ว...',
  '...เจ้าหนีออกไปจากค่ำคืนนี้ไม่ได้หรอก...',
  '...มีใครบางคนกำลังจ้องมองเจ้าอยู่...',
  '...ฟังเสียงกระซิบใต้ผืนฟ้าสีม่วงนั่นสิ...',
  '...สายเลือดนี้ถูกผูกไว้กับฝันร้ายมานานแล้ว...',
  '...อย่าหันกลับไปมองมุมมืดข้างหลังเจ้า...',
  '...ความเงียบในห้องนี้ไม่เคยว่างเปล่าเลย...',
  '...ฟากฟ้ากำลังกระซิบชื่อของเจ้าเบาๆ...',
];

const WHISPER_SPOTS: Array<{
  top: string;
  left?: string;
  right?: string;
  align: 'left' | 'right';
}> = [
  { top: '104px', left: '102px', align: 'left' },
  { top: '132px', right: '108px', align: 'right' },
  { top: '34%', left: '34px', align: 'left' },
  { top: '38%', right: '34px', align: 'right' },
];

/**
 * 16-Bit 3-Layer Eldritch Eye:
 * Layer 1: Bloodshot sclera with pixel capillary veins
 * Layer 2: Crimson iris + slit pupil tracking cursor briskly (0.12s transition)
 * Layer 3: Upper & lower sliding pixel eyelids for organic blinking
 */
const PixelThreeLayerEye: React.FC<{
  widthPx: number;
  rotateDeg?: number;
  opacity: number;
  fasterBlink: boolean;
  phaseDelayMs: number;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
}> = ({ widthPx, rotateDeg = 0, opacity, fasterBlink, phaseDelayMs, pointerRef }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pupilRef = useRef<SVGGElement | null>(null);
  const [blinkState, setBlinkState] = useState<'open' | 'half' | 'closed'>('open');

  // Cursor-tracking crimson pupil (0.12s snappy tracking)
  useEffect(() => {
    let rafId = 0;
    let alive = true;

    const updateGaze = () => {
      if (!alive) return;
      const el = containerRef.current;
      const pupilEl = pupilRef.current;
      if (el && pupilEl) {
        const rect = el.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = pointerRef.current.x - cx;
        const dy = pointerRef.current.y - cy;
        const dist = Math.hypot(dx, dy) || 1;
        const maxX = 8.5;
        const maxY = 4.2;
        const ox = (dx / dist) * Math.min(maxX, dist / 28);
        const oy = (dy / dist) * Math.min(maxY, dist / 45);
        pupilEl.style.transform = `translate3d(${ox.toFixed(1)}px, ${oy.toFixed(1)}px, 0)`;
      }
      rafId = window.requestAnimationFrame(updateGaze);
    };

    rafId = window.requestAnimationFrame(updateGaze);
    return () => {
      alive = false;
      window.cancelAnimationFrame(rafId);
    };
  }, [pointerRef]);

  // Sliding pixel eyelid blink cycle
  useEffect(() => {
    let alive = true;
    let timerId: number;

    const scheduleBlink = (initial = false) => {
      const waitMs = initial
        ? phaseDelayMs + 900 + Math.random() * 1600
        : fasterBlink
        ? 1800 + Math.random() * 2600
        : 2800 + Math.random() * 4400;

      timerId = window.setTimeout(() => {
        if (!alive) return;
        setBlinkState('closed');

        timerId = window.setTimeout(() => {
          if (!alive) return;
          setBlinkState('half');
          timerId = window.setTimeout(() => {
            if (!alive) return;
            setBlinkState('open');
            scheduleBlink();
          }, 90);
        }, 120 + Math.random() * 130);
      }, waitMs);
    };

    scheduleBlink(true);
    return () => {
      alive = false;
      window.clearTimeout(timerId);
    };
  }, [fasterBlink, phaseDelayMs]);

  const lidTopY = blinkState === 'closed' ? 10 : blinkState === 'half' ? -4 : -18;
  const lidBottomY = blinkState === 'closed' ? 18 : blinkState === 'half' ? 28 : 40;
  const clipId = `eye-clip-${phaseDelayMs}-${widthPx}`;

  return (
    <div
      ref={containerRef}
      className="select-none pointer-events-none transition-opacity duration-1000"
      style={{
        width: `${widthPx}px`,
        opacity,
        transform: `rotate(${rotateDeg}deg)`,
        filter: 'drop-shadow(0 0 10px rgba(88, 28, 135, 0.55))',
      }}
    >
      <svg
        viewBox="0 0 64 36"
        className="w-full h-auto block"
        shapeRendering="crispEdges"
      >
        <defs>
          <clipPath id={clipId}>
            <path d="M4,18 L12,10 L22,6 L42,6 L52,10 L60,18 L52,26 L42,30 L22,30 L12,26 Z" />
          </clipPath>
        </defs>

        {/* Outer fleshy socket outline */}
        <path
          d="M0,18 L10,7 L22,3 L42,3 L54,7 L64,18 L54,29 L42,33 L22,33 L10,29 Z"
          fill="#26101f"
        />
        <path
          d="M2,18 L11,8 L22,4 L42,4 L53,8 L62,18 L53,28 L42,32 L22,32 L11,28 Z"
          fill="#4a2234"
        />

        {/* Inside Eye Aperture Clip */}
        <g clipPath={`url(#${clipId})`}>
          {/* Layer 1: Bloodshot sclera + pixel veins */}
          <rect x="0" y="0" width="64" height="36" fill="#e5d4cf" />
          <rect x="0" y="0" width="64" height="8" fill="#c7a7a3" />
          <rect x="0" y="27" width="64" height="9" fill="#cbb0ab" />
          {/* Left capillary veins */}
          <rect x="6" y="16" width="8" height="2" fill="#991b1b" />
          <rect x="12" y="14" width="6" height="1" fill="#b91c1c" />
          <rect x="10" y="19" width="7" height="1" fill="#991b1b" />
          <rect x="16" y="20" width="4" height="1" fill="#dc2626" />
          {/* Right capillary veins */}
          <rect x="49" y="17" width="9" height="2" fill="#991b1b" />
          <rect x="46" y="14" width="7" height="1" fill="#b91c1c" />
          <rect x="48" y="20" width="6" height="1" fill="#dc2626" />
          <rect x="43" y="19" width="4" height="1" fill="#991b1b" />

          {/* Layer 2: Crimson iris + pupil tracking cursor smoothly (0.12s) */}
          <g
            ref={pupilRef}
            style={{
              transition: 'transform 0.12s cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            {/* Outer dark crimson ring */}
            <rect x="24" y="9" width="16" height="18" fill="#4c0519" />
            {/* Vibrant crimson iris */}
            <rect x="26" y="11" width="12" height="14" fill="#9f1239" />
            <rect x="28" y="13" width="8" height="10" fill="#e11d48" />
            {/* Deep black slit/core pupil */}
            <rect x="30" y="13" width="4" height="10" fill="#09030b" />
            {/* Tiny glint */}
            <rect x="27" y="12" width="2" height="2" fill="#ffe4e6" />
          </g>

          {/* Layer 3: Upper & Lower Sliding Pixel Eyelids */}
          <rect
            x="0"
            y={lidTopY}
            width="64"
            height="18"
            fill="#2d1323"
            style={{ transition: 'y 0.09s ease-in-out' }}
          />
          <rect
            x="0"
            y={lidTopY + 15}
            width="64"
            height="3"
            fill="#14070f"
            style={{ transition: 'y 0.09s ease-in-out' }}
          />
          <rect
            x="0"
            y={lidBottomY}
            width="64"
            height="18"
            fill="#2d1323"
            style={{ transition: 'y 0.09s ease-in-out' }}
          />
          <rect
            x="0"
            y={lidBottomY}
            width="64"
            height="3"
            fill="#14070f"
            style={{ transition: 'y 0.09s ease-in-out' }}
          />
        </g>
      </svg>
    </div>
  );
};

export const EldritchInsightOverlay: React.FC<EldritchInsightOverlayProps> = ({
  insight,
  isMuted = false,
}) => {
  const pointerRef = useRef<{ x: number; y: number }>({
    x: typeof window !== 'undefined' ? window.innerWidth / 2 : 640,
    y: typeof window !== 'undefined' ? window.innerHeight / 2 : 360,
  });
  const [whisper, setWhisper] = useState<WhisperSpawn | null>(null);
  const [mildEyeVisible, setMildEyeVisible] = useState<boolean>(false);
  const whisperIdRef = useRef(0);

  const isVisible = insight >= 30;
  const isEldritch = insight >= 70;

  // Passive cursor tracker (active only when Insight >= 30)
  useEffect(() => {
    if (!isVisible) return;
    const onPointerMove = (e: PointerEvent) => {
      pointerRef.current.x = e.clientX;
      pointerRef.current.y = e.clientY;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, [isVisible]);

  // Continuous low background murmur strictly when Insight >= 70 (and unmuted)
  useEffect(() => {
    audioManager.setInsightMurmurActive(isEldritch && !isMuted);
    return () => {
      audioManager.setInsightMurmurActive(false);
    };
  }, [isEldritch, isMuted]);

  // Brief intermittent eye peek strictly for Insight 30–69 (stays always on at 70+)
  useEffect(() => {
    if (!isVisible || isEldritch) {
      setMildEyeVisible(isEldritch);
      return;
    }
    let alive = true;
    let timerId: number;

    const cyclePeek = (initial = false) => {
      if (!alive) return;
      const waitMs = initial ? 2600 : 10500 + Math.floor(Math.random() * 5500);
      timerId = window.setTimeout(() => {
        if (!alive) return;
        setMildEyeVisible(true);
        timerId = window.setTimeout(() => {
          if (!alive) return;
          setMildEyeVisible(false);
          cyclePeek(false);
        }, 3200);
      }, waitMs);
    };

    cyclePeek(true);
    return () => {
      alive = false;
      window.clearTimeout(timerId);
    };
  }, [isVisible, isEldritch]);

  useEffect(() => {
    if (!isVisible) {
      setWhisper(null);
    }
  }, [isVisible]);

  // Periodic Whisper: soft brief 0.8s half-volume whisper for 30–69; gentle ongoing eldritch whispers for 70+
  useEffect(() => {
    if (!isVisible) return;
    let alive = true;
    let spawnTimer: number;
    let clearTimer: number;

    const triggerWhisper = () => {
      if (!alive) return;
      const line = WHISPER_LINES[Math.floor(Math.random() * WHISPER_LINES.length)];
      const spot = WHISPER_SPOTS[Math.floor(Math.random() * WHISPER_SPOTS.length)];
      const nextId = ++whisperIdRef.current;

      setWhisper({
        id: nextId,
        text: line,
        top: spot.top,
        left: spot.left,
        right: spot.right,
        align: spot.align,
      });

      if (!isMuted) {
        if (isEldritch) {
          audioManager.playEldritchFleshWhisper(0.36);
        } else {
          audioManager.playInsightWhisper(0.55);
        }
      }

      clearTimer = window.setTimeout(() => {
        if (!alive) return;
        setWhisper((cur) => (cur && cur.id === nextId ? null : cur));
      }, isEldritch ? 4200 : 2800);

      const nextDelayMs = isEldritch
        ? 9500 + Math.floor(Math.random() * 4500)
        : 16500 + Math.floor(Math.random() * 6500);
      spawnTimer = window.setTimeout(triggerWhisper, nextDelayMs);
    };

    spawnTimer = window.setTimeout(triggerWhisper, isEldritch ? 2800 : 5200);

    return () => {
      alive = false;
      window.clearTimeout(spawnTimer);
      window.clearTimeout(clearTimer);
    };
  }, [isVisible, isEldritch, isMuted]);

  if (!isVisible) return null;

  // Insight 30–69: faint (0.25) corner strands, intermittent peeking eyes, max 0.4px blur
  // Insight 70+: persistent (0.68) strands & (0.78) eyes, continuous murmur
  const strandOpacity = isEldritch ? 0.68 : 0.25;
  const eyeOpacity = isEldritch ? 0.78 : mildEyeVisible ? 0.48 : 0;
  const activeStrands = SLENDER_STRANDS.filter((s) => insight >= s.minInsight);
  const activeEyes = PEEKING_EYES.filter((e) => insight >= e.minInsight);

  return (
    <>
      {/* Hidden SVG displacement wave filter for organic living tentacle undulation */}
      <svg aria-hidden="true" className="fixed w-0 h-0 pointer-events-none">
        <defs>
          <filter id="eldritch-tentacle-wave" x="-15%" y="-15%" width="130%" height="130%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency={isEldritch ? '0.016 0.032' : '0.011 0.022'}
              numOctaves="2"
              seed="7"
              result="noise"
            >
              <animate
                attributeName="baseFrequency"
                dur={isEldritch ? '5.2s' : '7.8s'}
                values={
                  isEldritch
                    ? '0.014 0.028;0.021 0.042;0.014 0.028'
                    : '0.010 0.019;0.016 0.030;0.010 0.019'
                }
                repeatCount="indefinite"
              />
            </feTurbulence>
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale={isEldritch ? '9' : '6'}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      {/* Tentacles & Vignette Layer (pointer-events: none, open center) */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-[12] pointer-events-none overflow-hidden"
      >
        {/* Subtle outer-edge-only dark mist & <= 0.4px blur for 30–69 (0.75px for 70+) */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backdropFilter: `blur(${isEldritch ? '0.75px' : '0.4px'})`,
            WebkitBackdropFilter: `blur(${isEldritch ? '0.75px' : '0.4px'})`,
            maskImage:
              'radial-gradient(circle at 50% 48%, transparent 66%, rgba(0,0,0,0.4) 86%, black 100%)',
            WebkitMaskImage:
              'radial-gradient(circle at 50% 48%, transparent 66%, rgba(0,0,0,0.4) 86%, black 100%)',
            background: isEldritch
              ? 'radial-gradient(circle at 50% 48%, transparent 62%, rgba(28, 12, 46, 0.28) 87%, rgba(10, 3, 20, 0.48) 100%)'
              : 'radial-gradient(circle at 50% 48%, transparent 72%, rgba(28, 12, 46, 0.12) 91%, rgba(10, 3, 20, 0.22) 100%)',
          }}
        />

        {/* 3–4 Slender Corner Tentacle Strands with SVG Wave Filter + Independent Root Sway */}
        <div
          className="absolute inset-0 transition-opacity duration-1000"
          style={{
            opacity: strandOpacity,
            filter: 'url(#eldritch-tentacle-wave)',
          }}
        >
          {activeStrands.map((strand) => (
            <img
              key={strand.id}
              src={strand.src}
              alt=""
              draggable={false}
              className={`absolute h-auto select-none pointer-events-none drop-shadow-[0_0_14px_rgba(76,29,149,0.4)] ${strand.className} ${
                isEldritch ? 'fx-strand-fast' : ''
              }`}
              style={{
                ...strand.style,
                imageRendering: 'pixelated',
              }}
            />
          ))}
        </div>

        {/* 1–2 Subtle 16-Bit 3-Layer Peeking Eyes below top HUD bar (top >= 85px) */}
        {activeEyes.map((eye) => (
          <div
            key={eye.id}
            className="fixed pointer-events-none"
            style={{
              top: `${eye.topPx}px`,
              left: eye.left,
              right: eye.right,
            }}
          >
            <PixelThreeLayerEye
              widthPx={eye.widthPx}
              rotateDeg={eye.rotateDeg}
              opacity={eyeOpacity}
              fasterBlink={isEldritch}
              phaseDelayMs={eye.phaseDelayMs}
              pointerRef={pointerRef}
            />
          </div>
        ))}
      </div>

      {/* Whisper Text rendered strictly IN FRONT of tentacles & eyes (high z-index + dark shadow) */}
      {whisper && (
        <div
          key={whisper.id}
          aria-hidden="true"
          className={`fixed z-[60] max-w-[270px] sm:max-w-xs pointer-events-none select-none fx-whisper-fade ${
            whisper.align === 'right' ? 'text-right' : 'text-left'
          }`}
          style={{
            top: whisper.top,
            left: whisper.left,
            right: whisper.right,
          }}
        >
          <p className="px-3 py-1.5 rounded-md bg-black/55 backdrop-blur-[2px] text-xs sm:text-sm font-serif italic leading-snug text-purple-100 drop-shadow-[0_2px_10px_rgba(0,0,0,1)] [text-shadow:0_2px_8px_rgba(0,0,0,0.95),0_0_16px_rgba(147,51,234,0.85)]">
            {whisper.text}
          </p>
        </div>
      )}
    </>
  );
};
