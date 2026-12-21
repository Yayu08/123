import React from 'react';

interface HunterSpriteProps {
  guardedness: number;
  familiarity: number;
  intimacy: number;
  yandereActive: boolean;
}

export function HunterSprite({ guardedness, familiarity, intimacy, yandereActive }: HunterSpriteProps) {
  // Determine which uploaded image to display based on relationship state
  let imagePath = '/public/assets/aistudio/image_88c759f3.png'; // Default: Saw cleaver on shoulder
  let glowEffect = '';

  if (yandereActive || intimacy > 60) {
    imagePath = '/public/assets/aistudio/image_6c32075c.png'; // Blood moon hand over face
    glowEffect = 'drop-shadow-[0_0_35px_rgba(136,19,55,0.7)] scale-105';
  } else if (familiarity > 40 || guardedness < 60) {
    imagePath = '/public/assets/aistudio/image_a7748b68.png'; // Close-up masked portrait
    glowEffect = 'drop-shadow-[0_0_20px_rgba(0,0,0,0.8)]';
  }

  return (
    <div className="relative w-full h-full flex items-center justify-center pointer-events-none select-none overflow-hidden">
      <img
        src={imagePath}
        alt="Male Hunter Sprite"
        className={`w-auto h-[75vh] max-h-[550px] object-contain transition-all duration-700 ${glowEffect}`}
        style={{
          WebkitMaskImage: 'radial-gradient(ellipse 65% 80% at 50% 45%, black 55%, transparent 95%)',
          maskImage: 'radial-gradient(ellipse 65% 80% at 50% 45%, black 55%, transparent 95%)',
        }}
      />
    </div>
  );
}
