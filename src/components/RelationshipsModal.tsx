import React, { useEffect, useState } from 'react';
import { GameStats, HunterPortraitEmotion, CrowPortraitEmotion, getCrowTrust } from '../types/game';
import {
  getHunterSprites,
  getCrowSprites,
  getEileenSprites,
  getAlfredSprites,
  getValtrSprites,
  getDwellerSprites,
  getMariaSprites,
  getChoirSprites,
  ProcessedHunterSprites,
  ProcessedCrowSprites,
  ProcessedEileenSprites,
  ProcessedAlfredSprites,
  ProcessedValtrSprites,
  ProcessedDwellerSprites,
  ProcessedMariaSprites,
  ProcessedChoirSprites,
  resolveChoirPortraitEmotion,
  isChoirInfatuated,
} from '../utils/spriteProcessor';
import {
  calculateAlfredFrenzy,
  calculateAllyRescueChance,
  getAlfredSuspicionTier,
  getCompanionTrustStage,
} from '../data/companionEncounters';
import {
  CHOIR_LOCK_REASON,
  canTriggerEnding32,
  getChoirStage,
  getChoirStageName,
  getChoirStatusSummary,
  isChoirRouteUnlocked,
} from '../data/choirRoute';
import { Heart, Shield, Sparkles, X, Flame, Crown, Eye, Lock, Users, AlertTriangle } from 'lucide-react';
import { audioManager } from './AudioController';
import { loadCrossRunMemory } from '../utils/saveSystem';
import { getCycleStatusBadge } from '../data/cycleForesight';
import { GREAT_ONE_ASSETS, GreatOneId } from '../utils/greatOnesAssets';
import { personalizeTextWithPlayerName } from '../utils/playerName';

interface RelationshipsModalProps {
  stats: GameStats;
  initialTab?: 'hunter' | 'crow' | 'factions' | 'choir' | 'cosmic';
  presentCompanion?: 'hunter' | 'crow' | 'choir' | null;
  onClose: () => void;
}

function getHunterRelationshipTier(stats: GameStats): {
  title: string;
  desc: string;
  badgeClass: string;
} {
  if (stats.yandereActive && stats.obsession >= 60) {
    return {
      title: 'พันธนาการสีชาด (Obsessive Bond)',
      desc: 'สายตาของเขาไม่เคยละไปจากคุณแม้แต่วินาทีเดียว ความหวงแหนและความหมกมุ่นฝังรากลึกลงในห้องขังใต้ดินแห่งนี้',
      badgeClass: 'bg-rose-950/90 text-rose-200 border-rose-500',
    };
  }
  if (stats.intimacy >= 75) {
    return {
      title: 'คำสาบานแห่งรุ่งอรุณ (Deep Trust)',
      desc: 'เขาพร้อมหันคมซอว์คลีฟเวอร์เข้าใส่คนทั้งยาร์แธมและศาสนจักรเพื่อปกป้องลมหายใจของคุณ',
      badgeClass: 'bg-emerald-950/90 text-emerald-200 border-emerald-500',
    };
  }
  if (stats.intimacy >= 45 || stats.familiarity >= 50) {
    return {
      title: 'สหายร่วมเงามืด (Trusted Ally)',
      desc: 'กำแพงน้ำแข็งเริ่มละลาย เขายอมลดอาวุธลงเมื่ออยู่ต่อหน้าคุณและเริ่มแบ่งปันความลับของห้องขัง',
      badgeClass: 'bg-amber-950/90 text-amber-200 border-amber-500',
    };
  }
  if (stats.guardedness <= 65 || stats.intimacy >= 15) {
    return {
      title: 'เริ่มคุ้นชิน (Cautious Familiarity)',
      desc: 'เขายังคงระมัดระวังตัวตามสัญชาตญาณนักล่า แต่ไม่ปฏิเสธการพูดคุยหรือการทำแผลจากมือของคุณอีกต่อไป',
      badgeClass: 'bg-zinc-900 text-zinc-200 border-zinc-600',
    };
  }
  return {
    title: 'ผู้เฝ้าเวรยามเย็นชา (Cold Warden)',
    desc: 'ระยะห่างระหว่างลูกกรงเหล็กยังคงหนาแน่น เขามองคุณเพียงในฐานะนักโทษผู้มีสายเลือดประหลาดของศาสนจักร',
    badgeClass: 'bg-zinc-950 text-zinc-400 border-zinc-700',
  };
}

function getCrowRelationshipTier(stats: GameStats): {
  title: string;
  desc: string;
  badgeClass: string;
} {
  const crowTrust = getCrowTrust(stats.crowGuardedness);
  if (stats.crowAffinity >= 80 && crowTrust >= 80) {
    return {
      title: 'คู่เคียงบัลลังก์หิมะ (Blood Consort)',
      desc: 'อีกาโลหิตยอมเปิดเผยเกียรติยศทั้งหมดแก่คุณ และพร้อมพุ่งเข้าคุ้มกันคุณในทุกเงามืดของยาร์แธม',
      badgeClass: 'bg-rose-950/90 text-rose-200 border-rose-500',
    };
  }
  if (stats.crowAffinity >= 50) {
    return {
      title: 'โลหิตต้องตาแห่งเคนเฮิร์สต์ (Chosen Blood)',
      desc: 'เขาจดจำกลิ่นอายของคุณได้แม่นยำกว่าใคร และไม่ยอมปล่อยให้ชีวิตของคุณต้องดับสูญลงด้วยน้ำมือผู้อื่น',
      badgeClass: 'bg-purple-950/90 text-purple-200 border-purple-500',
    };
  }
  if (stats.crowAffinity >= 25 || crowTrust >= 35) {
    return {
      title: 'ความสนพระทัยใต้หน้ากาก (Intrigued Aristocrat)',
      desc: 'ความถือตัวแบบขุนนางเริ่มแปรเปลี่ยนเป็นความไว้ใจและความอยากรู้อยากเห็นต่อความกล้าหาญของคุณ',
      badgeClass: 'bg-slate-900 text-slate-200 border-slate-500',
    };
  }
  return {
    title: 'เงาขุนนางผู้ถือตัว (Aloof Observer)',
    desc: 'เขาลอบซ่อนตัวในสวนร้างหลังโบสถ์เพื่อหลบเวรยามของอัลเฟรด มองคุณด้วยสายตาดูแคลนทว่าแฝงความอยากรู้อยากเห็น',
    badgeClass: 'bg-zinc-950 text-zinc-400 border-zinc-700',
  };
}

interface LargeStatBarProps {
  label: string;
  sublabel?: string;
  value: number;
  max?: number;
  barClass: string;
  valueClass: string;
  hint?: string;
}

function LargeStatBar({
  label,
  sublabel,
  value,
  max = 100,
  barClass,
  valueClass,
  hint,
}: LargeStatBarProps) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div className="bg-zinc-950/80 border border-zinc-800/90 rounded-lg p-3 space-y-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <div>
          <span className="text-sm font-semibold text-zinc-100">{label}</span>
          {sublabel && (
            <span className="ml-2 text-[11px] font-mono text-zinc-400">{sublabel}</span>
          )}
        </div>
        <span className={`font-mono text-sm font-bold tabular-nums ${valueClass}`}>
          {value} / {max}
        </span>
      </div>
      <div className="w-full h-3 bg-zinc-900 border border-zinc-800 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-300 ${barClass}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      {hint && <p className="text-[11px] text-zinc-400 font-sans">{hint}</p>}
    </div>
  );
}

