import React, { useEffect, useState } from 'react';
import {
  AdellaPose,
  AlfredPose,
  AnnalisePose,
  AriannaPose,
  CompanionId,
  ChoirPose,
  CrowPose,
  DwellerPose,
  EileenPose,
  HunterPose,
  IosefkaPose,
  MariaPose,
  ValtrPose,
  WeaponId,
} from '../types/game';
import { LocationType } from './LocationBackground';
import {
  getHunterSprites,
  getCrowSprites,
  getEileenSprites,
  getAlfredSprites,
  getValtrSprites,
  getAnnaliseSprites,
  getMariaSprites,
  getDwellerSprites,
  getAriannaSprites,
  getAdellaSprites,
  getIosefkaSprites,
  getChoirSprites,
  getCachedHunterSprites,
  getCachedCrowSprites,
  getCachedEileenSprites,
  getCachedAlfredSprites,
  getCachedValtrSprites,
  getCachedAnnaliseSprites,
  getCachedMariaSprites,
  getCachedDwellerSprites,
  getCachedAriannaSprites,
  getCachedAdellaSprites,
  getCachedIosefkaSprites,
  getCachedChoirSprites,
  ProcessedHunterSprites,
  ProcessedCrowSprites,
  ProcessedEileenSprites,
  ProcessedAlfredSprites,
  ProcessedValtrSprites,
  ProcessedAnnaliseSprites,
  ProcessedMariaSprites,
  ProcessedDwellerSprites,
  ProcessedAriannaSprites,
  ProcessedAdellaSprites,
  ProcessedIosefkaSprites,
  ProcessedChoirSprites,
  resolveHunterSpriteKey,
  resolveCrowSpriteKey,
} from '../utils/spriteProcessor';
import { RiggedWeaponSprite } from './WeaponRigOverlay';

export interface SlashFxState {
  id: number;
  variant: 'crimson' | 'clash' | 'blood_flash';
  leftWeapon?: WeaponId;
  rightWeapon?: WeaponId;
}

interface PixelSpriteStageProps {
  companion: CompanionId;
  hunterPose: HunterPose;
  crowPoseOverride?: CrowPose;
  eileenPoseOverride?: EileenPose;
  alfredPoseOverride?: AlfredPose;
  valtrPoseOverride?: ValtrPose;
  annalisePoseOverride?: AnnalisePose;
  mariaPoseOverride?: MariaPose;
  dwellerPoseOverride?: DwellerPose;
  ariannaPoseOverride?: AriannaPose;
  adellaPoseOverride?: AdellaPose;
  iosefkaPoseOverride?: IosefkaPose;
  choirPoseOverride?: ChoirPose;
  crowAffinity: number;
  crowGuardedness: number;
  hunterObsession: number;
  isHunterPresent: boolean;
  hideCharacter?: boolean;
  fourthWallStage?: number;
  fourthWallDirectGaze?: boolean;
  speakPulseKey?: number;
  slashFx?: SlashFxState | null;
  location?: LocationType;
  isBloodMoon?: boolean;
  oedonRefugees?: {
    showEnsemble: boolean;
    dwellerAlive: boolean;
    adellaPresent: boolean;
    focused?: 'dweller' | 'arianna' | 'adella' | null;
  };
}

const SPARK_VECTORS = [
  { x: '-78px', y: '-54px', color: '#fde047', size: 5, delay: 0.02 },
  { x: '84px', y: '-48px', color: '#fb7185', size: 6, delay: 0.04 },
  { x: '-96px', y: '18px', color: '#f43f5e', size: 4, delay: 0.01 },
  { x: '92px', y: '24px', color: '#facc15', size: 5, delay: 0.05 },
  { x: '-44px', y: '-82px', color: '#fef08a', size: 4, delay: 0.03 },
  { x: '52px', y: '-76px', color: '#e11d48', size: 5, delay: 0.02 },
  { x: '-62px', y: '62px', color: '#fbbf24', size: 4, delay: 0.06 },
  { x: '64px', y: '56px', color: '#f43f5e', size: 5, delay: 0.03 },
  { x: '12px', y: '-94px', color: '#ffffff', size: 4, delay: 0.0 },
  { x: '-16px', y: '78px', color: '#fca5a5', size: 4, delay: 0.04 },
];

const CLIMAX_EMBERS = [
  { left: '34%', bottom: '36%', x: '-18px', size: 4, delay: 0.0, duration: 2.3 },
  { left: '42%', bottom: '28%', x: '14px', size: 5, delay: 0.4, duration: 2.7 },
  { left: '48%', bottom: '48%', x: '-10px', size: 4, delay: 0.9, duration: 2.1 },
  { left: '54%', bottom: '34%', x: '22px', size: 6, delay: 0.2, duration: 2.9 },
  { left: '58%', bottom: '52%', x: '-14px', size: 3, delay: 1.2, duration: 2.4 },
  { left: '64%', bottom: '30%', x: '18px', size: 5, delay: 0.7, duration: 2.6 },
  { left: '45%', bottom: '62%', x: '-22px', size: 4, delay: 1.5, duration: 2.2 },
  { left: '52%', bottom: '42%', x: '8px', size: 3, delay: 1.9, duration: 2.5 },
  { left: '38%', bottom: '50%', x: '-12px', size: 5, delay: 1.1, duration: 2.8 },
  { left: '60%', bottom: '46%', x: '16px', size: 4, delay: 0.5, duration: 2.3 },
];

const FG_MOON_DUST = [
  { left: '14%', top: '26%', size: 3, dx: '34px', dy: '-38px', dur: 6.4, delay: 0.0 },
  { left: '26%', top: '44%', size: 2, dx: '-28px', dy: '-46px', dur: 7.2, delay: 1.1 },
  { left: '37%', top: '18%', size: 3, dx: '26px', dy: '32px', dur: 6.8, delay: 2.4 },
  { left: '46%', top: '58%', size: 2, dx: '42px', dy: '-54px', dur: 7.6, delay: 0.7 },
  { left: '55%', top: '32%', size: 3, dx: '-34px', dy: '-36px', dur: 6.1, delay: 1.9 },
  { left: '63%', top: '52%', size: 2, dx: '30px', dy: '-48px', dur: 8.0, delay: 3.1 },
  { left: '72%', top: '24%', size: 3, dx: '-24px', dy: '28px', dur: 6.9, delay: 1.4 },
  { left: '82%', top: '46%', size: 2, dx: '-36px', dy: '-42px', dur: 7.4, delay: 2.7 },
  { left: '32%', top: '64%', size: 3, dx: '22px', dy: '-52px', dur: 6.5, delay: 3.8 },
  { left: '67%', top: '66%', size: 2, dx: '-28px', dy: '-44px', dur: 7.1, delay: 0.4 },
];

const FG_TORCH_SPARKS = [
  { left: '18%', bottom: '28%', size: 3, dx: '18px', dy: '-140px', dur: 4.2, delay: 0.0 },
  { left: '29%', bottom: '34%', size: 2, dx: '-24px', dy: '-115px', dur: 3.8, delay: 1.2 },
  { left: '41%', bottom: '24%', size: 3, dx: '26px', dy: '-160px', dur: 4.6, delay: 0.6 },
  { left: '58%', bottom: '30%', size: 2, dx: '-18px', dy: '-125px', dur: 4.0, delay: 2.1 },
  { left: '71%', bottom: '26%', size: 3, dx: '-28px', dy: '-150px', dur: 4.5, delay: 0.9 },
  { left: '84%', bottom: '36%', size: 2, dx: '14px', dy: '-110px', dur: 3.9, delay: 2.8 },
  { left: '49%', bottom: '20%', size: 3, dx: '-12px', dy: '-130px', dur: 4.8, delay: 1.6 },
  { left: '64%', bottom: '40%', size: 2, dx: '22px', dy: '-105px', dur: 3.7, delay: 3.3 },
];

