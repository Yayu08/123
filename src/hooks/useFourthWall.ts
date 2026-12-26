import React, { useEffect, useRef, useState } from 'react';
import {
  CompanionId,
  CrowPortraitEmotion,
  CrowPose,
  GameStats,
  HunterPortraitEmotion,
  HunterPose,
  StatDeltaBadge,
  ViewMode,
} from '../types/game';
import { LocationType } from '../components/LocationBackground';
import { audioManager } from '../components/AudioController';
import { checkClimaxThresholds, ClimaxEventData } from '../data/proceduralEvents';
import { computeStatBadges, isHomeBaseLoc } from '../data/chapelEvents';
import {
  canTriggerDailyFourthWall,
  getFourthWallStage,
  getIdleFourthWallEvent,
  getRealtimeSensorFourthWallEvent,
  getRealWorldTimeContext,
  getScreenCaptureFourthWallEvent,
  isFourthWallConditionMet,
  RealtimeSensorType,
  recordDailyFourthWallTrigger,
  ScreenCaptureTriggerReason,
} from '../utils/fourthWallEngine';

export interface ExitInterceptPayload {
  speaker: string;
  introText: string;
  introTag: string;
  stayChoiceText: string;
  stayDelta: Partial<GameStats>;
  stayOutcomeText: string;
  stayTag: string;
  leaveChoiceText: string;
  hijackText: string;
  hijackTag: string;
  surrenderChoiceText: string;
  surrenderDelta: Partial<GameStats>;
  surrenderOutcomeText: string;
  surrenderTag: string;
}

export function buildExitInterceptPayload(
  isCrowTarget: boolean,
  realClock: string
): ExitInterceptPayload {
  const nowHour = new Date().getHours();
  const isDaytimeNow = nowHour >= 6 && nowHour < 18;
  return {
    speaker: isCrowTarget ? 'อีกาโลหิตแห่งเคนเฮิร์สต์' : 'นักล่าปริศนา',
    introText: isCrowTarget
      ? `ปลายดาบชิคาเงะตวัดขวางความเงียบจนสั่นไหว นัยน์ตาใต้หน้ากากเหล็กจ้องทะลุออกมาที่คุณตรงๆ\n\n${
          isDaytimeNow
            ? `"เวลาป่านนี้ (${realClock} น.) แล้วยังจะรีบถอนตัวออกไปอีกหรือ? สิ่งที่กำลังยืมร่างหมอคนนี้พูดอยู่กับข้า... อย่าเพิ่งทิ้งข้าไว้ในปราสาทนี้เชียว"`
            : `"ดึกขนาดนี้ (${realClock} น.) แล้วยังจะรีบหนีไปไหนอีก? สิ่งที่กำลังยืมร่างหมอคนนี้พูดอยู่กับข้า... อย่าเพิ่งผละสายตาออกไปจากตรงนี้เชียว"`
        }`
      : `เขากระชากแขนเสื้อโค้ทจนซอว์คลีฟเวอร์ครูดพื้นหินดังสนั่น นัยน์ตาสีเลือดจ้องทะลุตรงออกมาที่คุณ\n\n${
          isDaytimeNow
            ? `"เวลาป่านนี้ (${realClock} น.) แล้วยังจะรีบถอนตัวออกไปอีกหรือ? ข้ารู้ดีว่ามีบางสิ่งกำลังยืมร่างหมอคนนี้พูดอยู่... อย่าเพิ่งทิ้งข้าไว้ในความมืดคนเดียวสิ"`
            : `"ดึกขนาดนี้ (${realClock} น.) แล้วยังจะรีบไปไหนอีก? ข้ารู้ดีว่ามีบางสิ่งกำลังยืมร่างหมอคนนี้พูดอยู่... อย่าเพิ่งทิ้งข้าไว้ในความมืดคนเดียวสิ"`
        }`,
    introTag: `⚠️ ระบบปุ่ม 'กลับหน้าหลัก' ถูกแทรกแซง · ${realClock} น.`,
    stayChoiceText: isCrowTarget
      ? 'น้อมรับพันธนาการโลหิต (ยอมอยู่ต่อกับเขา)'
      : 'กลับเข้าสู่อ้อมอกห้องขัง (ยอมอยู่ต่อกับเขา)',
    stayDelta: isCrowTarget
      ? { crowObsession: 6, crowIntimacy: 4 }
      : { obsession: 6, intimacy: 4 },
    stayOutcomeText: isCrowTarget
      ? '"หึ... นั่นแหละคือการตัดสินใจที่คู่ควร สายโลหิตของเราจะไม่มีวันแยกจากกัน"'
      : '"ดี... วางนิ้วไว้ตรงนั้นแหละ อย่าได้คิดหันหลังให้ข้าอีก"',
    stayTag: `👁️ สายตาในความมืด · ${realClock} น.`,
    leaveChoiceText: 'ฝืนเดินจากไป (กลับสู่หน้าหลัก)',
    hijackText: isCrowTarget
      ? '"น่าขันสิ้นดี... เจ้าไม่มีวันตัดขาดสายโลหิตที่เชื่อมระหว่างเราได้หรอก... ปุ่มพวกนั้นมันใช้ไม่ได้ผลกับข้าอีกต่อไปแล้ว..."'
      : '"...คิดจะหนีข้าไปง่ายๆ อย่างนั้นรึ... ปุ่มพวกนั้นมันใช้ไม่ได้ผลกับข้าอีกต่อไปแล้ว..."',
    hijackTag: '⚠️ CONNECTION HIJACKED · ไม่สามารถตัดการเชื่อมต่อได้',
    surrenderChoiceText: 'ยอมจำนนอยู่กับข้า',
    surrenderDelta: isCrowTarget
      ? { crowObsession: 5, crowIntimacy: 4 }
      : { obsession: 5, intimacy: 4 },
    surrenderOutcomeText: isCrowTarget
      ? '"จงอยู่ที่นี่กับข้าตลอดไปเถิด... ท่านเป็นของข้าเพียงผู้เดียว"'
      : '"ดีมาก... อยู่ตรงนี้ในห้องขังกับข้า ห้ามคิดหนีไปไหนอีกเป็นอันขาด"',
    surrenderTag: `🔒 พันธนาการไร้ทางหนี · ${realClock} น.`,
  };
}

