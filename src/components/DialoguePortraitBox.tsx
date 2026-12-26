import React, { useEffect, useId, useState } from 'react';
import {
  AdellaPortraitEmotion,
  AdellaPose,
  AlfredPortraitEmotion,
  AlfredPose,
  AnnalisePortraitEmotion,
  AnnalisePose,
  AriannaPortraitEmotion,
  AriannaPose,
  ChoirPose,
  ChoirPortraitEmotion,
  CompanionId,
  CrowPose,
  CrowPortraitEmotion,
  DwellerPortraitEmotion,
  DwellerPose,
  EileenPortraitEmotion,
  EileenPose,
  GameStats,
  HunterPose,
  HunterPortraitEmotion,
  IosefkaPose,
  IosefkaPortraitEmotion,
  MariaPortraitEmotion,
  MariaPose,
  ValtrPortraitEmotion,
  ValtrPose,
} from '../types/game';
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
  resolveHunterPortraitEmotion,
  resolveCrowPortraitEmotion,
  resolveEileenPortraitEmotion,
  resolveAlfredPortraitEmotion,
  resolveValtrPortraitEmotion,
  resolveAnnalisePortraitEmotion,
  resolveMariaPortraitEmotion,
  resolveDwellerPortraitEmotion,
  resolveAriannaPortraitEmotion,
  resolveAdellaPortraitEmotion,
  resolveIosefkaPortraitEmotion,
  resolveChoirPortraitEmotion,
  isChoirInfatuated,
} from '../utils/spriteProcessor';
import {
  GREAT_ONE_ASSETS,
  detectGreatOneFromSpeakerOrText,
} from '../utils/greatOnesAssets';

interface DialoguePortraitBoxProps {
  speaker: string;
  text: string;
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
  isAlfredGoldArdeo?: boolean;
  stats: GameStats;
  fourthWallDirectGaze: boolean;
  speakPulseKey: number;
  hide?: boolean;
  hunterEmotionOverride?: HunterPortraitEmotion;
  crowEmotionOverride?: CrowPortraitEmotion;
  alfredEmotionOverride?: AlfredPortraitEmotion;
  annaliseEmotionOverride?: AnnalisePortraitEmotion;
  mariaEmotionOverride?: MariaPortraitEmotion;
  dwellerEmotionOverride?: DwellerPortraitEmotion;
  ariannaEmotionOverride?: AriannaPortraitEmotion;
  adellaEmotionOverride?: AdellaPortraitEmotion;
  iosefkaEmotionOverride?: IosefkaPortraitEmotion;
  choirEmotionOverride?: ChoirPortraitEmotion;
}

export type PortraitLayoutMode = 'none' | 'single' | 'dual';

export function getDialoguePortraitLayoutMode({
  speaker,
  text,
  companion,
  stats,
  hide = false,
}: {
  speaker: string;
  text: string;
  companion: CompanionId;
  stats: Pick<GameStats, 'dwellerDeceased' | 'isHunterPresent'>;
  hide?: boolean;
}): PortraitLayoutMode {
  if (hide) return 'none';

  const isReadingNoteOrRecord =
    speaker.includes('เศษกระดาษ') ||
    speaker.includes('สาส์นลับ') ||
    speaker.includes('บันทึก') ||
    text.includes('ห้องขังว่างเปล่า');
  if (isReadingNoteOrRecord) return 'single';

  if (detectGreatOneFromSpeakerOrText(speaker, text)) return 'single';

  const isAnnaliseSpeaking =
    speaker.includes('แอนนาลีส') || speaker.includes('Annalise') || companion === 'annalise';
  const isMariaSpeaking =
    speaker.includes('Maria') || speaker.includes('มาเรีย') || companion === 'maria';
  const isDwellerSpeaking =
    !stats.dwellerDeceased &&
    (speaker.includes('Oedon Chapel Dweller') ||
      speaker.includes('ผู้ดูแลโบสถ์') ||
      companion === 'dweller');
  const isEileenSpeaking =
    speaker.includes('ไอลีน') || speaker.includes('Eileen') || companion === 'eileen';
  const isAlfredSpeaking =
    speaker.includes('อัลเฟรด') ||
    speaker.includes('Alfred') ||
    companion === 'alfred' ||
    companion === 'crow_vs_alfred';
  const isValtrSpeaking =
    speaker.includes('วอลเตอร์') || speaker.includes('Valtr') || companion === 'valtr';
  const isHunterSpeaking = speaker.includes('นักล่า');
  const isCrowSpeaking =
    speaker.includes('อีกาโลหิต') ||
    (speaker.includes('อีกา') && !isEileenSpeaking) ||
    companion === 'crow_vs_alfred';
  const isAriannaSpeaking =
    speaker.includes('อาเรียนน่า') ||
    speaker.includes('Arianna') ||
    (companion === 'arianna' && !isHunterSpeaking && !isCrowSpeaking);
  const isAdellaSpeaking =
    speaker.includes('อเดลลา') ||
    speaker.includes('Adella') ||
    (companion === 'adella' && !isHunterSpeaking && !isCrowSpeaking);
  const isIosefkaSpeaking =
    speaker.includes('Iosefka') ||
    speaker.includes('ไอโอเซฟกา') ||
    (companion === 'iosefka' &&
      !isHunterSpeaking &&
      !isCrowSpeaking &&
      !speaker.includes('ผู้บรรยาย'));
  const isChoirSpeaking =
    !isIosefkaSpeaking &&
    !isHunterSpeaking &&
    !isCrowSpeaking &&
    !isEileenSpeaking &&
    !isAlfredSpeaking &&
    !isValtrSpeaking &&
    !isAnnaliseSpeaking &&
    !isMariaSpeaking &&
    !isDwellerSpeaking &&
    !isAriannaSpeaking &&
    !isAdellaSpeaking &&
    (speaker.includes('ผู้ส่งสารแห่ง The Choir') ||
      speaker.includes('ผู้ส่งสาร') ||
      (speaker.includes('The Choir') && !speaker.includes('ผู้บรรยาย')) ||
      (companion === 'choir' && !speaker.includes('ผู้บรรยาย')));

  if (
    isHunterSpeaking &&
    !isCrowSpeaking &&
    companion === 'hunter' &&
    !stats.isHunterPresent
  ) {
    return 'none';
  }

  if (
    !isHunterSpeaking &&
    !isCrowSpeaking &&
    !isEileenSpeaking &&
    !isAlfredSpeaking &&
    !isValtrSpeaking &&
    !isAnnaliseSpeaking &&
    !isMariaSpeaking &&
    !isDwellerSpeaking &&
    !isAriannaSpeaking &&
    !isAdellaSpeaking &&
    !isIosefkaSpeaking &&
    !isChoirSpeaking
  ) {
    return 'none';
  }

  return (isHunterSpeaking && isCrowSpeaking) || companion === 'crow_vs_alfred' ? 'dual' : 'single';
}