const FG_SNOWFLAKES = [
  { left: '8%', size: 3, dx: '-46px', dur: 5.4, delay: 0.0 },
  { left: '19%', size: 2, dx: '-34px', dur: 6.2, delay: 1.4 },
  { left: '28%', size: 4, dx: '-58px', dur: 5.0, delay: 0.6 },
  { left: '39%', size: 2, dx: '-40px', dur: 6.6, delay: 2.3 },
  { left: '47%', size: 3, dx: '-52px', dur: 5.8, delay: 1.0 },
  { left: '56%', size: 2, dx: '-38px', dur: 6.4, delay: 2.9 },
  { left: '65%', size: 4, dx: '-62px', dur: 5.2, delay: 0.3 },
  { left: '74%', size: 2, dx: '-44px', dur: 6.0, delay: 1.8 },
  { left: '83%', size: 3, dx: '-50px', dur: 5.6, delay: 2.6 },
  { left: '92%', size: 2, dx: '-36px', dur: 6.8, delay: 0.9 },
];

export function PixelSpriteStage({
  companion,
  hunterPose,
  crowPoseOverride,
  eileenPoseOverride = 'crossed',
  alfredPoseOverride = 'polite',
  valtrPoseOverride = 'cane',
  annalisePoseOverride = 'seated',
  mariaPoseOverride = 'seated',
  dwellerPoseOverride = 'kneel',
  ariannaPoseOverride = 'sit',
  adellaPoseOverride = 'stand',
  iosefkaPoseOverride = 'real',
  choirPoseOverride = 'stand',
  crowAffinity,
  crowGuardedness,
  hunterObsession,
  isHunterPresent,
  hideCharacter = false,
  fourthWallStage = 0,
  fourthWallDirectGaze = false,
  speakPulseKey = 0,
  slashFx = null,
  location = 'cell',
  isBloodMoon = false,
  oedonRefugees,
}: PixelSpriteStageProps) {
  const [hunterSprites, setHunterSprites] = useState<ProcessedHunterSprites | null>(() =>
    getCachedHunterSprites()
  );
  const [crowSprites, setCrowSprites] = useState<ProcessedCrowSprites | null>(() =>
    getCachedCrowSprites()
  );
  const [eileenSprites, setEileenSprites] = useState<ProcessedEileenSprites | null>(() =>
    getCachedEileenSprites()
  );
  const [alfredSprites, setAlfredSprites] = useState<ProcessedAlfredSprites | null>(() =>
    getCachedAlfredSprites()
  );
  const [valtrSprites, setValtrSprites] = useState<ProcessedValtrSprites | null>(() =>
    getCachedValtrSprites()
  );
  const [annaliseSprites, setAnnaliseSprites] = useState<ProcessedAnnaliseSprites | null>(() =>
    getCachedAnnaliseSprites()
  );
  const [mariaSprites, setMariaSprites] = useState<ProcessedMariaSprites | null>(() =>
    getCachedMariaSprites()
  );
  const [dwellerSprites, setDwellerSprites] = useState<ProcessedDwellerSprites | null>(() =>
    getCachedDwellerSprites()
  );
  const [ariannaSprites, setAriannaSprites] = useState<ProcessedAriannaSprites | null>(() =>
    getCachedAriannaSprites()
  );
  const [adellaSprites, setAdellaSprites] = useState<ProcessedAdellaSprites | null>(() =>
    getCachedAdellaSprites()
  );
  const [iosefkaSprites, setIosefkaSprites] = useState<ProcessedIosefkaSprites | null>(() =>
    getCachedIosefkaSprites()
  );
  const [choirSprites, setChoirSprites] = useState<ProcessedChoirSprites | null>(() =>
    getCachedChoirSprites()
  );
  const [isBlinking, setIsBlinking] = useState(false);

  useEffect(() => {
    let active = true;
    const loadInPriorityOrder = async () => {
      if (!hunterSprites) {
        const res = await getHunterSprites().catch(() => null);
        if (active && res) setHunterSprites(res);
      }
      if (!active) return;
      if (!crowSprites) {
        const res = await getCrowSprites().catch(() => null);
        if (active && res) setCrowSprites(res);
      }
      if (!active) return;
      if (!eileenSprites) {
        const res = await getEileenSprites().catch(() => null);
        if (active && res) setEileenSprites(res);
      }
      if (!active) return;
      if (!alfredSprites) {
        const res = await getAlfredSprites().catch(() => null);
        if (active && res) setAlfredSprites(res);
      }
      if (!active) return;
      if (!valtrSprites) {
        const res = await getValtrSprites().catch(() => null);
        if (active && res) setValtrSprites(res);
      }
      if (!active) return;
      if (!annaliseSprites) {
        const res = await getAnnaliseSprites().catch(() => null);
        if (active && res) setAnnaliseSprites(res);
      }
      if (!active) return;
      if (!mariaSprites) {
        const res = await getMariaSprites().catch(() => null);
        if (active && res) setMariaSprites(res);
      }
      if (!active) return;
      if (!dwellerSprites) {
        const res = await getDwellerSprites().catch(() => null);
        if (active && res) setDwellerSprites(res);
      }
      if (!active) return;
      if (!ariannaSprites) {
        const res = await getAriannaSprites().catch(() => null);
        if (active && res) setAriannaSprites(res);
      }
      if (!active) return;
      if (!adellaSprites) {
        const res = await getAdellaSprites().catch(() => null);
        if (active && res) setAdellaSprites(res);
      }
      if (!active) return;
      if (!iosefkaSprites) {
        const res = await getIosefkaSprites().catch(() => null);
        if (active && res) setIosefkaSprites(res);
      }
      if (!active) return;
      if (!choirSprites) {
        const res = await getChoirSprites().catch(() => null);
        if (active && res) setChoirSprites(res);
      }
    };
    void loadInPriorityOrder();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    let blinkTimeout: ReturnType<typeof setTimeout> | null = null;
    const interval = setInterval(() => {
      setIsBlinking(true);
      blinkTimeout = setTimeout(() => {
        setIsBlinking(false);
      }, 150);
    }, 4000);
    return () => {
      clearInterval(interval);
      if (blinkTimeout) clearTimeout(blinkTimeout);
    };
  }, []);

  const renderForegroundAtmosphere = () => {
    const isSnowScene =
      location === 'cainhurst_castle' ||
      location === 'cainhurst' ||
      location === 'cainhurst_entrance' ||
      companion === 'crow';
    const isTorchScene =
      location === 'cell' ||
      location === 'church_altar' ||
      location === 'cathedral_hall' ||
      location === 'grand_cathedral' ||
      location === 'cathedral_lady_altar' ||
      location === 'cathedral_logarius_altar' ||
      location === 'woods_windmill_interior' ||
      location === 'oedon_chapel' ||
      location === 'cainhurst_entrance' ||
      location === 'cainhurst_hallway' ||
      location === 'cainhurst_throne' ||
      isBloodMoon;

    return (
      <div className="absolute inset-0 z-20 pointer-events-none overflow-hidden select-none">
        {FG_MOON_DUST.map((p, idx) => (
          <span
            key={`dust-${idx}`}
            style={
              {
                left: p.left,
                top: p.top,
                width: `${p.size}px`,
                height: `${p.size}px`,
                '--drift-x': p.dx,
                '--drift-y': p.dy,
                animation: `fgMoonDust ${p.dur}s ease-in-out ${p.delay}s infinite`,
              } as React.CSSProperties
            }
            className={`absolute rounded-full ${
              isBloodMoon
                ? 'bg-rose-200/75 shadow-[0_0_8px_rgba(251,113,133,0.9)]'
                : 'bg-slate-100/75 shadow-[0_0_8px_rgba(203,213,225,0.85)]'
            }`}
          />
        ))}

        {isTorchScene &&
          FG_TORCH_SPARKS.map((p, idx) => (
            <span
              key={`spark-${idx}`}
              style={
                {
                  left: p.left,
                  bottom: p.bottom,
                  width: `${p.size}px`,
                  height: `${p.size}px`,
                  '--drift-x': p.dx,
                  '--drift-y': p.dy,
                  animation: `fgTorchSpark ${p.dur}s ease-out ${p.delay}s infinite`,
                } as React.CSSProperties
              }
              className={`absolute rounded-full ${
                isBloodMoon
                  ? 'bg-rose-400/90 shadow-[0_0_8px_rgba(244,63,94,0.95)]'
                  : 'bg-amber-300/90 shadow-[0_0_8px_rgba(251,191,36,0.95)]'
              }`}
            />
          ))}

        {isSnowScene &&
          FG_SNOWFLAKES.map((p, idx) => (
            <span
              key={`fg-snow-${idx}`}
              style={
                {
                  left: p.left,
                  width: `${p.size}px`,
                  height: `${p.size}px`,
                  '--drift-x': p.dx,
                  animation: `fgSnowDrift ${p.dur}s linear ${p.delay}s infinite`,
                } as React.CSSProperties
              }
              className="absolute top-0 rounded-full bg-slate-100/80 shadow-[0_0_6px_rgba(226,232,240,0.9)]"
            />
          ))}
      </div>
    );
  };

  const renderSlashOverlay = () => {
    if (!slashFx) return null;

    if (slashFx.variant === 'crimson') {
      return (
        <div
          key={`lovecraft-fx-${slashFx.id}`}
          className="absolute inset-0 z-30 pointer-events-none overflow-hidden fx-lovecraft-vignette"
          style={{
            background:
              'radial-gradient(circle at 50% 42%, transparent 24%, rgba(9, 9, 11, 0.72) 64%, rgba(0, 0, 0, 0.96) 100%)',
            boxShadow: 'inset 0 0 150px rgba(0, 0, 0, 0.98), inset 0 0 60px rgba(69, 10, 20, 0.55)',
          }}
        />
      );
    }

    const clashLeftWeapon: WeaponId =
      slashFx.leftWeapon ||
      (companion === 'eileen'
        ? 'bladesOfMercy'
        : companion === 'valtr'
        ? 'whirligigSaw'
        : 'sawCleaver');
    const clashRightWeapon: WeaponId =
      slashFx.rightWeapon ||
      (companion === 'alfred'
        ? 'logariusWheel'
        : companion === 'valtr'
        ? 'blunderbuss'
        : 'chikage');

    return (
      <div
        key={`slash-fx-${slashFx.id}`}
        className="absolute inset-0 z-30 pointer-events-none flex items-center justify-center overflow-hidden"
      >
        <div
          className={`absolute inset-0 fx-crimson-flash ${
            slashFx.variant === 'clash'
              ? 'bg-gradient-to-tr from-rose-900/55 via-amber-500/20 to-rose-950/60'
              : 'bg-gradient-to-b from-rose-950/70 via-black/45 to-black/75'
          }`}
        />

        {slashFx.variant === 'clash' && (
          <div className="relative w-full h-full flex items-center justify-center">
            {/* Rigged 2D Atlas Weapons Clashing Dynamically */}
            <div className="absolute inset-x-0 top-[24%] flex items-center justify-center gap-12 sm:gap-32 z-10">
              <RiggedWeaponSprite
                weaponId={clashLeftWeapon}
                side="left"
                sizeClass="w-24 h-24 sm:w-36 sm:h-36"
              />
              <RiggedWeaponSprite
                weaponId={clashRightWeapon}
                side="right"
                sizeClass="w-24 h-24 sm:w-36 sm:h-36"
              />
            </div>

            <svg
              viewBox="0 0 800 320"
              className="w-[105vw] max-w-[920px] h-auto -translate-y-[8dvh] drop-shadow-[0_0_22px_rgba(244,63,94,0.95)]"
              style={{ animation: 'crimsonSlashSweep 0.48s cubic-bezier(0.16, 1, 0.3, 1) both' }}
            >
              <path
                d="M 40 240 Q 380 95 760 72 Q 420 148 40 240 Z"
                fill="#be123c"
                opacity="0.92"
              />
              <path
                d="M 70 228 Q 395 108 730 82 Q 415 138 70 228 Z"
                fill="#fb7185"
              />
              <path
                d="M 110 212 Q 405 118 690 92 Q 410 130 110 212 Z"
                fill="#ffffff"
              />
            </svg>

            <svg
              viewBox="0 0 800 320"
              className="absolute w-[95vw] max-w-[820px] h-auto -translate-y-[10dvh] drop-shadow-[0_0_20px_rgba(251,191,36,0.9)]"
              style={{ animation: 'crimsonSlashCounter 0.46s cubic-bezier(0.16, 1, 0.3, 1) 0.06s both' }}
            >
              <path
                d="M 60 90 Q 400 185 740 245 Q 380 145 60 90 Z"
                fill="#e11d48"
                opacity="0.9"
              />
              <path
                d="M 120 108 Q 400 176 680 226 Q 385 152 120 108 Z"
                fill="#fef08a"
              />
            </svg>

            <div className="absolute top-[36%] left-1/2 -translate-x-1/2 -translate-y-1/2">
              {SPARK_VECTORS.map((s, idx) => (
                <span
                  key={idx}
                  style={
                    {
                      '--spark-x': s.x,
                      '--spark-y': s.y,
                      width: `${s.size}px`,
                      height: `${s.size}px`,
                      backgroundColor: s.color,
                      boxShadow: `0 0 10px ${s.color}`,
                      animation: `sparkBurst 0.48s cubic-bezier(0.16, 1, 0.3, 1) ${s.delay}s both`,
                    } as React.CSSProperties
                  }
                  className="absolute block rounded-none"
                />
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  if (hideCharacter) {
    return (
      <>
        {renderForegroundAtmosphere()}
        {renderSlashOverlay()}
      </>
    );
  }

  const hunterKey = resolveHunterSpriteKey(
    fourthWallDirectGaze ? 'yandere' : hunterPose
  );
  const crowKey = resolveCrowSpriteKey(crowAffinity, crowGuardedness, crowPoseOverride);

  const hunterBaseSrc = hunterSprites ? hunterSprites[hunterKey] : '';
  const hunterBlinkOverlaySrc =
    isBlinking && hunterSprites
      ? hunterKey === 'guard'
        ? hunterSprites.guardBlink || hunterBaseSrc
        : hunterKey === 'combat'
        ? hunterSprites.combatBlink || hunterBaseSrc
        : hunterBaseSrc
      : hunterBaseSrc;

  const crowSrc = crowSprites ? crowSprites[crowKey] : '';

  const isIntenseFourthWall =
    fourthWallDirectGaze || fourthWallStage >= 2 || hunterObsession >= 65;

  const hunterGlow =
    isIntenseFourthWall || hunterPose === 'yandere' || hunterPose === 'beast'
      ? 'drop-shadow-[0_0_34px_rgba(0,0,0,0.98)] drop-shadow-[0_0_14px_rgba(88,12,28,0.85)]'
      : 'drop-shadow-[0_12px_24px_rgba(0,0,0,0.92)]';

  const isCrowClimax = crowKey === 'unmasked';

  const crowGlow = isCrowClimax
    ? 'drop-shadow-[0_0_34px_rgba(0,0,0,0.98)] drop-shadow-[0_0_16px_rgba(127,29,29,0.75)]'
    : crowKey === 'dash'
    ? 'drop-shadow-[0_0_28px_rgba(0,0,0,0.96)] drop-shadow-[0_0_12px_rgba(88,12,28,0.7)]'
    : 'drop-shadow-[0_12px_24px_rgba(0,0,0,0.92)]';

  // Relative Height Proportions (Half-Body / Cowboy Shot Zoom: 145% - 155% of stage height):
  // Unlocked max-height; head/hat sits cleanly near top-2, waist/belt sits flush above the dialogue box,
  // and lower legs/boots are clipped underneath via overflow-hidden.
  // Eileen 165cm -> 145%
  // Male Hunter 180cm & Crow 182cm -> 150%
  // Alfred 185cm -> 153%, Valtr 188cm -> 155%
  const balancedSpriteClass =
    'w-auto h-[150%] shrink-0 max-w-none max-h-none object-cover object-top crisp-pixel';
  const eileenHeightClass =
    'w-auto h-[145%] shrink-0 max-w-none max-h-none mt-1 md:mt-3 object-cover object-top crisp-pixel';
  const alfredHeightClass =
    'w-auto h-[153%] shrink-0 max-w-none max-h-none object-cover object-top crisp-pixel';
  const valtrHeightClass =
    'w-auto h-[155%] shrink-0 max-w-none max-h-none object-cover object-top crisp-pixel';

  const isClashImpulse = slashFx?.variant === 'clash';

  // 0. Oedon Chapel Living Refugees Ensemble (Dweller + Arianna + Sister Adella together on stage, Half-Body Zoom 145%-152%)
  if (
    location === 'oedon_chapel' &&
    oedonRefugees?.showEnsemble &&
    companion !== 'crow' &&
    companion !== 'clash' &&
    companion !== 'crow_vs_alfred'
  ) {
    const focused = oedonRefugees.focused ?? null;
    const dwellerSrc = dwellerSprites ? dwellerSprites[dwellerPoseOverride] : '';
    const ariannaSrc = ariannaSprites ? ariannaSprites[ariannaPoseOverride] : '';
    const adellaSrc = adellaSprites ? adellaSprites[adellaPoseOverride] : '';
    const isKnife = adellaPoseOverride === 'knife';
    const isCowering = dwellerPoseOverride === 'cower';
    const getEnsembleTone = (id: 'dweller' | 'arianna' | 'adella') => {
      if (!focused) return 'opacity-95 brightness-95';
      return focused === id
        ? 'opacity-100 brightness-105 scale-[1.03] z-20'
        : 'opacity-75 brightness-75 scale-[0.96] z-10';
    };

    return (
      <div className="relative w-full h-full flex items-start justify-center gap-0 sm:gap-2 md:gap-8 px-1 sm:px-4 pb-0 pt-2 pointer-events-none select-none overflow-hidden">
        {oedonRefugees.dwellerAlive && dwellerSrc && (
          <div
            key={`ens-dweller-${focused === 'dweller' ? speakPulseKey : 0}`}
            className={`relative w-[32%] md:w-auto flex flex-col items-center justify-start h-full pt-4 md:pt-8 transition-all duration-300 ${getEnsembleTone(
              'dweller'
            )} ${focused === 'dweller' && speakPulseKey > 0 ? 'fx-speak-bounce' : ''}`}
          >
            <img
              src={dwellerSrc}
              alt="ผู้ดูแลโบสถ์โอเดียน (Oedon Chapel Dweller)"
              referrerPolicy="no-referrer"
              className={`w-auto h-[145%] shrink-0 max-w-none max-h-none object-cover object-top crisp-pixel ${
                isCowering
                  ? 'drop-shadow-[0_0_20px_rgba(225,29,72,0.65)]'
                  : focused === 'dweller'
                  ? 'drop-shadow-[0_0_22px_rgba(251,191,36,0.45)] drop-shadow-[0_12px_24px_rgba(0,0,0,0.92)]'
                  : 'drop-shadow-[0_12px_22px_rgba(0,0,0,0.9)]'
              }`}
            />
          </div>
        )}

        {ariannaSrc && (
          <div
            key={`ens-arianna-${focused === 'arianna' ? speakPulseKey : 0}`}
            className={`relative w-[34%] md:w-auto flex flex-col items-center justify-start h-full pt-1 md:pt-2 transition-all duration-300 ${getEnsembleTone(
              'arianna'
            )} ${focused === 'arianna' && speakPulseKey > 0 ? 'fx-speak-bounce' : ''}`}
          >
            <img
              src={ariannaSrc}
              alt="อาเรียนน่า (Arianna)"
              referrerPolicy="no-referrer"
              className={`w-auto h-[150%] shrink-0 max-w-none max-h-none object-cover object-top crisp-pixel ${
                focused === 'arianna'
                  ? 'drop-shadow-[0_0_22px_rgba(251,113,133,0.48)] drop-shadow-[0_12px_24px_rgba(0,0,0,0.92)]'
                  : 'drop-shadow-[0_12px_22px_rgba(0,0,0,0.9)]'
              }`}
            />
          </div>
        )}

        {oedonRefugees.adellaPresent && adellaSrc && (
          <div
            key={`ens-adella-${focused === 'adella' ? speakPulseKey : 0}-${adellaPoseOverride}`}
            className={`relative w-[33%] md:w-auto flex flex-col items-center justify-start h-full pt-0 md:pt-1 transition-all duration-300 ${getEnsembleTone(
              'adella'
            )} ${
              (focused === 'adella' && speakPulseKey > 0) || isKnife ? 'fx-speak-bounce' : ''
            }`}
          >
            <img
              src={adellaSrc}
              alt="ซิสเตอร์อเดลลา (Sister Adella)"
              referrerPolicy="no-referrer"
              className={`w-auto h-[152%] shrink-0 max-w-none max-h-none object-cover object-top crisp-pixel ${
                isKnife
                  ? 'drop-shadow-[0_0_26px_rgba(225,29,72,0.85)]'
                  : focused === 'adella'
                  ? 'drop-shadow-[0_0_22px_rgba(226,232,240,0.42)] drop-shadow-[0_12px_24px_rgba(0,0,0,0.92)]'
                  : 'drop-shadow-[0_12px_22px_rgba(0,0,0,0.9)]'
              }`}
            />
          </div>
        )}

        {!dwellerSrc && !ariannaSrc && !adellaSrc && (
          <div className="text-xs font-mono text-zinc-400 animate-pulse mt-28">
            กำลังปรากฏร่างผู้ลี้ภัยในโบสถ์โอเดียน...
          </div>
        )}
        {renderForegroundAtmosphere()}
        {renderSlashOverlay()}
      </div>
    );
  }

  // 1. Eileen the Crow (165 cm)
  if (companion === 'eileen') {
    const eileenSrc = eileenSprites ? eileenSprites[eileenPoseOverride] : '';
    return (
      <div className="relative w-full h-full flex flex-col items-center justify-start pt-2 pointer-events-none select-none overflow-hidden">
        {eileenSrc ? (
          <div className="relative flex flex-col items-center justify-start h-full">
            <div
              key={`eileen-pulse-${speakPulseKey}`}
              className={`relative flex flex-col items-center justify-start h-full ${
                speakPulseKey > 0 ? 'fx-speak-bounce' : ''
              }`}
            >
              <img
                src={eileenSrc}
                alt="ไอลีน อีกาเฒ่า (Eileen the Crow · 165 ซม.)"
                referrerPolicy="no-referrer"
                className={`${eileenHeightClass} drop-shadow-[0_12px_24px_rgba(0,0,0,0.92)]`}
              />
            </div>
          </div>
        ) : (
          <div className="text-xs font-mono text-zinc-400 animate-pulse mt-28">
            กำลังปรากฏร่างไอลีน...
          </div>
        )}
        {renderForegroundAtmosphere()}
        {renderSlashOverlay()}
      </div>
    );
  }

  // 2. Alfred (185 cm — Polite Executioner or Blood-Soaked Gold Ardeo)
  if (companion === 'alfred') {
    const alfredSrc = alfredSprites ? alfredSprites[alfredPoseOverride] : '';
    const isArdeo = alfredPoseOverride === 'ardeo_ready' || alfredPoseOverride === 'ardeo_blood';
    return (
      <div className="relative w-full h-full flex flex-col items-center justify-start pt-2 pointer-events-none select-none overflow-hidden">
        {alfredSrc ? (
          <div className="relative flex flex-col items-center justify-start h-full">
            <div
              key={`alfred-pulse-${speakPulseKey}`}
              className={`relative flex flex-col items-center justify-start h-full ${
                speakPulseKey > 0 ? 'fx-speak-bounce' : ''
              }`}
            >
              <img
                src={alfredSrc}
                alt="อัลเฟรด (Alfred · 185 ซม.)"
                referrerPolicy="no-referrer"
                style={{
                  transform: 'scale(1)',
                  transformOrigin: 'top center',
                }}
                className={`${alfredHeightClass} ${
                  isArdeo
                    ? 'drop-shadow-[0_0_26px_rgba(220,38,38,0.65)]'
                    : 'drop-shadow-[0_12px_24px_rgba(0,0,0,0.92)]'
                }`}
              />
            </div>
          </div>
        ) : (
          <div className="text-xs font-mono text-zinc-400 animate-pulse mt-28">
            กำลังปรากฏร่างอัลเฟรด...
          </div>
        )}
        {renderForegroundAtmosphere()}
        {renderSlashOverlay()}
      </div>
    );
  }

  // 3. Valtr, Master of the League (188 cm — Towering tall frame)
  if (companion === 'valtr') {
    const valtrSrc = valtrSprites ? valtrSprites[valtrPoseOverride] : '';
    return (
      <div className="relative w-full h-full flex flex-col items-center justify-start pt-2 pointer-events-none select-none overflow-hidden">
        {valtrSrc ? (
          <div className="relative flex flex-col items-center justify-start h-full">
            <div
              key={`valtr-pulse-${speakPulseKey}`}
              className={`relative flex flex-col items-center justify-start h-full ${
                speakPulseKey > 0 ? 'fx-speak-bounce' : ''
              }`}
            >
              <img
                src={valtrSrc}
                alt="วอลเตอร์ จ้าวแห่งสมาพันธ์ (Valtr · 188 ซม.)"
                referrerPolicy="no-referrer"
                className={`${valtrHeightClass} drop-shadow-[0_12px_26px_rgba(0,0,0,0.94)]`}
              />
            </div>
          </div>
        ) : (
          <div className="text-xs font-mono text-zinc-400 animate-pulse mt-28">
            กำลังปรากฏร่างวอลเตอร์...
          </div>
        )}
        {renderForegroundAtmosphere()}
        {renderSlashOverlay()}
      </div>
    );
  }

  // 3.5. Queen Annalise, Queen of the Vilebloods (Seated perpetually on the Right Golden Throne)
  if (companion === 'annalise') {
    const annaliseSrc = annaliseSprites ? annaliseSprites[annalisePoseOverride] : '';
    const isWounded = annalisePoseOverride === 'wounded';
    return (
      <div className="relative w-full h-full flex flex-col items-center justify-start pt-2 pointer-events-none select-none overflow-hidden">
        <div
          key={`annalise-pulse-${speakPulseKey}`}
          className={`relative flex flex-col items-center justify-start h-full translate-x-[4%] md:translate-x-[9%] ${
            speakPulseKey > 0 ? 'fx-speak-bounce' : ''
          }`}
        >
          {annaliseSrc ? (
            <img
              src={annaliseSrc}
              alt="ราชินี Annalise แห่ง Vilebloods"
              referrerPolicy="no-referrer"
              className={`w-auto h-[145%] shrink-0 max-w-none max-h-none object-cover object-top crisp-pixel ${
                isWounded
                  ? 'drop-shadow-[0_0_28px_rgba(225,29,72,0.82)]'
                  : 'drop-shadow-[0_12px_26px_rgba(0,0,0,0.94)]'
              }`}
            />
          ) : (
            /* Ornate Regal Vileblood Throne Silhouette Fallback until 4-pose sheet is attached */
            <div className="relative flex flex-col items-center justify-center mt-[8dvh] sm:mt-[10dvh]">
              {isWounded && (
                <div className="absolute -inset-6 rounded-full bg-[radial-gradient(circle,rgba(190,18,60,0.52)_0%,transparent_72%)] blur-xl animate-pulse" />
              )}
              <svg
                viewBox="0 0 180 280"
                className={`w-40 sm:w-52 h-auto ${
                  isWounded
                    ? 'drop-shadow-[0_0_22px_rgba(225,29,72,0.85)]'
                    : 'drop-shadow-[0_12px_24px_rgba(0,0,0,0.95)]'
                }`}
              >
                {/* Silver Crowned Mask & Veil */}
                <path d="M90 18 L76 42 L104 42 Z" fill="#cbd5e1" stroke="#475569" strokeWidth="2" />
                <ellipse cx="90" cy="54" rx="16" ry="20" fill="#94a3b8" stroke="#1e293b" strokeWidth="2" />
                <path d="M78 48 L90 56 L102 48 L96 72 L84 72 Z" fill="#e2e8f0" opacity="0.85" />
                {/* High Collar & Crimson Vileblood Gown Seated on Right Throne */}
                <path d="M56 78 L90 66 L124 78 L116 118 L64 118 Z" fill="#4c0519" stroke="#fbbf24" strokeWidth="1.5" />
                <path d="M62 104 L118 104 L138 228 L42 228 Z" fill="#881337" stroke="#27060f" strokeWidth="2" />
                <path d="M76 106 L104 106 L112 226 L68 226 Z" fill="#be123c" opacity="0.72" />
                {/* Bound Chains / Pose Variations */}
                <path d="M60 144 Q90 158 120 144" fill="none" stroke="#94a3b8" strokeWidth="2.5" strokeDasharray="4 3" />
                {annalisePoseOverride === 'chalice' && (
                  <path d="M84 128 L96 128 L93 142 L87 142 Z" fill="#fbbf24" stroke="#fef08a" strokeWidth="1.2" />
                )}
                {annalisePoseOverride === 'beckon' && (
                  <path d="M114 116 L140 132" stroke="#e2e8f0" strokeWidth="3.5" strokeLinecap="round" />
                )}
                {isWounded && (
                  <>
                    <path d="M72 86 L108 164 M112 96 L68 182" stroke="#f43f5e" strokeWidth="4" strokeLinecap="round" opacity="0.9" />
                    <circle cx="88" cy="148" r="14" fill="#e11d48" opacity="0.6" />
                  </>
                )}
              </svg>
            </div>
          )}
        </div>
        {renderForegroundAtmosphere()}
        {renderSlashOverlay()}
      </div>
    );
  }

  // 3.6. Lady Maria of the Astral Clocktower (Seated / Standing Sheathed / Standing Dual Rakuyo)
  if (companion === 'maria') {
    const mariaSrc = mariaSprites ? mariaSprites[mariaPoseOverride] : '';
    const isRakuyo = mariaPoseOverride === 'rakuyo';
    const isSeated = mariaPoseOverride === 'seated';
    return (
      <div className="relative w-full h-full flex flex-col items-center justify-start pt-2 pointer-events-none select-none overflow-hidden">
        {mariaSrc ? (
          <div className="relative flex flex-col items-center justify-start h-full">
            <div
              key={`maria-pulse-${speakPulseKey}`}
              className={`relative flex flex-col items-center justify-start h-full ${
                speakPulseKey > 0 ? 'fx-speak-bounce' : ''
              }`}
            >
              <img
                src={mariaSrc}
                alt="Lady Maria of the Astral Clocktower"
                referrerPolicy="no-referrer"
                className={`${
                  isSeated
                    ? 'w-auto h-[145%] shrink-0 max-w-none max-h-none mt-1 md:mt-2 object-cover object-top crisp-pixel'
                    : balancedSpriteClass
                } ${
                  isRakuyo
                    ? 'drop-shadow-[0_0_28px_rgba(225,29,72,0.78)]'
                    : 'drop-shadow-[0_12px_26px_rgba(0,0,0,0.94)]'
                }`}
              />
            </div>
          </div>
        ) : (
          <div className="text-xs font-mono text-zinc-400 animate-pulse mt-28">
            กำลังปรากฏร่าง Lady Maria...
          </div>
        )}
        {renderForegroundAtmosphere()}
        {renderSlashOverlay()}
      </div>
    );
  }

  // 3.7. Oedon Chapel Dweller (Kneeling with Lantern / Cowering in Terror)
  if (companion === 'dweller') {
    const dwellerSrc = dwellerSprites ? dwellerSprites[dwellerPoseOverride] : '';
    const isCowering = dwellerPoseOverride === 'cower';
    return (
      <div className="relative w-full h-full flex flex-col items-center justify-start pt-2 pointer-events-none select-none overflow-hidden">
        {dwellerSrc ? (
          <div className="relative flex flex-col items-center justify-start h-full">
            <div
              key={`dweller-pulse-${speakPulseKey}`}
              className={`relative flex flex-col items-center justify-start h-full ${
                speakPulseKey > 0 ? 'fx-speak-bounce' : ''
              }`}
            >
              <img
                src={dwellerSrc}
                alt="ผู้ดูแลโบสถ์โอเดียน (Oedon Chapel Dweller)"
                referrerPolicy="no-referrer"
                className={`w-auto h-[145%] shrink-0 max-w-none max-h-none mt-2 md:mt-4 object-cover object-top crisp-pixel ${
                  isCowering
                    ? 'drop-shadow-[0_0_24px_rgba(225,29,72,0.62)]'
                    : 'drop-shadow-[0_12px_24px_rgba(0,0,0,0.92)]'
                }`}
              />
            </div>
          </div>
        ) : (
          <div className="text-xs font-mono text-zinc-400 animate-pulse mt-28">
            กำลังปรากฏร่างผู้ดูแลโบสถ์โอเดียน...
          </div>
        )}
        {renderForegroundAtmosphere()}
        {renderSlashOverlay()}
      </div>
    );
  }

  // 3.75. Arianna, Woman of Pleasure (Seated on Wooden Bench / Standing)
  if (companion === 'arianna') {
    const ariannaSrc = ariannaSprites ? ariannaSprites[ariannaPoseOverride] : '';
    const isSeated = ariannaPoseOverride === 'sit';
    return (
      <div className="relative w-full h-full flex flex-col items-center justify-start pt-2 pointer-events-none select-none overflow-hidden">
        {ariannaSrc ? (
          <div className="relative flex flex-col items-center justify-start h-full">
            <div
              key={`arianna-pulse-${speakPulseKey}`}
              className={`relative flex flex-col items-center justify-start h-full ${
                speakPulseKey > 0 ? 'fx-speak-bounce' : ''
              }`}
            >
              <img
                src={ariannaSrc}
                alt="อาเรียนน่า (Arianna)"
                referrerPolicy="no-referrer"
                className={`${
                  isSeated
                    ? 'w-auto h-[145%] shrink-0 max-w-none max-h-none mt-1 md:mt-2 object-cover object-top crisp-pixel'
                    : 'w-auto h-[150%] shrink-0 max-w-none max-h-none object-cover object-top crisp-pixel'
                } drop-shadow-[0_12px_26px_rgba(0,0,0,0.94)]`}
              />
            </div>
          </div>
        ) : (
          <div className="text-xs font-mono text-zinc-400 animate-pulse mt-28">
            กำลังปรากฏร่างอาเรียนน่า...
          </div>
        )}
        {renderForegroundAtmosphere()}
        {renderSlashOverlay()}
      </div>
    );
  }

  // 3.76. Sister Adella, Blood Saint of the Healing Church (Standing Prayerful / Lunging Bloody Knife)
  if (companion === 'adella') {
    const adellaSrc = adellaSprites ? adellaSprites[adellaPoseOverride] : '';
    const isKnife = adellaPoseOverride === 'knife';
    return (
      <div className="relative w-full h-full flex flex-col items-center justify-start pt-2 pointer-events-none select-none overflow-hidden">
        {adellaSrc ? (
          <div className="relative flex flex-col items-center justify-start h-full">
            <div
              key={`adella-pulse-${speakPulseKey}-${adellaPoseOverride}`}
              className={`relative flex flex-col items-center justify-start h-full ${
                speakPulseKey > 0 || isKnife ? 'fx-speak-bounce' : ''
              }`}
            >
              <img
                src={adellaSrc}
                alt="ซิสเตอร์อเดลลา (Sister Adella)"
                referrerPolicy="no-referrer"
                style={{
                  transform: isKnife ? 'scale(1.04)' : undefined,
                  transformOrigin: 'top center',
                }}
                className={`w-auto h-[152%] shrink-0 max-w-none max-h-none object-cover object-top crisp-pixel ${
                  isKnife
                    ? 'drop-shadow-[0_0_28px_rgba(225,29,72,0.88)]'
                    : 'drop-shadow-[0_12px_26px_rgba(0,0,0,0.94)]'
                }`}
              />
            </div>
          </div>
        ) : (
          <div className="text-xs font-mono text-zinc-400 animate-pulse mt-28">
            กำลังปรากฏร่างซิสเตอร์อเดลลา...
          </div>
        )}
        {renderForegroundAtmosphere()}
        {renderSlashOverlay()}
      </div>
    );
  }

  // 3.77. Iosefka (Real Gentle Physician / Imposter Choir Spy with Threaded Cane & Repeating Pistol)
  if (companion === 'iosefka') {
    const iosefkaSrc = iosefkaSprites ? iosefkaSprites[iosefkaPoseOverride] : '';
    const isImposter = iosefkaPoseOverride === 'imposter';
    return (
      <div className="relative w-full h-full flex flex-col items-center justify-start pt-2 pointer-events-none select-none overflow-hidden">
        {iosefkaSrc ? (
          <div className="relative flex flex-col items-center justify-start h-full">
            <div
              key={`iosefka-pulse-${speakPulseKey}-${iosefkaPoseOverride}`}
              className={`relative flex flex-col items-center justify-start h-full ${
                speakPulseKey > 0 ? 'fx-speak-bounce' : ''
              }`}
            >
              <img
                src={iosefkaSrc}
                alt={isImposter ? 'Iosefka (ตัวปลอม · The Choir)' : 'ไอโอเซฟกา (Iosefka)'}
                referrerPolicy="no-referrer"
                className={`w-auto h-[150%] shrink-0 max-w-none max-h-none object-cover object-top crisp-pixel ${
                  isImposter
                    ? 'drop-shadow-[0_0_26px_rgba(34,211,238,0.45)] drop-shadow-[0_12px_26px_rgba(0,0,0,0.95)]'
                    : 'drop-shadow-[0_12px_26px_rgba(0,0,0,0.94)]'
                }`}
              />
            </div>
          </div>
        ) : (
          <div className="text-xs font-mono text-zinc-400 animate-pulse mt-28">
            กำลังปรากฏร่าง Iosefka...
          </div>
        )}
        {renderForegroundAtmosphere()}
        {renderSlashOverlay()}
      </div>
    );
  }

  // 3.78. Choir Envoy (Stand / Threaded Cane / Rosmarinus / Dual / Threaded Cane Whip Form)
  if (companion === 'choir') {
    const choirSrc = choirSprites ? choirSprites[choirPoseOverride] : '';
    const isWhip = choirPoseOverride === 'whip';
    const isHighTension = isWhip || choirPoseOverride === 'dual';
    return (
      <div className="relative w-full h-full flex flex-col items-center justify-start pt-2 pointer-events-none select-none overflow-hidden">
        {choirSrc ? (
          <div className="relative flex flex-col items-center justify-start h-full">
            <div
              key={`choir-pulse-${speakPulseKey}-${choirPoseOverride}`}
              className={`relative flex flex-col items-center justify-start h-full ${
                speakPulseKey > 0 ? 'fx-speak-bounce' : ''
              }`}
            >
              <img
                src={choirSrc}
                alt="ผู้ส่งสารแห่ง The Choir"
                referrerPolicy="no-referrer"
                className={`w-auto ${
                  isWhip ? 'h-[140%]' : 'h-[150%]'
                } shrink-0 max-w-none max-h-none object-cover object-top crisp-pixel ${
                  isHighTension
                    ? 'drop-shadow-[0_0_24px_rgba(148,163,184,0.48)] drop-shadow-[0_12px_26px_rgba(0,0,0,0.95)]'
                    : 'drop-shadow-[0_0_18px_rgba(56,189,248,0.22)] drop-shadow-[0_12px_26px_rgba(0,0,0,0.94)]'
                }`}
              />
            </div>
          </div>
        ) : (
          <div className="text-xs font-mono text-zinc-400 animate-pulse mt-28">
            กำลังปรากฏร่างผู้ส่งสารแห่ง The Choir...
          </div>
        )}
        {renderForegroundAtmosphere()}
        {renderSlashOverlay()}
      </div>
    );
  }

  // 3.8. Throne Room Climax Face-Off: Bloody Crow (Chikage) VS Gold Ardeo Alfred (Logarius' Wheel)
  if (companion === 'crow_vs_alfred') {
    const clashCrowSrc = crowSprites?.dash || crowSprites?.chikage || crowSrc;
    const clashAlfredSrc = alfredSprites?.ardeo_blood || alfredSprites?.ardeo_ready || '';

    return (
      <div className="relative w-full h-full flex items-start justify-center gap-0 md:gap-6 px-1 md:px-2 pt-2 pointer-events-none select-none overflow-hidden">
        <div
          key={`climax-crow-${speakPulseKey}-${slashFx?.id || 0}`}
          className={`relative flex flex-col items-center justify-start h-full w-[47%] md:w-auto shrink-0 ${
            isClashImpulse ? 'fx-clash-lunge-left' : speakPulseKey > 0 ? 'fx-speak-bounce' : ''
          }`}
        >
          {clashCrowSrc && (
            <img
              src={clashCrowSrc}
              alt="อีกาโลหิตปกป้องบัลลังก์ราชินี"
              referrerPolicy="no-referrer"
              className="w-auto h-[150%] shrink-0 max-w-none max-h-none object-cover object-top crisp-pixel drop-shadow-[0_0_24px_rgba(225,29,72,0.82)]"
            />
          )}
        </div>

        <div className="mt-[18dvh] md:mt-[20dvh] flex flex-col items-center justify-center shrink-0 z-10">
          <div className="w-0.5 h-24 sm:h-36 bg-gradient-to-b from-amber-300 via-rose-500 to-red-700 opacity-95 animate-pulse shadow-[0_0_16px_rgba(244,63,94,0.95)]" />
        </div>

        <div
          key={`climax-alfred-${speakPulseKey}-${slashFx?.id || 0}`}
          className={`relative flex flex-col items-center justify-start h-full w-[47%] md:w-auto shrink-0 ${
            isClashImpulse ? 'fx-clash-lunge-right' : speakPulseKey > 0 ? 'fx-speak-bounce' : ''
          }`}
        >
          {clashAlfredSrc && (
            <img
              src={clashAlfredSrc}
              alt="อัลเฟรดสวมหมวก Gold Ardeo ควงกงล้อโลการิอุส"
              referrerPolicy="no-referrer"
              style={{
                transform: 'scaleX(-1)',
                transformOrigin: 'top center',
              }}
              className="w-auto h-[150%] shrink-0 max-w-none max-h-none object-cover object-top crisp-pixel drop-shadow-[0_0_26px_rgba(220,38,38,0.82)]"
            />
          )}
        </div>

        {renderForegroundAtmosphere()}
        {renderSlashOverlay()}
      </div>
    );
  }

  // 4. Dual Face-Off during 3-Way Jealousy Clash (equal towering 188-190cm height eye-to-eye)
  if (companion === 'clash') {
    const clashHunterSrc =
      hunterSprites?.yandere || hunterSprites?.guard || hunterBaseSrc;
    const clashCrowSrc =
      crowSprites?.chikage || crowSprites?.arrogant || crowSrc;

    return (
      <div className="relative w-full h-full flex items-start justify-center gap-0 md:gap-6 px-1 md:px-2 pt-2 pointer-events-none select-none overflow-hidden">
        <div
          key={`clash-h-${speakPulseKey}-${slashFx?.id || 0}`}
          className={`relative flex flex-col items-center justify-start h-full w-[47%] md:w-auto shrink-0 ${
            isClashImpulse ? 'fx-clash-lunge-left' : speakPulseKey > 0 ? 'fx-speak-bounce' : ''
          }`}
        >
          {clashHunterSrc && (
            <img
              src={clashHunterSrc}
              alt="นักล่าปริศนาปะทะอีกาโลหิต"
              referrerPolicy="no-referrer"
              className="w-auto h-[150%] shrink-0 max-w-none max-h-none object-cover object-top crisp-pixel drop-shadow-[0_0_24px_rgba(225,29,72,0.75)]"
            />
          )}
        </div>

        <div className="mt-[18dvh] md:mt-[22dvh] flex flex-col items-center justify-center shrink-0 z-10">
          <div className="w-0.5 h-20 md:h-36 bg-gradient-to-b from-transparent via-amber-400 to-rose-600 opacity-90 animate-pulse shadow-[0_0_14px_rgba(244,63,94,0.9)]" />
        </div>

        <div
          key={`clash-c-${speakPulseKey}-${slashFx?.id || 0}`}
          className={`relative flex flex-col items-center justify-start h-full w-[47%] md:w-auto shrink-0 ${
            isClashImpulse ? 'fx-clash-lunge-right' : speakPulseKey > 0 ? 'fx-speak-bounce' : ''
          }`}
        >
          {clashCrowSrc && (
            <img
              src={clashCrowSrc}
              alt="อีกาโลหิตแห่งเคนเฮิร์สต์"
              referrerPolicy="no-referrer"
              style={{
                transform: 'scaleX(-1)',
              }}
              className="w-auto h-[150%] shrink-0 max-w-none max-h-none object-cover object-top crisp-pixel drop-shadow-[0_0_24px_rgba(244,63,94,0.72)]"
            />
          )}
        </div>

        {renderForegroundAtmosphere()}
        {renderSlashOverlay()}
      </div>
    );
  }

  // 5. Bloody Crow Active Center Stage
  if (companion === 'crow') {
    return (
      <div className="relative w-full h-full flex flex-col items-center justify-start pt-2 pointer-events-none select-none overflow-hidden">
        {crowSrc ? (
          <div className="relative flex flex-col items-center justify-start h-full">
            {(isIntenseFourthWall || slashFx?.variant === 'crimson') && (
              <div className="absolute left-1/2 top-[34%] -translate-x-1/2 -translate-y-1/2 w-[360px] h-[440px] sm:w-[480px] sm:h-[540px] rounded-full bg-[radial-gradient(circle,rgba(0,0,0,0.72)_0%,rgba(69,10,20,0.28)_45%,transparent_72%)] blur-xl pointer-events-none" />
            )}

            {isCrowClimax && (
              <div className="absolute inset-0 pointer-events-none overflow-visible">
                <div className="absolute left-1/2 top-[34%] -translate-x-1/2 -translate-y-1/2 w-[320px] h-[320px] sm:w-[440px] sm:h-[440px] rounded-full bg-[radial-gradient(circle,rgba(153,27,27,0.34)_0%,rgba(0,0,0,0.45)_45%,transparent_72%)] blur-xl animate-pulse" />
                {CLIMAX_EMBERS.map((e, idx) => (
                  <span
                    key={idx}
                    style={
                      {
                        left: e.left,
                        bottom: e.bottom,
                        width: `${e.size}px`,
                        height: `${e.size}px`,
                        '--ember-x': e.x,
                        animation: `climaxBladeEmber ${e.duration}s ease-out ${e.delay}s infinite`,
                      } as React.CSSProperties
                    }
                    className="absolute block rounded-full bg-rose-400 shadow-[0_0_10px_rgba(244,63,94,0.95)]"
                  />
                ))}
              </div>
            )}

            <div
              key={`crow-pulse-${speakPulseKey}`}
              className={`relative flex flex-col items-center justify-start h-full ${
                speakPulseKey > 0 ? 'fx-speak-bounce' : ''
              }`}
            >
              <img
                src={crowSrc}
                alt="อีกาโลหิตแห่งเคนเฮิร์สต์ (Bloody Crow of Cainhurst)"
                referrerPolicy="no-referrer"
                style={{
                  filter: isCrowClimax ? 'contrast(1.06) saturate(1.12)' : undefined,
                }}
                className={`${balancedSpriteClass} ${crowGlow}`}
              />
            </div>
          </div>
        ) : (
          <div className="text-xs font-mono text-zinc-400 animate-pulse mt-28">
            กำลังอัญเชิญเงาร่างอีกาโลหิต...
          </div>
        )}
        {renderForegroundAtmosphere()}
        {renderSlashOverlay()}
      </div>
    );
  }

  // 6. Default: Male Hunter Active Center Stage
  if (!isHunterPresent && !fourthWallDirectGaze) {
    return (
      <div className="relative w-full h-full flex flex-col items-center justify-center text-center space-y-2 opacity-75 p-4 pb-4 md:pb-48">
        <div className="px-4 py-3 border border-zinc-700/60 rounded-lg bg-zinc-950/75 backdrop-blur-sm">
          <p className="text-xs sm:text-sm text-zinc-300 font-serif tracking-wide">
            ห้องขังว่างเปล่า... นักล่าออกไปกวาดล้างอสูรในยาร์แธม
          </p>
        </div>
        {renderForegroundAtmosphere()}
        {renderSlashOverlay()}
      </div>
    );
  }

  const closeScale = fourthWallDirectGaze ? 1.04 : 1;

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-start pt-2 pointer-events-none select-none overflow-hidden">
      {hunterBaseSrc ? (
        <div
          className="relative flex flex-col items-center justify-start h-full"
          style={{
            transformOrigin: '50% 24%',
            transform: closeScale > 1 ? `scale(${closeScale})` : undefined,
          }}
        >
          {(isIntenseFourthWall || slashFx?.variant === 'crimson') && (
            <div className="absolute left-1/2 top-[34%] -translate-x-1/2 -translate-y-1/2 w-[360px] h-[440px] sm:w-[480px] sm:h-[540px] rounded-full bg-[radial-gradient(circle,rgba(0,0,0,0.78)_0%,rgba(69,10,20,0.3)_46%,transparent_74%)] blur-xl pointer-events-none" />
          )}
          <div
            key={`hunter-pulse-${speakPulseKey}`}
            className={`relative flex flex-col items-center justify-start h-full ${
              speakPulseKey > 0 ? 'fx-speak-bounce' : ''
            }`}
          >
            <img
              src={hunterBlinkOverlaySrc}
              alt="นักล่าปริศนา (Male Hunter)"
              referrerPolicy="no-referrer"
              style={{
                filter: fourthWallDirectGaze
                  ? 'contrast(1.12) brightness(0.92)'
                  : slashFx?.variant === 'crimson'
                  ? 'contrast(1.08) brightness(0.88)'
                  : undefined,
              }}
              className={`${balancedSpriteClass} ${hunterGlow}`}
            />
          </div>
        </div>
      ) : (
        <div className="text-xs font-mono text-zinc-400 animate-pulse mt-28">
          กำลังเตรียมภาพพิกเซลนักล่า...
        </div>
      )}
      {renderForegroundAtmosphere()}
      {renderSlashOverlay()}
    </div>
  );
}