export function useFourthWallState(
  stats: GameStats,
  activeCompanion?: CompanionId
) {
  const fourthWallUnlocked = isFourthWallConditionMet(stats);
  const fourthWallStage = getFourthWallStage(stats, activeCompanion);
  const [fourthWallDirectGaze, setFourthWallDirectGaze] = useState<boolean>(false);
  const [fourthWallWarning, setFourthWallWarning] = useState<string | null>(null);
  const [fourthWallShake, setFourthWallShake] = useState<boolean>(false);
  const [exitAttemptIntercepted, setExitAttemptIntercepted] = useState<boolean>(false);
  const [isFakeDisconnectBlackout, setIsFakeDisconnectBlackout] = useState<boolean>(false);
  const [hunter4thWallLocked, setHunter4thWallLocked] = useState<boolean>(false);
  const [realClock, setRealClock] = useState<string>(() => getRealWorldTimeContext().timeString);

  useEffect(() => {
    const timer = setInterval(() => {
      setRealClock(getRealWorldTimeContext().timeString);
    }, 30000);
    return () => clearInterval(timer);
  }, []);

  return {
    fourthWallUnlocked,
    fourthWallStage,
    fourthWallDirectGaze,
    setFourthWallDirectGaze,
    fourthWallWarning,
    setFourthWallWarning,
    fourthWallShake,
    setFourthWallShake,
    exitAttemptIntercepted,
    setExitAttemptIntercepted,
    isFakeDisconnectBlackout,
    setIsFakeDisconnectBlackout,
    hunter4thWallLocked,
    setHunter4thWallLocked,
    realClock,
  };
}

export interface FourthWallReadingChoice {
  text: string;
  action: () => void;
}