export type GothicFrameMood = 'iron' | 'crimson' | 'cosmic' | 'abyssal';

function resolveFrameEldritchMood({
  isCrimsonEmotion,
  stats,
  fourthWallDirectGaze,
  isGreatOne = false,
  isIosefkaObsession = false,
  isHunterActive = false,
  isCrowActive = false,
}: {
  isCrimsonEmotion: boolean;
  stats: GameStats;
  fourthWallDirectGaze: boolean;
  isGreatOne?: boolean;
  isIosefkaObsession?: boolean;
  isHunterActive?: boolean;
  isCrowActive?: boolean;
}): GothicFrameMood {
  const hasCrimsonTrigger =
    isCrimsonEmotion ||
    stats.isBloodMoon ||
    (isHunterActive && (stats.yandereActive || stats.obsession >= 55 || stats.toxic >= 60)) ||
    (isCrowActive && (stats.crowObsession >= 55 || stats.crowCurse >= 60));

  const hasCosmicTrigger =
    stats.insight >= 40 ||
    fourthWallDirectGaze ||
    isGreatOne ||
    isIosefkaObsession ||
    (isHunterActive && stats.hunterAwareness >= 60) ||
    (isCrowActive && stats.crowAwareness >= 60);

  if (hasCrimsonTrigger && hasCosmicTrigger) return 'abyssal';
  if (hasCrimsonTrigger) return 'crimson';
  if (hasCosmicTrigger) return 'cosmic';
  return 'iron';
}

interface GothicPortraitFrameProps {
  mood: GothicFrameMood;
  compact?: boolean;
  children: React.ReactNode;
}

