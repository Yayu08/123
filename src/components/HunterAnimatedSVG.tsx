import React from 'react';

interface HunterAnimatedSVGProps {
  pose: 'guard' | 'conflict' | 'soft' | 'beast' | 'fog' | 'yandere';
  obsession?: number;
}

export function HunterAnimatedSVG({ pose, obsession = 0 }: HunterAnimatedSVGProps) {
  const isCrimsonEyes = pose === 'yandere' || pose === 'beast' || obsession > 50;
  const eyeColor = isCrimsonEyes ? '#ef4444' : pose === 'soft' ? '#e4e4e7' : '#94a3b8';
  const irisColor = isCrimsonEyes ? '#fca5a5' : '#09090b';

  return (
    <div className="relative w-full h-full flex items-center justify-center pointer-events-none select-none overflow-hidden">
      <svg
        viewBox="0 0 400 620"
        className={`w-auto h-full max-h-[36vh] sm:max-h-[46vh] lg:max-h-[54vh] landscape:max-h-[25vh] max-w-[90vw] drop-shadow-[0_12px_28px_rgba(0,0,0,0.95)] transition-all duration-700 ${
          pose === 'yandere'
            ? 'scale-105 drop-shadow-[0_0_35px_rgba(136,19,55,0.7)]'
            : pose === 'beast'
            ? 'scale-105 drop-shadow-[0_0_40px_rgba(220,38,38,0.8)]'
            : ''
        }`}
      >
        <defs>
          <linearGradient id="hatGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#27272a" />
            <stop offset="50%" stopColor="#18181b" />
            <stop offset="100%" stopColor="#09090b" />
          </linearGradient>

          <linearGradient id="coatGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#27272a" />
            <stop offset="40%" stopColor="#18181b" />
            <stop offset="100%" stopColor="#09090b" />
          </linearGradient>

          <linearGradient id="bloodGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#881337" />
            <stop offset="60%" stopColor="#4c0519" />
            <stop offset="100%" stopColor="#1a0204" />
          </linearGradient>

          <linearGradient id="bladeGrad" x1="0%" y1="0%" x2="100%" y2="30%">
            <stop offset="0%" stopColor="#52525b" />
            <stop offset="50%" stopColor="#3f3f46" />
            <stop offset="100%" stopColor="#27272a" />
          </linearGradient>

          <pattern id="crossHatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="6" stroke="#000000" strokeWidth="1.2" opacity="0.4" />
          </pattern>

          <filter id="eyeGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation={isCrimsonEyes ? "4" : "1"} result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        <style>{`
          @keyframes chestBreathe {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.012, 1.018); }
          }
          @keyframes eyeBlink {
            0%, 93%, 100% { transform: scaleY(1); }
            96% { transform: scaleY(0.08); }
          }
          @keyframes coatTailSway {
            0%, 100% { transform: rotate(0deg); }
            50% { transform: rotate(0.8deg); }
          }
          .breathe-anim {
            transform-origin: 200px 450px;
            animation: chestBreathe 4.5s ease-in-out infinite;
          }
          .blink-anim {
            transform-box: fill-box;
            transform-origin: center;
            animation: eyeBlink 5.2s infinite;
          }
          .sway-anim {
            transform-origin: 200px 240px;
            animation: coatTailSway 6s ease-in-out infinite;
          }
        `}</style>

        {/* Ambient Shadow on Ground */}
        <ellipse cx="200" cy="590" rx="130" ry="22" fill="#000000" opacity="0.85" />

        {/* Main Breathing Body Group */}
        <g className="breathe-anim">
          {/* Outer Layered Tattered Coat Tails */}
          <g className="sway-anim">
            <path
              d="M 105 240 L 70 490 Q 95 560 140 580 L 175 460 L 225 460 L 260 580 Q 305 560 330 490 L 295 240 Z"
              fill="url(#coatGrad)"
              stroke="#09090b"
              strokeWidth="2.5"
            />
            <path
              d="M 105 240 L 70 490 Q 95 560 140 580 L 175 460 L 225 460 L 260 580 Q 305 560 330 490 L 295 240 Z"
              fill="url(#crossHatch)"
            />

            {/* Blood Stains on Coat */}
            <path
              d="M 85 430 Q 115 470 95 520 Q 75 480 85 430 Z"
              fill="url(#bloodGrad)"
              opacity="0.75"
            />
          </g>

          {/* Broad-shouldered Torso & Cross Belts */}
          <path
            d="M 125 195 L 138 340 L 262 340 L 275 195 Z"
            fill="#111116"
            stroke="#27272a"
            strokeWidth="2"
          />

          {/* Leather Cross-Belts & Brass Buckles */}
          <path d="M 135 210 L 265 320" stroke="#1f1f23" strokeWidth="9" />
          <path d="M 265 210 L 135 320" stroke="#1f1f23" strokeWidth="9" />
          <circle cx="200" cy="265" r="7" fill="#b45309" stroke="#78350f" strokeWidth="1.5" />
          <rect x="155" y="275" width="16" height="8" fill="#52525b" />
          <rect x="228" y="275" width="16" height="8" fill="#52525b" />

          {/* Conflict Pose: Hand clutching bloodied heart */}
          {pose === 'conflict' && (
            <g>
              <ellipse cx="205" cy="275" rx="22" ry="16" fill="#881337" opacity="0.9" />
              <path d="M 195 285 L 192 340 M 215 285 L 218 360" stroke="#7f1d1d" strokeWidth="4" />
              <path
                d="M 175 255 L 235 255 L 225 295 L 185 295 Z"
                fill="#18181b"
                stroke="#3f3f46"
                strokeWidth="2"
              />
            </g>
          )}

          {/* Arms & Vambraces */}
          {pose !== 'conflict' && (
            <g>
              {/* Left Arm with silver vambrace */}
              <path d="M 125 205 L 85 360 L 115 375 L 145 235 Z" fill="#18181b" stroke="#09090b" strokeWidth="2" />
              <rect x="92" y="270" width="28" height="55" rx="3" fill="#3f3f46" stroke="#71717a" strokeWidth="1.5" />
              <line x1="92" y1="288" x2="120" y2="288" stroke="#a1a1aa" strokeWidth="2" />

              {/* Right Arm */}
              <path d="M 275 205 L 315 360 L 285 375 L 255 235 Z" fill="#18181b" stroke="#09090b" strokeWidth="2" />
              <rect x="280" y="270" width="28" height="55" rx="3" fill="#3f3f46" stroke="#71717a" strokeWidth="1.5" />
              <line x1="280" y1="288" x2="308" y2="288" stroke="#a1a1aa" strokeWidth="2" />
            </g>
          )}

          {/* Saw Cleaver Across Shoulder (Prominent in Guard / Default pose) */}
          {pose === 'guard' && (
            <g>
              {/* Cleaver Blade */}
              <path
                d="M 130 95 L 340 185 L 350 205 L 140 115 Z"
                fill="url(#bladeGrad)"
                stroke="#71717a"
                strokeWidth="2"
              />
              {/* Serrated Saw Teeth */}
              <path
                d="M 145 102 L 155 92 L 165 106 L 175 96 L 185 110 L 195 100 L 205 114 L 215 104 L 225 118 L 235 108 L 245 122"
                stroke="#e4e4e7"
                strokeWidth="2.5"
                fill="none"
              />
              {/* Dried Blood Splatter on Teeth */}
              <path d="M 180 105 Q 200 120 190 130 Q 170 115 180 105 Z" fill="url(#bloodGrad)" />
              <path d="M 220 120 Q 240 135 230 145 Q 210 130 220 120 Z" fill="url(#bloodGrad)" />
              {/* Bandaged Handle Wrapping */}
              <rect x="315" y="175" width="32" height="26" rx="3" fill="#d4d4d8" transform="rotate(23 315 175)" />
            </g>
          )}

          {/* High Throat Collar Lapels & Leather Face Mask */}
          <path
            d="M 150 160 Q 200 185 250 160 L 242 205 Q 200 220 158 205 Z"
            fill="#18181b"
            stroke="#27272a"
            strokeWidth="2"
          />

          {/* Face Mask up to nose bridge with fabric creases */}
          {pose === 'beast' ? (
            /* Torn Mask revealing beast fangs */
            <g>
              <path d="M 155 150 L 245 150 L 240 195 L 160 195 Z" fill="#09090b" stroke="#7f1d1d" strokeWidth="2" />
              {/* Exposed Sharp Fangs */}
              <path
                d="M 168 158 L 174 190 L 182 160 L 190 195 L 198 162 L 208 198 L 216 160 L 224 192 L 232 158"
                stroke="#f4f4f5"
                strokeWidth="2.5"
                fill="#f4f4f5"
              />
              <path d="M 170 170 L 176 195 M 195 175 L 200 205 M 220 170 L 225 195" stroke="#991b1b" strokeWidth="3" />
            </g>
          ) : (
            <g>
              <path
                d="M 158 148 Q 200 165 242 148 L 244 195 Q 200 215 156 195 Z"
                fill="#0b0b0e"
                stroke="#1f1f23"
                strokeWidth="2"
              />
              {/* Fabric Folds */}
              <line x1="170" y1="168" x2="230" y2="168" stroke="#1f1f24" strokeWidth="1.5" />
              <line x1="175" y1="180" x2="225" y2="180" stroke="#18181b" strokeWidth="1.5" />
            </g>
          )}

          {/* Piercing Cold / Crimson Eyes Under Hat Brow (with Blink Animation) */}
          <g className="blink-anim" filter="url(#eyeGlow)">
            {/* Left Eye */}
            <ellipse cx="178" cy="140" rx="9" ry={pose === 'soft' ? 3.5 : 4.5} fill={eyeColor} />
            <circle cx="178" cy="140" r="2.8" fill={irisColor} />
            {isCrimsonEyes && <circle cx="177" cy="139" r="1.2" fill="#ffffff" />}

            {/* Right Eye */}
            <ellipse cx="222" cy="140" rx="9" ry={pose === 'soft' ? 3.5 : 4.5} fill={eyeColor} />
            <circle cx="222" cy="140" r="2.8" fill={irisColor} />
            {isCrimsonEyes && <circle cx="221" cy="139" r="1.2" fill="#ffffff" />}
          </g>

          {/* Exhaustion Lines under eyes */}
          <path d="M 170 146 Q 178 149 186 146" stroke="#3f3f46" strokeWidth="1.2" fill="none" />
          <path d="M 214 146 Q 222 149 230 146" stroke="#3f3f46" strokeWidth="1.2" fill="none" />

          {/* Tricorn Hunter Hat (Sharply Angled with Deep Gradient Brow Shadow) */}
          <g>
            {/* Under-Brim Deep Shadow over upper face */}
            <path
              d="M 120 135 Q 200 155 280 135 Q 260 115 200 120 Q 140 115 120 135 Z"
              fill="#09090b"
            />
            {/* Main Tricorn Hat Structure */}
            <path
              d="M 95 130 Q 200 80 305 130 Q 340 70 280 60 Q 200 25 120 60 Q 60 70 95 130 Z"
              fill="url(#hatGrad)"
              stroke="#27272a"
              strokeWidth="2.5"
            />
            {/* Jagged Fabric Edges & Hat Trims */}
            <path
              d="M 120 75 L 98 25 L 148 68 M 280 75 L 302 25 L 252 68 M 200 50 L 198 12 L 212 48"
              fill="#18181b"
              stroke="#09090b"
              strokeWidth="2.5"
            />
          </g>

          {/* Yandere / Beast Aura Overlays */}
          {pose === 'yandere' && (
            <g>
              <circle cx="320" cy="90" r="55" fill="#881337" opacity="0.35" filter="url(#eyeGlow)" />
              {/* Hand reaching out or over face */}
              <path
                d="M 140 120 Q 120 160 150 205 L 210 190 Q 202 145 186 112 Z"
                fill="#18181b"
                stroke="#881337"
                strokeWidth="2.5"
                opacity="0.85"
              />
              <path d="M 152 148 L 150 188 M 172 138 L 170 192" stroke="#000000" strokeWidth="2" />
            </g>
          )}
        </g>
      </svg>
    </div>
  );
}
