import React, { useEffect, useState } from 'react';
import {
  AlfredPortraitEmotion,
  AlfredPose,
  AnnalisePortraitEmotion,
  AnnalisePose,
  CompanionId,
  CrowPose,
  CrowPortraitEmotion,
  EileenPortraitEmotion,
  EileenPose,
  GameStats,
  HunterPose,
  HunterPortraitEmotion,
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
  ProcessedHunterSprites,
  ProcessedCrowSprites,
  ProcessedEileenSprites,
  ProcessedAlfredSprites,
  ProcessedValtrSprites,
  ProcessedAnnaliseSprites,
  resolveHunterPortraitEmotion,
  resolveCrowPortraitEmotion,
  resolveEileenPortraitEmotion,
  resolveAlfredPortraitEmotion,
  resolveValtrPortraitEmotion,
  resolveAnnalisePortraitEmotion,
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
  isAlfredGoldArdeo?: boolean;
  stats: GameStats;
  fourthWallDirectGaze: boolean;
  speakPulseKey: number;
  hide?: boolean;
  hunterEmotionOverride?: HunterPortraitEmotion;
  crowEmotionOverride?: CrowPortraitEmotion;
  alfredEmotionOverride?: AlfredPortraitEmotion;
  annaliseEmotionOverride?: AnnalisePortraitEmotion;
}

const HUNTER_EMOTION_LABELS: Record<HunterPortraitEmotion, { label: string; badgeClass: string; glowClass: string }> = {
  cold: {
    label: 'เย็นชา',
    badgeClass: 'bg-zinc-900/95 text-zinc-200 border-zinc-600/80',
    glowClass: 'border-zinc-600/90 shadow-[0_8px_28px_rgba(0,0,0,0.85)]',
  },
  gentle: {
    label: 'อ่อนโยน',
    badgeClass: 'bg-amber-950/90 text-amber-200 border-amber-600/80',
    glowClass: 'border-amber-700/80 shadow-[0_8px_28px_rgba(120,53,15,0.45)]',
  },
  yandere: {
    label: 'ยันเดเระ',
    badgeClass: 'bg-rose-950/95 text-rose-200 border-rose-500 animate-pulse',
    glowClass: 'border-rose-500 shadow-[0_0_24px_rgba(225,29,72,0.72)]',
  },
  furious: {
    label: 'โกรธจัด',
    badgeClass: 'bg-red-950/95 text-red-200 border-red-500',
    glowClass: 'border-red-600 shadow-[0_0_22px_rgba(220,38,38,0.65)]',
  },
  serious: {
    label: 'จริงจัง',
    badgeClass: 'bg-slate-900/95 text-sky-200 border-slate-500/80',
    glowClass: 'border-slate-500/90 shadow-[0_8px_26px_rgba(15,23,42,0.85)]',
  },
};

const CROW_EMOTION_LABELS: Record<CrowPortraitEmotion, { label: string; badgeClass: string; glowClass: string }> = {
  normal: {
    label: 'ปกติ',
    badgeClass: 'bg-zinc-900/95 text-zinc-200 border-zinc-600/80',
    glowClass: 'border-zinc-600/90 shadow-[0_8px_28px_rgba(0,0,0,0.85)]',
  },
  mocking: {
    label: 'เย้ยหยัน',
    badgeClass: 'bg-purple-950/90 text-purple-200 border-purple-500/80',
    glowClass: 'border-purple-600/80 shadow-[0_8px_26px_rgba(88,28,135,0.5)]',
  },
  noble: {
    label: 'ขุนนาง',
    badgeClass: 'bg-slate-900/95 text-slate-200 border-slate-400/80',
    glowClass: 'border-slate-400/80 shadow-[0_8px_26px_rgba(15,23,42,0.8)]',
  },
  invite: {
    label: 'เชื้อเชิญ',
    badgeClass: 'bg-rose-950/95 text-rose-200 border-rose-500 animate-pulse',
    glowClass: 'border-rose-500 shadow-[0_0_24px_rgba(190,18,60,0.72)]',
  },
};