function GothicPortraitFrame({
  mood,
  compact = false,
  children,
}: GothicPortraitFrameProps) {
  const uid = useId().replace(/:/g, '');
  const archClipId = `gothic-arch-clip-${uid}`;
  const ironGradId = `victorian-iron-${uid}`;
  const brassGradId = `aged-brass-${uid}`;
  const glowGradId = `eldritch-glow-${uid}`;

  const sizeClass = compact
    ? 'w-[104px] h-[126px] sm:w-[136px] sm:h-[164px] md:w-[162px] md:h-[194px]'
    : 'w-[124px] h-[148px] sm:w-[160px] sm:h-[190px] md:w-[190px] md:h-[226px] lg:w-[210px] lg:h-[250px]';

  const outerShadowClass =
    mood === 'abyssal'
      ? 'drop-shadow-[0_10px_22px_rgba(0,0,0,0.96)] drop-shadow-[0_0_16px_rgba(190,18,60,0.62)] drop-shadow-[0_0_14px_rgba(126,34,206,0.58)]'
      : mood === 'crimson'
        ? 'drop-shadow-[0_10px_22px_rgba(0,0,0,0.96)] drop-shadow-[0_0_15px_rgba(190,18,60,0.58)]'
        : mood === 'cosmic'
          ? 'drop-shadow-[0_10px_22px_rgba(0,0,0,0.96)] drop-shadow-[0_0_15px_rgba(139,92,246,0.52)]'
          : 'drop-shadow-[0_10px_22px_rgba(0,0,0,0.94)]';

  const runeStroke =
    mood === 'abyssal'
      ? '#e879f9'
      : mood === 'crimson'
        ? '#fb7185'
        : mood === 'cosmic'
          ? '#c084fc'
          : '#a89068';

  const eyeIrisColor =
    mood === 'abyssal'
      ? '#f43f5e'
      : mood === 'crimson'
        ? '#e11d48'
        : mood === 'cosmic'
          ? '#a855f7'
          : '#64748b';

  const brassTrimOpacity = mood === 'iron' ? 0.85 : 0.95;

  return (
    <div className={`relative select-none pointer-events-none flex items-end justify-center ${sizeClass} ${outerShadowClass}`}>
      {/* Hidden normalized clipPath definition so Dark Yharnam Fog & portrait fit exact Gothic lancet arch */}
      <svg className="absolute w-0 h-0 overflow-hidden" aria-hidden="true">
        <defs>
          <clipPath id={archClipId} clipPathUnits="objectBoundingBox">
            <path d="M 0.045,0.995 L 0.045,0.38 C 0.045,0.165 0.225,0.065 0.5,0.022 C 0.775,0.065 0.955,0.165 0.955,0.38 L 0.955,0.995 Z" />
          </clipPath>
        </defs>
      </svg>

      {/* Clipped Gothic Reliquary Chamber */}
      <div
        className="absolute inset-0 overflow-hidden"
        style={{ clipPath: `url(#${archClipId})` }}
      >
        {/* Base dark cathedral stone interior */}
        <div
          className="absolute inset-0"
          style={{
            background:
              mood === 'abyssal'
                ? 'linear-gradient(180deg, #0b0611 0%, #170a18 52%, #07050a 100%)'
                : mood === 'crimson'
                  ? 'linear-gradient(180deg, #100609 0%, #1c0b10 52%, #080507 100%)'
                  : mood === 'cosmic'
                    ? 'linear-gradient(180deg, #080712 0%, #130e24 52%, #06060b 100%)'
                    : 'linear-gradient(180deg, #090b10 0%, #141720 52%, #08090d 100%)',
          }}
        />

        {/* Character rim backlight so dark coats pop cleanly against the fog */}
        <div
          className="absolute inset-0"
          style={{
            background:
              mood === 'abyssal'
                ? 'radial-gradient(ellipse 74% 62% at 50% 48%, rgba(168,85,247,0.22) 0%, rgba(190,18,60,0.18) 44%, transparent 78%)'
                : mood === 'crimson'
                  ? 'radial-gradient(ellipse 74% 62% at 50% 48%, rgba(225,29,72,0.24) 0%, rgba(127,29,29,0.14) 48%, transparent 78%)'
                  : mood === 'cosmic'
                    ? 'radial-gradient(ellipse 74% 62% at 50% 48%, rgba(168,85,247,0.25) 0%, rgba(76,29,149,0.16) 48%, transparent 78%)'
                    : 'radial-gradient(ellipse 72% 60% at 50% 48%, rgba(148,163,184,0.20) 0%, rgba(71,85,105,0.10) 50%, transparent 78%)',
          }}
        />

        {/* Dark Yharnam Fog drifting gently behind the sprite */}
        <div
          className="fx-yharnam-fog absolute -inset-3"
          style={{
            background:
              mood === 'abyssal'
                ? 'radial-gradient(circle at 30% 35%, rgba(190,18,60,0.26), transparent 55%), radial-gradient(circle at 72% 58%, rgba(147,51,234,0.26), transparent 56%), radial-gradient(ellipse at 50% 88%, rgba(12,6,18,0.85), transparent 62%)'
                : mood === 'crimson'
                  ? 'radial-gradient(circle at 32% 38%, rgba(190,18,60,0.26), transparent 56%), radial-gradient(circle at 70% 62%, rgba(153,27,27,0.22), transparent 54%), radial-gradient(ellipse at 50% 88%, rgba(10,5,7,0.85), transparent 62%)'
                  : mood === 'cosmic'
                    ? 'radial-gradient(circle at 32% 36%, rgba(139,92,246,0.26), transparent 56%), radial-gradient(circle at 68% 60%, rgba(91,33,182,0.24), transparent 56%), radial-gradient(ellipse at 50% 88%, rgba(7,6,14,0.85), transparent 62%)'
                    : 'radial-gradient(circle at 30% 36%, rgba(148,163,184,0.18), transparent 56%), radial-gradient(circle at 70% 62%, rgba(100,116,139,0.16), transparent 54%), radial-gradient(ellipse at 50% 88%, rgba(8,9,13,0.84), transparent 62%)',
          }}
        />

        {/* Ominous Lovecraftian interior corner shadow vignette */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            boxShadow:
              mood === 'abyssal'
                ? 'inset 0 0 26px rgba(0,0,0,0.96), inset 0 0 18px rgba(159,18,57,0.45)'
                : mood === 'crimson'
                  ? 'inset 0 0 26px rgba(0,0,0,0.96), inset 0 0 16px rgba(190,18,60,0.42)'
                  : mood === 'cosmic'
                    ? 'inset 0 0 26px rgba(0,0,0,0.96), inset 0 0 16px rgba(126,34,206,0.42)'
                    : 'inset 0 0 24px rgba(0,0,0,0.92)',
          }}
        />

        {/* Active Portrait / Relic Layer: anchored flush to bottom sill */}
        <div className="relative z-10 w-full h-full flex items-end justify-center p-0 overflow-hidden">
          {children}
        </div>

        {/* Subtle lower edge mist so bust base blends cleanly with the bottom wrought-iron sill */}
        <div className="absolute inset-x-0 bottom-0 h-3.5 z-20 pointer-events-none bg-gradient-to-t from-[#09090d]/85 via-[#09090d]/30 to-transparent" />
      </div>

      {/* Victorian Wrought-Iron, Aged Brass, Briar Thorns & Eldritch Rune Arch Frame Overlay */}
      <svg
        viewBox="0 0 220 280"
        className="relative z-30 w-full h-full pointer-events-none overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={ironGradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6b707d" />
            <stop offset="28%" stopColor="#353844" />
            <stop offset="55%" stopColor="#7a8090" />
            <stop offset="82%" stopColor="#262831" />
            <stop offset="100%" stopColor="#525665" />
          </linearGradient>
          <linearGradient id={brassGradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#d1ac68" />
            <stop offset="45%" stopColor="#8b6b38" />
            <stop offset="100%" stopColor="#574120" />
          </linearGradient>
          <linearGradient id={glowGradId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop
              offset="0%"
              stopColor={
                mood === 'abyssal'
                  ? '#e879f9'
                  : mood === 'crimson'
                    ? '#f43f5e'
                    : mood === 'cosmic'
                      ? '#a855f7'
                      : '#64748b'
              }
              stopOpacity={mood === 'iron' ? 0.25 : 0.72}
            />
            <stop
              offset="100%"
              stopColor={
                mood === 'abyssal'
                  ? '#be123c'
                  : mood === 'crimson'
                    ? '#881337'
                    : mood === 'cosmic'
                      ? '#581c87'
                      : '#334155'
              }
              stopOpacity={mood === 'iron' ? 0.2 : 0.65}
            />
          </linearGradient>
        </defs>

        {/* Dynamic Eldritch Rim Glow along the Gothic Arch */}
        {mood !== 'iron' && (
          <path
            d="M 10,276 L 10,106 C 10,46 50,18 110,6 C 170,18 210,46 210,106 L 210,276 Z"
            fill="none"
            stroke={`url(#${glowGradId})`}
            strokeWidth="8"
            className="fx-eldritch-aura"
          />
        )}

        {/* Ominous Corner Lovecraftian Tendril Silhouettes when Insight/Crimson/Abyssal active */}
        {mood !== 'iron' && (
          <g
            fill="none"
            stroke={mood === 'cosmic' ? '#4c1d95' : mood === 'abyssal' ? '#701a75' : '#7f1d1d'}
            strokeOpacity="0.58"
            strokeLinecap="round"
          >
            <path d="M 14,114 Q 26,96 20,76 Q 32,68 38,54" strokeWidth="1.6" />
            <path d="M 206,114 Q 194,96 200,76 Q 188,68 182,54" strokeWidth="1.6" />
            <path d="M 14,218 Q 25,204 20,188" strokeWidth="1.3" />
            <path d="M 206,218 Q 195,204 200,188" strokeWidth="1.3" />
          </g>
        )}

        {/* Outer Victorian Wrought-Iron Lancet Arch */}
        <path
          d="M 10,276 L 10,106 C 10,46 50,18 110,6 C 170,18 210,46 210,106 L 210,276 Z"
          fill="none"
          stroke={`url(#${ironGradId})`}
          strokeWidth="6.5"
          strokeLinejoin="round"
        />

        {/* Inner Aged Brass Bevel Rim */}
        <path
          d="M 15.5,272 L 15.5,107 C 15.5,50 53,23.5 110,11.5 C 167,23.5 204.5,50 204.5,107 L 204.5,272"
          fill="none"
          stroke={`url(#${brassGradId})`}
          strokeOpacity={brassTrimOpacity}
          strokeWidth="1.6"
        />

        {/* Gothic Cathedral Lancet Tracery Cusps under the upper arch */}
        <path
          d="M 16,96 C 34,82 42,60 44,44 M 204,96 C 186,82 178,60 176,44"
          fill="none"
          stroke={`url(#${ironGradId})`}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M 44,44 Q 77,32 110,14 Q 143,32 176,44"
          fill="none"
          stroke={`url(#${brassGradId})`}
          strokeOpacity="0.65"
          strokeWidth="1.15"
        />

        {/* Thorny Briar Vines climbing left & right iron columns into the arch */}
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Left Briar Vine */}
          <path
            d="M 10,258 C 4,232 16,204 9,174 C 3,146 15,120 11,94 C 13,66 36,38 66,22"
            stroke="#2a2d37"
            strokeWidth="2.2"
          />
          <path
            d="M 9,238 L 2,231 M 14,212 L 22,206 M 7,184 L 1,176 M 13,156 L 21,150 M 9,126 L 2,118 M 18,88 L 10,80 M 35,54 L 28,45 M 58,31 L 52,21"
            stroke={`url(#${brassGradId})`}
            strokeWidth="1.4"
          />
          {/* Right Briar Vine */}
          <path
            d="M 210,258 C 216,232 204,204 211,174 C 217,146 205,120 209,94 C 207,66 184,38 154,22"
            stroke="#2a2d37"
            strokeWidth="2.2"
          />
          <path
            d="M 211,238 L 218,231 M 206,212 L 198,206 M 213,184 L 219,176 M 207,156 L 199,150 M 211,126 L 218,118 M 202,88 L 210,80 M 185,54 L 192,45 M 162,31 L 168,21"
            stroke={`url(#${brassGradId})`}
            strokeWidth="1.4"
          />
        </g>

        {/* Lovecraftian Caryll-Inspired Runes etched on side iron pillar plaques */}
        <g
          fill="none"
          stroke={runeStroke}
          strokeWidth="1.3"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={mood === 'iron' ? 0.72 : 0.96}
        >
          {/* Left Pillar Rune (Hunter / Oedon style vertical sigil) */}
          <rect x="4" y="138" width="12" height="32" rx="1.5" fill="#111218" stroke={`url(#${brassGradId})`} strokeWidth="1" />
          <path d="M 10,143 L 10,165 M 6,148 L 10,152 L 14,148 M 7,158 L 13,158" />

          {/* Right Pillar Rune (Moon / Cosmic Fork sigil) */}
          <rect x="204" y="138" width="12" height="32" rx="1.5" fill="#111218" stroke={`url(#${brassGradId})`} strokeWidth="1" />
          <path d="M 210,143 L 210,165 M 206,147 L 210,153 L 214,147 M 207,160 L 210,156 L 213,160" />

          {/* Lower Corner Medallion Runes */}
          <circle cx="13" cy="264" r="6" fill="#121319" stroke={`url(#${brassGradId})`} strokeWidth="1.2" />
          <path d="M 13,260 L 13,268 M 10,264 L 16,264" strokeWidth="1" />

          <circle cx="207" cy="264" r="6" fill="#121319" stroke={`url(#${brassGradId})`} strokeWidth="1.2" />
          <path d="M 207,260 L 207,268 M 204,264 L 210,264" strokeWidth="1" />
        </g>

        {/* Twin Upper Spandrel All-Seeing Eyes */}
        <g opacity={mood === 'iron' ? 0.65 : 0.95}>
          {/* Left Corner Eye */}
          <path
            d="M 20,56 Q 31,48 42,56 Q 31,64 20,56 Z"
            fill="#0d0e14"
            stroke={`url(#${brassGradId})`}
            strokeWidth="1.2"
          />
          <circle cx="31" cy="56" r="2.7" fill={eyeIrisColor} />
          <circle cx="31" cy="56" r="1.1" fill="#09090d" />

          {/* Right Corner Eye */}
          <path
            d="M 178,56 Q 189,48 200,56 Q 189,64 178,56 Z"
            fill="#0d0e14"
            stroke={`url(#${brassGradId})`}
            strokeWidth="1.2"
          />
          <circle cx="189" cy="56" r="2.7" fill={eyeIrisColor} />
          <circle cx="189" cy="56" r="1.1" fill="#09090d" />
        </g>

        {/* Gothic Apex Crown Finial & Great One Eye Sigil */}
        <g>
          <path
            d="M 110,-6 L 122,9 L 110,24 L 98,9 Z"
            fill="#14151c"
            stroke={`url(#${ironGradId})`}
            strokeWidth="2.2"
          />
          <path
            d="M 110,-2 L 118,9 L 110,20 L 102,9 Z"
            fill="none"
            stroke={`url(#${brassGradId})`}
            strokeWidth="1.1"
          />
          {/* Great One Eye at Apex */}
          <path
            d="M 103,9 Q 110,3 117,9 Q 110,15 103,9 Z"
            fill="#09090d"
            stroke={runeStroke}
            strokeWidth="1"
          />
          <circle cx="110" cy="9" r="2.4" fill={eyeIrisColor} />
          <circle cx="110" cy="9" r="0.9" fill="#050508" />
        </g>

        {/* Bottom Wrought-Iron & Brass Sill Bar flush with the dialogue box */}
        <rect
          x="7"
          y="273"
          width="206"
          height="5.5"
          rx="1.5"
          fill={`url(#${ironGradId})`}
          stroke={`url(#${brassGradId})`}
          strokeWidth="0.9"
        />
      </svg>
    </div>
  );
}