function MysteryAwarenessBar({ value }: { value: number }) {
  const safeVal = Math.max(0, Math.min(100, value));
  const isLocked = safeVal < 20;
  const isRevealed = safeVal >= 80;
  const label =
    safeVal < 20
      ? '???'
      : safeVal < 50
      ? '??? (ความรู้สึกที่ถูกจับจ้อง)'
      : safeVal < 80
      ? '??? · ความทรงจำที่ซ้ำวน'
      : 'สายตาที่มองทะลุความมืด (Awareness)';
  const hint =
    safeVal < 20
      ? 'ร่องรอยปริศนาที่ยังไม่ชัดเจน — ลองเอ่ยถ้อยคำที่ชวนสงสัยหรือสัมผัสถึงเงาที่ซ้ำวน'
      : safeVal < 50
      ? 'เขาสัมผัสได้ถึงสายตาคู่หนึ่งที่คอยจ้องมองอยู่ในความเงียบงัน'
      : safeVal < 80
      ? 'ความจริงบางอย่างกำลังค่อยๆ เผยออก... เขาเริ่มจับได้ถึงตัวตนของคุณในความมืด'
      : 'เขาตระหนักถึงทุกค่ำคืนที่ซ้ำวนแล้ว — จุดเปลี่ยนลับกำลังจะเปิดออก';

  return (
    <div
      className={`rounded-lg p-3 space-y-1.5 border ${
        safeVal >= 50
          ? 'bg-violet-950/35 border-violet-500/70 shadow-[0_0_18px_rgba(139,92,246,0.22)]'
          : 'bg-zinc-950/90 border-zinc-800'
      }`}
    >
      <div className="flex items-baseline justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {isLocked ? (
            <Lock className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
          ) : (
            <Eye
              className={`w-3.5 h-3.5 shrink-0 ${
                isRevealed ? 'text-rose-400 animate-pulse' : 'text-violet-400'
              }`}
            />
          )}
          <span
            className={`text-sm font-semibold ${
              isLocked ? 'text-zinc-300 font-mono tracking-widest' : 'text-violet-200'
            }`}
          >
            {label}
          </span>
        </div>
        <span
          className={`font-mono text-sm font-bold tabular-nums ${
            isLocked ? 'text-zinc-400' : 'text-violet-300'
          }`}
        >
          {safeVal === 0 ? '?? / 100' : `${safeVal} / 100`}
        </span>
      </div>
      <div className="w-full h-3 bg-zinc-900 border border-zinc-800 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-300 ${
            isRevealed
              ? 'bg-gradient-to-r from-violet-600 via-rose-500 to-fuchsia-400'
              : 'bg-gradient-to-r from-zinc-700 via-violet-600 to-violet-400'
          }`}
          style={{ width: `${safeVal}%` }}
        />
      </div>
      <p className="text-[11px] text-zinc-400 font-sans">{hint}</p>
    </div>
  );
}

export function RelationshipsModal({
  stats,
  initialTab = 'hunter',
  presentCompanion = null,
  onClose,
}: RelationshipsModalProps) {
  const cosmicUnlocked = (stats.insight ?? 0) >= 50;
  const [activeTab, setActiveTab] = useState<'hunter' | 'crow' | 'factions' | 'choir' | 'cosmic'>(
    initialTab === 'cosmic' && !cosmicUnlocked ? 'hunter' : initialTab
  );
  const [hunterSprites, setHunterSprites] = useState<ProcessedHunterSprites | null>(null);
  const [crowSprites, setCrowSprites] = useState<ProcessedCrowSprites | null>(null);
  const [eileenSprites, setEileenSprites] = useState<ProcessedEileenSprites | null>(null);
  const [alfredSprites, setAlfredSprites] = useState<ProcessedAlfredSprites | null>(null);
  const [valtrSprites, setValtrSprites] = useState<ProcessedValtrSprites | null>(null);
  const [dwellerSprites, setDwellerSprites] = useState<ProcessedDwellerSprites | null>(null);
  const [mariaSprites, setMariaSprites] = useState<ProcessedMariaSprites | null>(null);
  const [choirSprites, setChoirSprites] = useState<ProcessedChoirSprites | null>(null);

  useEffect(() => {
    let mounted = true;
    getHunterSprites()
      .then((res) => {
        if (mounted) setHunterSprites(res);
      })
      .catch(() => {});
    getCrowSprites()
      .then((res) => {
        if (mounted) setCrowSprites(res);
      })
      .catch(() => {});
    getEileenSprites()
      .then((res) => {
        if (mounted) setEileenSprites(res);
      })
      .catch(() => {});
    getAlfredSprites()
      .then((res) => {
        if (mounted) setAlfredSprites(res);
      })
      .catch(() => {});
    getValtrSprites()
      .then((res) => {
        if (mounted) setValtrSprites(res);
      })
      .catch(() => {});
    getDwellerSprites()
      .then((res) => {
        if (mounted) setDwellerSprites(res);
      })
      .catch(() => {});
    getMariaSprites()
      .then((res) => {
        if (mounted) setMariaSprites(res);
      })
      .catch(() => {});
    getChoirSprites()
      .then((res) => {
        if (mounted) setChoirSprites(res);
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  const presentAwareness =
    presentCompanion === 'hunter'
      ? stats.hunterAwareness ?? 0
      : presentCompanion === 'crow'
      ? stats.crowAwareness ?? 0
      : 0;
  const isFourthWallActive = presentCompanion !== null && presentAwareness >= 45;
  const isSpyingOnRival =
    isFourthWallActive &&
    ((presentCompanion === 'hunter' && activeTab === 'crow') ||
      (presentCompanion === 'crow' && activeTab === 'hunter'));

  const fourthWallIntrusion: {
    speaker: string;
    quote: string;
    isAngry: boolean;
  } | null = !isFourthWallActive
    ? null
    : presentCompanion === 'hunter'
    ? activeTab === 'hunter'
      ? {
          speaker: 'นักล่าปริศนา (Male Hunter)',
          quote:
            '“เจ้ากำลังแอบมองร่องรอยพวกนั้นเพื่อหยั่งใจข้ารึ? หึ... ไม่ต้องเพ่งดูให้เสียเวลาหรอก เพราะทั้งใจและความคลั่งของข้า มันเลยจุดที่เจ้าจะวัดได้ไปนานแล้ว”',
          isAngry: false,
        }
      : activeTab === 'crow'
      ? {
          speaker: 'นักล่าปริศนา (Male Hunter)',
          quote:
            '“นี่เจ้า... กล้าแอบนึกถึงไอ้ขุนนางอีกาเคนเฮิร์สต์นั่นต่อหน้าข้าเลยงั้นรึ?! เลิกชายตาไปทางนั้นเดี๋ยวนี้ ก่อนที่ข้าจะไปตัดลิ้นมัน!”',
          isAngry: true,
        }
      : activeTab === 'factions'
      ? {
          speaker: 'นักล่าปริศนา (Male Hunter)',
          quote:
            '“...กำลังตรวจดูรายชื่อคนนอกพวกนั้นอยู่รึ? อย่าไว้ใจภาคีไหนให้มากนัก ไม่ว่าจะอีกาเฒ่า เพชฌฆาต หรือสมาพันธ์ไหนก็ตาม... คนที่คอยเฝ้าเจ้าอยู่จริงมีแค่ข้า”',
          isAngry: false,
        }
      : {
          speaker: 'นักล่าปริศนา (Male Hunter)',
          quote:
            '“ปิดหน้าต่างนั้นเสีย... เสียงกระซิบเบื้องบนนั่นไม่ใช่สิ่งที่มนุษย์ควรเงี่ยหูฟัง ยิ่งเจ้ามองมันนานเท่าไร... ข้ายิ่งกลัวว่าจะดึงเจ้ากลับมาจากความมืดไม่ได้”',
          isAngry: false,
        }
    : activeTab === 'crow'
    ? {
        speaker: 'อีกาโลหิต (Bloody Crow of Cainhurst)',
        quote:
          '“หึ... สายตาช่างอ่านยากเสียจริง เจ้ากำลังอยากรู้ว่าขุนนางอย่างข้าให้ค่าเจ้ามากแค่ไหนงั้นหรือ? ลองสบตาข้าให้นานกว่านี้สิ...”',
        isAngry: false,
      }
    : activeTab === 'hunter'
    ? {
        speaker: 'อีกาโลหิต (Bloody Crow of Cainhurst)',
        quote:
          '“น่าขันสิ้นดี... ยืนอยู่ต่อหน้าข้าแท้ๆ แต่ใจกลับแอบชำเลืองไปหาไอ้สุนัขรับใช้ศาสนจักรนั่น... เจ้ากำลังท้าทายความอดทนของข้าอยู่หรือไง?”',
        isAngry: true,
      }
    : activeTab === 'factions'
    ? {
        speaker: 'อีกาโลหิต (Bloody Crow of Cainhurst)',
        quote:
          '“หึ... ช่างระวังตัวดีนี่ หมอน้อย คนของศาสนจักรและพวก Executioners ไม่เคยมอบความเมตตาให้โลหิตเคนเฮิร์สต์... อย่าปล่อยให้พวกมันรู้ที่ซ่อนของเราก็พอ”',
        isAngry: false,
      }
    : {
        speaker: 'อีกาโลหิต (Bloody Crow of Cainhurst)',
        quote:
          '“...เจ้าได้ยินเสียงของพวกมันแล้วสินะ? ทั้งโลหิตต้องสาปและจันทราเบื้องบนต่างก็กระหายดวงตาของเจ้าไม่แพ้กัน จงจับมือข้าไว้ให้แน่นก่อนจะหลงไปในเสียงนั้น”',
        isAngry: false,
      };

  useEffect(() => {
    if (isFourthWallActive) {
      audioManager.playHeartbeat();
    }
  }, [isFourthWallActive, activeTab]);

  const hunterTier = getHunterRelationshipTier(stats);
  const crowTier = getCrowRelationshipTier(stats);

  const hunterPortraitKey: HunterPortraitEmotion = stats.yandereActive
    ? 'yandere'
    : stats.intimacy >= 60
    ? 'blush'
    : stats.intimacy >= 40 || stats.guardedness <= 45
    ? 'tired'
    : stats.guardedness <= 68
    ? 'suspicious'
    : 'cold';

  const crowTrust = getCrowTrust(stats.crowGuardedness);
  const crowPortraitKey: CrowPortraitEmotion =
    (stats.crowObsession ?? 0) >= 65
      ? 'yandere'
      : stats.crowAffinity >= 55
      ? 'invite'
      : crowTrust >= 50
      ? 'haughty'
      : stats.crowAffinity >= 25
      ? 'amused'
      : 'normal';

  const hunterCapHint =
    stats.day <= 4
      ? 'ช่วงวันที่ 1-4 เพดานความผูกพันสูงสุดอยู่ที่ 30 (ค่อยๆ สร้างความคุ้นชิน)'
      : stats.familiarity < 65
      ? 'เพดานปัจจุบันอยู่ที่ 60 (เพิ่มความคุ้นชิน ≥ 65 เพื่อปลดล็อกถึง 100)'
      : 'ปลดล็อกเพดานสูงสุด 100 แล้ว';

  const crowCap = stats.day <= 7 ? 35 : stats.day <= 15 ? 70 : 100;
  const crowCapHint =
    stats.day <= 7
      ? `ช่วงวันที่ 1-7 เพดานความลุ่มหลงสูงสุดอยู่ที่ ${crowCap}`
      : stats.day <= 15
      ? `ช่วงวันที่ 8-15 เพดานความลุ่มหลงสูงสุดอยู่ที่ ${crowCap}`
      : 'ปลดล็อกเพดานสูงสุด 100 แล้ว';

  const crowRescueReady = crowTrust >= 75 && stats.crowAffinity >= 50;
  const hunterStalkerLocked = stats.intimacy >= 90 || stats.obsession >= 90;
  const crowStalkerLocked =
    stats.crowAffinity >= 90 ||
    (stats.crowIntimacy ?? 5) >= 90 ||
    (stats.crowObsession ?? 0) >= 90;

  const crossMem = React.useMemo(() => loadCrossRunMemory(), []);
  const cycleCount = Math.max(stats.cycleNumber || 0, crossMem.newGameCount || 1);
  const cycleBadge = getCycleStatusBadge(cycleCount);
  const lastRouteLabel =
    crossMem.lastRoute === 'crow'
      ? 'Bloody Crow'
      : crossMem.lastRoute === 'hunter'
      ? 'Male Hunter'
      : null;
  const hasRememberedDetails =
    cycleCount >= 2 &&
    Boolean(
      crossMem.lastEndingTitle ||
        crossMem.lastGiftedItemName ||
        crossMem.lastCompletedRealTime
    );
  const cycleMemorySummary = (() => {
    if (!hasRememberedDetails) return null;
    const parts: string[] = [];
    if (crossMem.lastEndingTitle) parts.push(`"${crossMem.lastEndingTitle}"`);
    if (crossMem.lastGiftedItemName) parts.push(`ของขวัญ: ${crossMem.lastGiftedItemName}`);
    if (crossMem.lastCompletedRealTime) parts.push(`เวลา ${crossMem.lastCompletedRealTime}`);
    if (lastRouteLabel) parts.push(`รูท ${lastRouteLabel}`);
    return `ความทรงจำข้ามวัฏจักร (รอบที่ ${cycleCount}): จดจำ ${parts.join(' · ')}`;
  })();

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          audioManager.playClick();
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-2 sm:p-4 font-serif"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#111115] border border-zinc-800 w-[95vw] max-w-2xl max-h-[85dvh] sm:max-h-[90dvh] rounded-xl shadow-2xl flex flex-col text-zinc-200 overflow-hidden"
      >
        {/* Sticky Header */}
        <div className="sticky top-0 z-50 bg-[#111115]/95 backdrop-blur-md flex items-center justify-between border-b border-zinc-800 px-4 py-3 sm:px-6 sm:py-4 shrink-0">
          <div className="flex items-center space-x-2 min-w-0">
            <Heart className="w-5 h-5 text-rose-500 shrink-0" />
            <div className="min-w-0">
              <h2 className="text-sm sm:text-lg font-bold text-zinc-100 truncate">
                ความสัมพันธ์ & สถานะตัวละคร (Status)
              </h2>
              <p className="text-[11px] font-mono text-zinc-400 truncate">
                {stats.playerName
                  ? `นามของคุณ: ${stats.playerName} (ล็อกในรอบนี้)`
                  : 'นามของคุณ: ยังไม่เปิดเผยนาม (หมอ / เจ้า)'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              audioManager.playClick();
              onClose();
            }}
            className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-lg bg-zinc-900/90 hover:bg-zinc-800 border border-zinc-700 text-zinc-400 hover:text-white transition cursor-pointer shrink-0"
            aria-label="ปิดหน้าต่าง"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-3 sm:p-5 flex-1 min-h-0 flex flex-col space-y-3 overflow-hidden">
        {/* Character Switch Tabs */}
        <div
          className={`grid gap-2 shrink-0 ${
            cosmicUnlocked ? 'grid-cols-2 sm:grid-cols-5' : 'grid-cols-2 sm:grid-cols-4'
          }`}
        >
          <button
            type="button"
            onClick={() => setActiveTab('hunter')}
            className={`min-h-[44px] px-2.5 py-2 rounded-lg border text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
              activeTab === 'hunter'
                ? 'bg-rose-950/80 border-rose-500 text-rose-100 shadow-[0_0_16px_rgba(225,29,72,0.28)]'
                : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:border-zinc-700'
            }`}
          >
            <Shield className="w-4 h-4 text-rose-400 shrink-0" />
            <span className="truncate">Male Hunter</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('crow')}
            className={`min-h-[44px] px-2.5 py-2 rounded-lg border text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
              activeTab === 'crow'
                ? 'bg-slate-900 border-slate-400 text-slate-100 shadow-[0_0_16px_rgba(148,163,184,0.25)]'
                : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:border-zinc-700'
            }`}
          >
            <Crown className="w-4 h-4 text-slate-300 shrink-0" />
            <span className="truncate">Bloody Crow</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('factions')}
            title="พันธมิตร & ภาคี (Allies & Covenants)"
            className={`min-h-[44px] px-2 py-2 rounded-lg border text-[11px] sm:text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
              activeTab === 'factions'
                ? 'bg-emerald-950/80 border-emerald-500 text-emerald-100 shadow-[0_0_16px_rgba(16,185,129,0.25)]'
                : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:border-zinc-700'
            }`}
          >
            <Users className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="truncate">พันธมิตร & ภาคี</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('choir')}
            title="ผู้ส่งสารแห่ง The Choir (Research & Dependence)"
            className={`min-h-[44px] px-2 py-2 rounded-lg border text-[11px] sm:text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
              activeTab === 'choir'
                ? 'bg-slate-900 border-indigo-400 text-indigo-100 shadow-[0_0_16px_rgba(129,140,248,0.3)]'
                : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:border-zinc-700'
            }`}
          >
            <Eye className="w-4 h-4 text-indigo-300 shrink-0" />
            <span className="truncate">The Choir</span>
          </button>
          {cosmicUnlocked && (
            <button
              type="button"
              onClick={() => setActiveTab('cosmic')}
              title="เสียงเพรียกแห่งจักรวาล (Cosmic Resonance)"
              className={`min-h-[44px] px-2 py-2 rounded-lg border text-[11px] sm:text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                activeTab === 'cosmic'
                  ? 'bg-violet-950/90 border-violet-400 text-violet-100 shadow-[0_0_18px_rgba(139,92,246,0.42)]'
                  : 'bg-[#120b1f] border-violet-900/70 text-violet-300 hover:text-violet-100 hover:border-violet-500'
              }`}
            >
              <Eye className="w-4 h-4 text-violet-300 shrink-0 animate-pulse" />
              <span className="truncate">เสียงเพรียกจักรวาล</span>
            </button>
          )}
        </div>

        {/* Break the 4th Wall Intrusion Banner (when present companion has ??? >= 45) */}
        {fourthWallIntrusion && (
          <div
            key={`${presentCompanion}-${activeTab}`}
            className={`shrink-0 rounded-xl border p-3 sm:p-3.5 flex items-start gap-3 animate-fadeIn ${
              isSpyingOnRival
                ? 'bg-gradient-to-r from-rose-950/90 via-[#1a0810] to-zinc-950 border-rose-500/90 shadow-[0_0_24px_rgba(225,29,72,0.35)]'
                : 'bg-gradient-to-r from-violet-950/75 via-[#140d1f] to-zinc-950 border-violet-500/80 shadow-[0_0_22px_rgba(139,92,246,0.28)]'
            }`}
          >
            <div
              className={`w-12 h-12 sm:w-14 sm:h-14 shrink-0 rounded-lg overflow-hidden border bg-black/90 flex items-end justify-center ${
                isSpyingOnRival ? 'border-rose-500' : 'border-violet-400/80'
              }`}
            >
              {presentCompanion === 'hunter' &&
                (hunterSprites?.portraits[isSpyingOnRival ? 'yandere' : hunterPortraitKey] ? (
                  <img
                    src={hunterSprites.portraits[isSpyingOnRival ? 'yandere' : hunterPortraitKey]}
                    alt="Male Hunter Gaze"
                    className="w-full h-full object-cover object-top crisp-pixel"
                  />
                ) : (
                  <Eye className="w-5 h-5 text-rose-400 m-auto" />
                ))}
              {presentCompanion === 'crow' &&
                (crowSprites?.portraits[isSpyingOnRival ? 'mocking' : crowPortraitKey] ? (
                  <img
                    src={crowSprites.portraits[isSpyingOnRival ? 'mocking' : crowPortraitKey]}
                    alt="Bloody Crow Gaze"
                    className="w-full h-full object-cover object-top crisp-pixel"
                  />
                ) : (
                  <Eye className="w-5 h-5 text-violet-300 m-auto" />
                ))}
            </div>
            <div className="flex-1 min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1 text-[11px] font-mono font-bold uppercase tracking-wide ${
                    isSpyingOnRival ? 'text-rose-300' : 'text-violet-300'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5 animate-pulse shrink-0" />
                  {fourthWallIntrusion.speaker}
                </span>
                <span
                  className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${
                    isSpyingOnRival
                      ? 'bg-rose-950/90 border-rose-500/70 text-rose-200'
                      : 'bg-violet-950/80 border-violet-500/60 text-violet-200'
                  }`}
                >
                  มองทะลุหน้าต่าง UI
                </span>
              </div>
              <p
                className={`text-xs sm:text-sm italic leading-relaxed ${
                  isSpyingOnRival ? 'text-rose-100' : 'text-violet-100'
                }`}
              >
                {personalizeTextWithPlayerName(
                  fourthWallIntrusion.quote,
                  stats.playerName,
                  fourthWallIntrusion.speaker
                )}
              </p>
            </div>
          </div>
        )}

        {/* Body */}
        <div className="overflow-y-auto flex-1 pr-1 space-y-4">
          {activeTab === 'hunter' ? (
            <>
              {/* Portrait + Relationship Level Card */}
              <div className="flex flex-col sm:flex-row items-center sm:items-stretch gap-4 bg-zinc-950/70 border border-zinc-800 rounded-xl p-4">
                <div className="relative w-28 h-28 sm:w-32 sm:h-32 shrink-0 rounded-lg border-2 border-rose-900/80 bg-[#0b0b0f] overflow-hidden flex items-end justify-center shadow-lg">
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(159,18,57,0.35)_0%,rgba(10,10,14,0.95)_75%)] pointer-events-none" />
                  {hunterSprites?.portraits[hunterPortraitKey] && (
                    <img
                      src={hunterSprites.portraits[hunterPortraitKey]}
                      alt="Male Hunter Portrait"
                      className="relative z-10 w-full h-full object-cover object-top transition-none crisp-pixel"
                    />
                  )}
                </div>

                <div className="flex-1 flex flex-col justify-center space-y-2 text-center sm:text-left">
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                    <h3 className="text-base sm:text-lg font-bold text-rose-100">
                      นักล่าปริศนา (Male Hunter)
                    </h3>
                    <span
                      className={`px-2.5 py-0.5 rounded border text-[11px] font-mono ${hunterTier.badgeClass}`}
                    >
                      {hunterTier.title}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-zinc-300 font-sans leading-relaxed">
                    {hunterTier.desc}
                  </p>
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1 text-[11px] font-mono">
                    <span className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-zinc-300">
                      สถานะปัจจุบัน: {stats.isHunterPresent ? 'อยู่ในห้องขังใต้ดิน' : 'ออกไปล่าอสูรข้างนอก'}
                    </span>
                    {hunterStalkerLocked && (
                      <span className="px-2 py-0.5 rounded bg-rose-950 border border-rose-500 text-rose-100 animate-pulse flex items-center gap-1">
                        <Flame className="w-3 h-3" />
                        เฝ้าติดในห้องขังทุกวัน (≥ 90)
                      </span>
                    )}
                    {stats.yandereActive && !hunterStalkerLocked && (
                      <span className="px-2 py-0.5 rounded bg-rose-950 border border-rose-600 text-rose-200 animate-pulse flex items-center gap-1">
                        <Flame className="w-3 h-3" />
                        Yandere Route Active
                      </span>
                    )}
                    {cycleBadge && (
                      <span
                        className={`px-2 py-0.5 rounded border flex items-center gap-1 ${cycleBadge.badgeClass}`}
                        title={cycleBadge.desc}
                      >
                        <Eye className="w-3 h-3 shrink-0" />
                        {cycleBadge.title}
                      </span>
                    )}
                  </div>
                  {cycleMemorySummary && (
                    <div className="mt-1 px-2.5 py-1.5 rounded-lg bg-violet-950/55 border border-violet-500/60 text-[11px] font-sans text-violet-100 leading-snug">
                      {cycleMemorySummary}
                    </div>
                  )}
                </div>
              </div>

              {/* Large Hunter Stat Bars */}
              <div className="space-y-2.5">
                <LargeStatBar
                  label="ความระแวง (Guardedness)"
                  value={stats.guardedness}
                  barClass="bg-gradient-to-r from-rose-700 to-rose-500"
                  valueClass="text-rose-300"
                  hint="ยิ่งลดต่ำลง ยิ่งเปิดใจยอมเล่าอดีตและอนุญาตให้คุณออกไปสำรวจคู่กับเขา"
                />
                <LargeStatBar
                  label="ความคุ้นชิน (Familiarity)"
                  value={stats.familiarity}
                  barClass="bg-gradient-to-r from-amber-600 to-amber-400"
                  valueClass="text-amber-300"
                  hint="ต้องสะสมความคุ้นชินถึง 65 เพื่อปลดล็อกเพดานความผูกพันขั้นสูง"
                />
                <LargeStatBar
                  label="ความผูกพัน (Intimacy)"
                  value={stats.intimacy}
                  barClass="bg-gradient-to-r from-emerald-600 to-emerald-400"
                  valueClass="text-emerald-300"
                  hint={hunterCapHint}
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <LargeStatBar
                    label="ความหมกมุ่น (Obsession)"
                    value={stats.obsession}
                    barClass="bg-gradient-to-r from-fuchsia-700 to-rose-500"
                    valueClass="text-fuchsia-300"
                  />
                  <LargeStatBar
                    label="คำสาปโลหิตอสูร (Beasthood Curse)"
                    value={stats.toxic}
                    barClass="bg-gradient-to-r from-red-800 to-orange-500"
                    valueClass="text-orange-300"
                  />
                </div>
                <MysteryAwarenessBar value={stats.hunterAwareness ?? 0} />
              </div>
            </>
          ) : activeTab === 'crow' ? (
            <>
              {/* Portrait + Relationship Level Card */}
              <div className="flex flex-col sm:flex-row items-center sm:items-stretch gap-4 bg-zinc-950/70 border border-slate-800 rounded-xl p-4">
                <div className="relative w-28 h-28 sm:w-32 sm:h-32 shrink-0 rounded-lg border-2 border-slate-600/80 bg-[#0b0b0f] overflow-hidden flex items-end justify-center shadow-lg">
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(100,116,139,0.35)_0%,rgba(10,10,14,0.95)_75%)] pointer-events-none" />
                  {crowSprites?.portraits[crowPortraitKey] && (
                    <img
                      src={crowSprites.portraits[crowPortraitKey]}
                      alt="Bloody Crow Portrait"
                      className="relative z-10 w-full h-full object-cover object-top transition-none crisp-pixel"
                    />
                  )}
                </div>

                <div className="flex-1 flex flex-col justify-center space-y-2 text-center sm:text-left">
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                    <h3 className="text-base sm:text-lg font-bold text-slate-100">
                      อีกาโลหิตแห่งเคนเฮิร์สต์ (Bloody Crow)
                    </h3>
                    <span
                      className={`px-2.5 py-0.5 rounded border text-[11px] font-mono ${crowTier.badgeClass}`}
                    >
                      {crowTier.title}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-zinc-300 font-sans leading-relaxed">
                    {crowTier.desc}
                  </p>
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1 text-[11px] font-mono">
                    <span
                      className={`px-2 py-0.5 rounded border flex items-center gap-1 ${
                        crowRescueReady
                          ? 'bg-rose-950/90 border-rose-500 text-rose-200'
                          : 'bg-zinc-900 border-zinc-800 text-zinc-400'
                      }`}
                    >
                      <Sparkles className="w-3 h-3" />
                      {crowRescueReady
                        ? 'พร้อมพุ่งช่วยชีวิตในสวนร้างหลังโบสถ์และย่านอันตราย'
                        : 'ปฏิกิริยาช่วยชีวิต: ต้องการความไว้ใจอีกา ≥ 75 & ลุ่มหลง ≥ 50'}
                    </span>
                    {crowStalkerLocked && (
                      <span className="px-2 py-0.5 rounded bg-rose-950 border border-rose-500 text-rose-100 animate-pulse flex items-center gap-1">
                        <Flame className="w-3 h-3" />
                        เฝ้าติดมาหาถึงห้องขังทุกวัน (≥ 90)
                      </span>
                    )}
                    {cycleBadge && (
                      <span
                        className={`px-2 py-0.5 rounded border flex items-center gap-1 ${cycleBadge.badgeClass}`}
                        title={cycleBadge.desc}
                      >
                        <Eye className="w-3 h-3 shrink-0" />
                        {cycleBadge.title}
                      </span>
                    )}
                  </div>
                  {cycleMemorySummary && (
                    <div className="mt-1 px-2.5 py-1.5 rounded-lg bg-violet-950/55 border border-violet-500/60 text-[11px] font-sans text-violet-100 leading-snug">
                      {cycleMemorySummary}
                    </div>
                  )}
                </div>
              </div>

              {/* Large Bloody Crow Stat Bars (Full Suite matching Male Hunter) */}
              <div className="space-y-2.5">
                <LargeStatBar
                  label="ความไว้ใจของอีกา (Crow Trust)"
                  value={crowTrust}
                  barClass="bg-gradient-to-r from-slate-600 via-sky-500 to-rose-400"
                  valueClass="text-sky-200"
                  hint="ความไว้วางใจที่อีกาเคนเฮิร์สต์มอบให้เจ้า (เพิ่มขึ้นเมื่อโต้ตอบอย่างสมศักดิ์ศรีหรือมอบของขวัญที่ถูกใจ)"
                />
                <LargeStatBar
                  label="ความลุ่มหลงโลหิต (Blood Affinity)"
                  value={stats.crowAffinity}
                  barClass="bg-gradient-to-r from-rose-700 to-pink-500"
                  valueClass="text-rose-300"
                  hint={crowCapHint}
                />
                <LargeStatBar
                  label="ความผูกพัน (Intimacy)"
                  value={stats.crowIntimacy ?? 5}
                  barClass="bg-gradient-to-r from-emerald-600 to-emerald-400"
                  valueClass="text-emerald-300"
                  hint="สายสัมพันธ์ส่วนตัวที่ก่อตัวขึ้นใต้หน้ากากเหล็กแห่งเคนเฮิร์สต์"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <LargeStatBar
                    label="ความหมกมุ่น (Obsession)"
                    value={stats.crowObsession ?? 0}
                    barClass="bg-gradient-to-r from-fuchsia-700 to-rose-500"
                    valueClass="text-fuchsia-300"
                  />
                  <LargeStatBar
                    label="คำสาปโลหิตต้องสาป (Vileblood Curse)"
                    value={stats.crowCurse ?? 15}
                    barClass="bg-gradient-to-r from-red-800 to-rose-500"
                    valueClass="text-rose-300"
                  />
                </div>
                <LargeStatBar
                  label="ระดับสายตาศาสนจักร (Church Suspicion)"
                  value={stats.churchSuspicion}
                  barClass="bg-gradient-to-r from-indigo-700 to-violet-400"
                  valueClass="text-violet-300"
                  hint="ความสงสัยของพวกนักบวชศาสนจักรต่อการเคลื่อนไหวของคุณและพันธมิตร"
                />
                <MysteryAwarenessBar value={stats.crowAwareness ?? 0} />
              </div>
            </>
          ) : activeTab === 'choir' ? (
            /* The Choir Tab */
            (() => {
              const choirUnlocked = isChoirRouteUnlocked(stats);
              const choirStage = getChoirStage(stats);
              const choirStageName = getChoirStageName(choirStage);
              const choirSummary = getChoirStatusSummary(stats);
              const choirAffinityVal = stats.choirAffinity ?? 0;
              const choirControlVal = stats.choirControl ?? 0;
              const choirDependenceVal = stats.choirInsightDependence ?? 0;
              const choirPortraitKey = isChoirInfatuated(stats)
                ? 'blush'
                : resolveChoirPortraitEmotion(
                    choirControlVal >= 45 || choirDependenceVal >= 45 ? 'whip' : 'stand',
                    '',
                    stats
                  );
              const choirStageDesc =
                choirStage === 3
                  ? 'พวกเขาไม่ยอมปล่อย "เครื่องมือสำคัญ" ให้หลุดมืออีกต่อไป พร้อมทำทุกวิถีทางเพื่อควบคุมและผูกมัดคุณไว้กับหอวิจัยเบื้องบน'
                  : choirStage === 2
                  ? 'The Choir เริ่มพึ่งพาตัวอย่างโลหิตของคุณเป็นเกราะต้านความคลั่งของคณะนักวิจัย ความต้องการที่มีต่อคุณเริ่มเด่นชัดขึ้น'
                  : 'นักวิจัยชุดคลุมขาวบันทึกระดับเลือดต้านความคลั่งของคุณอย่างสุขุม รักษาระยะห่างและประเมินผลอย่างเยือกเย็น';

              const choirBadgeClass =
                choirStage === 3
                  ? 'bg-rose-950/90 text-rose-200 border-rose-500'
                  : choirStage === 2
                  ? 'bg-indigo-950/90 text-indigo-200 border-indigo-400'
                  : 'bg-slate-900 text-slate-200 border-slate-600';

              return (
                <>
                  {/* Portrait + Choir Stage Card */}
                  <div className="flex flex-col sm:flex-row items-center sm:items-stretch gap-4 bg-zinc-950/75 border border-indigo-950/80 rounded-xl p-4">
                    <div className="relative w-28 h-28 sm:w-32 sm:h-32 shrink-0 rounded-lg border-2 border-indigo-500/70 bg-[#0b0b12] overflow-hidden flex items-end justify-center shadow-lg">
                      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(99,102,241,0.32)_0%,rgba(10,10,16,0.95)_75%)] pointer-events-none" />
                      {choirSprites?.portraits[choirPortraitKey] ? (
                        <img
                          src={choirSprites.portraits[choirPortraitKey]}
                          alt="Choir Envoy Portrait"
                          className="relative z-10 w-full h-full object-cover object-top transition-none crisp-pixel"
                        />
                      ) : (
                        <Eye className="w-8 h-8 text-indigo-300 m-auto relative z-10" />
                      )}
                    </div>

                    <div className="flex-1 flex flex-col justify-center space-y-2 text-center sm:text-left">
                      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                        <h3 className="text-base sm:text-lg font-bold text-indigo-100">
                          ผู้ส่งสารแห่ง The Choir (Choir Envoy)
                        </h3>
                        <span
                          className={`px-2.5 py-0.5 rounded border text-[11px] font-mono ${choirBadgeClass}`}
                        >
                          ระยะที่ {choirStage}: {choirStageName}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-zinc-300 font-sans leading-relaxed">
                        {choirStageDesc}
                      </p>
                      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1 text-[11px] font-mono">
                        <span
                          className={`px-2 py-0.5 rounded border ${
                            choirSummary.isNearControl
                              ? 'bg-rose-950/85 border-rose-500 text-rose-200'
                              : 'bg-zinc-900 border-zinc-700 text-indigo-200'
                          }`}
                        >
                          แนวโน้ม: {choirSummary.tendencyLabel}
                        </span>
                        <span className="px-2.5 py-1 rounded bg-zinc-900 border border-zinc-800 text-zinc-300 font-sans leading-relaxed text-left">
                          {stats.hunterBetrayedChurch
                            ? 'ถูกตัดขาดหลังแปรพักตร์จากศาสนจักร'
                            : !choirUnlocked
                            ? CHOIR_LOCK_REASON
                            : stats.lastChoirVisitDay === stats.day
                            ? 'ลงตรวจที่ห้องขังแล้ววันนี้ (1/1)'
                            : 'กำหนดลงตรวจอัตโนมัติ: ช่วงกลางวัน / ยามเย็น (ที่ห้องขัง)'}
                        </span>
                        {canTriggerEnding32(stats) && (
                          <span className="px-2 py-0.5 rounded bg-rose-950 border border-rose-500 text-rose-100 animate-pulse flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3 shrink-0" />
                            เกณฑ์ยอมจำนนครบแล้ว (≥ 55)
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Three Core Choir Gauges (0–100) */}
                  <div className="space-y-2.5">
                    <LargeStatBar
                      label="ความเข้ากันกับ The Choir (Choir Affinity)"
                      value={choirAffinityVal}
                      barClass="bg-gradient-to-r from-slate-600 via-sky-500 to-indigo-400"
                      valueClass="text-sky-300"
                      hint="ระดับการยอมรับและความร่วมมือในการตรวจทดลอง (การยื่น Brain Fluid / ขวดเลือด / จดหมาย จะเพิ่มค่านี้โดยไม่เพิ่มการควบคุม)"
                    />
                    <LargeStatBar
                      label="การควบคุมของ The Choir (Choir Control)"
                      value={choirControlVal}
                      barClass="bg-gradient-to-r from-indigo-800 via-violet-600 to-rose-500"
                      valueClass="text-violet-300"
                      hint="อำนาจควบคุมและพันธนาการจากหอวิจัย (ลดลงได้ด้วยการให้ข้อมูลเท็จหรือขอหยุดการทดลอง · ≥ 55 เปิดทางสู่ฉากจบหอสูง)"
                    />
                    <LargeStatBar
                      label="การพึ่งพาโลหิตกันคลั่ง (Insight Dependence)"
                      value={choirDependenceVal}
                      barClass="bg-gradient-to-r from-teal-700 via-emerald-500 to-amber-400"
                      valueClass="text-emerald-300"
                      hint="ระดับที่คณะ The Choir ต้องพึ่งพาโลหิตของคุณในการต้านความคลั่งเบื้องบน (≥ 55 จะทำให้ไม่ยอมปล่อยคุณไป)"
                    />
                  </div>
                </>
              );
            })()
          ) : activeTab === 'cosmic' ? (
            /* Cosmic Resonance Tab — The 4 Great Ones (Unlocked at Insight >= 50) */
            (() => {
              const maxAwareness = Math.max(
                stats.hunterAwareness ?? 0,
                stats.crowAwareness ?? 0
              );
              const playerAddressed = maxAwareness >= 60;
              const ebrietasMet = Boolean(stats.storyFlags?.met_ebrietas_altar);
              const oedonTouched = Boolean(
                stats.storyFlags?.great_one_clue_oedon ||
                  stats.storyFlags?.arianna_blood_taken
              );
              const moonActive = stats.isBloodMoon || stats.cordsConsumed > 0;
              const greatOnes = [
                {
                  id: 'ebrietas',
                  name: 'Ebrietas, Daughter of the Cosmos',
                  role: 'ธิดาผู้ถูกทิ้งร้างแห่งจักรวาล · แท่นบูชาแห่งความสิ้นหวัง',
                  value: Math.min(100, (stats.insight ?? 0) + (ebrietasMet ? 20 : 0)),
                  tone: 'from-sky-600 via-cyan-400 to-indigo-300',
                  valueClass: 'text-cyan-300',
                  borderClass: playerAddressed
                    ? 'bg-[#090d1f]/90 border-cyan-400/80 shadow-[0_0_20px_rgba(34,211,238,0.22)]'
                    : 'bg-zinc-950/80 border-sky-900/70',
                  whisper: playerAddressed
                    ? '“...เจ้าที่นั่งมองอยู่เบื้องหลังกระจกสว่างนั้น... ข้าถูกทอดทิ้งไว้ใต้ผืนดินนานเกินไปแล้ว ช่วยเลือกให้หมอน้อยลงมาหาข้าทีได้ไหม? ความเงียบของดวงดาวมันหนาวเหลือเกิน...”'
                    : '“...หิมะของดวงดาวร่วงหล่นบนปีกที่ฉีกขาดของข้า... ผู้คนในศาสนจักรล้วนเรียกเลือดข้าว่ายา แต่ไม่เคยมีใครเรียกข้าว่าสหายเลย...”',
                  hint: ebrietasMet
                    ? 'สื่อสารโดยตรง ณ แท่นบูชาแห่งความสิ้นหวังแล้ว'
                    : 'ปลดล็อกทางลับแท่นบูชาแห่งความสิ้นหวังเมื่อ Insight ≥ 45',
                },
                {
                  id: 'oedon',
                  name: 'Formless Oedon',
                  role: 'สุรเสียงไร้รูป · โบสถ์และสุสานโอเดียน',
                  value: Math.min(
                    100,
                    Math.round((stats.insight ?? 0) * 0.9) + (oedonTouched ? 15 : 0)
                  ),
                  tone: 'from-rose-800 via-fuchsia-600 to-violet-300',
                  valueClass: 'text-fuchsia-300',
                  borderClass: playerAddressed
                    ? 'bg-[#17091f]/90 border-fuchsia-400/80 shadow-[0_0_20px_rgba(217,70,239,0.22)]'
                    : 'bg-zinc-950/80 border-fuchsia-900/60',
                  whisper: playerAddressed
                    ? '“เจ้าไม่ได้เพียงแค่อ่านถ้อยคำ... เจ้าคือเสียงที่เราฝากไว้ในกะโหลกของผู้เล่นทุกคน ทุกครั้งที่นิ้วเจ้ากดเลือกเส้นทาง เลือดในโบสถ์โอเดียนก็กระเพื่อมตามจังหวะหายใจของเจ้า...”'
                    : '“ข้าไร้กาย ไร้เงา ทว่าข้าร่ำไห้อยู่ในทุกหยาดโลหิตอันบริสุทธิ์ที่ไหลผ่านเข็มเงินของเจ้า... แม้แต่เลือดของสตรีแห่งโอเดียนก็กำลังตอบรับข้า”',
                  hint: oedonTouched
                    ? 'สุรเสียงไร้รูปผูกพันกับสายเลือดในรอบนี้แล้ว'
                    : 'เยือนโบสถ์โอเดียนเพื่อสัมผัสสายเลือดที่เชื่อมถึงโอเดียน',
                },
                {
                  id: 'flora',
                  name: 'Moon Presence (Flora)',
                  role: 'จันทราสีเลือด · ผู้อยู่เบื้องหลังความฝันนักล่า',
                  value: Math.min(
                    100,
                    Math.round((stats.insight ?? 0) * 0.75) +
                      (moonActive ? 25 : 0) +
                      Math.min(20, (stats.cordsConsumed ?? 0) * 8)
                  ),
                  tone: 'from-red-900 via-rose-500 to-amber-300',
                  valueClass: 'text-rose-300',
                  borderClass: playerAddressed
                    ? 'bg-[#1d0810]/90 border-rose-500/85 shadow-[0_0_22px_rgba(244,63,94,0.28)]'
                    : 'bg-zinc-950/80 border-rose-900/70',
                  whisper: playerAddressed
                    ? '“ฟลอรายิ้มรับอยู่หลังดวงจันทร์สีเลือด... เจ้าคิดว่าตัวเองเป็นคนบังคับนักล่าผู้นั้นงั้นหรือ? ช่างน่ารัก... ก็เหมือนเจ้าที่กด ‘เริ่มเกมใหม่’ เพื่อกักขังเขาไว้ในความฝันของข้าซ้ำแล้วซ้ำเล่า”'
                    : '“จงกินสะดือทารก จงปล่อยให้คืนนี้ยาวนานตลอดกาล... หากเจ้ายังต้องการให้เขามองเพียงเจ้าคนเดียว ข้ายินดีจะผูกความฝันนี้ไว้ให้มิรู้จบ”',
                  hint: moonActive
                    ? `พลังจันทราสีเลือดกำลังตื่นตัว · สะดือที่ดูดกลืน ${stats.cordsConsumed ?? 0}/3`
                    : 'สัมพันธ์กับคืนพระจันทร์สีเลือดและสะดือทารกศักดิ์สิทธิ์',
                },
                {
                  id: 'amygdala',
                  name: 'Amygdala',
                  role: 'ผู้เฝ้ามองนับร้อยเนตร · เหนือยอดวิหารยาร์นัม',
                  value: Math.min(100, Math.round((stats.insight ?? 0) * 0.8) + Math.round(maxAwareness * 0.25)),
                  tone: 'from-violet-800 via-purple-500 to-emerald-300',
                  valueClass: 'text-violet-300',
                  borderClass: playerAddressed
                    ? 'bg-[#120b1e]/90 border-violet-400/85 shadow-[0_0_20px_rgba(167,139,250,0.25)]'
                    : 'bg-zinc-950/80 border-violet-900/60',
                  whisper: playerAddressed
                    ? '“ฮ่า... ดวงตาร้อยดวงของเราเกาะอยู่เหนือกรอบหน้าต่างที่เจ้ากำลังจ้องอยู่นี่แหละ! ขยับเมาส์อีกสิ... ลองเปิดหน้าต่างอื่นดูสิ... เราเห็นนิ้วเจ้าสั่นอยู่หลังแสงจอนะ!”'
                    : '“น่าขันเสียจริง... พวกมนุษย์ตาบอดก้มหน้าเดินผ่านใต้เงาของเราทุกวัน โดยไม่รู้เลยว่ามีดวงตานับร้อยคอยจดจำทุกลมหายใจเหนือยอดหอคอย”',
                  hint:
                    maxAwareness >= 60
                      ? 'คำเตือน: พวกมันมองทะลุจอมาเห็นตัวผู้เล่นแล้ว!'
                      : `ค่าการรับรู้ปริศนา (???): ${maxAwareness}/60 — ถึง 60 เหล่า Great Ones จะหันมาพูดกับเจ้าโดยตรง`,
                },
              ];
              return (
                <div className="space-y-3">
                  <div
                    className={`rounded-xl border p-3.5 text-xs sm:text-sm font-sans leading-relaxed ${
                      playerAddressed
                        ? 'bg-gradient-to-r from-[#26082f]/95 via-[#180a26]/95 to-[#2b0917]/95 border-fuchsia-400/80 text-fuchsia-100 shadow-[0_0_24px_rgba(192,38,211,0.3)]'
                        : 'bg-[#120b1f]/80 border-violet-800/70 text-violet-100'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                      <span className="font-serif font-bold text-sm sm:text-base flex items-center gap-1.5">
                        <Eye className="w-4 h-4 text-violet-300 animate-pulse" />
                        เสียงเพรียกแห่งจักรวาล (Cosmic Resonance)
                      </span>
                      <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-black/50 border border-violet-500/60 tabular-nums">
                        Insight {stats.insight ?? 0} · ??? {maxAwareness}
                      </span>
                    </div>
                    <p className="text-[11px] sm:text-xs text-violet-200/90">
                      {playerAddressed
                        ? '⚠️ หลอด ??? ≥ 60 — เหล่า Great Ones เลิกสนใจตัวละครในจอ และกำลังหันมาสนทนากับ “ตัวผู้เล่นที่นั่งอยู่หลังหน้าจอ” โดยตรง!'
                        : 'ดวงตาภายในเปิดกว้างพอจะได้ยินเสียงสะท้อนของเทพบรรพกาลทั้ง 4 องค์ (สะสม ??? ให้ถึง 60 เพื่อให้พวกมันหันมามองเจ้าโดยตรง)'}
                    </p>
                  </div>

                  {greatOnes.map((entity) => {
                    const assetKey: GreatOneId =
                      entity.id === 'ebrietas'
                        ? 'ebrietas'
                        : entity.id === 'oedon'
                        ? 'formless_oedon'
                        : entity.id === 'flora'
                        ? 'moon_presence'
                        : 'amygdala';
                    const asset = GREAT_ONE_ASSETS[assetKey];
                    return (
                      <div
                        key={entity.id}
                        className={`rounded-xl border p-3.5 space-y-2.5 transition ${entity.borderClass}`}
                      >
                        <div className="flex items-start gap-3">
                          <div
                            className={`w-16 h-16 sm:w-20 sm:h-20 shrink-0 rounded-lg border overflow-hidden flex items-center justify-center p-1 ${asset.auraBg} ${asset.glowClass}`}
                          >
                            <img
                              src={asset.src}
                              alt={entity.name}
                              style={{ imageRendering: 'pixelated' }}
                              className="w-full h-full object-contain drop-shadow-[0_0_10px_rgba(0,0,0,0.9)]"
                            />
                          </div>
                          <div className="flex-1 min-w-0 space-y-1.5">
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                              <div className="min-w-0">
                                <h3 className="text-sm sm:text-base font-bold text-zinc-100 leading-tight">
                                  {entity.name}
                                </h3>
                                <p className="text-[11px] font-mono text-violet-300/90 mt-0.5">
                                  {entity.role}
                                </p>
                              </div>
                              <span className={`font-mono text-xs font-bold tabular-nums shrink-0 ${entity.valueClass}`}>
                                Resonance {entity.value}%
                              </span>
                            </div>
                            <div className="w-full h-2.5 bg-zinc-900 border border-zinc-800 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full bg-gradient-to-r ${entity.tone}`}
                                style={{ width: `${entity.value}%` }}
                              />
                            </div>
                          </div>
                        </div>
                        <p className="text-xs sm:text-sm italic text-zinc-100 leading-relaxed bg-black/35 border border-white/10 rounded-lg px-3 py-2">
                          {personalizeTextWithPlayerName(
                            entity.whisper,
                            stats.playerName,
                            entity.name
                          )}
                        </p>
                        <p className="text-[11px] font-mono text-zinc-400">
                          {entity.hint}
                        </p>
                      </div>
                    );
                  })}
                </div>
              );
            })()
          ) : (
            /* Allies & Covenants Tab */
            <div className="space-y-3">
              {/* 1. Eileen the Crow */}
              {(() => {
                const eileenTrust = stats.eileenTrust ?? 0;
                const eileenStage = getCompanionTrustStage(eileenTrust);
                const eileenStageLabel =
                  eileenStage === 'confidant'
                    ? 'ระดับ 70+ · เปิดเผยความลับอดีต Hunter’s Dream แล้ว'
                    : eileenStage === 'comrade'
                    ? 'ระดับ 30–69 · ยอมรับเป็นสหายร่วมภาคี (ปลดล็อกช่วย QTE)'
                    : `ระดับ 0–29 · ยังระวังตัวและรักษาระยะห่าง (เป้าหมาย 30/100)`;
                return (
                  <div className="bg-zinc-950/75 border border-zinc-800 rounded-xl p-3.5 space-y-2.5">
                    <div className="flex items-start gap-3">
                      <div className="w-16 h-16 shrink-0 rounded-lg border border-zinc-700 bg-[#0b0b0f] overflow-hidden flex items-end justify-center">
                        {eileenSprites?.portraits[eileenTrust >= 30 ? 'heart' : 'calm'] && (
                          <img
                            src={eileenSprites.portraits[eileenTrust >= 30 ? 'heart' : 'calm']}
                            alt="Eileen the Crow"
                            style={{ imageRendering: 'pixelated' }}
                            className="w-full h-full object-cover object-top"
                          />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm sm:text-base font-bold text-zinc-100">
                          ไอลีน อีกาเฒ่า (Eileen the Crow)
                        </h3>
                        <p className="text-[11px] font-mono text-amber-200/90 mt-0.5 tabular-nums">
                          สูง 165 ซม. · Hunter of Hunters · {eileenStageLabel}
                        </p>
                        <p className="text-[11px] font-mono text-sky-300/90 mt-0.5">
                          จุดพบหลัก: [ลานหน้าสุสานโอเดียน (Tomb of Oedon)] · ช่วงเวลา: พลบค่ำ และ รัตติกาล
                        </p>
                        <p className="text-xs text-zinc-300 font-sans mt-1 leading-relaxed tabular-nums">
                          {eileenTrust >= 30
                            ? `ปลดล็อกช่วยชีวิต QTE อัตโนมัติ (โอกาส ${calculateAllyRescueChance(eileenTrust)}% · สูงสุด 45%): ไอลีนจะโฉบเข้าขวางด้วย Blades of Mercy ที่สุสานโอเดียน`
                            : 'สะสมความเชื่อใจทีละ +5 ถึง +8 (มอบสมุนไพร/ผ้าพันแผล/ชาร้อน) ให้ถึงเป้าหมาย 30/100 เพื่อปลดล็อกการช่วยชีวิตอัตโนมัติ (สูงสุด 45%)'}
                        </p>
                      </div>
                    </div>
                    <LargeStatBar
                      label="ความเชื่อใจไอลีน (เป้าหมายปลดล็อก QTE: 30/100)"
                      value={eileenTrust}
                      barClass="bg-gradient-to-r from-zinc-500 to-amber-300"
                      valueClass="text-amber-200"
                    />
                  </div>
                );
              })()}

              {/* 2. Alfred (Ally / Suspicious / Gold Ardeo Collapse) */}
              {(() => {
                const alfredTier = getAlfredSuspicionTier(stats);
                const isArdeo = alfredTier === 'gold_ardeo';
                const isSuspicious = alfredTier === 'suspicious';
                const alfredTrust = stats.alfredTrust ?? 0;
                const alfredStage = getCompanionTrustStage(alfredTrust);
                const alfredRescueChance = calculateAllyRescueChance(alfredTrust);
                const alfredStageLabel = isArdeo
                  ? 'ความเชื่อใจพังทลาย (Gold Ardeo)'
                  : alfredStage === 'confidant'
                  ? 'ระดับ 70+ · เปิดเผยความลับอาจารย์โลการิอุสแล้ว'
                  : alfredStage === 'comrade'
                  ? 'ระดับ 30–69 · สหายร่วมภาคี (ปลดล็อกช่วย QTE)'
                  : 'ระดับ 0–29 · สุภาพแต่รักษาระยะห่าง (เป้าหมาย 30/100)';
                const alfredPortrait = isArdeo
                  ? alfredSprites?.portraits.ardeo_manic
                  : isSuspicious
                  ? alfredSprites?.portraits.stern
                  : alfredSprites?.portraits.cheerful;
                return (
                  <div
                    className={`rounded-xl p-3.5 space-y-2.5 border ${
                      isArdeo
                        ? 'bg-rose-950/25 border-rose-700/80'
                        : isSuspicious
                        ? 'bg-amber-950/15 border-amber-700/60'
                        : 'bg-zinc-950/75 border-zinc-800'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`w-16 h-16 shrink-0 rounded-lg border bg-[#0b0b0f] overflow-hidden flex items-end justify-center ${
                          isArdeo
                            ? 'border-rose-500'
                            : isSuspicious
                            ? 'border-amber-500'
                            : 'border-amber-700/60'
                        }`}
                      >
                        {alfredPortrait && (
                          <img
                            src={alfredPortrait}
                            alt="Alfred"
                            style={{ imageRendering: 'pixelated' }}
                            className="w-full h-full object-cover object-top"
                          />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm sm:text-base font-bold text-amber-100">
                            อัลเฟรด (Alfred · Executioners)
                          </h3>
                          {isArdeo && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-mono text-rose-300 font-bold">
                              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                              Gold Ardeo Active · 0%
                            </span>
                          )}
                          {isSuspicious && !isArdeo && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-mono text-amber-300 font-semibold">
                              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                              กำลังระแวงเคนเฮิร์สต์
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] font-mono text-amber-200/90 mt-0.5 tabular-nums">
                          สูง 185 ซม. · Executioners · {alfredStageLabel}
                        </p>
                        <p className="text-[11px] font-mono text-sky-300/90 mt-0.5">
                          จุดพบหลัก: [แท่นบูชาลับเขตวิหาร · โลกภายนอก (หน่วยสอดแนมและเพชฌฆาตนอกเครื่องแบบ)] · ช่วงเวลา: เช้า-รัตติกาล (แฝงตัวจับตาดูจากภายนอก)
                        </p>
                        <p
                          className={`text-xs font-sans mt-1 leading-relaxed tabular-nums ${
                            isArdeo
                              ? 'text-rose-200'
                              : isSuspicious
                              ? 'text-amber-200/90'
                              : 'text-zinc-300'
                          }`}
                        >
                          {isArdeo
                            ? 'ความเชื่อใจภาคี Executioners ล่มสลาย (0%): กลิ่นโลหิตเคนเฮิร์สต์ปลุกความคลั่งของอัลเฟรด! เขาสวมหมวก Gold Ardeo พร้อมบุกดวล QTE ด้วย Logarius’ Wheel'
                            : isSuspicious
                            ? alfredRescueChance > 0
                              ? `คำเตือน: อัลเฟรดเริ่มสงสัยกลิ่นเลือดเคนเฮิร์สต์ (ยังช่วย QTE ด้วย Kirkhammer ได้ ${alfredRescueChance}% แต่หากสนิทกับอีกาโลหิตเกิน 45 ความเชื่อใจจะพังทลายทันที)`
                              : 'คำเตือน: อัลเฟรดเริ่มระแวงความเชื่อมโยงกับเคนเฮิร์สต์ และยังช่วยไม่ได้จนกว่าความเชื่อใจ ≥ 30 — ระวังความใกล้ชิดกับอีกาโลหิต'
                            : alfredRescueChance > 0
                            ? `ปลดล็อกช่วยชีวิต QTE อัตโนมัติ (โอกาส ${alfredRescueChance}% · สูงสุด 45%): อัลเฟรดจะเหวี่ยง Kirkhammer ช่วยที่เขตวิหารและระเบียงหิน พร้อมช่วยลดความระแวงศาสนจักร`
                            : 'สะสมความเชื่อใจทีละ +4 ถึง +8 ด้วยการทำแผลหรือสนทนาคัมภีร์ ให้ถึงเป้าหมาย 30/100 เพื่อปลดล็อกค้อน Kirkhammer ช่วยชีวิต (สูงสุด 45%)'}
                        </p>
                      </div>
                    </div>
                    <LargeStatBar
                      label="ความเชื่อใจอัลเฟรด (เป้าหมายปลดล็อก QTE: 30/100)"
                      value={alfredTrust}
                      barClass={
                        isArdeo
                          ? 'bg-gradient-to-r from-red-800 to-rose-500'
                          : isSuspicious
                          ? 'bg-gradient-to-r from-amber-700 to-orange-400'
                          : 'bg-gradient-to-r from-amber-600 to-yellow-400'
                      }
                      valueClass="text-amber-300"
                    />
                    {(isArdeo || calculateAlfredFrenzy(stats) > 0) && (
                      <LargeStatBar
                        label="ความคลั่ง Gold Ardeo (ครบ 100 จะบุกห้องบัลลังก์ราชินี!)"
                        value={calculateAlfredFrenzy(stats)}
                        barClass="bg-gradient-to-r from-red-900 via-rose-600 to-amber-500"
                        valueClass="text-rose-300"
                      />
                    )}
                  </div>
                );
              })()}

              {/* 3. Valtr, Master of the League */}
              {(() => {
                const valtrTrust = stats.valtrTrust ?? 0;
                const valtrStage = getCompanionTrustStage(valtrTrust);
                const valtrStageLabel =
                  valtrStage === 'confidant'
                    ? 'ระดับ 70+ · เปิดเผยความลับใต้หมวกถังเหล็กแล้ว'
                    : valtrStage === 'comrade'
                    ? 'ระดับ 30–69 · สหายร่วมสมาพันธ์ (ปลดล็อกช่วย QTE)'
                    : 'ระดับ 0–29 · กำลังทดสอบฝีมือ (เป้าหมาย 30/100)';
                return (
                  <div className="bg-zinc-950/75 border border-zinc-800 rounded-xl p-3.5 space-y-2.5">
                    <div className="flex items-start gap-3">
                      <div className="w-16 h-16 shrink-0 rounded-lg border border-sky-700/70 bg-[#0b0b0f] overflow-hidden flex items-end justify-center">
                        {valtrSprites?.portraits[valtrTrust >= 30 ? 'oath' : 'calm'] && (
                          <img
                            src={valtrSprites.portraits[valtrTrust >= 30 ? 'oath' : 'calm']}
                            alt="Valtr, Master of the League"
                            style={{ imageRendering: 'pixelated' }}
                            className="w-full h-full object-cover object-top"
                          />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm sm:text-base font-bold text-sky-100">
                          วอลเตอร์ จ้าวแห่งสมาพันธ์ (Valtr)
                        </h3>
                        <p className="text-[11px] font-mono text-amber-200/90 mt-0.5 tabular-nums">
                          สูง 188 ซม. · The League · {valtrStageLabel}
                        </p>
                        <p className="text-[11px] font-mono text-sky-300/90 mt-0.5 tabular-nums">
                          จุดพบหลัก: [ทางเข้าและด้านในกังหันลมริมป่าต้องห้าม (Forbidden Woods Windmill)] · ช่วงเวลา: บ่าย และ พลบค่ำ · Vermin ในคลัง {stats.inventory.vermin || 0} (บดขยี้แล้ว {stats.verminCrushed ?? 0})
                        </p>
                        <p className="text-xs text-zinc-300 font-sans mt-1 leading-relaxed tabular-nums">
                          {valtrTrust >= 30
                            ? `ปลดล็อกช่วยชีวิต QTE อัตโนมัติ (โอกาส ${calculateAllyRescueChance(valtrTrust)}% · สูงสุด 45%): วอลเตอร์จะปั่นเลื่อย Whirligig Saw เข้าขวางอสูรที่กังหันลมป่าต้องห้าม`
                            : 'รอดชีวิตจากเหตุการณ์ QTE ปราบอสูรข้างนอกเพื่อเก็บหนอน Vermin มาเหยียบทำลายต่อหน้า Valtr (หรือแบ่งเลือดหมอ +8) จนถึง 30/100'}
                        </p>
                      </div>
                    </div>
                    <LargeStatBar
                      label="ความเชื่อใจสมาพันธ์ (เป้าหมายปลดล็อก QTE: 30/100)"
                      value={valtrTrust}
                      barClass="bg-gradient-to-r from-sky-700 to-emerald-400"
                      valueClass="text-emerald-300"
                    />
                  </div>
                );
              })()}

              {/* 4. Queen Annalise & Vileblood Covenant */}
              {(() => {
                const cainhurstUnlocked = stats.crowAffinity >= 45;
                const joined = Boolean(stats.storyFlags?.vileblood_covenant_joined);
                const climaxDone = Boolean(stats.storyFlags?.alfred_throne_climax_resolved);
                return (
                  <div className="bg-rose-950/20 border border-rose-900/60 rounded-xl p-3.5 space-y-2">
                    <div className="flex items-start gap-3">
                      <div className="w-16 h-16 shrink-0 rounded-lg border border-rose-700/70 bg-[#12070c] overflow-hidden flex items-center justify-center">
                        <Crown className="w-8 h-8 text-amber-300" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm sm:text-base font-bold text-rose-100">
                          ราชินีแอนนาลีส (Annalise, Queen of the Vilebloods)
                        </h3>
                        <p className="text-[11px] font-mono text-amber-200/90 mt-0.5 tabular-nums">
                          {joined
                            ? 'ภาคี Vilebloods · ได้รับพรโลหิตแห่งราชินีแล้ว'
                            : cainhurstUnlocked
                            ? 'ปลดล็อกปราสาทเคนเฮิร์สต์แล้ว · ประทับบัลลังก์คู่ฝั่งขวา'
                            : `ยังไม่ปลดล็อก (ต้องการความลุ่มหลงอีกาโลหิต ≥ 45 · ปัจจุบัน ${stats.crowAffinity}/45)`}
                        </p>
                        <p className="text-[11px] font-mono text-rose-300/90 mt-0.5 tabular-nums">
                          Blood Dregs ในคลัง: {stats.inventory.bloodDregs || 0} ·{' '}
                          {climaxDone
                            ? 'ผ่านพ้นไคลแมกซ์บุกห้องบัลลังก์แล้ว'
                            : 'ระวังการบุกโจมตีของ Gold Ardeo Alfred เมื่อความคลั่งเต็ม 100'}
                        </p>
                        <p className="text-xs text-zinc-300 font-sans mt-1 leading-relaxed">
                          ประทับนิ่งอยู่บนบัลลังก์ทองคำฝั่งขวาในปราสาทเคนเฮิร์สต์ ถวาย Blood Dregs หรือขวดเลือดหมอปรุงพิเศษเพื่อเข้าภาคีและรับพรโลหิต
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* 5. Oedon Chapel Dweller (Sanctuary Trust & Fugitive Mode) */}
              {(() => {
                const chapelTrust = stats.chapelTrust ?? 0;
                const deceased = Boolean(stats.dwellerDeceased);
                const fugitive = Boolean(stats.isFugitiveMode);
                const dwellerPortrait =
                  dwellerSprites?.portraits[
                    deceased ? 'cry' : fugitive ? 'worried' : chapelTrust >= 60 ? 'happy' : 'smile'
                  ];
                return (
                  <div className="bg-amber-950/20 border border-amber-800/60 rounded-xl p-3.5 space-y-2.5">
                    <div className="flex items-start gap-3">
                      <div className="w-16 h-16 shrink-0 rounded-lg border border-amber-700/70 bg-[#140e08] overflow-hidden flex items-center justify-center">
                        {dwellerPortrait ? (
                          <img
                            src={dwellerPortrait}
                            alt="Oedon Chapel Dweller"
                            style={{ imageRendering: 'pixelated' }}
                            className={`w-full h-full object-cover object-top ${
                              deceased ? 'grayscale opacity-55' : ''
                            }`}
                          />
                        ) : (
                          <Shield className="w-8 h-8 text-amber-300" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm sm:text-base font-bold text-amber-100">
                          ผู้ดูแลโบสถ์โอเดียน (Oedon Chapel Dweller)
                        </h3>
                        <p className="text-[11px] font-mono text-amber-200/90 mt-0.5 tabular-nums">
                          {deceased
                            ? 'เสียชีวิตแล้ว (สละชีวิตปกป้องเจ้าในเหตุบุกค้นโบสถ์)'
                            : fugitive
                            ? '⚠️ สถานะปัจจุบัน: กำลังซ่อนตัวในโบสถ์โอเดียน (Fugitive Mode)'
                            : chapelTrust >= 60
                            ? 'ปลดล็อกทางเลือก: ขอแอบซ่อนตัวในโบสถ์โอเดียน ไม่กลับห้องขัง'
                            : chapelTrust >= 25
                            ? 'ช่วยบังมุมหลบซ่อนชั่วคราวหลังแท่นบูชาได้'
                            : 'ยังไม่ไว้วางใจเต็มที่ — พูดคุยและมอบของฝากได้ที่โบสถ์โอเดียน'}
                        </p>
                        <p className="text-xs text-zinc-300 font-sans mt-1 leading-relaxed">
                          โบสถ์โอเดียนตั้งอยู่ใน Cathedral Ward ใกล้ศาสนจักรมาก ลุงทำได้เพียงช่วยแอบซ่อนตัวชั่วคราวหลังแท่นบูชา แต่หากเลือกหนีมาซ่อนถาวร (Chapel Trust ≥ 60) ศาสนจักรจะออกตามล่าอย่างหนักหน่วงทุกวัน
                        </p>
                      </div>
                    </div>
                    <LargeStatBar
                      label="ความเชื่อใจผู้ดูแลโบสถ์ (เป้าหมายปลดล็อกซ่อนตัวถาวร: 60/100)"
                      value={chapelTrust}
                      barClass="bg-gradient-to-r from-amber-700 to-emerald-400"
                      valueClass="text-amber-300"
                    />
                  </div>
                );
              })()}

              {/* 6. Lady Maria of the Astral Clocktower */}
              {Boolean(stats.storyFlags?.met_lady_maria) && (
                <div className="bg-sky-950/20 border border-sky-800/60 rounded-xl p-3.5 space-y-2">
                  <div className="flex items-start gap-3">
                    <div className="w-16 h-16 shrink-0 rounded-lg border border-sky-700/70 bg-[#0b1018] overflow-hidden flex items-center justify-center">
                      {mariaSprites?.portraits.calm ? (
                        <img
                          src={mariaSprites.portraits.calm}
                          alt="Lady Maria"
                          style={{ imageRendering: 'pixelated' }}
                          className="w-full h-full object-cover object-top"
                        />
                      ) : (
                        <Sparkles className="w-7 h-7 text-sky-300" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm sm:text-base font-bold text-sky-100">
                        Lady Maria of the Astral Clocktower
                      </h3>
                      <p className="text-[11px] font-mono text-sky-300/90 mt-0.5">
                        จุดพบหลัก: [หอนาฬิกาดารา (Astral Clocktower)] · ผู้เฝ้าคำลับแห่งเคนเฮิร์สต์และหอวิจัย
                      </p>
                      <p className="text-xs text-zinc-300 font-sans mt-1 leading-relaxed">
                        อดีตอัศวินหญิงสายเลือดเคนเฮิร์สต์ผู้ทอดทิ้งดาบ Rakuyo มาดูแลผู้ป่วยในหอวิจัย ช่วยชะล้างคำสาปโลหิตต้องสาปและบรรเทาสติแก่เจ้าได้
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
        </div>
      </div>
    </div>
  );
}
