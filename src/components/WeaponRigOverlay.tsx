import React, { useEffect, useState } from 'react';
import { WeaponId } from '../types/game';
import {
  getWeaponAtlas,
  getCachedWeaponAtlas,
  ProcessedWeaponAtlas,
} from '../utils/spriteProcessor';

export const WEAPON_DISPLAY_META: Record<
  WeaponId,
  { name: string; style: 'swing' | 'spin' | 'gun' }
> = {
  sawCleaver: { name: 'Saw Cleaver', style: 'swing' },
  hunterPistol: { name: 'Hunter Pistol', style: 'gun' },
  chikage: { name: 'Chikage', style: 'swing' },
  repeatingPistol: { name: 'Repeating Pistol', style: 'gun' },
  whirligigSaw: { name: 'Whirligig Saw', style: 'spin' },
  blunderbuss: { name: 'Blunderbuss', style: 'gun' },
  bladesOfMercy: { name: 'Blades of Mercy', style: 'swing' },
  kirkhammerSword: { name: 'Kirkhammer & Silver Sword', style: 'swing' },
  logariusWheel: { name: "Logarius' Wheel", style: 'spin' },
};

interface RiggedWeaponSpriteProps {
  weaponId: WeaponId;
  side?: 'left' | 'right' | 'center';
  sizeClass?: string;
  className?: string;
  showLabel?: boolean;
}

export function RiggedWeaponSprite({
  weaponId,
  side = 'center',
  sizeClass = 'w-20 h-20 sm:w-28 sm:h-28',
  className = '',
  showLabel = false,
}: RiggedWeaponSpriteProps) {
  const [atlas, setAtlas] = useState<ProcessedWeaponAtlas | null>(() =>
    getCachedWeaponAtlas()
  );

  useEffect(() => {
    if (atlas) return;
    let active = true;
    getWeaponAtlas()
      .then((res) => {
        if (active) setAtlas(res);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [atlas]);

  const src = atlas?.[weaponId] || '';
  if (!src) return null;

  const meta = WEAPON_DISPLAY_META[weaponId];
  const animClass =
    meta.style === 'spin'
      ? 'rig-weapon-spin'
      : meta.style === 'gun'
      ? 'rig-weapon-recoil'
      : side === 'left'
      ? 'rig-weapon-swing-right'
      : 'rig-weapon-swing-left';

  return (
    <div className={`relative inline-flex flex-col items-center justify-center select-none pointer-events-none ${className}`}>
      <div className={`relative flex items-center justify-center ${sizeClass}`}>
        {/* Crimson / ember glow behind active spinning/slashing weapons */}
        {meta.style === 'spin' && (
          <div className="absolute inset-1 rounded-full bg-rose-600/25 blur-md animate-pulse" />
        )}

        <img
          src={src}
          alt={meta.name}
          referrerPolicy="no-referrer"
          style={{ imageRendering: 'pixelated' }}
          className={`w-full h-full object-contain drop-shadow-[0_6px_14px_rgba(0,0,0,0.9)] ${animClass}`}
        />

        {/* Muzzle flash spark for Hunter Pistol / Repeating Pistol / Blunderbuss */}
        {meta.style === 'gun' && (
          <span
            className={`rig-muzzle-flash absolute ${
              side === 'right' ? '-left-2' : '-right-2'
            } top-[32%] w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-[radial-gradient(circle,#ffffff_0%,#fde047_42%,#ea580c_72%,transparent_100%)]`}
          />
        )}
      </div>

      {showLabel && (
        <span className="mt-1 text-[10px] font-mono text-zinc-300/90 whitespace-nowrap">
          {meta.name}
        </span>
      )}
    </div>
  );
}