const EILEEN_EMOTION_LABELS: Record<EileenPortraitEmotion, { label: string; badgeClass: string; glowClass: string }> = {
  calm: {
    label: 'สงบนิ่ง',
    badgeClass: 'bg-teal-950/95 text-teal-200 border-teal-600/80',
    glowClass: 'border-teal-600/80 shadow-[0_8px_28px_rgba(13,148,136,0.35)]',
  },
  heart: {
    label: 'ห่วงใย',
    badgeClass: 'bg-emerald-950/95 text-emerald-200 border-emerald-500/80',
    glowClass: 'border-emerald-500/80 shadow-[0_8px_26px_rgba(16,185,129,0.4)]',
  },
  advise: {
    label: 'เตือนสติ',
    badgeClass: 'bg-amber-950/95 text-amber-200 border-amber-500/80',
    glowClass: 'border-amber-500/80 shadow-[0_8px_26px_rgba(245,158,11,0.4)]',
  },
  pained: {
    label: 'บาดเจ็บ',
    badgeClass: 'bg-rose-950/95 text-rose-200 border-rose-500',
    glowClass: 'border-rose-600 shadow-[0_0_20px_rgba(225,29,72,0.55)]',
  },
};

const ALFRED_EMOTION_LABELS: Record<AlfredPortraitEmotion, { label: string; badgeClass: string; glowClass: string }> = {
  polite: {
    label: 'สุภาพ',
    badgeClass: 'bg-amber-950/95 text-amber-100 border-amber-500/70',
    glowClass: 'border-amber-500/70 shadow-[0_8px_26px_rgba(180,83,9,0.35)]',
  },
  cheerful: {
    label: 'เป็นมิตร',
    badgeClass: 'bg-yellow-950/95 text-yellow-200 border-yellow-500/80',
    glowClass: 'border-yellow-500/80 shadow-[0_8px_26px_rgba(234,179,8,0.35)]',
  },
  shocked: {
    label: 'ตกใจ',
    badgeClass: 'bg-slate-900/95 text-sky-200 border-sky-500/80',
    glowClass: 'border-sky-500/80 shadow-[0_8px_26px_rgba(14,165,233,0.35)]',
  },
  stern: {
    label: 'เคร่งขรึม',
    badgeClass: 'bg-zinc-900/95 text-zinc-200 border-zinc-500/80',
    glowClass: 'border-zinc-500/80 shadow-[0_8px_26px_rgba(0,0,0,0.85)]',
  },
  ardeo_calm: {
    label: 'Gold Ardeo',
    badgeClass: 'bg-amber-950/95 text-amber-200 border-amber-400',
    glowClass: 'border-amber-400 shadow-[0_0_22px_rgba(251,191,36,0.55)]',
  },
  ardeo_salute: {
    label: 'คำสาบาน',
    badgeClass: 'bg-amber-950/95 text-amber-200 border-amber-400',
    glowClass: 'border-amber-400 shadow-[0_0_22px_rgba(251,191,36,0.55)]',
  },
  ardeo_wheel: {
    label: 'กงล้อคลั่ง',
    badgeClass: 'bg-rose-950/95 text-amber-200 border-rose-500',
    glowClass: 'border-rose-500 shadow-[0_0_24px_rgba(225,29,72,0.68)]',
  },
  ardeo_manic: {
    label: 'คลั่งเลือด',
    badgeClass: 'bg-red-950/95 text-rose-100 border-red-500 animate-pulse',
    glowClass: 'border-red-500 shadow-[0_0_28px_rgba(220,38,38,0.8)]',
  },
};

const VALTR_EMOTION_LABELS: Record<ValtrPortraitEmotion, { label: string; badgeClass: string; glowClass: string }> = {
  calm: {
    label: 'สง่างาม',
    badgeClass: 'bg-slate-900/95 text-slate-200 border-slate-500/80',
    glowClass: 'border-slate-500/80 shadow-[0_8px_26px_rgba(15,23,42,0.75)]',
  },
  oath: {
    label: 'League Oath',
    badgeClass: 'bg-cyan-950/95 text-cyan-200 border-cyan-500/80',
    glowClass: 'border-cyan-500/80 shadow-[0_8px_26px_rgba(6,182,212,0.4)]',
  },
  rally: {
    label: 'พร้อมรบ',
    badgeClass: 'bg-amber-950/95 text-amber-200 border-amber-500',
    glowClass: 'border-amber-500 shadow-[0_0_20px_rgba(245,158,11,0.5)]',
  },
  grip: {
    label: 'เวอร์มิน',
    badgeClass: 'bg-zinc-900/95 text-rose-200 border-rose-600/80',
    glowClass: 'border-rose-700/80 shadow-[0_8px_24px_rgba(159,18,57,0.5)]',
  },
};