interface PortraitCardProps {
  src: string;
  alt: string;
  mood: GothicFrameMood;
  compact?: boolean;
  smoothPortrait?: boolean;
  portraitScale?: number;
  bottomOverlapPx?: number;
}

function PortraitCard({
  src,
  alt,
  mood,
  compact = false,
  smoothPortrait = false,
  portraitScale = 1.24,
  bottomOverlapPx = 2,
}: PortraitCardProps) {
  if (!src) return null;

  const isCrimsonAura = mood === 'crimson' || mood === 'abyssal';
  const isCosmicAura = mood === 'cosmic';

  return (
    <GothicPortraitFrame mood={mood} compact={compact}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        style={{
          transform: `translateY(${bottomOverlapPx}px) scale(${portraitScale})`,
          transformOrigin: 'bottom center',
        }}
        className={`w-full h-full max-w-none object-contain object-bottom transition-none crisp-pixel ${
          isCrimsonAura
            ? 'drop-shadow-[0_6px_14px_rgba(0,0,0,0.95)] drop-shadow-[0_0_12px_rgba(225,29,72,0.42)]'
            : isCosmicAura
              ? 'drop-shadow-[0_6px_14px_rgba(0,0,0,0.95)] drop-shadow-[0_0_12px_rgba(168,85,247,0.38)]'
              : 'drop-shadow-[0_6px_16px_rgba(0,0,0,0.92)]'
        }`}
      />
    </GothicPortraitFrame>
  );
}

