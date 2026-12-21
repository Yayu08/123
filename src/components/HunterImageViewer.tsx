import React from 'react';
import { HUNTER_IMAGES } from '../data/gameData';

interface HunterImageViewerProps {
  pose: 'guard' | 'conflict' | 'soft' | 'beast' | 'fog' | 'yandere';
}

export function HunterImageViewer({ pose }: HunterImageViewerProps) {
  const targetSrc = HUNTER_IMAGES[pose] || HUNTER_IMAGES.guard;
  const [imgSrc, setImgSrc] = React.useState(targetSrc);

  React.useEffect(() => {
    setImgSrc(HUNTER_IMAGES[pose] || HUNTER_IMAGES.guard);
  }, [pose]);

  let glowStyle = 'drop-shadow-[0_10px_30px_rgba(0,0,0,0.9)]';
  if (pose === 'yandere') {
    glowStyle = 'drop-shadow-[0_0_40px_rgba(136,19,55,0.8)] scale-105';
  } else if (pose === 'beast') {
    glowStyle = 'drop-shadow-[0_0_40px_rgba(220,38,38,0.8)] scale-105';
  } else if (pose === 'fog') {
    glowStyle = 'drop-shadow-[0_0_25px_rgba(15,118,110,0.6)]';
  }

  return (
    <div className="relative w-full h-full flex items-center justify-center pointer-events-none select-none overflow-hidden">
      <img
        src={imgSrc}
        alt="Male Hunter Sprite"
        onError={() => {
          if (!imgSrc.startsWith('/public')) {
            setImgSrc('/public' + imgSrc);
          }
        }}
        className={`w-auto h-full max-h-[36vh] sm:max-h-[46vh] lg:max-h-[54vh] landscape:max-h-[25vh] max-w-[90vw] object-contain transition-all duration-700 ${glowStyle}`}
        style={{
          WebkitMaskImage: 'radial-gradient(ellipse 65% 80% at 50% 45%, black 55%, transparent 95%)',
          maskImage: 'radial-gradient(ellipse 65% 80% at 50% 45%, black 55%, transparent 95%)',
        }}
      />
    </div>
  );
}