const ANNALISE_EMOTION_LABELS: Record<
  AnnalisePortraitEmotion,
  { label: string; badgeClass: string; glowClass: string }
> = {
  regal: {
    label: 'ผู้สูงศักดิ์',
    badgeClass: 'bg-rose-950/95 text-amber-200 border-amber-500/80',
    glowClass: 'border-amber-500/80 shadow-[0_8px_28px_rgba(180,83,9,0.45)]',
  },
  amused: {
    label: 'ขบขันเยือกเย็น',
    badgeClass: 'bg-purple-950/95 text-rose-200 border-purple-500/80',
    glowClass: 'border-purple-500/80 shadow-[0_8px_26px_rgba(126,34,206,0.45)]',
  },
  solemn: {
    label: 'คำสาบานโลหิต',
    badgeClass: 'bg-rose-950/95 text-rose-100 border-rose-500',
    glowClass: 'border-rose-500 shadow-[0_0_24px_rgba(225,29,72,0.65)]',
  },
  wounded: {
    label: 'อาบโลหิต',
    badgeClass: 'bg-red-950/95 text-rose-100 border-red-500 animate-pulse',
    glowClass: 'border-red-500 shadow-[0_0_28px_rgba(220,38,38,0.8)]',
  },
};

interface PortraitCardProps {
  src: string;
  alt: string;
  label: string;
  badgeClass: string;
  glowClass: string;
  pulseKey: number;
  isCrimson: boolean;
  compact?: boolean;
}