export function DialoguePortraitBox({
  speaker,
  text,
  companion,
  hunterPose,
  crowPoseOverride,
  eileenPoseOverride,
  alfredPoseOverride,
  valtrPoseOverride,
  annalisePoseOverride,
  mariaPoseOverride,
  dwellerPoseOverride,
  ariannaPoseOverride,
  adellaPoseOverride,
  iosefkaPoseOverride,
  choirPoseOverride,
  isAlfredGoldArdeo = false,
  stats,
  fourthWallDirectGaze,
  hide = false,
  hunterEmotionOverride,
  crowEmotionOverride,
  alfredEmotionOverride,
  annaliseEmotionOverride,
  mariaEmotionOverride,
  dwellerEmotionOverride,
  ariannaEmotionOverride,
  adellaEmotionOverride,
  iosefkaEmotionOverride,
  choirEmotionOverride,
}: DialoguePortraitBoxProps) {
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

  if (hide) return null;

  const isReadingNoteOrRecord =
    speaker.includes('เศษกระดาษ') ||
    speaker.includes('สาส์นลับ') ||
    speaker.includes('บันทึก') ||
    text.includes('ห้องขังว่างเปล่า');

  if (isReadingNoteOrRecord) {
    const isEmptyCell = text.includes('ห้องขังว่างเปล่า') && !speaker.includes('กระดาษ') && !speaker.includes('สาส์น');
    const noteMood = resolveFrameEldritchMood({
      isCrimsonEmotion: false,
      stats,
      fourthWallDirectGaze,
    });
    return (
      <div
        className="flex items-end gap-2 pointer-events-none select-none"
        aria-hidden="true"
      >
        <GothicPortraitFrame mood={noteMood} compact>
          {isEmptyCell ? (
            <svg viewBox="0 0 80 80" className="w-16 h-16 sm:w-24 sm:h-24 opacity-80 drop-shadow-[0_6px_14px_rgba(0,0,0,0.95)]">
              <line x1="20" y1="12" x2="20" y2="68" stroke="#71717a" strokeWidth="3" />
              <line x1="40" y1="12" x2="40" y2="68" stroke="#52525b" strokeWidth="3" />
              <line x1="60" y1="12" x2="60" y2="68" stroke="#71717a" strokeWidth="3" />
              <rect x="12" y="28" width="56" height="4" fill="#3f3f46" />
              <rect x="12" y="48" width="56" height="4" fill="#3f3f46" />
            </svg>
          ) : (
            <svg viewBox="0 0 80 80" className="w-16 h-16 sm:w-24 sm:h-24 drop-shadow-[0_6px_16px_rgba(0,0,0,0.95)]">
              <path
                d="M20 14 L54 14 L62 24 L62 66 L20 66 Z"
                fill="#d6c5a3"
                fillOpacity="0.92"
                stroke="#574734"
                strokeWidth="2.5"
              />
              <path d="M54 14 L54 24 L62 24" fill="#9c8968" stroke="#574734" strokeWidth="1.5" />
              <line x1="28" y1="32" x2="52" y2="32" stroke="#3f3021" strokeWidth="2" strokeLinecap="round" />
              <line x1="28" y1="41" x2="54" y2="41" stroke="#3f3021" strokeWidth="2" strokeLinecap="round" />
              <line x1="28" y1="50" x2="46" y2="50" stroke="#7f1d1d" strokeWidth="2" strokeLinecap="round" />
            </svg>
          )}
        </GothicPortraitFrame>
      </div>
    );
  }

  const greatOneId = detectGreatOneFromSpeakerOrText(speaker, text);
  if (greatOneId) {
    const asset = GREAT_ONE_ASSETS[greatOneId];
    const greatOneMood = resolveFrameEldritchMood({
      isCrimsonEmotion: stats.isBloodMoon,
      stats,
      fourthWallDirectGaze,
      isGreatOne: true,
    });
    return (
      <div
        className="flex items-end gap-2 pointer-events-none select-none"
        aria-hidden="true"
      >
        <GothicPortraitFrame mood={greatOneMood}>
          <img
            src={asset.src}
            alt={asset.name}
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain object-bottom crisp-pixel drop-shadow-[0_6px_18px_rgba(0,0,0,0.95)]"
          />
        </GothicPortraitFrame>
      </div>
    );
  }

  const isAnnaliseSpeaking =
    speaker.includes('แอนนาลีส') || speaker.includes('Annalise') || companion === 'annalise';
  const isMariaSpeaking =
    speaker.includes('Maria') || speaker.includes('มาเรีย') || companion === 'maria';
  const isDwellerSpeaking =
    !stats.dwellerDeceased &&
    (speaker.includes('Oedon Chapel Dweller') ||
      speaker.includes('ผู้ดูแลโบสถ์') ||
      companion === 'dweller');
  const isEileenSpeaking = speaker.includes('ไอลีน') || speaker.includes('Eileen') || companion === 'eileen';
  const isAlfredSpeaking =
    speaker.includes('อัลเฟรด') ||
    speaker.includes('Alfred') ||
    companion === 'alfred' ||
    companion === 'crow_vs_alfred';
  const isValtrSpeaking = speaker.includes('วอลเตอร์') || speaker.includes('Valtr') || companion === 'valtr';
  const isHunterSpeaking = speaker.includes('นักล่า');
  const isCrowSpeaking =
    speaker.includes('อีกาโลหิต') ||
    (speaker.includes('อีกา') && !isEileenSpeaking) ||
    companion === 'crow_vs_alfred';
  const isAriannaSpeaking =
    speaker.includes('อาเรียนน่า') ||
    speaker.includes('Arianna') ||
    (companion === 'arianna' && !isHunterSpeaking && !isCrowSpeaking);
  const isAdellaSpeaking =
    speaker.includes('อเดลลา') ||
    speaker.includes('Adella') ||
    (companion === 'adella' && !isHunterSpeaking && !isCrowSpeaking);
  const isIosefkaSpeaking =
    speaker.includes('Iosefka') ||
    speaker.includes('ไอโอเซฟกา') ||
    (companion === 'iosefka' && !isHunterSpeaking && !isCrowSpeaking && !speaker.includes('ผู้บรรยาย'));
  const isChoirSpeaking =
    !isIosefkaSpeaking &&
    !isHunterSpeaking &&
    !isCrowSpeaking &&
    !isEileenSpeaking &&
    !isAlfredSpeaking &&
    !isValtrSpeaking &&
    !isAnnaliseSpeaking &&
    !isMariaSpeaking &&
    !isDwellerSpeaking &&
    !isAriannaSpeaking &&
    !isAdellaSpeaking &&
    (speaker.includes('ผู้ส่งสารแห่ง The Choir') ||
      speaker.includes('ผู้ส่งสาร') ||
      (speaker.includes('The Choir') && !speaker.includes('ผู้บรรยาย')) ||
      (companion === 'choir' && !speaker.includes('ผู้บรรยาย')));

  // Hide Male Hunter portrait when he is out patrolling (not in cell)
  if (
    isHunterSpeaking &&
    !isCrowSpeaking &&
    companion === 'hunter' &&
    !stats.isHunterPresent
  ) {
    return null;
  }

  if (
    !isHunterSpeaking &&
    !isCrowSpeaking &&
    !isEileenSpeaking &&
    !isAlfredSpeaking &&
    !isValtrSpeaking &&
    !isAnnaliseSpeaking &&
    !isMariaSpeaking &&
    !isDwellerSpeaking &&
    !isAriannaSpeaking &&
    !isAdellaSpeaking &&
    !isIosefkaSpeaking &&
    !isChoirSpeaking
  ) {
    return null;
  }

  const hunterEmotion =
    hunterEmotionOverride ??
    resolveHunterPortraitEmotion(
      hunterPose,
      text,
      stats,
      fourthWallDirectGaze,
      companion === 'clash'
    );
  const crowEmotion =
    crowEmotionOverride ??
    resolveCrowPortraitEmotion(
      crowPoseOverride,
      text,
      stats.crowAffinity,
      companion === 'clash' || companion === 'crow_vs_alfred'
    );
  const eileenEmotion = resolveEileenPortraitEmotion(eileenPoseOverride, text);
  const alfredEmotion =
    alfredEmotionOverride ??
    resolveAlfredPortraitEmotion(
      alfredPoseOverride,
      text,
      Boolean(isAlfredGoldArdeo || stats.alfredGoldArdeoActive || companion === 'crow_vs_alfred')
    );
  const valtrEmotion = resolveValtrPortraitEmotion(valtrPoseOverride, text);
  const annaliseEmotion =
    annaliseEmotionOverride ?? resolveAnnalisePortraitEmotion(annalisePoseOverride, text);
  const mariaEmotion =
    mariaEmotionOverride ?? resolveMariaPortraitEmotion(mariaPoseOverride, text);
  const dwellerEmotion =
    dwellerEmotionOverride ?? resolveDwellerPortraitEmotion(dwellerPoseOverride, text);
  const ariannaEmotion =
    ariannaEmotionOverride ?? resolveAriannaPortraitEmotion(ariannaPoseOverride, text);
  const adellaEmotion =
    adellaEmotionOverride ?? resolveAdellaPortraitEmotion(adellaPoseOverride, text);
  const iosefkaEmotion =
    iosefkaEmotionOverride ?? resolveIosefkaPortraitEmotion(iosefkaPoseOverride, text);
  const choirInfatuated = isChoirInfatuated(stats);
  const choirEmotion = choirInfatuated
    ? 'blush'
    : choirEmotionOverride ?? resolveChoirPortraitEmotion(choirPoseOverride, text, stats);

  const showDual = (isHunterSpeaking && isCrowSpeaking) || companion === 'crow_vs_alfred';
  const hunterPortraitSrc = hunterSprites ? hunterSprites.portraits[hunterEmotion] : '';

  const hunterMood = resolveFrameEldritchMood({
    isCrimsonEmotion:
      hunterEmotion === 'yandere' ||
      hunterEmotion === 'furious' ||
      hunterEmotion === 'jealous' ||
      hunterEmotion === 'wounded',
    stats,
    fourthWallDirectGaze,
    isHunterActive: true,
  });

  const crowMood = resolveFrameEldritchMood({
    isCrimsonEmotion:
      crowEmotion === 'yandere' ||
      crowEmotion === 'bloodlust' ||
      crowEmotion === 'jealous' ||
      crowEmotion === 'wounded' ||
      crowEmotion === 'invite',
    stats,
    fourthWallDirectGaze,
    isCrowActive: true,
  });

  const eileenMood = resolveFrameEldritchMood({
    isCrimsonEmotion: eileenEmotion === 'pained',
    stats,
    fourthWallDirectGaze,
  });

  const alfredMood = resolveFrameEldritchMood({
    isCrimsonEmotion: alfredEmotion === 'ardeo_wheel' || alfredEmotion === 'ardeo_manic',
    stats,
    fourthWallDirectGaze,
  });

  const valtrMood = resolveFrameEldritchMood({
    isCrimsonEmotion: valtrEmotion === 'grip',
    stats,
    fourthWallDirectGaze,
  });

  const mariaMood = resolveFrameEldritchMood({
    isCrimsonEmotion: mariaPoseOverride === 'rakuyo',
    stats,
    fourthWallDirectGaze,
  });

  const dwellerMood = resolveFrameEldritchMood({
    isCrimsonEmotion: dwellerEmotion === 'cry',
    stats,
    fourthWallDirectGaze,
  });

  const ariannaMood = resolveFrameEldritchMood({
    isCrimsonEmotion: ariannaEmotion === 'pain',
    stats,
    fourthWallDirectGaze,
  });

  const adellaMood = resolveFrameEldritchMood({
    isCrimsonEmotion:
      adellaEmotion === 'yandere' ||
      adellaEmotion === 'yandere_knife' ||
      adellaEmotion === 'not_ok',
    stats,
    fourthWallDirectGaze,
  });

  const iosefkaMood = resolveFrameEldritchMood({
    isCrimsonEmotion: iosefkaEmotion === 'cold',
    stats,
    fourthWallDirectGaze,
    isIosefkaObsession: iosefkaEmotion === 'obsession',
  });

  const choirMood = resolveFrameEldritchMood({
    isCrimsonEmotion:
      choirEmotion === 'syringe' ||
      choirPoseOverride === 'whip' ||
      (choirEmotion === 'blush' && choirInfatuated),
    stats,
    fourthWallDirectGaze,
    isIosefkaObsession:
      (stats.choirControl ?? 0) >= 40 ||
      (stats.choirInsightDependence ?? 0) >= 40 ||
      choirEmotion === 'smirk' ||
      (choirEmotion === 'blush' && choirInfatuated),
  });

  const annaliseMood = resolveFrameEldritchMood({
    isCrimsonEmotion: annaliseEmotion === 'solemn' || annaliseEmotion === 'wounded',
    stats,
    fourthWallDirectGaze,
  });

  return (
    <div
      className="flex items-end gap-2 sm:gap-3 pointer-events-none select-none"
      aria-hidden="true"
    >
      {(isHunterSpeaking || (companion === 'clash' && showDual)) && hunterSprites && (
        <PortraitCard
          src={hunterPortraitSrc}
          alt="hunter-portrait"
          mood={hunterMood}
          compact={showDual}
          smoothPortrait
          portraitScale={1.1}
          bottomOverlapPx={2}
        />
      )}
      {isCrowSpeaking && crowSprites && (
        <PortraitCard
          src={crowSprites.portraits[crowEmotion]}
          alt="crow-portrait"
          mood={crowMood}
          compact={showDual}
          smoothPortrait
          portraitScale={1.24}
          bottomOverlapPx={2}
        />
      )}
      {isEileenSpeaking && eileenSprites && (
        <PortraitCard
          src={eileenSprites.portraits[eileenEmotion]}
          alt="eileen-portrait"
          mood={eileenMood}
          portraitScale={1.25}
          bottomOverlapPx={4}
        />
      )}
      {isAlfredSpeaking && alfredSprites && (
        <PortraitCard
          src={alfredSprites.portraits[alfredEmotion]}
          alt="alfred-portrait"
          mood={alfredMood}
          compact={showDual}
          portraitScale={1.24}
          bottomOverlapPx={4}
        />
      )}
      {isValtrSpeaking && valtrSprites && (
        <PortraitCard
          src={valtrSprites.portraits[valtrEmotion]}
          alt="valtr-portrait"
          mood={valtrMood}
          portraitScale={1.24}
          bottomOverlapPx={4}
        />
      )}
      {isMariaSpeaking && mariaSprites && (
        <PortraitCard
          src={mariaSprites.portraits[mariaEmotion]}
          alt="maria-portrait"
          mood={mariaMood}
          portraitScale={1.24}
          bottomOverlapPx={4}
        />
      )}
      {isDwellerSpeaking && dwellerSprites && (
        <PortraitCard
          src={dwellerSprites.portraits[dwellerEmotion]}
          alt="dweller-portrait"
          mood={dwellerMood}
          portraitScale={1.24}
          bottomOverlapPx={4}
        />
      )}
      {isAriannaSpeaking && ariannaSprites && (
        <PortraitCard
          src={ariannaSprites.portraits[ariannaEmotion]}
          alt="arianna-portrait"
          mood={ariannaMood}
          portraitScale={1.24}
          bottomOverlapPx={4}
        />
      )}
      {isAdellaSpeaking && adellaSprites && (
        <PortraitCard
          src={adellaSprites.portraits[adellaEmotion]}
          alt="adella-portrait"
          mood={adellaMood}
          portraitScale={1.24}
          bottomOverlapPx={4}
        />
      )}
      {isIosefkaSpeaking && iosefkaSprites && (
        <PortraitCard
          src={iosefkaSprites.portraits[iosefkaEmotion]}
          alt="iosefka-portrait"
          mood={iosefkaMood}
          portraitScale={1.24}
          bottomOverlapPx={4}
        />
      )}
      {isChoirSpeaking && choirSprites && (
        <PortraitCard
          src={choirSprites.portraits[choirEmotion]}
          alt="choir-portrait"
          mood={choirMood}
          portraitScale={1.24}
          bottomOverlapPx={4}
        />
      )}
      {isAnnaliseSpeaking &&
        (annaliseSprites ? (
          <PortraitCard
            src={annaliseSprites.portraits[annaliseEmotion]}
            alt="annalise-portrait"
            mood={annaliseMood}
            portraitScale={1.24}
            bottomOverlapPx={4}
          />
        ) : (
          <GothicPortraitFrame mood={annaliseMood}>
            <svg viewBox="0 0 80 80" className="w-28 h-28 sm:w-36 sm:h-36 translate-y-[4px] drop-shadow-[0_6px_16px_rgba(0,0,0,0.95)]">
              <path d="M40 12 L31 28 L49 28 Z" fill="#cbd5e1" stroke="#475569" strokeWidth="1.5" />
              <ellipse cx="40" cy="39" rx="13" ry="15" fill="#94a3b8" stroke="#1e293b" strokeWidth="1.5" />
              <path d="M22 68 L40 52 L58 68 Z" fill="#881337" stroke="#fbbf24" strokeWidth="1.2" />
              {annaliseEmotion === 'wounded' && (
                <path d="M28 32 L52 60 M52 32 L30 58" stroke="#f43f5e" strokeWidth="2.5" />
              )}
            </svg>
          </GothicPortraitFrame>
        ))}
    </div>
  );
}