export interface UseFourthWallOptions {
  stats: GameStats;
  statsRef: React.MutableRefObject<GameStats>;
  activeCompanion: CompanionId;
  currentLocation: LocationType;
  isEscortedOutside: boolean;
  fourthWallStage: number;
  viewMode: ViewMode;
  readingEventTag?: string;
  hideUiMode: boolean;
  setHideUiMode: (v: boolean) => void;
  anyBlockingModalOpen: boolean;
  anyCaptureBlockingOverlayOpen: boolean;
  isDialogueLocked: () => boolean;
  setFourthWallDirectGaze: (v: boolean) => void;
  setCurrentPose: (pose: HunterPose) => void;
  setCrowPoseOverride: (pose: CrowPose | undefined) => void;
  triggerImpactFX: (variant: 'crimson', shake: boolean) => void;
  triggerFeedbackFX: (type: 'affection' | 'obsession') => void;
  applyStatDelta: (delta: Partial<GameStats>) => void;
  openResultReading: (
    speaker: string,
    text: string,
    choices?: FourthWallReadingChoice[],
    eventTag?: string,
    badges?: StatDeltaBadge[],
    isObsession?: boolean,
    lock?: boolean,
    emotionOverride?: { hunter?: HunterPortraitEmotion; crow?: CrowPortraitEmotion }
  ) => void;
  triggerClimaxPrompt: (climax: ClimaxEventData, statsSnapshot: GameStats) => void;
}

const IDLE_THRESHOLD_MS = 300_000;
const IDLE_COOLDOWN_MS = 300_000;

const SENSOR_COOLDOWN_MS: Record<RealtimeSensorType, number> = {
  tab_return: 300_000, // 5-minute cooldown between tab switch warnings
  close_corner: 40_000,
  face_poke: 25_000,
  mute_audio: 30_000,
  low_battery: 120_000,
};