function PortraitCard({
  src,
  alt,
  label,
  badgeClass,
  glowClass,
  isCrimson,
  compact = false,
}: PortraitCardProps) {
  if (!src) return null;

  return (
    <div
      className={`transition-none relative overflow-hidden rounded-lg border-2 bg-[#0c0c10] ${glowClass} ${
        compact
          ? 'w-16 h-16 sm:w-24 sm:h-24 md:w-28 md:h-28'
          : 'w-20 h-20 sm:w-28 sm:h-28 md:w-32 md:h-32'
      }`}
    >
      {/* Gothic radial vignette backdrop */}
      <div
        className={`absolute inset-0 pointer-events-none transition-none ${
          isCrimson
            ? 'bg-[radial-gradient(circle_at_50%_35%,rgba(159,18,57,0.52)_0%,rgba(24,10,16,0.92)_68%,rgba(6,6,9,1)_100%)]'
            : 'bg-[radial-gradient(circle_at_50%_35%,rgba(63,63,70,0.48)_0%,rgba(16,16,22,0.92)_70%,rgba(6,6,9,1)_100%)]'
        }`}
      />

      {/* Subtle corner filigrees */}
      <span className="absolute top-1 left-1 w-2 h-2 border-t border-l border-zinc-400/50 pointer-events-none z-10" />
      <span className="absolute top-1 right-1 w-2 h-2 border-t border-r border-zinc-400/50 pointer-events-none z-10" />

      {/* Instant-swap half-body portrait cutout */}
      <div className="relative z-[1] w-full h-full flex items-end justify-center overflow-hidden transition-none">
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          style={{ imageRendering: 'pixelated' }}
          className="w-full h-full max-w-none object-cover object-top transition-none drop-shadow-[0_4px_12px_rgba(0,0,0,0.95)]"
        />
      </div>

      {/* Emotion label */}
      <span
        className={`absolute bottom-1 right-1 z-20 px-1.5 py-0.5 rounded border text-[9px] sm:text-[10px] font-mono leading-none tracking-tight shadow-md transition-none ${badgeClass}`}
      >
        {label}
      </span>
    </div>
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
  isAlfredGoldArdeo = false,
  stats,
  fourthWallDirectGaze,
  speakPulseKey,
  hide = false,
  hunterEmotionOverride,
  crowEmotionOverride,
  alfredEmotionOverride,
  annaliseEmotionOverride,
}: DialoguePortraitBoxProps) {
  const [hunterSprites, setHunterSprites] = useState<ProcessedHunterSprites | null>(null);
  const [crowSprites, setCrowSprites] = useState<ProcessedCrowSprites | null>(null);
  const [eileenSprites, setEileenSprites] = useState<ProcessedEileenSprites | null>(null);
  const [alfredSprites, setAlfredSprites] = useState<ProcessedAlfredSprites | null>(null);
  const [valtrSprites, setValtrSprites] = useState<ProcessedValtrSprites | null>(null);
  const [annaliseSprites, setAnnaliseSprites] = useState<ProcessedAnnaliseSprites | null>(null);
  const [isBlinking, setIsBlinking] = useState(false);

  useEffect(() => {
    let active = true;
    getHunterSprites().then((res) => { if (active) setHunterSprites(res); }).catch(() => {});
    getCrowSprites().then((res) => { if (active) setCrowSprites(res); }).catch(() => {});
    getEileenSprites().then((res) => { if (active) setEileenSprites(res); }).catch(() => {});
    getAlfredSprites().then((res) => { if (active) setAlfredSprites(res); }).catch(() => {});
    getValtrSprites().then((res) => { if (active) setValtrSprites(res); }).catch(() => {});
    getAnnaliseSprites().then((res) => { if (active) setAnnaliseSprites(res); }).catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Natural eye blink (150ms every 4 seconds) swapping cold portrait -> gentle closed-eye Portrait 2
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

  if (hide) return null;

  const isReadingNoteOrRecord =
    speaker.includes('เศษกระดาษ') ||
    speaker.includes('สาส์นลับ') ||
    speaker.includes('บันทึก') ||
    text.includes('ห้องขังว่างเปล่า');

  if (isReadingNoteOrRecord) {
    const isEmptyCell = text.includes('ห้องขังว่างเปล่า') && !speaker.includes('กระดาษ') && !speaker.includes('สาส์น');
    return (
      <div
        className="flex items-end gap-1.5 sm:gap-2 mb-[-6px] sm:mb-[-8px] ml-1.5 sm:ml-3 relative z-30 pointer-events-none select-none"
        aria-hidden="true"
      >
        <div className="relative overflow-hidden rounded-lg border-2 border-zinc-700/80 bg-[#0b0a0c] shadow-[0_8px_26px_rgba(0,0,0,0.9)] w-20 h-20 sm:w-28 sm:h-28 md:w-32 md:h-32 flex items-center justify-center">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(63,52,40,0.42)_0%,rgba(12,11,14,0.94)_72%,rgba(4,4,6,1)_100%)]" />
          <span className="absolute top-1 left-1 w-2 h-2 border-t border-l border-zinc-500/40 pointer-events-none z-10" />
          <span className="absolute top-1 right-1 w-2 h-2 border-t border-r border-zinc-500/40 pointer-events-none z-10" />
          {isEmptyCell ? (
            <svg viewBox="0 0 80 80" className="relative z-10 w-12 h-12 sm:w-16 sm:h-16 opacity-60">
              <line x1="20" y1="12" x2="20" y2="68" stroke="#52525b" strokeWidth="3" />
              <line x1="40" y1="12" x2="40" y2="68" stroke="#3f3f46" strokeWidth="3" />
              <line x1="60" y1="12" x2="60" y2="68" stroke="#52525b" strokeWidth="3" />
              <rect x="12" y="28" width="56" height="4" fill="#27272a" />
              <rect x="12" y="48" width="56" height="4" fill="#27272a" />
            </svg>
          ) : (
            <svg viewBox="0 0 80 80" className="relative z-10 w-12 h-12 sm:w-16 sm:h-16 drop-shadow-[0_4px_12px_rgba(0,0,0,0.95)]">
              <path
                d="M20 14 L54 14 L62 24 L62 66 L20 66 Z"
                fill="#d6c5a3"
                fillOpacity="0.88"
                stroke="#574734"
                strokeWidth="2.5"
              />
              <path d="M54 14 L54 24 L62 24" fill="#9c8968" stroke="#574734" strokeWidth="1.5" />
              <line x1="28" y1="32" x2="52" y2="32" stroke="#3f3021" strokeWidth="2" strokeLinecap="round" />
              <line x1="28" y1="41" x2="54" y2="41" stroke="#3f3021" strokeWidth="2" strokeLinecap="round" />
              <line x1="28" y1="50" x2="46" y2="50" stroke="#7f1d1d" strokeWidth="2" strokeLinecap="round" />
            </svg>
          )}
          <span className="absolute bottom-1 right-1 z-20 px-1.5 py-0.5 rounded border border-zinc-600/70 bg-zinc-950/95 text-zinc-300 text-[9px] sm:text-[10px] font-mono leading-none tracking-tight">
            {isEmptyCell ? 'ว่างเปล่า' : 'บันทึก'}
          </span>
        </div>
      </div>
    );
  }

  const greatOneId = detectGreatOneFromSpeakerOrText(speaker, text);
  if (greatOneId) {
    const asset = GREAT_ONE_ASSETS[greatOneId];
    return (
      <div
        className="flex items-end gap-1.5 sm:gap-2 mb-[-6px] sm:mb-[-8px] ml-1.5 sm:ml-3 relative z-30 pointer-events-none select-none"
        aria-hidden="true"
      >
        <div
          className={`relative overflow-hidden rounded-lg border-2 ${asset.glowClass} bg-[#09090d] w-20 h-20 sm:w-28 sm:h-28 md:w-32 md:h-32 flex items-center justify-center p-1`}
        >
          <div className={`absolute inset-0 pointer-events-none ${asset.auraBg}`} />
          <span className="absolute top-1 left-1 w-2 h-2 border-t border-l border-white/40 pointer-events-none z-10" />
          <span className="absolute top-1 right-1 w-2 h-2 border-t border-r border-white/40 pointer-events-none z-10" />
          <img
            src={asset.src}
            alt={asset.name}
            style={{ imageRendering: 'pixelated' }}
            className="relative z-[1] w-full h-full object-contain drop-shadow-[0_0_12px_rgba(0,0,0,0.95)]"
          />
          <span
            className={`absolute bottom-1 right-1 z-20 px-1.5 py-0.5 rounded border text-[9px] sm:text-[10px] font-mono leading-none tracking-tight shadow-md ${asset.badgeClass}`}
          >
            {asset.label}
          </span>
        </div>
      </div>
    );
  }

  const isAnnaliseSpeaking =
    speaker.includes('แอนนาลีส') || speaker.includes('Annalise') || companion === 'annalise';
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
    !isAnnaliseSpeaking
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
    resolveCrowPortraitEmotion(crowPoseOverride, text, stats.crowAffinity);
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

  const hunterMeta = HUNTER_EMOTION_LABELS[hunterEmotion];
  const crowMeta = CROW_EMOTION_LABELS[crowEmotion];
  const eileenMeta = EILEEN_EMOTION_LABELS[eileenEmotion];
  const alfredMeta = ALFRED_EMOTION_LABELS[alfredEmotion];
  const valtrMeta = VALTR_EMOTION_LABELS[valtrEmotion];
  const annaliseMeta = ANNALISE_EMOTION_LABELS[annaliseEmotion];

  const showDual = (isHunterSpeaking && isCrowSpeaking) || companion === 'crow_vs_alfred';

  const hunterPortraitSrc = hunterSprites
    ? isBlinking && hunterEmotion === 'cold' && hunterSprites.portraits.gentle
      ? hunterSprites.portraits.gentle
      : hunterSprites.portraits[hunterEmotion]
    : '';

  return (
    <div
      className="flex items-end gap-1.5 sm:gap-2 mb-[-6px] sm:mb-[-8px] ml-1.5 sm:ml-3 relative z-30 pointer-events-none select-none"
      aria-hidden="true"
    >
      {(isHunterSpeaking || (companion === 'clash' && showDual)) && hunterSprites && (
        <PortraitCard
          src={hunterPortraitSrc}
          alt="hunter-portrait"
          label={hunterMeta.label}
          badgeClass={hunterMeta.badgeClass}
          glowClass={hunterMeta.glowClass}
          pulseKey={speakPulseKey}
          isCrimson={hunterEmotion === 'yandere' || hunterEmotion === 'furious'}
          compact={showDual}
        />
      )}
      {isCrowSpeaking && crowSprites && (
        <PortraitCard
          src={crowSprites.portraits[crowEmotion]}
          alt="crow-portrait"
          label={crowMeta.label}
          badgeClass={crowMeta.badgeClass}
          glowClass={crowMeta.glowClass}
          pulseKey={speakPulseKey}
          isCrimson={crowEmotion === 'invite' || crowEmotion === 'mocking'}
          compact={showDual}
        />
      )}
      {isEileenSpeaking && eileenSprites && (
        <PortraitCard
          src={eileenSprites.portraits[eileenEmotion]}
          alt="eileen-portrait"
          label={eileenMeta.label}
          badgeClass={eileenMeta.badgeClass}
          glowClass={eileenMeta.glowClass}
          pulseKey={speakPulseKey}
          isCrimson={eileenEmotion === 'pained'}
        />
      )}
      {isAlfredSpeaking && alfredSprites && (
        <PortraitCard
          src={alfredSprites.portraits[alfredEmotion]}
          alt="alfred-portrait"
          label={alfredMeta.label}
          badgeClass={alfredMeta.badgeClass}
          glowClass={alfredMeta.glowClass}
          pulseKey={speakPulseKey}
          isCrimson={alfredEmotion === 'ardeo_wheel' || alfredEmotion === 'ardeo_manic'}
          compact={showDual}
        />
      )}
      {isValtrSpeaking && valtrSprites && (
        <PortraitCard
          src={valtrSprites.portraits[valtrEmotion]}
          alt="valtr-portrait"
          label={valtrMeta.label}
          badgeClass={valtrMeta.badgeClass}
          glowClass={valtrMeta.glowClass}
          pulseKey={speakPulseKey}
          isCrimson={valtrEmotion === 'grip'}
        />
      )}
      {isAnnaliseSpeaking &&
        (annaliseSprites ? (
          <PortraitCard
            src={annaliseSprites.portraits[annaliseEmotion]}
            alt="annalise-portrait"
            label={annaliseMeta.label}
            badgeClass={annaliseMeta.badgeClass}
            glowClass={annaliseMeta.glowClass}
            pulseKey={speakPulseKey}
            isCrimson={annaliseEmotion === 'solemn' || annaliseEmotion === 'wounded'}
          />
        ) : (
          <div
            className={`relative overflow-hidden rounded-lg border-2 bg-[#0c0c10] ${annaliseMeta.glowClass} w-20 h-20 sm:w-28 sm:h-28 md:w-32 md:h-32 flex items-center justify-center`}
          >
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(159,18,57,0.48)_0%,rgba(18,8,14,0.94)_72%,rgba(6,6,9,1)_100%)]" />
            <svg viewBox="0 0 80 80" className="relative z-10 w-14 h-14 sm:w-20 sm:h-20">
              <path d="M40 12 L31 28 L49 28 Z" fill="#cbd5e1" stroke="#475569" strokeWidth="1.5" />
              <ellipse cx="40" cy="39" rx="13" ry="15" fill="#94a3b8" stroke="#1e293b" strokeWidth="1.5" />
              <path d="M22 68 L40 52 L58 68 Z" fill="#881337" stroke="#fbbf24" strokeWidth="1.2" />
              {annaliseEmotion === 'wounded' && (
                <path d="M28 32 L52 60 M52 32 L30 58" stroke="#f43f5e" strokeWidth="2.5" />
              )}
            </svg>
            <span
              className={`absolute bottom-1 right-1 z-20 px-1.5 py-0.5 rounded border text-[9px] sm:text-[10px] font-mono leading-none tracking-tight shadow-md ${annaliseMeta.badgeClass}`}
            >
              {annaliseMeta.label}
            </span>
          </div>
        ))}
    </div>
  );
}

