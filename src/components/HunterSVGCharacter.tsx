import React from 'react';

interface HunterSVGCharacterProps {
  expression?: 'neutral' | 'angry' | 'soft' | 'bleeding' | 'crying' | 'smile' | 'eldritch';
  yandereActive?: boolean;
  guardedness: number;
}

export function HunterSVGCharacter({ expression = 'neutral', yandereActive = false, guardedness }: HunterSVGCharacterProps) {
  const isCrimsonEyes = yandereActive || expression === 'angry' || guardedness < 40;

  return (
    <div className="relative w-full h-full flex items-center justify-center pointer-events-none select-none">
      <svg
        viewBox="0 0 400 600"
        className="w-full h-full max-h-[480px] drop-shadow-[0_10px_25px_rgba(0,0,0,0.9)] animate-pulse-slow"
      >
        <defs>
          <linearGradient id="hatGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#27272a" />
            <stop offset="100%" stopColor="#09090b" />
          </linearGradient>
          <linearGradient id="coatGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#18181b" />
            <stop offset="100%" stopColor="#09090b" />
          </linearGradient>
          <linearGradient id="bloodGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#881337" />
            <stop offset="100%" stopColor="#4c0519" />
          </linearGradient>
          <filter id="crimsonGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation={isCrimsonEyes ? "6" : "2"} result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Outer Aura / Vignette */}
        <ellipse cx="200" cy="540" rx="120" ry="25" fill="#000000" opacity="0.7" />

        {/* Tattered Coat Tails & Shoulders (Three-Quarter Stance) */}
        <g className="animate-sway">
          <path
            d="M 120 220 L 90 480 L 140 560 L 180 440 L 220 440 L 260 560 L 310 480 L 280 220 Z"
            fill="url(#coatGradient)"
            stroke="#27272a"
            strokeWidth="2"
          />
          {/* Blood Splatter on Coat */}
          <path d="M 110 420 Q 125 440 100 460 Q 90 430 110 420 Z" fill="url(#bloodGradient)" opacity="0.8" />
        </g>

        {/* Torso & Leather Belts */}
        <path
          d="M 130 190 L 140 320 L 260 320 L 270 190 Z"
          fill="#111115"
          stroke="#3f3f46"
          strokeWidth="2"
        />
        {/* Cross Belts */}
        <path d="M 140 200 L 260 300" stroke="#27272a" strokeWidth="8" />
        <path d="M 260 200 L 140 300" stroke="#27272a" strokeWidth="8" />
        {/* Brass Clasps */}
        <circle cx="200" cy="250" r="8" fill="#d97706" />

        {/* Tall Neck Collar & Mask Fabric */}
        <path d="M 150 160 Q 200 180 250 160 L 240 200 Q 200 210 160 200 Z" fill="#18181b" stroke="#3f3f46" strokeWidth="2" />
        <path d="M 160 160 L 170 130 Q 200 120 230 130 L 240 160 Q 200 180 160 160 Z" fill="#09090b" />

        {/* Tricorn Hunter Hat (Sharply Angled with Shadow over Brow) */}
        <path
          d="M 110 130 Q 200 90 290 130 Q 320 80 270 70 Q 200 40 130 70 Q 80 80 110 130 Z"
          fill="url(#hatGradient)"
          stroke="#3f3f46"
          strokeWidth="2"
        />
        <path
          d="M 120 120 Q 200 145 280 120 Q 260 100 200 105 Q 140 100 120 120 Z"
          fill="#09090b"
        />

        {/* Piercing Cold Eyes under Hat Shadow */}
        <g filter="url(#crimsonGlow)">
          <ellipse cx="175" cy="142" rx="10" ry="4" fill={isCrimsonEyes ? "#ef4444" : "#e4e4e7"} />
          <ellipse cx="225" cy="142" rx="10" ry="4" fill={isCrimsonEyes ? "#ef4444" : "#e4e4e7"} />
          <circle cx="175" cy="142" r="3" fill={isCrimsonEyes ? "#fee2e2" : "#09090b"} />
          <circle cx="225" cy="142" r="3" fill={isCrimsonEyes ? "#fee2e2" : "#09090b"} />
        </g>

        {/* Ornate Vambraces & Bandaged Saw Cleaver across Shoulder */}
        <g>
          {/* Left Arm Vambrace */}
          <path d="M 110 240 L 130 360 L 150 350 L 135 240 Z" fill="#27272a" stroke="#71717a" strokeWidth="2" />
          {/* Right Arm & Saw Cleaver */}
          <path d="M 290 240 L 270 360 L 250 350 L 265 240 Z" fill="#27272a" stroke="#71717a" strokeWidth="2" />
          {/* Serrated Saw Cleaver Blade across Shoulder */}
          <path
            d="M 150 110 L 320 180 L 330 200 L 160 130 Z"
            fill="#3f3f46"
            stroke="#a1a1aa"
            strokeWidth="2"
          />
          {/* Saw Teeth */}
          <path d="M 160 120 L 170 110 L 180 125 L 190 115 L 200 130 L 210 120 L 220 135" stroke="#f4f4f5" strokeWidth="3" fill="none" />
          {/* Blood Stains on Cleaver */}
          <path d="M 230 140 Q 250 150 240 165 Q 220 155 230 140 Z" fill="url(#bloodGradient)" />
          {/* Bandages on Handle */}
          <rect x="290" y="170" width="30" height="25" rx="4" fill="#d4d4d8" transform="rotate(25 290 170)" />
        </g>
      </svg>
    </div>
  );
}