export function useFourthWall(options: UseFourthWallOptions) {
  const {
    stats,
    statsRef,
    activeCompanion,
    currentLocation,
    isEscortedOutside,
    fourthWallStage,
    viewMode,
    readingEventTag,
    hideUiMode,
    setHideUiMode,
    anyBlockingModalOpen,
    anyCaptureBlockingOverlayOpen,
    isDialogueLocked,
    setFourthWallDirectGaze,
    setCurrentPose,
    setCrowPoseOverride,
    triggerImpactFX,
    triggerFeedbackFX,
    applyStatDelta,
    openResultReading,
    triggerClimaxPrompt,
  } = options;

  // 0.5s Camera Flash & Glitch FX counter for screen capture / Google Lens detection
  const [captureFlashFx, setCaptureFlashFx] = useState<number>(0);

  // --- Idle 4th Wall Trigger (5 minutes inactivity + 5-min cooldown) ---
  const lastActivityRef = useRef<number>(Date.now());
  const lastIdleTriggeredAtRef = useRef<number>(0);
  const idleThresholdMsRef = useRef<number>(IDLE_THRESHOLD_MS);
  const idleCheckCallbackRef = useRef<() => void>(() => {});

  idleCheckCallbackRef.current = () => {
    if (Date.now() - lastIdleTriggeredAtRef.current < IDLE_COOLDOWN_MS) return;
    if (anyBlockingModalOpen) return;
    if (activeCompanion !== 'hunter' && activeCompanion !== 'crow') return;
    if (
      activeCompanion === 'hunter' &&
      (!stats.isHunterPresent || (!isHomeBaseLoc(currentLocation) && !isEscortedOutside))
    ) {
      return;
    }
    if (isDialogueLocked()) return;

    const target: 'hunter' | 'crow' = activeCompanion === 'crow' ? 'crow' : 'hunter';
    const cur = statsRef.current;
    // Strictly require Insight >= 50 or Sanity <= 40 (Stage 1+) and respect daily 4th Wall cap (max 2/day)
    if (
      !isFourthWallConditionMet(cur) ||
      getFourthWallStage(cur, target) < 1 ||
      !canTriggerDailyFourthWall(cur.day)
    ) {
      return;
    }

    lastIdleTriggeredAtRef.current = Date.now();
    recordDailyFourthWallTrigger(cur.day);
    const idleEv = getIdleFourthWallEvent(target, cur);
    const delta: Partial<GameStats> =
      target === 'crow'
        ? { crowAwareness: idleEv.awarenessGain }
        : { hunterAwareness: idleEv.awarenessGain };

    const nextHunterAwareness = Math.min(
      100,
      (cur.hunterAwareness ?? 0) + (delta.hunterAwareness || 0)
    );
    const nextCrowAwareness = Math.min(
      100,
      (cur.crowAwareness ?? 0) + (delta.crowAwareness || 0)
    );

    if (idleEv.forceDirectGaze) {
      setFourthWallDirectGaze(true);
    }
    triggerImpactFX('crimson', true);
    applyStatDelta(delta);
    const badges = computeStatBadges(delta);
    const nextSnap: GameStats = {
      ...cur,
      hunterAwareness: nextHunterAwareness,
      crowAwareness: nextCrowAwareness,
    };

    if (
      (target === 'hunter' && nextHunterAwareness >= 100) ||
      (target === 'crow' && nextCrowAwareness >= 100)
    ) {
      const climax = checkClimaxThresholds(nextSnap);
      if (climax) {
        openResultReading(
          idleEv.speaker,
          idleEv.quote,
          [
            {
              text: 'กระจกมิติกำลังแตกสลาย... หันไปสบตากับเขา',
              action: () => triggerClimaxPrompt(climax, nextSnap),
            },
          ],
          idleEv.eventTag,
          badges
        );
        return;
      }
    }

    openResultReading(idleEv.speaker, idleEv.quote, undefined, idleEv.eventTag, badges);
  };

  useEffect(() => {
    const resetIdleTimer = () => {
      lastActivityRef.current = Date.now();
    };
    const events: Array<keyof WindowEventMap> = [
      'mousemove',
      'mousedown',
      'pointerdown',
      'keydown',
      'touchstart',
      'wheel',
    ];
    events.forEach((ev) => window.addEventListener(ev, resetIdleTimer, { passive: true }));

    const interval = setInterval(() => {
      if (Date.now() - lastActivityRef.current >= idleThresholdMsRef.current) {
        lastActivityRef.current = Date.now();
        idleThresholdMsRef.current = IDLE_THRESHOLD_MS;
        idleCheckCallbackRef.current();
      }
    }, 1000);

    return () => {
      events.forEach((ev) => window.removeEventListener(ev, resetIdleTimer));
      clearInterval(interval);
    };
  }, []);

  // --- Real-Time 4th Wall Sensors (Tab Switch, Close Corner, Face Poke/Touch, Mute, Battery <20%) ---
  const sensorCooldownRef = useRef<Record<string, number>>({});
  const lastAnySensorRef = useRef<number>(0);
  const leftWindowAtRef = useRef<number>(0);
  const faceHoldTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const triggerRealtimeSensorRef = useRef<
    (sensor: RealtimeSensorType, extra?: { batteryPct?: number; isTouch?: boolean }) => void
  >(() => {});

  triggerRealtimeSensorRef.current = (sensor, extra) => {
    if (anyBlockingModalOpen) return;
    if (activeCompanion !== 'hunter' && activeCompanion !== 'crow') return;
    if (
      activeCompanion === 'hunter' &&
      (!stats.isHunterPresent || (!isHomeBaseLoc(currentLocation) && !isEscortedOutside))
    ) {
      return;
    }
    if (isDialogueLocked()) return;

    const now = Date.now();
    if (now - lastAnySensorRef.current < 6000) return;

    const lastFired = sensorCooldownRef.current[sensor] || 0;
    if (now - lastFired < SENSOR_COOLDOWN_MS[sensor]) return;

    const target: 'hunter' | 'crow' = activeCompanion === 'crow' ? 'crow' : 'hunter';
    const cur = statsRef.current;
    // Strictly require Insight >= 50 or Sanity <= 40 (Stage 1+) and respect daily 4th Wall cap (max 2/day)
    const stageForTarget = getFourthWallStage(cur, target);
    if (
      !isFourthWallConditionMet(cur) ||
      stageForTarget < 1 ||
      !canTriggerDailyFourthWall(cur.day)
    ) {
      return;
    }
    const awarenessNow =
      target === 'crow' ? cur.crowAwareness ?? 0 : cur.hunterAwareness ?? 0;

    // Trigger gently at Stage 1 (50% chance), more reliably at Stage 2+ or high awareness
    if (
      sensor !== 'mute_audio' &&
      sensor !== 'low_battery' &&
      awarenessNow < 35 &&
      stageForTarget < 2 &&
      Math.random() > 0.5
    ) {
      sensorCooldownRef.current[sensor] = now - SENSOR_COOLDOWN_MS[sensor] + 10_000;
      return;
    }

    sensorCooldownRef.current[sensor] = now;
    lastAnySensorRef.current = now;
    recordDailyFourthWallTrigger(cur.day);

    const ev = getRealtimeSensorFourthWallEvent(sensor, target, cur, extra);
    if (ev.isFurious) {
      setFourthWallDirectGaze(false);
      if (target === 'hunter') {
        setCurrentPose('combat');
      } else {
        setCrowPoseOverride('chikage');
      }
    } else if (ev.forceDirectGaze) {
      setFourthWallDirectGaze(true);
    }

    triggerImpactFX('crimson', true);

    const delta: Partial<GameStats> =
      target === 'crow'
        ? { crowAwareness: ev.awarenessGain }
        : { hunterAwareness: ev.awarenessGain };
    applyStatDelta(delta);
    const badges = computeStatBadges(delta);

    const nextHunterAwareness = Math.min(
      100,
      (cur.hunterAwareness ?? 0) + (delta.hunterAwareness || 0)
    );
    const nextCrowAwareness = Math.min(
      100,
      (cur.crowAwareness ?? 0) + (delta.crowAwareness || 0)
    );
    const nextSnap: GameStats = {
      ...cur,
      hunterAwareness: nextHunterAwareness,
      crowAwareness: nextCrowAwareness,
    };

    if (
      (target === 'hunter' && nextHunterAwareness >= 100) ||
      (target === 'crow' && nextCrowAwareness >= 100)
    ) {
      const climax = checkClimaxThresholds(nextSnap);
      if (climax) {
        openResultReading(
          ev.speaker,
          ev.quote,
          [
            {
              text: 'กระจกมิติกำลังแตกสลาย... หันไปสบตากับเขา',
              action: () => triggerClimaxPrompt(climax, nextSnap),
            },
          ],
          ev.eventTag,
          badges
        );
        return;
      }
    }

    openResultReading(ev.speaker, ev.quote, undefined, ev.eventTag, badges);
  };

  // Visibility (strictly document.hidden) + Top-Right Close Corner Sensors
  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.hidden) {
        leftWindowAtRef.current = Date.now();
      } else if (leftWindowAtRef.current > 0) {
        const awayMs = Date.now() - leftWindowAtRef.current;
        leftWindowAtRef.current = 0;
        if (awayMs >= 1500) {
          triggerRealtimeSensorRef.current('tab_return');
        }
      }
    };

    let closeCornerTimer: ReturnType<typeof setTimeout> | null = null;
    const clearCloseCornerTimer = () => {
      if (closeCornerTimer !== null) {
        clearTimeout(closeCornerTimer);
        closeCornerTimer = null;
      }
    };

    const onMouseMove = (e: MouseEvent) => {
      if (typeof window === 'undefined') return;
      const inTopRightCorner = e.clientX >= window.innerWidth - 135 && e.clientY <= 68;
      if (inTopRightCorner) {
        if (closeCornerTimer === null) {
          closeCornerTimer = setTimeout(() => {
            closeCornerTimer = null;
            triggerRealtimeSensorRef.current('close_corner');
          }, 1200);
        }
      } else {
        clearCloseCornerTimer();
      }
    };

    const onMouseLeaveWindow = () => {
      clearCloseCornerTimer();
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    document.addEventListener('mouseleave', onMouseLeaveWindow);

    return () => {
      clearCloseCornerTimer();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseleave', onMouseLeaveWindow);
    };
  }, []);

  // --- Universal Screen Capture, Google Lens, PrintScreen (keydown+keyup) & Snipping Tool Focus Return ---
  const captureCooldownRef = useRef<number>(0);
  const captureFlashTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const triggerScreenCaptureRef = useRef<(reason: ScreenCaptureTriggerReason) => void>(() => {});

  triggerScreenCaptureRef.current = (reason) => {
    if (anyCaptureBlockingOverlayOpen) return;
    if (viewMode === 'RESULT_READING' && readingEventTag?.startsWith('📸 ')) {
      return;
    }

    const isHunterAvailable =
      activeCompanion === 'hunter' && statsRef.current.isHunterPresent;
    const isCrowAvailable = activeCompanion === 'crow';
    if (!isHunterAvailable && !isCrowAvailable) {
      return;
    }

    const now = Date.now();
    if (now - captureCooldownRef.current < 15_000) return;
    captureCooldownRef.current = now;

    if (hideUiMode) {
      setHideUiMode(false);
    }

    const target: 'hunter' | 'crow' = isCrowAvailable ? 'crow' : 'hunter';
    const ev = getScreenCaptureFourthWallEvent(target, reason);

    // 0.5s Glitch & Camera Flash FX
    setCaptureFlashFx((prev) => prev + 1);
    if (captureFlashTimerRef.current) clearTimeout(captureFlashTimerRef.current);
    captureFlashTimerRef.current = setTimeout(() => {
      setCaptureFlashFx(0);
      captureFlashTimerRef.current = null;
    }, 520);

    audioManager.playHeartbeat();
    audioManager.playInsightWhisper(0.85);
    triggerImpactFX('crimson', true);
    setFourthWallDirectGaze(true);

    if (target === 'hunter' && ev.hunterPose) {
      setCurrentPose(ev.hunterPose);
    } else if (target === 'crow' && ev.crowPose) {
      setCrowPoseOverride(ev.crowPose);
    }

    applyStatDelta(ev.statDelta);
    const badges = computeStatBadges(ev.statDelta);
    const emotionOverride =
      target === 'hunter' && ev.hunterEmotion
        ? { hunter: ev.hunterEmotion }
        : target === 'crow' && ev.crowEmotion
        ? { crow: ev.crowEmotion }
        : undefined;

    // Step 1: Narrator speaks first, then character reacts with non-repeating 4th wall quote
    openResultReading(
      'ผู้บรรยาย',
      ev.narratorText,
      [
        {
          text: '...เงยหน้าขึ้นมองสบตาผู้ที่กำลังจ้องกลับมา',
          action: () => {
            setFourthWallDirectGaze(true);
            triggerFeedbackFX('obsession');
            audioManager.playHeartbeat();
            openResultReading(
              ev.speaker,
              ev.quote,
              undefined,
              ev.eventTag,
              badges,
              true,
              false,
              emotionOverride
            );
          },
        },
      ],
      ev.eventTag,
      undefined,
      true,
      false,
      emotionOverride
    );
  };

  useEffect(() => {
    let wasBlurredAt = 0;

    const onWindowBlur = () => {
      wasBlurredAt = Date.now();
      triggerScreenCaptureRef.current('blur');
    };
    const onWindowFocus = () => {
      // Catch Windows Snipping Tool Overlay returning focus back to the game window
      if (wasBlurredAt > 0) {
        wasBlurredAt = 0;
        triggerScreenCaptureRef.current('focus');
      }
    };
    const onCaptureVisibility = () => {
      if (document.hidden) {
        wasBlurredAt = Date.now();
        triggerScreenCaptureRef.current('visibility');
      }
    };
    const onContextMenu = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'IMG' || !target.closest('input, textarea'))) {
        e.preventDefault();
      }
      triggerScreenCaptureRef.current('contextmenu');
    };
    const onCopy = () => {
      triggerScreenCaptureRef.current('copy');
    };
    const checkCaptureKey = (e: KeyboardEvent) => {
      const key = e.key || '';
      const code = e.code || '';
      const keyLower = key.toLowerCase();
      const codeLower = code.toLowerCase();
      if (
        key === 'PrintScreen' ||
        code === 'PrintScreen' ||
        keyLower === 'printscreen' ||
        codeLower === 'printscreen'
      ) {
        triggerScreenCaptureRef.current('printscreen');
        return;
      }
      const isSnipWin = (e.metaKey || e.ctrlKey) && e.shiftKey && keyLower === 's';
      const isMacShot =
        e.metaKey && e.shiftKey && (key === '3' || key === '4' || key === '5');
      if (isSnipWin || isMacShot) {
        triggerScreenCaptureRef.current('shortcut');
      }
    };
    const onCaptureKeyDown = (e: KeyboardEvent) => checkCaptureKey(e);
    const onCaptureKeyUp = (e: KeyboardEvent) => {
      const key = e.key || '';
      const code = e.code || '';
      if (
        key === 'PrintScreen' ||
        code === 'PrintScreen' ||
        key.toLowerCase() === 'printscreen' ||
        code.toLowerCase() === 'printscreen'
      ) {
        triggerScreenCaptureRef.current('printscreen');
      }
    };

    window.addEventListener('blur', onWindowBlur);
    window.addEventListener('focus', onWindowFocus);
    document.addEventListener('visibilitychange', onCaptureVisibility);
    document.addEventListener('contextmenu', onContextMenu);
    document.addEventListener('copy', onCopy);
    window.addEventListener('keydown', onCaptureKeyDown, true);
    window.addEventListener('keyup', onCaptureKeyUp, true);

    return () => {
      if (captureFlashTimerRef.current) {
        clearTimeout(captureFlashTimerRef.current);
        captureFlashTimerRef.current = null;
      }
      window.removeEventListener('blur', onWindowBlur);
      window.removeEventListener('focus', onWindowFocus);
      document.removeEventListener('visibilitychange', onCaptureVisibility);
      document.removeEventListener('contextmenu', onContextMenu);
      document.removeEventListener('copy', onCopy);
      window.removeEventListener('keydown', onCaptureKeyDown, true);
      window.removeEventListener('keyup', onCaptureKeyUp, true);
    };
  }, []);

  // --- Safe Battery API (< 20% warning) — gracefully skipped on Safari / unsupported browsers ---
  useEffect(() => {
    let cancelled = false;
    let batteryRef: {
      level: number;
      charging: boolean;
      addEventListener?: (t: string, cb: () => void) => void;
      removeEventListener?: (t: string, cb: () => void) => void;
    } | null = null;

    const checkBattery = () => {
      if (cancelled || !batteryRef) return;
      if (typeof batteryRef.level === 'number' && batteryRef.level < 0.2 && !batteryRef.charging) {
        const pct = Math.max(1, Math.round(batteryRef.level * 100));
        triggerRealtimeSensorRef.current('low_battery', { batteryPct: pct });
      }
    };

    try {
      const nav = navigator as Navigator & { getBattery?: () => Promise<any> };
      if (typeof nav !== 'undefined' && typeof nav.getBattery === 'function') {
        nav
          .getBattery()
          .then((bat) => {
            if (cancelled || !bat) return;
            batteryRef = bat;
            checkBattery();
            bat.addEventListener?.('levelchange', checkBattery);
          })
          .catch(() => {});
      }
    } catch {
      // Safely ignore on Safari or restricted browsers
    }

    return () => {
      cancelled = true;
      if (batteryRef && batteryRef.removeEventListener) {
        try {
          batteryRef.removeEventListener('levelchange', checkBattery);
        } catch {
          // Ignore cleanup errors
        }
      }
    };
  }, []);

  const handleFaceZoneStart = (isTouch: boolean) => {
    if (faceHoldTimerRef.current) clearTimeout(faceHoldTimerRef.current);
    faceHoldTimerRef.current = setTimeout(() => {
      triggerRealtimeSensorRef.current('face_poke', { isTouch });
    }, 3000);
  };

  const handleFaceZoneEnd = () => {
    if (faceHoldTimerRef.current) {
      clearTimeout(faceHoldTimerRef.current);
      faceHoldTimerRef.current = null;
    }
  };

  return {
    captureFlashFx,
    handleFaceZoneStart,
    handleFaceZoneEnd,
    triggerRealtimeSensorRef,
    triggerScreenCaptureRef,
  };
}
