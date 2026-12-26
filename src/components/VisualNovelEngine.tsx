import React, { useState, useEffect } from 'react';
import {
  GameStats,
  EndingInfo,
  CGItem,
  TimePhase,
  ViewMode,
  GardenPlot,
  GardenSeedType,
  StatDeltaBadge,
  CompanionId,
  HunterPose,
  CrowPose,
  HunterPortraitEmotion,
  CrowPortraitEmotion,
  BranchCheckpoint,
  EileenPose,
  AlfredPose,
  AlfredPortraitEmotion,
  ValtrPose,
  AnnalisePose,
  AnnalisePortraitEmotion,
  MariaPose,
  MariaPortraitEmotion,
  DwellerPose,
  DwellerPortraitEmotion,
  AriannaPose,
  AriannaPortraitEmotion,
  AdellaPose,
  AdellaPortraitEmotion,
  IosefkaPose,
  IosefkaPortraitEmotion,
  ChoirPose,
  ChoirPortraitEmotion,
  WeaponId,
  CrossCycleBetrayalTrace,
  MonsterId,
  MonsterPose,
  getCrowTrust,
} from '../types/game';
import { ENDINGS_DATA, IT_DATA } from '../data/gameData';
import { MONSTER_SPRITES, MONSTER_META, rollOutdoorMonsterEncounter } from '../data/monsterData';
import { ENDING_BUILDUPS } from '../data/endingBuildups';
import {
  DAY_3_UNLOCK_NARRATIVE,
  DAY_3_UNLOCK_TOAST,
  EARLY_GAME_LOCK_MESSAGES,
  isCraftingUnlocked,
  isExplorationUnlocked,
  isGardenUnlocked,
} from '../utils/earlyGamePacing';
import {
  getBloodRitualReactionByStats,
  getTalkReactionByStats,
  getTreatReactionByStats,
  BloodBaseType,
  ReagentType,
  RitualMode,
} from '../data/reactionEngine';
import {
  getCrowEncounterIntro,
  getCrowMatchPrideReaction,
  getCrowTendChikageReaction,
  getCrowOfferElixirReaction,
  getCrowAskCainhurstReaction,
  getThreeWayJealousyClash,
  isSecretDuelWoundedReady,
  getSecretDuelFollowUp,
} from '../data/crowReactionEngine';
import {
  getHunterRoutineDialogue,
  getCrowRoutineDialogue,
  getOedonDwellerDailyTopic,
  getLadyMariaDailyTopic,
} from '../data/routineDialogues';
import {
  HunterDignityContext,
  CrowDignityContext,
  getHunterDignityChoiceLabels,
  buildHunterDignityReaction,
  getCrowDignityChoiceLabels,
  buildCrowDignityReaction,
  buildReturnBondItemOutcome,
  canAttemptReconciliation,
  buildReconciliationSceneData,
} from '../data/playerDignityReactions';
import { generateOfflineWhisperReply } from '../data/offlineChatEngine';
import {
  isFourthWallConditionMet,
  getFourthWallTalkEvent,
  getRandomMetaFourthWallChoices,
  getRealWorldTimeContext,
  canTriggerDailyFourthWall,
  recordDailyFourthWallTrigger,
  MetaFourthWallChoice,
} from '../utils/fourthWallEngine';
import {
  useFourthWall,
  useFourthWallState,
  buildExitInterceptPayload,
} from '../hooks/useFourthWall';
import {
  INSIGHT_WHISPER_THRESHOLDS,
  InsightWhisperTier,
  INSIGHT_WHISPER_TEXTS,
  LOCATION_LABELS,
  getHomeBase,
  isHomeBaseLoc,
  hasWoundCareSupply,
  computeStatBadges,
  FUGITIVE_CHAPEL_RAID_COPY,
  ADELLA_AMBUSH_QTE_CONFIG,
  ADELLA_AMBUSH_OUTCOMES,
  DWELLER_GIFT_CANDIDATES,
  DWELLER_GIFT_COPY,
  FUGITIVE_CHAPEL_RETURN_COPY,
} from '../data/chapelReactions';
import {
  HUNTER_ABSENT_COPY,
  buildSaveScumConfrontation,
  RESEARCH_HALL_ESCORT_DATA,
  HUNTER_EXPLORATION_LOCKDOWN_DATA,
  HUNTER_RETURN_HOME_COPY,
} from '../data/hunterReactions';
import {
  CROW_FRESH_BLOOD_EVENTS,
  CROW_CAINHURST_FOLLOWUP_CHOICES,
  ALFRED_THRONE_CLIMAX_DATA,
  CROW_HOME_RETREAT_COPY,
  THREE_WAY_CLASH_COPY,
  CROW_RETURN_LOCKDOWN_DATA,
} from '../data/crowReactions';
import { HYPOGEAN_GAOL_COPY, MONSTER_ENCOUNTER_COPY } from '../data/monsterEvents';
export { computeStatBadges };
import { PixelSpriteStage, SlashFxState } from './PixelSpriteStage';
import { DialoguePortraitBox, getDialoguePortraitLayoutMode } from './DialoguePortraitBox';
import { isChoirInfatuated, resolveChoirPose } from '../utils/spriteProcessor';
import { LocationBackground, LocationType } from './LocationBackground';
import { PixelItemIcon } from './PixelItemIcon';
import { BloodRitualModal, isCainhurstBloodUnlocked } from './BloodRitualModal';
import { MedicalCraftingModal, CraftingRecipe } from './MedicalCraftingModal';
import { ExplorationSubMenuModal } from './ExplorationSubMenuModal';
import { GardenPlotModal } from './GardenPlotModal';
import { EpilogueModal } from './EpilogueModal';
import { Ending30FoundYouOverlay } from './Ending30FoundYouOverlay';
import { CutsceneGalleryModal } from './CutsceneGalleryModal';
import { SaveLoadModal } from './SaveLoadModal';
import { FeedbackFxOverlay, FeedbackFxEvent } from './FeedbackFxOverlay';
import { EldritchInsightOverlay } from './EldritchInsightOverlay';
import { GiftModal } from './GiftModal';
import { ApothecaryTradeModal, InventoryItemKey } from './ApothecaryTradeModal';
import {
  SALINE_CHARGES_PER_BOTTLE,
  getSalineCharges,
  getSalineBottleCount,
  getSalineStatusLabel,
  getSalineStatusTone,
  consumeSalineCharges,
  addSalineBottles,
} from '../utils/salineUtils';
import {
  SurvivalQTEModal,
  createSurvivalQTE,
  QTEChallenge,
  QTELocationId,
  QTEResultTier,
} from './SurvivalQTEModal';
import { InlineChapelQTE } from './InlineChapelQTE';
import {
  rollEileenEncounter,
  createEileenCrowClashWoundedEncounter,
  rollAlfredEncounter,
  rollValtrEncounter,
  rollAnnaliseThroneAudience,
  shouldAlfredGoGoldArdeo,
  shouldTriggerAlfredThroneClimax,
  hasBloodyCrowEvidence,
  getLocationNearbyPresence,
  getAllyQTERescueCutIn,
  calculateAllyRescueChance,
  getAlfredSuspicionTier,
  SupportingCompanionEncounter,
} from '../data/companionEncounters';
import {
  GREAT_ONE_ASSETS,
  detectGreatOneFromSpeakerOrText,
} from '../utils/greatOnesAssets';
import { audioManager, MusicTheme } from './AudioController';
import { getUnlockedLetters, SecretLetter } from '../data/secretLetters';
import { getGiftReaction, GiftItemKey } from '../data/giftReactions';
import { findPendingSecretEvent, SecretMilestoneEvent } from '../data/secretEvents';
import {
  checkHunterJealousy,
  checkCrowJealousy,
  buildHunterReturnScentEvent,
  JealousyEvent,
} from '../data/jealousyEvents';
import { getStoryFlagLabel } from '../data/storyFlags';
import {
  getHallucinationChoiceForScene,
  getInsightTier,
  getUnlockedGreatOneClueCount,
  GREAT_ONE_CLUES,
} from '../data/cosmicInsight';
import { StoryFlowchartModal } from './StoryFlowchartModal';
import { DialogueLogModal, DialogueLogEntry } from './DialogueLogModal';
import { RelationshipsModal } from './RelationshipsModal';
import {
  checkClimaxThresholds,
  getRandomProceduralEvent,
  resolveDay30EndingId,
  resolveNaturalEndingFromClimax,
  ClimaxEventData,
} from '../data/proceduralEvents';
import {
  INITIAL_GAME_STATS,
  saveGameToLocalStorage,
  clearAutoSaveFromLocalStorage,
  quickSaveGame,
  quickLoadGame,
  loadCrossRunMemory,
  recordCrossRunRomance,
  recordCrossRunGift,
  recordCrossRunEndingDetails,
  recordCrossRunPlayerName,
  createNewGameStatsWithCrossRunMemory,
  buildChoiceEventSignature,
  markSaveJustLoaded,
  clearSaveLoadedFlag,
  recordPlayerChoiceAndDetectSaveScum,
} from '../utils/saveSystem';


import {
  isNameAskingConditionMet,
  detectCanonNameEasterEgg,
  evaluateCrossRunPlayerName,
  personalizeTextWithPlayerName,
  getNameAskingPromptText,
  getOtherCompanionNameAcknowledgment,
} from '../utils/playerName';
import { PlayerNamingModal } from './PlayerNamingModal';
import {
  buildCycleOpeningGreeting,
  getCycleForesightChoices,
  getCycleActionDialogue,
  getCyclePlayerReplies,
  checkCrossCycleBetrayalJealousy,
  PILLOW_RELIC_POOL,
  CycleForesightChoice,
} from '../data/cycleForesight';
import {
  AlertTriangle,
  Clock,
  Package,
  Image as ImageIcon,
  Menu,
  X,
  Home,
  BedDouble,
  Sprout,
  Compass,
  Droplet,
  Heart,
  MessageSquare,
  Moon,
  Save,
  Shield,
  Wine,
  Castle,
  ArrowLeft,
  Eye,
  EyeOff,
  Lock,
  Gift,
  GitBranch,
  ScrollText,
  Volume2,
  VolumeX,
  Zap,
  RotateCcw,
  Send,
  Sparkles,
  ShoppingBag,
  Coins,
  FlaskConical,
  Search,
  BookOpen,
} from 'lucide-react';
import {
  CELL_WAIT_IN_SILENCE_EVENTS,
  CELL_INSPECT_OPTIONS,
  resolveCellInspection,
  getAvailableCellNotes,
} from '../data/cellDay1Actions';
import {
  CHOIR_INQUIRY_TOPICS,
  CHOIR_LOCK_REASON,
  CHOIR_SPEAKER,
  canTriggerEnding32,
  getChoirEventResetFlags,
  getChoirOfferOptions,
  getChoirStage,
  getChoirStageName,
  getChoirStatusSummary,
  getCrowChoirJealousyEvent,
  getFactionChoirReaction,
  getHunterChoirJealousyEvent,
  hasReachedFactionChoirThreshold,
  isChoirRouteUnlocked,
  pickChoirEvent,
} from '../data/choirRoute';
import {
  getChoirMensisReactionEvent,
  getCrowScholarReaction,
  getHunterScholarReaction,
  pickCorridorWhisper,
} from '../data/academicShadows';



interface LiveFourthWallMessage {
  id: number;
  role: 'user' | 'model';
  text: string;
}

interface VisualNovelEngineProps {
  onReturnToTitle: () => void;
  endings: EndingInfo[];
  cgs: CGItem[];
  initialStats?: GameStats | null;
  initialLocation?: LocationType | null;
  initialCompanion?: CompanionId | null;
  onUnlockEnding: (id: number) => void;
  onUnlockCG: (id: string) => void;
}



export function VisualNovelEngine({
  onReturnToTitle,
  endings,
  cgs,
  initialStats,
  initialLocation,
  initialCompanion,
  onUnlockEnding,
  onUnlockCG,
}: VisualNovelEngineProps) {
  const [stats, setStats] = useState<GameStats>(
    () => initialStats || createNewGameStatsWithCrossRunMemory()
  );

  // Sync if initialStats / location / companion change externally
  useEffect(() => {
    if (initialStats) {
      setStats({
        ...INITIAL_GAME_STATS,
        ...initialStats,
        climaxDeclined: {
          ...INITIAL_GAME_STATS.climaxDeclined,
          ...(initialStats.climaxDeclined || {}),
        },
        inventory: {
          ...INITIAL_GAME_STATS.inventory,
          ...(initialStats.inventory || {}),
        },
      });
    }
    if (initialLocation) {
      setCurrentLocation(initialLocation);
    }
    if (initialCompanion) {
      setActiveCompanion(initialCompanion);
    }
    if (initialLocation && initialLocation !== 'cell') {
      const comp = initialCompanion || 'hunter';
      setIsEscortedOutside(comp === 'hunter' && (initialStats?.isHunterPresent ?? true));
    }
  }, [initialStats, initialLocation, initialCompanion]);

  // Strict View Mode: 'HUB' or 'RESULT_READING'
  const [viewMode, setViewMode] = useState<ViewMode>('HUB');
  const [readingContent, setReadingContent] = useState<{
    speaker: string;
    text: string;
    choices?: Array<{
      text: string;
      action: () => void;
      disabled?: boolean;
      disabledReason?: string;
      lockedInitially?: boolean;
      lockWarning?: string;
      hijackedText?: string;
      isHallucination?: boolean;
    }>;
    eventTag?: string;
    badges?: StatDeltaBadge[];
    isCrimsonText?: boolean;
    isHallucinationScene?: boolean;
  }>({
    speaker: 'ผู้บรรยาย',
    text: '',
  });

  // Active Companion & Location for dynamic HD-2D background + 16-bit Sprite switching
  const [activeCompanion, setActiveCompanion] = useState<CompanionId>(
    () => initialCompanion || 'hunter'
  );
  const [currentLocation, setCurrentLocation] = useState<LocationType>(
    () => initialLocation || 'cell'
  );
  const [isEscortedOutside, setIsEscortedOutside] = useState<boolean>(() =>
    Boolean(
      initialLocation &&
        initialLocation !== 'cell' &&
        (initialCompanion || 'hunter') === 'hunter' &&
        (initialStats?.isHunterPresent ?? true)
    )
  );

  // Pose & Visuals
  const [currentPose, setCurrentPose] = useState<HunterPose>('guard');
  const [calmPoseLock, setCalmPoseLock] = useState<boolean>(false);
  const [crowPoseOverride, setCrowPoseOverride] = useState<CrowPose | undefined>(undefined);
  const [eileenPoseOverride, setEileenPoseOverride] = useState<EileenPose | undefined>(undefined);
  const [alfredPoseOverride, setAlfredPoseOverride] = useState<AlfredPose | undefined>(undefined);
  const [alfredEmotionOverride, setAlfredEmotionOverride] = useState<
    AlfredPortraitEmotion | undefined
  >(undefined);
  const [valtrPoseOverride, setValtrPoseOverride] = useState<ValtrPose | undefined>(undefined);
  const [annalisePoseOverride, setAnnalisePoseOverride] = useState<AnnalisePose | undefined>(
    undefined
  );
  const [annaliseEmotionOverride, setAnnaliseEmotionOverride] = useState<
    AnnalisePortraitEmotion | undefined
  >(undefined);
  const [mariaPoseOverride, setMariaPoseOverride] = useState<MariaPose | undefined>(undefined);
  const [mariaEmotionOverride, setMariaEmotionOverride] = useState<
    MariaPortraitEmotion | undefined
  >(undefined);
  const [dwellerPoseOverride, setDwellerPoseOverride] = useState<DwellerPose | undefined>(
    undefined
  );
  const [dwellerEmotionOverride, setDwellerEmotionOverride] = useState<
    DwellerPortraitEmotion | undefined
  >(undefined);
  const [ariannaPoseOverride, setAriannaPoseOverride] = useState<AriannaPose | undefined>(
    undefined
  );
  const [ariannaEmotionOverride, setAriannaEmotionOverride] = useState<
    AriannaPortraitEmotion | undefined
  >(undefined);
  const [adellaPoseOverride, setAdellaPoseOverride] = useState<AdellaPose | undefined>(
    undefined
  );
  const [adellaEmotionOverride, setAdellaEmotionOverride] = useState<
    AdellaPortraitEmotion | undefined
  >(undefined);
  const [iosefkaPoseOverride, setIosefkaPoseOverride] = useState<IosefkaPose | undefined>(
    undefined
  );
  const [iosefkaEmotionOverride, setIosefkaEmotionOverride] = useState<
    IosefkaPortraitEmotion | undefined
  >(undefined);
  const [choirPoseOverride, setChoirPoseOverride] = useState<ChoirPose | undefined>(undefined);
  const [choirEmotionOverride, setChoirEmotionOverride] = useState<
    ChoirPortraitEmotion | undefined
  >(undefined);

  // Break the 4th Wall Horror State (Stage 0-3, real-time clock, hijack/blackout state)
  const {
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
  } = useFourthWallState(stats, activeCompanion);
  const [lockedChoiceIntercepted, setLockedChoiceIntercepted] = useState<Record<number, boolean>>({});
  const [speakPulseKey, setSpeakPulseKey] = useState<number>(0);
  const [slashFx, setSlashFx] = useState<SlashFxState | null>(null);

  // Modals
  const [showInventory, setShowInventory] = useState<boolean>(false);
  const [showBloodRitual, setShowBloodRitual] = useState<boolean>(false);
  const [showMedicalCrafting, setShowMedicalCrafting] = useState<boolean>(false);
  const [showExploration, setShowExploration] = useState<boolean>(false);
  const [exploreInitialLocation, setExploreInitialLocation] = useState<string | null>(null);
  const [exploreTravelMode, setExploreTravelMode] = useState<
    'sneak_out' | 'stay_here' | 'switch_location'
  >('sneak_out');
  const [lowApWarningOpen, setLowApWarningOpen] = useState<boolean>(false);
  const lowApDismissedForRunRef = React.useRef<boolean>(false);
  const hunterEscortActiveRef = React.useRef<boolean>(false);
  const outsideNpcPresenceRef = React.useRef<Record<string, 'present' | 'absent'>>({});
  const outsideNpcLockRef = React.useRef<{
    parentLoc: string;
    companion: CompanionId;
    label: string;
  } | null>(null);
  const lastAlfredScoutPhaseRef = React.useRef<string>('');
  const pendingOutsideAlfredCheckRef = React.useRef<boolean>(false);
  const pendingResearchHallEscortRef = React.useRef<boolean>(false);
  const outsideAlfredRetreatedRef = React.useRef<boolean>(false);
  const autoTriggeredChoirDayRef = React.useRef<number | null>(null);
  const [showGarden, setShowGarden] = useState<boolean>(false);
  const [showGallery, setShowGallery] = useState<boolean>(false);
  const [showSaveModal, setShowSaveModal] = useState<boolean>(false);
  const [showGiftModal, setShowGiftModal] = useState<boolean>(false);
  const [showFlowchart, setShowFlowchart] = useState<boolean>(false);
  const [showDialogueLog, setShowDialogueLog] = useState<boolean>(false);
  const [showRelationships, setShowRelationships] = useState<boolean>(false);
  const [showApothecaryLocation, setShowApothecaryLocation] = useState<
    'oedon_chapel' | 'iosefkas_clinic' | null
  >(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [namingPromptTarget, setNamingPromptTarget] = useState<'hunter' | 'crow' | null>(null);
  const [confirmEnding28Open, setConfirmEnding28Open] = useState<boolean>(false);
  const [hideUiMode, setHideUiMode] = useState<boolean>(false);
  const [hideUiWhisper, setHideUiWhisper] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState<boolean>(() => audioManager.isMutedState());
  const [bgmVolume, setBgmVolume] = useState<number>(() => audioManager.getBgmVolumePercent());
  const [liveChatCompanion, setLiveChatCompanion] = useState<'hunter' | 'crow' | null>(null);
  const [liveChatMessages, setLiveChatMessages] = useState<LiveFourthWallMessage[]>([]);
  const [liveChatInput, setLiveChatInput] = useState<string>('');
  const [liveChatLoading, setLiveChatLoading] = useState<boolean>(false);
  const [liveChatError, setLiveChatError] = useState<string | null>(null);
  const [aiHunterEmotionOverride, setAiHunterEmotionOverride] = useState<
    HunterPortraitEmotion | undefined
  >(undefined);
  const [aiCrowEmotionOverride, setAiCrowEmotionOverride] = useState<
    CrowPortraitEmotion | undefined
  >(undefined);
  const [sceneHunterEmotionOverride, setSceneHunterEmotionOverride] = useState<
    HunterPortraitEmotion | undefined
  >(undefined);
  const [sceneCrowEmotionOverride, setSceneCrowEmotionOverride] = useState<
    CrowPortraitEmotion | undefined
  >(undefined);
  const liveChatScrollRef = React.useRef<HTMLDivElement | null>(null);
  const [dialogueLog, setDialogueLog] = useState<DialogueLogEntry[]>([]);
  const [activeEpilogue, setActiveEpilogue] = useState<EndingInfo | null>(null);
  const [activeSceneCgSrc, setActiveSceneCgSrc] = useState<string | null>(null);
  const [activeMonster, setActiveMonster] = useState<{
    id: MonsterId;
    pose: MonsterPose;
  } | null>(null);
  const [showEnding30Glitch, setShowEnding30Glitch] = useState<boolean>(false);
  const ending30FiredRef = React.useRef<boolean>(false);
  const playerActedAfterLoadRef = React.useRef<boolean>(false);
  const prevMaxAwareRef = React.useRef<number>(
    Math.max(stats.hunterAwareness ?? 0, stats.crowAwareness ?? 0)
  );
  const [feedbackFx, setFeedbackFx] = useState<FeedbackFxEvent | null>(null);
  const [softShake, setSoftShake] = useState<boolean>(false);
  const [activeQTE, setActiveQTE] = useState<{
    challenge: QTEChallenge;
    onSuccess: (prefix?: string, extraBadges?: StatDeltaBadge[]) => void;
    onFail?: (tier: QTEResultTier) => void;
  } | null>(null);
  const [activeInlineChapelQTE, setActiveInlineChapelQTE] = useState<{
    title: string;
    warningSpeaker: string;
    warningLine: string;
    actionLabel: string;
    durationMs?: number;
    onResolve: (success: boolean) => void;
  } | null>(null);
  const [activeInsightWhisper, setActiveInsightWhisper] = useState<{
    id: number;
    tier: InsightWhisperTier;
    text: string;
  } | null>(null);
  const insightWhisperTimerRef = React.useRef<number | null>(null);
  const [ddlcHijackedChoices, setDdlcHijackedChoices] = useState<Record<number, boolean>>({});
  const ddlcHijackTimestampRef = React.useRef<Record<number, number>>({});
  useEffect(() => {
    setDdlcHijackedChoices({});
    ddlcHijackTimestampRef.current = {};
  }, [readingContent.text, readingContent.eventTag]);
  const statsRef = React.useRef<GameStats>(stats);
  useEffect(() => {
    statsRef.current = stats;
  }, [stats]);

  // Synchronous Event Lock & Pending Event Queue (prevents random / time-phase events overlapping mid-dialogue)
  const isSceneReadingRef = React.useRef<boolean>(false);
  const viewModeRef = React.useRef<ViewMode>(viewMode);
  viewModeRef.current = viewMode;
  const hasChoicesRef = React.useRef<boolean>(false);
  hasChoicesRef.current =
    viewMode === 'RESULT_READING' &&
    Boolean(readingContent.choices && readingContent.choices.length > 0);
  const liveChatRef = React.useRef<'hunter' | 'crow' | null>(liveChatCompanion);
  liveChatRef.current = liveChatCompanion;
  const activeQTERef = React.useRef(activeQTE);
  activeQTERef.current = activeQTE;
  const activeInlineChapelQTERef = React.useRef(activeInlineChapelQTE);
  activeInlineChapelQTERef.current = activeInlineChapelQTE;
  const namingPromptRef = React.useRef(namingPromptTarget);
  namingPromptRef.current = namingPromptTarget;
  const isSleepingRef = React.useRef<boolean>(false);
  const activeEpilogueRef = React.useRef(activeEpilogue);
  activeEpilogueRef.current = activeEpilogue;
  const showEnding30GlitchRef = React.useRef<boolean>(showEnding30Glitch);
  showEnding30GlitchRef.current = showEnding30Glitch;
  const activeMonsterRef = React.useRef(activeMonster);
  activeMonsterRef.current = activeMonster;

  const pendingEventQueueRef = React.useRef<Array<() => void>>([]);
  const pendingHunterPresenceRollPhaseRef = React.useRef<TimePhase | null>(null);
  const pendingCrowHomeRetreatReasonRef = React.useRef<'hunter_returning' | 'ap_zero' | null>(null);

  const isDialogueLocked = (): boolean =>
    isSceneReadingRef.current ||
    viewModeRef.current === 'RESULT_READING' ||
    hasChoicesRef.current ||
    Boolean(liveChatRef.current) ||
    Boolean(activeQTERef.current) ||
    Boolean(activeInlineChapelQTERef.current) ||
    Boolean(namingPromptRef.current) ||
    isSleepingRef.current ||
    Boolean(activeEpilogueRef.current) ||
    showEnding30GlitchRef.current ||
    Boolean(activeMonsterRef.current);

  const enqueueOrRunEvent = (fn: () => void) => {
    if (!isDialogueLocked()) {
      fn();
    } else {
      pendingEventQueueRef.current.push(fn);
    }
  };

  const isChoirStandingAtCell =
    currentLocation === 'cell' &&
    !stats.hunterBetrayedChurch &&
    !stats.isFugitiveMode &&
    isChoirRouteUnlocked(stats) &&
    stats.lastChoirVisitDay !== stats.day &&
    (stats.timePhase === 'กลางวัน' || stats.timePhase === 'ยามเย็น') &&
    stats.ap >= 1;

  useEffect(() => {
    return () => {
      if (insightWhisperTimerRef.current !== null) {
        window.clearTimeout(insightWhisperTimerRef.current);
      }
    };
  }, []);

  // Trigger Ending #30 ONLY during active gameplay when crossing to 100 (NEVER immediately on load/save restore)
  useEffect(() => {
    const maxAware = Math.max(stats.hunterAwareness ?? 0, stats.crowAwareness ?? 0);
    const prevAware = prevMaxAwareRef.current;
    prevMaxAwareRef.current = maxAware;

    if (!playerActedAfterLoadRef.current) {
      return;
    }

    const cycle = getCurrentCycle();
    if (
      cycle >= 3 &&
      prevAware < 100 &&
      maxAware >= 100 &&
      !ending30FiredRef.current &&
      !activeEpilogue &&
      !showEnding30Glitch
    ) {
      ending30FiredRef.current = true;
      setTimeout(() => {
        enqueueOrRunEvent(() => triggerEnding(30));
      }, 450);
    }
  }, [stats.hunterAwareness, stats.crowAwareness, activeEpilogue, showEnding30Glitch]);

  // Reset low-AP warning dismissal whenever AP recovers above 3 or player is back inside the cell
  useEffect(() => {
    if (stats.ap > 3 || isHomeBaseLoc(currentLocation)) {
      lowApDismissedForRunRef.current = false;
    }
    if (stats.ap > 3 && lowApWarningOpen) {
      setLowApWarningOpen(false);
    }
  }, [stats.ap, currentLocation, lowApWarningOpen]);

  // Queue reconciliation / apology scene when timePhase advances while player is angry or has returned whistle/bell
  const prevReconcilePhaseRef = React.useRef<{ day: number; timePhase: TimePhase }>({
    day: stats.day,
    timePhase: stats.timePhase,
  });
  useEffect(() => {
    const prev = prevReconcilePhaseRef.current;
    const phaseAdvanced = prev.day !== stats.day || prev.timePhase !== stats.timePhase;
    prevReconcilePhaseRef.current = { day: stats.day, timePhase: stats.timePhase };

    if (!phaseAdvanced || !playerActedAfterLoadRef.current || isSleepingRef.current) {
      return;
    }
    if (!isHomeBaseLoc(currentLocation) && currentLocation !== 'oedon_chapel') {
      return;
    }
    const hunterReady = canAttemptReconciliation('hunter', stats);
    const crowReady = canAttemptReconciliation('crow', stats);
    if (!hunterReady && !crowReady) {
      return;
    }
    const whoToReconcile: 'hunter' | 'crow' = hunterReady ? 'hunter' : 'crow';
    const timer = window.setTimeout(() => {
      enqueueOrRunEvent(() => {
        const latest = statsRef.current;
        if (canAttemptReconciliation(whoToReconcile, latest)) {
          triggerReconciliationScene(whoToReconcile);
        }
      });
    }, 280);
    return () => window.clearTimeout(timer);
  }, [stats.day, stats.timePhase, currentLocation]);

  // Unlock Bloodborne Gothic Web Audio ambience on first user interaction
  useEffect(() => {
    const unlock = () => {
      audioManager.unlockAndStartAmbience();
    };
    window.addEventListener('pointerdown', unlock, { once: true });
    return () => window.removeEventListener('pointerdown', unlock);
  }, []);

  // Automatic Slowed + Reverb Gothic Waltz Music Box hallucination ambience (no separate button)
  const isHallucinationAudioActive =
    (stats.insight ?? 0) >= 60 ||
    stats.sanity <= 30 ||
    hunter4thWallLocked ||
    fourthWallDirectGaze ||
    (stats.isBloodMoon && stats.sanity <= 50);

  useEffect(() => {
    audioManager.setHallucinationMode(isHallucinationAudioActive);
  }, [isHallucinationAudioActive, isMuted]);

  // Dynamic Theme 2: "Dark Yandere Obsession" — smooth crossfade on yandere/ambush/4th-wall/high-obsession scenes
  const isYandereEventTag = Boolean(
    readingContent.eventTag &&
      /กักขัง|คลุ้มคลั่ง|ยันเดเระ|หึงหวง|ทะลุจอ|4th Wall|ไม่ให้ไปไหน/i.test(
        readingContent.eventTag
      )
  );
  const isYandereObsessionActive =
    // 1. Sister Adella ambush QTE or yandere / knife breakdown
    Boolean(activeInlineChapelQTE) ||
    adellaEmotionOverride === 'yandere' ||
    adellaEmotionOverride === 'yandere_knife' ||
    // 2. Iosefka obsession madness
    iosefkaEmotionOverride === 'obsession' ||
    // 3. Break the 4th Wall scenes
    hunter4thWallLocked ||
    fourthWallDirectGaze ||
    Boolean(liveChatCompanion) ||
    showEnding30Glitch ||
    isFakeDisconnectBlackout ||
    // 4. Male Hunter Obsession or Toxic > 80 when present
    ((activeCompanion === 'hunter' ||
      activeCompanion === 'clash' ||
      (isHomeBaseLoc(currentLocation) && stats.isHunterPresent)) &&
      ((stats.obsession ?? 0) > 80 || (stats.toxic ?? 0) > 80)) ||
    // 5. Bloody Crow Obsession or Blood Curse (Toxic) > 80 when present
    ((activeCompanion === 'crow' || activeCompanion === 'crow_vs_alfred') &&
      ((stats.crowObsession ?? 0) > 80 || (stats.crowCurse ?? 0) > 80)) ||
    // 6. Explicit intense lockdown / yandere / frenzy event tags
    isYandereEventTag;

  // Dynamic gothic waltz variation vs Dark Yandere Obsession theme
  const activeMusicTheme: MusicTheme = isYandereObsessionActive
    ? 'yandere_obsession'
    : Boolean(activeQTE) || activeCompanion === 'clash' || activeCompanion === 'crow_vs_alfred'
    ? 'tension'
    : currentLocation.startsWith('cainhurst')
    ? 'cainhurst'
    : currentLocation === 'grand_cathedral' ||
      currentLocation === 'cathedral_lady_altar' ||
      currentLocation === 'cathedral_logarius_altar' ||
      currentLocation === 'church_altar' ||
      currentLocation === 'cathedral_hall' ||
      activeCompanion === 'alfred'
    ? 'cathedral'
    : 'cell_yharnam';

  useEffect(() => {
    audioManager.setMusicTheme(activeMusicTheme);
  }, [activeMusicTheme, isMuted, isHallucinationAudioActive]);

  // Track crossing Insight thresholds (30/40/50/60/80/100 centered whisper overlay, once per run)
  const prevInsightRef = React.useRef<number>(stats.insight ?? 2);
  useEffect(() => {
    const curInsight = stats.insight ?? 0;
    const prevInsight = prevInsightRef.current;
    prevInsightRef.current = curInsight;

    // Only fire when Insight genuinely rises during play (never on mount or save load)
    if (curInsight <= prevInsight) return;

    const alreadyTriggered = statsRef.current.triggeredInsightWhispers ?? [];
    const newlyCrossed = INSIGHT_WHISPER_THRESHOLDS.filter(
      (tier) => curInsight >= tier && !alreadyTriggered.includes(tier)
    );
    if (newlyCrossed.length === 0) return;

    const highestTier = newlyCrossed[newlyCrossed.length - 1];
    const updatedTriggered = Array.from(new Set([...alreadyTriggered, ...newlyCrossed]));
    setStats((prev) => ({
      ...prev,
      triggeredInsightWhispers: Array.from(
        new Set([...(prev.triggeredInsightWhispers ?? []), ...newlyCrossed])
      ),
    }));
    // Keep statsRef immediately synchronized in case another update fires in the same tick
    statsRef.current = { ...statsRef.current, triggeredInsightWhispers: updatedTriggered };

    if (!isMuted) {
      audioManager.playInsightWhisper(highestTier >= 60 ? 0.8 : 0.48);
    }

    const whisperId = Date.now();
    setActiveInsightWhisper({
      id: whisperId,
      tier: highestTier,
      text: INSIGHT_WHISPER_TEXTS[highestTier],
    });
    if (insightWhisperTimerRef.current !== null) {
      window.clearTimeout(insightWhisperTimerRef.current);
    }
    insightWhisperTimerRef.current = window.setTimeout(() => {
      setActiveInsightWhisper((cur) => (cur && cur.id === whisperId ? null : cur));
      insightWhisperTimerRef.current = null;
    }, 8200);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stats.insight]);

  // Persist cross-run romance flags into global memory whenever player bonds deeply
  useEffect(() => {
    if (
      stats.intimacy >= 35 ||
      stats.obsession >= 40 ||
      stats.yandereActive ||
      (stats.hunterAwareness ?? 0) >= 45
    ) {
      recordCrossRunRomance('hunter');
    }
    if (
      stats.crowAffinity >= 35 ||
      (stats.crowIntimacy ?? 5) >= 35 ||
      (stats.crowObsession ?? 0) >= 40 ||
      (stats.crowAwareness ?? 0) >= 45
    ) {
      recordCrossRunRomance('crow');
    }
  }, [
    stats.intimacy,
    stats.obsession,
    stats.yandereActive,
    stats.hunterAwareness,
    stats.crowAffinity,
    stats.crowIntimacy,
    stats.crowObsession,
    stats.crowAwareness,
  ]);

  // Persistent Cross-Run Memory: Day 1 Cycle Greeting OR Post-Ending Load Anomaly on Mount
  const hasTriggeredNewGameDejaVuRef = React.useRef<boolean>(false);
  useEffect(() => {
    if (hasTriggeredNewGameDejaVuRef.current) return;
    hasTriggeredNewGameDejaVuRef.current = true;

    if (initialStats) {
      const mem = loadCrossRunMemory();
      if (mem.lastEndingTitle) {
        const timer = window.setTimeout(() => {
          enqueueOrRunEvent(() =>
            tryTriggerPostEndingLoadAnomaly(initialStats, initialCompanion || activeCompanion)
          );
        }, 380);
        return () => window.clearTimeout(timer);
      }
      return;
    }

    const mem = loadCrossRunMemory();
    const cycle = Math.max(statsRef.current.cycleNumber || 0, mem.newGameCount || 1);
    const shouldShowOpening =
      cycle >= 2 || mem.unlockedFourthWallEnding || mem.romancedCrow;
    if (!shouldShowOpening) return;

    const timer = window.setTimeout(() => {
      enqueueOrRunEvent(() => {
      const curStats = statsRef.current;
      // Limit 4th Wall Deja Vu event to at most once per playthrough and only inside main base
      if (curStats.storyFlags?.deja_vu_event_seen) return;
      if (!isHomeBaseLoc(currentLocation)) return;

      const relicInfo = curStats.pillowRelicKey
        ? PILLOW_RELIC_POOL.find((p) => p.key === curStats.pillowRelicKey) || null
        : null;

      if (relicInfo) {
        showToast(`พบใต้หมอน: ${relicInfo.name}`, '📜', relicInfo.key);
      }

      const greeting = buildCycleOpeningGreeting(cycle, mem, relicInfo);
      if (greeting || mem.unlockedFourthWallEnding || mem.romancedHunter || mem.romancedCrow) {
        setStoryFlag('deja_vu_event_seen');
      }

      if (greeting) {
        const isHighCycle = cycle >= 3 || mem.unlockedFourthWallEnding;
        const targetIsCrow = greeting.routeTarget === 'crow';
        if (targetIsCrow) {
          audioManager.playHeartbeat();
          if (isHighCycle) {
            triggerImpactFX('crimson', false);
            setFourthWallDirectGaze(true);
          }
        } else {
          setCurrentPose(cycle >= 4 || mem.unlockedFourthWallEnding ? 'yandere' : 'conflict');
          audioManager.playHeartbeat();
          if (isHighCycle) {
            triggerImpactFX('crimson', false);
            setFourthWallDirectGaze(cycle >= 4 || mem.unlockedFourthWallEnding);
          }
        }

        const dejaVuChoices = [
          {
            text: 'เจ้าจำคนผิดหรือเปล่า?',
            action: () => {
              const d: Partial<GameStats> = targetIsCrow
                ? { crowGuardedness: -2, crowAwareness: 4 }
                : { guardedness: -2, hunterAwareness: 4 };
              ch(d);
              openResultReading(
                greeting.speaker,
                targetIsCrow
                  ? 'อีกาโลหิตหรี่ตาลงหลังหน้ากากเหล็ก นิ่งเงียบไปครู่หนึ่งก่อนจะแค่นเสียงต่ำ\n\n"...งั้นหรือ? บางทีสายลมแห่งยาร์นัมคงพัดกลิ่นลวงตามาปะปนกับความทรงจำของข้าเอง... แต่สายตาของเจ้ายังคงไม่ต่างจากเดิมเลย"'
                  : 'นักล่าขมวดคิ้วแน่น จ้องมองคุณเงียบงันราวกับพยายามแยกความจริงออกจากความฝัน\n\n"...ข้าไม่เคยจำใบหน้าของใครผิดหรอก หมอ... แต่ช่างเถอะ หากเจ้าบอกเช่นนั้น ข้าก็จะแสร้งเชื่อไปก่อน"',
                undefined,
                greeting.tag,
                computeStatBadges(d)
              );
            },
          },
          {
            text: 'เจ้าคงพักผ่อนน้อยจนเกิดอาการเดจาวูแล้วล่ะ',
            action: () => {
              const d: Partial<GameStats> = targetIsCrow
                ? { crowAffinity: 2, crowGuardedness: -3, sanity: 2 }
                : { intimacy: 2, guardedness: -3, sanity: 2 };
              ch(d);
              openResultReading(
                greeting.speaker,
                targetIsCrow
                  ? 'เขาชะงักไปชั่วครู่ก่อนหัวเราะแผ่วเบาในลำคอ\n\n"...หึ นักล่าอย่างข้าไม่ได้นอนหลับมานานเพียงใดแล้วก็ไม่รู้ การที่หมออย่างเจ้ากล้าทักทายเช่นนี้ น่าขันดีแท้"'
                  : 'ไหล่ที่ตึงเครียดของเขาผ่อนลงเพียงเล็กน้อย เขายกมือลูบปีกหมวกอย่างเหนื่อยล้า\n\n"...บางทีอาจเป็นจริงอย่างที่เจ้าว่า การเฝ้าความมืดตลอดทั้งคืนคงทำให้หัวข้าเริ่มสับสนไปเอง... ขอบใจนะ"',
                undefined,
                greeting.tag,
                computeStatBadges(d)
              );
            },
          },
          {
            text: 'ใช่... ข้ากลับมาหาเจ้าอีกครั้งแล้ว',
            action: () => {
              setFourthWallDirectGaze(true);
              audioManager.playHeartbeat();
              const d: Partial<GameStats> = targetIsCrow
                ? { crowAffinity: 6, crowObsession: 8, crowAwareness: 10, sanity: -4 }
                : { intimacy: 6, obsession: 8, hunterAwareness: 10, sanity: -4 };
              ch(d);
              openResultReading(
                greeting.speaker,
                targetIsCrow
                  ? 'นัยน์ตาสีชาดเบิกกว้างขึ้นใต้เงาหมวกก่อนจะอ่อนแสงลงอย่างอันตราย\n\n"...เจ้ายอมรับเองแล้วสินะ... งั้นคราวนี้เจ้าก็คงรู้ดีว่าจะเกิดอะไรขึ้น หากคิดจะหนีจากข้าไปอีก"'
                  : 'สีหน้าของนักล่าหยุดนิ่งไปในทันที ก่อนดวงตาสีแดงฉานจะจับจ้องตรงมาที่คุณอย่างไม่อาจละสายตา\n\n"...รู้ตัวแล้วสินะว่าข้าจำเจ้าได้... ดี... กลับมาหาข้าแล้วก็อย่าได้คิดจากไปอีกเป็นอันขาด"',
                undefined,
                greeting.tag,
                computeStatBadges(d),
                true
              );
            },
          },
        ];

        openResultReading(
          greeting.speaker,
          greeting.body,
          dejaVuChoices,
          greeting.tag,
          undefined,
          cycle >= 3 || mem.unlockedFourthWallEnding
        );
        return;
      }

      // Fallback Cycle 1 with prior meta flags
      if (mem.unlockedFourthWallEnding || mem.romancedCrow) {
        setCurrentPose(mem.unlockedFourthWallEnding ? 'yandere' : 'conflict');
        if (mem.unlockedFourthWallEnding) {
          setFourthWallDirectGaze(true);
          triggerImpactFX('crimson', false);
        } else {
          audioManager.playHeartbeat();
        }
        openResultReading(
          'นักล่าปริศนา (ความทรงจำข้ามรอบเล่น)',
          mem.unlockedFourthWallEnding
            ? 'นัยน์ตาสีแดงฉานใต้ปีกหมวกไม่ได้มองซี่กรงเหล็ก... แต่กลับจับจ้องตรงมาที่คุณอย่างแน่วแน่ตั้งแต่วินาทีแรกของค่ำคืน\n\n"ย้อนเวลากลับมาเริ่มใหม่อีกแล้วสินะ... เจ้าคิดว่าการกดเริ่มต้นใหม่จะลบสายตาที่ข้าจดจำเจ้าได้ออกไปงั้นหรือ?"'
            : 'ทันทีที่คุณลืมตาตื่นขึ้นในห้องขังใต้ดิน นักล่าปริศนาพลันขมวดคิ้วแน่นและจ้องมองคุณด้วยสายตาหวาดระแวง...\n\n"...แปลกจริง ทั้งที่เพิ่งเคยเห็นหน้าเจ้าครั้งแรก แต่ทำไมข้าถึงได้กลิ่นเลือดเคนเฮิร์สต์ติดตัวเจ้ามาด้วย..."',
          [
            {
              text: 'เจ้าจำคนผิดหรือเปล่า?',
              action: () => {
                ch({ hunterAwareness: 4, guardedness: -2 });
                openResultReading(
                  'นักล่าปริศนา',
                  '"...ข้าไม่เคยจำผิดหรอก แต่ถ้าเจ้าอยากเริ่มต้นใหม่นัก ข้าก็จะทำเป็นไม่เห็นไปก่อน"',
                  undefined,
                  '👁️ เดจาวูข้ามรอบเล่น'
                );
              },
            },
            {
              text: 'เจ้าคงพักผ่อนน้อยจนเกิดอาการเดจาวูแล้วล่ะ',
              action: () => {
                ch({ intimacy: 2, guardedness: -3, sanity: 2 });
                openResultReading(
                  'นักล่าปริศนา',
                  '"...บางทีอาจเป็นความเหนื่อยล้าจริงๆ ก็ได้ ข้าจะพยายามตั้งสติ"',
                  undefined,
                  '👁️ เดจาวูข้ามรอบเล่น'
                );
              },
            },
            {
              text: 'ใช่... ข้ากลับมาหาเจ้าอีกครั้งแล้ว',
              action: () => {
                setFourthWallDirectGaze(true);
                ch({ intimacy: 6, obsession: 8, hunterAwareness: 10, sanity: -4 });
                openResultReading(
                  'นักล่าปริศนา',
                  '"...ดีแล้วที่กลับมา คราวนี้อย่าปล่อยให้ตัวเองหลุดมือข้าไปอีกเลย"',
                  undefined,
                  '👁️ เดจาวูข้ามรอบเล่น',
                  undefined,
                  true
                );
              },
            },
          ],
          `👁️ เดจาวูข้ามรอบเล่น${mem.unlockedFourthWallEnding ? ' · ค่า ??? เริ่มต้น +25' : ''}`,
          undefined,
          mem.unlockedFourthWallEnding
        );
      }
      });
    }, 350);

    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Break the 4th Wall: Floating Whisper Text when hiding UI to gaze at the character (??? >= 40)
  useEffect(() => {
    if (!hideUiMode) {
      setHideUiWhisper(null);
      return;
    }

    const isCrowVisible = activeCompanion === 'crow';
    const isHunterVisible =
      activeCompanion === 'hunter' &&
      stats.isHunterPresent &&
      (isHomeBaseLoc(currentLocation) || isEscortedOutside);

    let whisperText: string | null = null;
    if (isFourthWallConditionMet(stats)) {
      if (isCrowVisible && (stats.crowAwareness ?? 0) >= 40) {
        whisperText =
          'หึ... ปัดทุกสิ่งออกเพื่อมองข้าให้ชัดขึ้นหรือ? ตามใจเจ้าเถอะ... ข้าเองก็กำลังจ้องมองเจ้าอยู่เช่นกัน';
      } else if (isHunterVisible && (stats.hunterAwareness ?? 0) >= 40) {
        whisperText =
          '...เงียบไปเพื่อจ้องข้าอย่างนั้นหรือ? อยากมองนานแค่ไหนก็ตามใจ แต่อย่าเผลอละสายตาไปมองความมืดอื่นก็แล้วกัน';
      }
    }

    if (!whisperText) return;

    const timer = window.setTimeout(() => {
      audioManager.playHeartbeat();
      setHideUiWhisper(
        personalizeTextWithPlayerName(whisperText, stats.playerName, 'hideui|whisper')
      );
    }, 2500);

    return () => {
      window.clearTimeout(timer);
    };
  }, [
    hideUiMode,
    activeCompanion,
    stats.isHunterPresent,
    stats.insight,
    stats.sanity,
    stats.hunterAwareness,
    stats.crowAwareness,
    stats.playerName,
    currentLocation,
    isEscortedOutside,
  ]);

  useEffect(() => {
    if (liveChatScrollRef.current) {
      liveChatScrollRef.current.scrollTop = liveChatScrollRef.current.scrollHeight;
    }
  }, [liveChatMessages, liveChatLoading]);

  const isHunterLiveChatUnlocked = (stats.hunterAwareness ?? 0) >= 50;
  const isCrowLiveChatUnlocked = (stats.crowAwareness ?? 0) >= 50;

  const openLiveFourthWallChat = (target: 'hunter' | 'crow') => {
    const targetAwareness =
      target === 'hunter' ? stats.hunterAwareness ?? 0 : stats.crowAwareness ?? 0;
    if (targetAwareness < 50) return;
    audioManager.playHeartbeat();
    setLiveChatCompanion(target);
    setLiveChatError(null);
    setLiveChatInput('');
    setSpeakPulseKey((prev) => prev + 1);
    setFourthWallDirectGaze(true);

    if (target === 'hunter') {
      setAiCrowEmotionOverride(undefined);
      setAiHunterEmotionOverride(
        (stats.hunterAwareness ?? 0) >= 70 || stats.obsession >= 80 ? 'yandere' : 'serious'
      );
      setCurrentPose('yandere');
      setLiveChatMessages([
        {
          id: Date.now(),
          role: 'model',
          text: personalizeTextWithPlayerName(
            'นัยน์ตาสีแดงฉานละจากซี่กรงเหล็กมามองตรงที่คุณ... 「ในที่สุดก็ยอมคุยกับข้าตรงๆ แล้วสินะ? มีอะไรจะพูดก็พิมพ์มาสิ... ข้ารอฟังอยู่」',
            stats.playerName,
            'livechat|init|hunter'
          ),
        },
      ]);
    } else {
      markVisitedCrowToday();
      setAiHunterEmotionOverride(undefined);
      const crowStartEmotion: CrowPortraitEmotion =
        (stats.crowAffinity ?? 0) >= 60 ? 'invite' : 'noble';
      setAiCrowEmotionOverride(crowStartEmotion);
      setCrowPoseOverride((stats.crowAffinity ?? 0) >= 60 ? 'unmasked' : 'chikage');
      setLiveChatMessages([
        {
          id: Date.now(),
          role: 'model',
          text: personalizeTextWithPlayerName(
            'เขาหมุนคมดาบชิคาเงะให้สะท้อนแสงจันทร์ ก่อนเงยหน้ากากเหล็กขึ้นมองตรงมาที่คุณ... 「หึ... ในที่สุดก็ยอมเอ่ยปากคุยกับข้าตรงๆ แล้วหรือ? ว่ามาสิ มีเรื่องอะไรจะคุยกับข้า」',
            stats.playerName,
            'livechat|init|crow'
          ),
        },
      ]);
    }
  };

  const closeLiveFourthWallChat = () => {
    audioManager.playClick();
    setLiveChatCompanion(null);
    setLiveChatError(null);
    setLiveChatInput('');
    setAiHunterEmotionOverride(undefined);
    setAiCrowEmotionOverride(undefined);
    setFourthWallDirectGaze(false);
    setCrowPoseOverride(undefined);
  };

  const handleSendLiveFourthWallChat = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!liveChatCompanion || liveChatLoading) return;
    const trimmed = liveChatInput.trim();
    if (!trimmed) return;

    const target = liveChatCompanion;
    const userMsg: LiveFourthWallMessage = {
      id: Date.now(),
      role: 'user',
      text: trimmed,
    };

    const historySnapshot = liveChatMessages.slice(-8).map((m) => ({
      role: m.role,
      text: m.text,
    }));

    setLiveChatMessages((prev) => [...prev, userMsg]);
    setLiveChatInput('');
    setLiveChatLoading(true);
    setLiveChatError(null);

    setDialogueLog((prev) => [
      ...prev.slice(-49),
      {
        id: userMsg.id,
        speaker: 'คุณ',
        text: trimmed,
        timePhase: stats.timePhase,
        eventTag: '✦ เสียงกระซิบในความเงียบ',
      },
    ]);

    try {
      // Brief atmospheric pause before character answers from built-in Offline Keyword & Mood Response engine (0 API quota used)
      await new Promise((resolve) => setTimeout(resolve, 260));

      const offlineResult = generateOfflineWhisperReply(
        target,
        trimmed,
        statsRef.current,
        historySnapshot
      );
      const replyText = offlineResult.reply.trim();

      if (target === 'hunter') {
        const emotion = offlineResult.emotion as HunterPortraitEmotion;
        const pose = offlineResult.pose as HunterPose;
        setAiHunterEmotionOverride(emotion);
        setAiCrowEmotionOverride(undefined);
        setCurrentPose(pose);

        if (emotion === 'yandere') {
          setFourthWallDirectGaze(true);
          triggerImpactFX('crimson', false);
        } else if (emotion === 'furious') {
          setFourthWallDirectGaze(false);
          triggerImpactFX('crimson', true);
        } else {
          setFourthWallDirectGaze(false);
          audioManager.playHeartbeat();
        }
      } else {
        const emotion = offlineResult.emotion as CrowPortraitEmotion;
        const pose = offlineResult.pose as CrowPose;
        setAiCrowEmotionOverride(emotion);
        setAiHunterEmotionOverride(undefined);
        setCrowPoseOverride(pose);

        if (emotion === 'invite') {
          setFourthWallDirectGaze(true);
          triggerImpactFX('crimson', false);
        } else if (emotion === 'mocking') {
          setFourthWallDirectGaze(false);
          audioManager.playHeartbeat();
        } else {
          setFourthWallDirectGaze(false);
        }
      }

      setSpeakPulseKey((prev) => prev + 1);

      const modelMsg: LiveFourthWallMessage = {
        id: Date.now() + 1,
        role: 'model',
        text: replyText,
      };
      setLiveChatMessages((prev) => [...prev, modelMsg]);
      setDialogueLog((prev) => [
        ...prev.slice(-49),
        {
          id: modelMsg.id,
          speaker: target === 'hunter' ? 'นักล่าปริศนา' : 'อีกาโลหิตแห่งเคนเฮิร์สต์',
          text: replyText,
          timePhase: stats.timePhase,
          eventTag: '✦ เสียงกระซิบในความเงียบ',
        },
      ]);
    } catch (err: unknown) {
      const errMsg =
        err instanceof Error
          ? err.message
          : 'เกิดข้อผิดพลาดในการสร้างคำตอบ กรุณาลองใหม่อีกครั้ง';
      setLiveChatError(errMsg);
    } finally {
      setLiveChatLoading(false);
    }
  };

  // Eyelid sleep animation state
  const [isSleeping, setIsSleeping] = useState<boolean>(false);
  isSleepingRef.current = isSleeping;

  // Item Toast Notification state
  const [toast, setToast] = useState<{ message: string; icon: string; itemKey?: string } | null>(null);

  const showToast = (message: string, icon = '✦', itemKey?: string) => {
    setToast({ message, icon, itemKey });
    setTimeout(() => {
      setToast(null);
    }, 3800);
  };

  // Trigger dramatic screen shake + Lovecraft dark vignette / duel spark FX + SFX
  const triggerImpactFX = (
    variant: SlashFxState['variant'] = 'crimson',
    shake = true,
    leftWeapon?: WeaponId,
    rightWeapon?: WeaponId,
    useGunshot = false
  ) => {
    if (useGunshot) {
      audioManager.playGunshot();
    }
    if (variant === 'clash') {
      audioManager.playSwordClash();
    } else if (!useGunshot) {
      audioManager.playHeartbeat();
    }
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setSlashFx({ id, variant, leftWeapon, rightWeapon });
    setTimeout(
      () => {
        setSlashFx((prev) => (prev && prev.id === id ? null : prev));
      },
      variant === 'crimson' ? 1350 : 620
    );
    if (shake) {
      if (variant === 'crimson') {
        setSoftShake(false);
        requestAnimationFrame(() => {
          setSoftShake(true);
          setTimeout(() => setSoftShake(false), 660);
        });
      } else {
        setFourthWallShake(false);
        requestAnimationFrame(() => {
          setFourthWallShake(true);
          setTimeout(() => setFourthWallShake(false), 480);
        });
      }
    }
  };

  // --- Unified 4th Wall Detection Hook (Idle, Real-Time Sensors, Screen Capture / Google Lens / PrintScreen / Focus Return, Battery API, Face Poke) ---
  const anyFourthWallBlockingModalOpen =
    showInventory ||
    showBloodRitual ||
    showMedicalCrafting ||
    showExploration ||
    showGarden ||
    showGallery ||
    showSaveModal ||
    showGiftModal ||
    showFlowchart ||
    showDialogueLog ||
    showRelationships ||
    Boolean(showApothecaryLocation) ||
    Boolean(activeEpilogue) ||
    Boolean(activeQTE) ||
    isSleeping ||
    hunter4thWallLocked ||
    isFakeDisconnectBlackout ||
    hideUiMode ||
    Boolean(liveChatCompanion);

  const anyCaptureBlockingOverlayOpen =
    Boolean(activeEpilogue) ||
    Boolean(activeQTE) ||
    isSleeping ||
    hunter4thWallLocked ||
    isFakeDisconnectBlackout ||
    Boolean(liveChatCompanion);

  const {
    captureFlashFx,
    handleFaceZoneStart,
    handleFaceZoneEnd,
    triggerRealtimeSensorRef,
  } = useFourthWall({
    stats,
    statsRef,
    activeCompanion,
    currentLocation,
    isEscortedOutside,
    fourthWallStage,
    viewMode,
    readingEventTag: readingContent.eventTag,
    hideUiMode,
    setHideUiMode,
    anyBlockingModalOpen: anyFourthWallBlockingModalOpen,
    anyCaptureBlockingOverlayOpen,
    isDialogueLocked: () => isDialogueLocked(),
    setFourthWallDirectGaze,
    setCurrentPose,
    setCrowPoseOverride,
    triggerImpactFX: (variant, shake) => triggerImpactFX(variant, shake),
    triggerFeedbackFX: (type) => triggerFeedbackFX(type),
    applyStatDelta: (delta) => ch(delta),
    openResultReading: (...args) => openResultReading(...args),
    triggerClimaxPrompt: (climax, snap) => triggerClimaxPrompt(climax, snap),
  });

  // Trigger instant visual feedback FX (petals/motes vs blood burst + heartbeat)
  const triggerFeedbackFX = (type: 'affection' | 'obsession') => {
    if (type === 'obsession') {
      audioManager.playHeartbeat();
    }
    const id = Date.now() + Math.floor(Math.random() * 10000);
    setFeedbackFx({ id, type });
    setTimeout(() => {
      setFeedbackFx((prev) => (prev && prev.id === id ? null : prev));
    }, type === 'affection' ? 2250 : 1250);
    if (type === 'obsession') {
      setSoftShake(false);
      requestAnimationFrame(() => {
        setSoftShake(true);
        setTimeout(() => setSoftShake(false), 380);
      });
    }
  };

  // Record a branching Story Flag and notify player subtly
  const setStoryFlag = (flagKey: string) => {
    setStats((prev) => ({
      ...prev,
      storyFlags: {
        ...(prev.storyFlags || {}),
        [flagKey]: true,
      },
    }));
    showToast(`บันทึกเส้นเรื่อง: ${getStoryFlagLabel(flagKey)}`, '✦');
  };

  // Save a rewindable checkpoint snapshot for the Story Flowchart
  const createCheckpointSnapshot = (source: GameStats): Omit<GameStats, 'branchCheckpoints'> => {
    const { branchCheckpoints: _ignored, ...rest } = source;
    return {
      ...rest,
      inventory: { ...rest.inventory },
      readLetterIds: [...(rest.readLetterIds || [])],
      storyFlags: { ...(rest.storyFlags || {}) },
      triggeredSecretEvents: [...(rest.triggeredSecretEvents || [])],
      gardenPlots: rest.gardenPlots.map((p) => ({ ...p })),
    };
  };

  const recordCheckpoint = (
    id: string,
    label: string,
    routeHint: BranchCheckpoint['routeHint'],
    sourceStats: GameStats
  ) => {
    setStats((prev) => {
      const existing = prev.branchCheckpoints || [];
      if (existing.some((c) => c.id === id)) return prev;
      const cp: BranchCheckpoint = {
        id,
        label,
        day: sourceStats.day,
        timePhase: sourceStats.timePhase,
        routeHint,
        snapshot: createCheckpointSnapshot(sourceStats),
      };
      return {
        ...prev,
        branchCheckpoints: [...existing, cp],
      };
    });
  };

  const handleRewindToCheckpoint = (cp: BranchCheckpoint) => {
    setStats((prev) => ({
      ...cp.snapshot,
      inventory: { ...INITIAL_GAME_STATS.inventory, ...cp.snapshot.inventory },
      gardenPlots: cp.snapshot.gardenPlots.map((p) => ({ ...p })),
      branchCheckpoints: prev.branchCheckpoints || [],
    }));
    setCurrentLocation(cp.snapshot.hunterBetrayedChurch ? 'hunter_safehouse' : 'cell');
    setActiveCompanion('hunter');
    setCrowPoseOverride(undefined);
    setAriannaPoseOverride(undefined);
    setAriannaEmotionOverride(undefined);
    setAdellaPoseOverride(undefined);
    setAdellaEmotionOverride(undefined);
    setIsEscortedOutside(false);
    setShowFlowchart(false);
    setViewMode('HUB');
    setDialogueLog([]);
    showToast(`ย้อนกลับสู่จุดแยก: ${cp.label}`, '↺');
  };

  const handleReplayEnding = (ending: EndingInfo) => {
    setShowGallery(false);
    if (ending.id === 30) {
      setShowEnding30Glitch(true);
      return;
    }
    setActiveEpilogue(ending);
  };

  const handleReplayCG = (cg: CGItem) => {
    setShowGallery(false);
    if (cg.id === 'adella_badend') {
      setCurrentLocation('oedon_chapel');
      setActiveSceneCgSrc('/assets/aistudio/badend_8ba22469.jpeg');
      openResultReading(
        'ซิสเตอร์อเดลลา (Sister Adella)',
        '"นี่ไงคะ เลือดของหมอคนนั้นที่ท่านอยากได้ ข้าหามาให้ท่านแล้ว... ต่อไปนี้มองแค่ข้าก็พอค่ะ"',
        undefined,
        `▶ เล่นฉากซ้ำ: ${cg.title}`,
        undefined,
        true,
        true
      );
      return;
    }
    if (cg.id === 'iosefka_bloodmoon') {
      setCurrentLocation('iosefkas_clinic');
      setActiveCompanion('iosefka');
      setIosefkaPoseOverride('imposter');
      setIosefkaEmotionOverride('obsession');
      setActiveSceneCgSrc('/assets/aistudio/iosefka_full_3_bb85dd9d.jpeg');
      audioManager.playEldritchFleshWhisper(0.9);
      openResultReading(
        'Iosefka (ตัวปลอม · The Choir)',
        'ภายใต้แสงจันทร์สีเลือดที่สาดผ่านบานหน้าต่างห้องผ่าตัดชั้นบน ร่างของเธอสั่นสะท้านอยู่บนเตียงเหล็กเปื้อนโลหิต ดวงตาเบิกโพลงรับฟังเสียงจากห้วงอวกาศอันมืดมิด...\n\n"อึก... ดูสิ... สิ่งที่อยู่เหนือดวงดาวกำลังขยับอยู่ในหัวของข้า! ข้าคือผู้ถูกเลือกแห่งเบื้องบน... ไม่ใช่แค่หมอธรรมดาอย่างเจ้า!"',
        undefined,
        `▶ เล่นฉากซ้ำ: ${cg.title}`,
        undefined,
        true,
        true
      );
      return;
    }
    const isCrowCG = cg.id.startsWith('crow_');
    setActiveCompanion(isCrowCG ? 'crow' : 'hunter');
    if (cg.id === 'crow_unmasked' || cg.id === 'crow_4thwall') {
      setCurrentLocation('cainhurst_castle');
      setCrowPoseOverride('unmasked');
    } else if (cg.id === 'crow_balcony') {
      setCurrentLocation('cainhurst');
      setCrowPoseOverride('arrogant');
    } else if (cg.id === 'fog') {
      setCurrentLocation('alleys');
      setCurrentPose('fog');
    } else if (cg.id === 'beast') {
      setCurrentLocation('cathedral_hall');
      setCurrentPose('combat');
    } else {
      setCurrentLocation('cell');
      setCurrentPose(cg.id === 'yandere' || cg.id === 'hunter_4thwall' ? 'yandere' : 'conflict');
    }
    openResultReading(
      isCrowCG ? 'อีกาโลหิตแห่งเคนเฮิร์สต์' : 'นักล่าปริศนา',
      cg.description,
      undefined,
      `▶ เล่นฉากซ้ำ: ${cg.title}`
    );
  };

  // Auto-Unlock Secret Milestone Event (30 / 50 / 75 / 90 at dusk or night)
  const triggerSecretMilestoneEvent = (ev: SecretMilestoneEvent) => {
    saveGameToLocalStorage(stats, endings, ev.location, ev.companion, `ก่อนอีเวนต์พิเศษ: ${ev.title}`);
    recordCheckpoint(
      `secret_${ev.id}`,
      ev.title,
      ev.companion === 'crow' ? 'crow' : 'hunter',
      stats
    );
    setStats((prev) => {
      const prevTriggered = prev.triggeredSecretEvents || [];
      if (prevTriggered.includes(ev.id)) return prev;
      return {
        ...prev,
        triggeredSecretEvents: [...prevTriggered, ev.id],
      };
    });

    setActiveCompanion(ev.companion);
    setCurrentLocation(ev.location);
    if (ev.hunterPose && ev.companion === 'hunter') {
      setCurrentPose(ev.hunterPose);
    }
    if (ev.crowPose && ev.companion === 'crow') {
      setCrowPoseOverride(ev.crowPose);
    }
    if (ev.unlockCG) {
      onUnlockCG(ev.unlockCG);
    }
    triggerFeedbackFX('affection');

    openResultReading(
      ev.speaker,
      `${ev.narrative}\n\n${ev.quote}`,
      ev.choices.map((c) => ({
        text: c.text,
        action: () => {
          setStoryFlag(c.flagKey);
          ch(c.statChanges);
          triggerFeedbackFX(c.feedbackType);
          const badges = computeStatBadges(c.statChanges);
          openResultReading(c.responseSpeaker, c.responseText, undefined, ev.tag, badges);
        },
      })),
      ev.tag
    );
  };

  // Dynamic Jealousy Event (Love Triangle friction with real choice consequences)
  const triggerJealousyScene = (ev: JealousyEvent, target: 'hunter' | 'crow') => {
    setStats((prev) => ({
      ...prev,
      lastJealousyDayHunter: target === 'hunter' ? prev.day : prev.lastJealousyDayHunter,
      lastJealousyDayCrow: target === 'crow' ? prev.day : prev.lastJealousyDayCrow,
    }));

    if (target === 'hunter' && ev.hunterPose) {
      setCurrentPose(ev.hunterPose);
    }
    if (target === 'crow' && ev.crowPose) {
      setCrowPoseOverride(ev.crowPose);
    }
    triggerFeedbackFX('obsession');

    openResultReading(
      ev.speaker,
      `${ev.narrative}\n\n${ev.quote}`,
      ev.choices.map((c) => ({
        text: c.text,
        action: () => {
          if (c.flagKey) {
            setStoryFlag(c.flagKey);
          }
          ch(c.statChanges);
          triggerFeedbackFX(c.feedbackType);
          const badges = computeStatBadges(c.statChanges);
          openResultReading(c.responseSpeaker, c.responseText, undefined, ev.tag, badges);
        },
      })),
      ev.tag
    );
  };

  const isHunterStalkerLocked = (s: GameStats) => s.intimacy >= 90 || s.obsession >= 90;
  const isCrowStalkerLocked = (s: GameStats) =>
    (s.crowAffinity ?? 0) >= 90 ||
    (s.crowIntimacy ?? 0) >= 90 ||
    (s.crowObsession ?? 0) >= 90;
  const canCrowAppearAtHomeBase = (s: GameStats) =>
    isCrowStalkerLocked(s) && !s.isHunterPresent && s.ap >= 1;
  const markVisitedCrowToday = () => {
    if (statsRef.current.lastVisitedCrowDay === statsRef.current.day) return;
    statsRef.current = {
      ...statsRef.current,
      lastVisitedCrowDay: statsRef.current.day,
    };
    setStats((prev) =>
      prev.lastVisitedCrowDay === prev.day
        ? prev
        : { ...prev, lastVisitedCrowDay: prev.day }
    );
  };

  // Prevent Bloody Crow from lingering at the cell/safehouse HUB if Male Hunter is present or AP is 0
  useEffect(() => {
    if (
      viewMode === 'HUB' &&
      isHomeBaseLoc(currentLocation) &&
      activeCompanion === 'crow' &&
      !canCrowAppearAtHomeBase(stats)
    ) {
      setActiveCompanion('hunter');
      setCrowPoseOverride(undefined);
    }
  }, [
    viewMode,
    currentLocation,
    activeCompanion,
    stats.isHunterPresent,
    stats.ap,
    stats.crowAffinity,
    stats.crowIntimacy,
    stats.crowObsession,
  ]);

  // Determine Hunter Presence (>= 90 clingy stalker always stays in cell; otherwise randomized per phase/day) & Pose
  useEffect(() => {
    if (isHunterStalkerLocked(stats) && !stats.isHunterPresent) {
      setStats((prev) => ({ ...prev, isHunterPresent: true }));
    }

    if (calmPoseLock) return;

    // Pose check (never default to crouched pistol-aiming 'beast'/'combat' while idling in cell)
    let pose: HunterPose = 'guard';
    if (stats.yandereActive) {
      pose = 'yandere';
    } else if (stats.guardedness > 60) {
      pose = 'guard';
    } else if ((stats.timePhase === 'พลบค่ำ' || stats.timePhase === 'รัตติกาล') && stats.guardedness > 35) {
      pose = 'fog';
    } else if (stats.guardedness > 35) {
      pose = 'conflict';
    } else {
      pose = 'soft';
    }
    setCurrentPose(pose);
    onUnlockCG(pose);
  }, [
    stats.day,
    stats.timePhase,
    stats.intimacy,
    stats.yandereActive,
    stats.guardedness,
    stats.obsession,
    stats.toxic,
    stats.isHunterPresent,
    calmPoseLock,
  ]);

  // Stat updater
  const ch = (delta: Partial<GameStats> & { [key: string]: any }) => {
    const obsDelta = delta.obsession || 0;
    const toxDelta = delta.toxic || 0;
    const crowObsDelta = delta.crowObsession || 0;
    const crowCurseDelta = delta.crowCurse || 0;
    const isObsessionSpike = obsDelta >= 5 || toxDelta > 0 || crowObsDelta >= 5;
    const isAffectionGain =
      (delta.intimacy || 0) > 0 ||
      (delta.crowAffinity || 0) > 0 ||
      (delta.crowIntimacy || 0) > 0 ||
      (delta.eileenTrust || 0) > 0 ||
      (delta.alfredTrust || 0) > 0 ||
      (delta.valtrTrust || 0) > 0 ||
      (delta.guardedness || 0) <= -3 ||
      (delta.crowGuardedness || 0) <= -2;

    if (isObsessionSpike) {
      triggerFeedbackFX('obsession');
    } else if (isAffectionGain) {
      triggerFeedbackFX('affection');
    }

    setStats((prev) => {
      const g = Math.max(0, Math.min(100, prev.guardedness + (delta.guardedness || 0)));
      const f = Math.max(0, Math.min(100, prev.familiarity + (delta.familiarity || 0)));
      let i = prev.intimacy + (delta.intimacy || 0);

      const cap = prev.day <= 4 ? 30 : f >= 65 ? 100 : 60;
      i = Math.min(i, cap);
      i = Math.max(0, Math.min(100, i));

      const san = Math.max(0, Math.min(100, prev.sanity + (delta.sanity || 0)));
      const ins = Math.max(0, Math.min(100, (prev.insight ?? 2) + (delta.insight || 0)));
      const maxHp = prev.maxHp ?? 100;
      const prevHp = prev.hp ?? maxHp;
      const hp = Math.max(0, Math.min(maxHp, prevHp + (delta.hp || 0)));
      if (hp <= 0 && prevHp > 0) {
        setTimeout(() => {
          triggerEnding(san <= 25 ? 3 : 2);
        }, 0);
      }
      const sus = Math.max(0, Math.min(100, prev.churchSuspicion + (delta.churchSuspicion || 0)));
      let ob = Math.max(0, Math.min(100, prev.obsession + obsDelta));
      let tx = Math.max(0, Math.min(100, prev.toxic + toxDelta));

      const cg = Math.max(0, Math.min(100, (prev.crowGuardedness ?? 100) + (delta.crowGuardedness || 0)));
      // Day-gated cap on Bloody Crow ความลุ่มหลงโลหิต: Days 1-7 max 35, Days 8-15 max 70
      const crowCap = prev.day <= 7 ? 35 : prev.day <= 15 ? 70 : 100;
      let ca = (prev.crowAffinity ?? 10) + (delta.crowAffinity || 0);
      if ((delta.crowAffinity || 0) > 0) {
        ca = Math.min(ca, crowCap);
      }
      ca = Math.max(0, Math.min(100, ca));

      let ci = (prev.crowIntimacy ?? 5) + (delta.crowIntimacy || 0);
      if ((delta.crowIntimacy || 0) > 0) {
        ci = Math.min(ci, crowCap);
      }
      ci = Math.max(0, Math.min(100, ci));

      let co = Math.max(0, Math.min(100, (prev.crowObsession ?? 0) + crowObsDelta));
      let cc = Math.max(0, Math.min(100, (prev.crowCurse ?? 15) + crowCurseDelta));
      if (ca > 60 || ci > 60) {
        co = Math.min(100, co + 3);
        cc = Math.min(100, cc + 2);
      }

      let yandereActive = prev.yandereActive;
      if (i > 60) {
        yandereActive = true;
        ob = Math.min(100, ob + 4);
        tx = Math.min(100, tx + 3);
      }

      const nextHunterAwareness = Math.max(
        0,
        Math.min(100, (prev.hunterAwareness ?? 0) + (delta.hunterAwareness || 0))
      );
      const nextCrowAwareness = Math.max(
        0,
        Math.min(100, (prev.crowAwareness ?? 0) + (delta.crowAwareness || 0))
      );
      const nextEileenTrust = Math.max(
        0,
        Math.min(100, (prev.eileenTrust ?? 0) + (delta.eileenTrust || 0))
      );
      const nextAlfredTrust = Math.max(
        0,
        Math.min(100, (prev.alfredTrust ?? 0) + (delta.alfredTrust || 0))
      );
      const nextValtrTrust = Math.max(
        0,
        Math.min(100, (prev.valtrTrust ?? 0) + (delta.valtrTrust || 0))
      );
      const nextVerminCrushed = Math.max(
        0,
        (prev.verminCrushed ?? 0) + (delta.verminCrushed || 0)
      );
      const nextAp =
        delta.ap !== undefined
          ? Math.max(0, Math.min(15, prev.ap + (delta.ap || 0)))
          : prev.ap;
      const nextAlfredArdeo =
        typeof delta.alfredGoldArdeoActive === 'boolean'
          ? delta.alfredGoldArdeoActive
          : prev.alfredGoldArdeoActive;
      const nextAlfredFrenzy = Math.max(
        0,
        Math.min(100, (prev.alfredFrenzy ?? 0) + (delta.alfredFrenzy || 0))
      );
      const nextChoirAffinity = Math.max(
        0,
        Math.min(100, (prev.choirAffinity ?? 0) + (delta.choirAffinity || 0))
      );
      const nextChoirControl = Math.max(
        0,
        Math.min(100, (prev.choirControl ?? 0) + (delta.choirControl || 0))
      );
      const nextChoirInsightDependence = Math.max(
        0,
        Math.min(100, (prev.choirInsightDependence ?? 0) + (delta.choirInsightDependence || 0))
      );

      const nextBloodEchoes = Math.max(
        0,
        (prev.bloodEchoes ?? 120) + (delta.bloodEchoes || 0)
      );

      const forceHunterHere = i >= 90 || ob >= 90;

      return {
        ...prev,
        ap: nextAp,
        bloodEchoes: nextBloodEchoes,
        guardedness: g,
        familiarity: f,
        intimacy: i,
        sanity: san,
        insight: ins,
        hp,
        maxHp,
        churchSuspicion: sus,
        obsession: ob,
        toxic: tx,
        yandereActive,
        crowGuardedness: cg,
        crowAffinity: ca,
        crowIntimacy: ci,
        crowObsession: co,
        crowCurse: cc,
        hunterAwareness: nextHunterAwareness,
        crowAwareness: nextCrowAwareness,
        eileenTrust: nextEileenTrust,
        alfredTrust: nextAlfredTrust,
        valtrTrust: nextValtrTrust,
        verminCrushed: nextVerminCrushed,
        alfredGoldArdeoActive: nextAlfredArdeo,
        alfredFrenzy: nextAlfredFrenzy,
        choirAffinity: nextChoirAffinity,
        choirControl: nextChoirControl,
        choirInsightDependence: nextChoirInsightDependence,
        isHunterPresent: forceHunterHere ? true : prev.isHunterPresent,
      };
    });
  };

  const getTimePhaseForAp = (ap: number): TimePhase => {
    if (ap >= 8) return 'รุ่งสาง';
    if (ap >= 5) return 'กลางวัน';
    if (ap >= 2) return 'ยามเย็น';
    return 'รัตติกาล';
  };

  const consumeAp = (points = 1, options?: { keepHunterPresent?: boolean }) => {
    playerActedAfterLoadRef.current = true;
    const curSnap = statsRef.current;
    const nextApSnap = Math.max(0, curSnap.ap - points);
    const newPhaseSnap = getTimePhaseForAp(nextApSnap);
    const phaseChangedSnap = newPhaseSnap !== curSnap.timePhase;

    let rolledHunterPresent: boolean | null = null;
    if (!options?.keepHunterPresent && phaseChangedSnap) {
      rolledHunterPresent = rollHunterCellPresence(
        { ...curSnap, timePhase: newPhaseSnap },
        newPhaseSnap
      );
      if (isHomeBaseLoc(currentLocation) && activeCompanion === 'crow') {
        if (!curSnap.isHunterPresent && rolledHunterPresent) {
          pendingCrowHomeRetreatReasonRef.current = 'hunter_returning';
        } else if (nextApSnap <= 0) {
          pendingCrowHomeRetreatReasonRef.current = 'ap_zero';
        }
      }
    } else if (
      !options?.keepHunterPresent &&
      isHomeBaseLoc(currentLocation) &&
      activeCompanion === 'crow' &&
      nextApSnap <= 0
    ) {
      pendingCrowHomeRetreatReasonRef.current = 'ap_zero';
    }

    setStats((prev) => {
      const nextAp = Math.max(0, prev.ap - points);
      const newPhase = getTimePhaseForAp(nextAp);
      const phaseChanged = newPhase !== prev.timePhase;

      if (phaseChanged) {
        audioManager.playBell();
        showToast(`ช่วงเวลาเปลี่ยนผ่านสู่: ${newPhase} (คงเหลือ AP ${nextAp}/10)`, '⏳');
      }

      let nextHunterPresent = prev.isHunterPresent;
      if (options?.keepHunterPresent) {
        nextHunterPresent = true;
        if (
          phaseChanged &&
          !prev.hunterBetrayedChurch &&
          !isHunterStalkerLocked(prev) &&
          !prev.isFugitiveMode
        ) {
          pendingHunterPresenceRollPhaseRef.current = newPhase;
        }
      } else if (phaseChanged) {
        nextHunterPresent =
          rolledHunterPresent !== null && newPhase === newPhaseSnap
            ? rolledHunterPresent
            : rollHunterCellPresence({ ...prev, timePhase: newPhase }, newPhase);
      }

      return {
        ...prev,
        ap: nextAp,
        timePhase: newPhase,
        isHunterPresent: nextHunterPresent,
      };
    });
  };

  // Helper to open the dedicated reading view (HARD LOCK)
  const openResultReading = (
    speaker: string,
    text: string,
    customChoices?: Array<{
      text: string;
      action: () => void;
      disabled?: boolean;
      disabledReason?: string;
      lockedInitially?: boolean;
      lockWarning?: string;
      hijackedText?: string;
      isHallucination?: boolean;
    }>,
    eventTag?: string,
    badges?: StatDeltaBadge[],
    isCrimsonText = false,
    isHallucinationScene = false,
    emotionOverrides?: {
      hunter?: HunterPortraitEmotion;
      crow?: CrowPortraitEmotion;
      choir?: ChoirPortraitEmotion;
    }
  ) => {
    isSceneReadingRef.current = true;
    viewModeRef.current = 'RESULT_READING';
    hasChoicesRef.current = Boolean(customChoices && customChoices.length > 0);
    setSceneHunterEmotionOverride(emotionOverrides?.hunter);
    setSceneCrowEmotionOverride(emotionOverrides?.crow);
    if (emotionOverrides?.choir !== undefined) {
      setChoirEmotionOverride(emotionOverrides.choir);
    }
    setLockedChoiceIntercepted({});
    setFourthWallWarning(null);
    if (speaker && speaker !== 'ผู้บรรยาย') {
      setSpeakPulseKey((prev) => prev + 1);
    }

    let finalChoices = customChoices;
    const currentStats = statsRef.current;
    const shouldInjectHallucination =
      !isHallucinationScene &&
      !hunter4thWallLocked &&
      getCurrentCycle() >= 2 &&
      Boolean(customChoices && customChoices.length > 0) &&
      !customChoices?.some((c) => c.isHallucination) &&
      (currentStats.insight ?? 0) >= 60;

    if (shouldInjectHallucination && customChoices) {
      const hall = getHallucinationChoiceForScene(
        currentStats,
        `${currentStats.day}:${currentStats.timePhase}:${speaker}:${eventTag || ''}:${text.slice(0, 32)}`
      );
      if (hall) {
        audioManager.playInsightWhisper((currentStats.insight ?? 60) >= 80 ? 0.78 : 0.55);
        finalChoices = [
          ...customChoices,
          {
            text: hall.text,
            isHallucination: true,
            action: () => {
              audioManager.playInsightWhisper(0.95);
              audioManager.playHauntedMusicBox(0.85);
              triggerFeedbackFX('obsession');
              triggerImpactFX('crimson', true);

              const obsField = activeCompanion === 'crow' ? 'crowObsession' : 'obsession';
              const hallDelta: Partial<GameStats> = {
                sanity: -hall.sanityLoss,
                insight: hall.insightGain,
                [obsField]: hall.obsessionGain,
              };

              if (hall.isClue && hall.flagKey) {
                setStoryFlag(hall.flagKey);
                showToast(
                  `ปลดล็อกเบาะแส Great Ones: ${hall.clueTitle}!`,
                  '👁️'
                );
              } else {
                showToast(
                  `ภาพหลอนกัดกินสติ (สติ -${hall.sanityLoss})`,
                  '👁️'
                );
              }

              ch(hallDelta);
              const nextClueCount = hall.isClue && hall.flagKey
                ? Math.min(
                    GREAT_ONE_CLUES.length,
                    getUnlockedGreatOneClueCount({
                      ...statsRef.current,
                      storyFlags: {
                        ...(statsRef.current.storyFlags || {}),
                        [hall.flagKey]: true,
                      },
                    })
                  )
                : getUnlockedGreatOneClueCount(statsRef.current);

              const clueFooter = hall.isClue
                ? `\n\n👁️ ปลดล็อกเบาะแสลับสาย Great Ones: 「${hall.clueTitle}」 (${nextClueCount}/${GREAT_ONE_CLUES.length})\n(Insight (การหยั่งรู้) +${hall.insightGain}, ความคลั่ง +${hall.obsessionGain}, สติ -${hall.sanityLoss})`
                : `\n\n👁️ เสียงกระซิบลวงตาฝังแน่นในความทรงจำ (Insight (การหยั่งรู้) +${hall.insightGain}, ความคลั่ง +${hall.obsessionGain}, สติ -${hall.sanityLoss})`;

              openResultReading(
                hall.speaker,
                `${hall.narrative}\n\n${hall.quote}${clueFooter}`,
                undefined,
                hall.isClue
                  ? `👁️ เบาะแส Great Ones (${nextClueCount}/${GREAT_ONE_CLUES.length})`
                  : '👁️ ภาพหลอนจาก Insight (การหยั่งรู้)',
                computeStatBadges(hallDelta),
                true,
                true
              );
            },
          },
        ];
      }
    }

    const personalizedText = personalizeTextWithPlayerName(
      text,
      currentStats.playerName,
      `${speaker}|${eventTag || ''}`
    );

    setDialogueLog((prev) => [
      ...prev.slice(-49),
      {
        id: Date.now() + Math.floor(Math.random() * 1000),
        speaker,
        text: personalizedText,
        timePhase: stats.timePhase,
        eventTag,
      },
    ]);
    setReadingContent({
      speaker,
      text: personalizedText,
      choices: finalChoices,
      eventTag,
      badges,
      isCrimsonText,
      isHallucinationScene,
    });
    setViewMode('RESULT_READING');
  };

  const handleReturnBondItem = (who: 'hunter' | 'crow') => {
    const cur = statsRef.current;
    if (who === 'hunter' && (cur.inventory.silverWhistle || 0) <= 0) {
      showToast('ไม่พบนกหวีดเงินของนักล่าในคลัง', '⚠️');
      return;
    }
    if (who === 'crow' && (cur.inventory.sinisterBell || 0) <= 0) {
      showToast('ไม่พบกระดิ่งอาฆาตแห่งเคนเฮิร์สต์ในคลัง', '⚠️');
      return;
    }

    const outcome = buildReturnBondItemOutcome(who, cur);
    audioManager.playHeartbeat();
    triggerFeedbackFX('obsession');

    if (who === 'hunter') {
      setActiveCompanion('hunter');
      setCalmPoseLock(true);
      setCurrentPose('conflict');
      setStats((prev) => ({
        ...prev,
        isHunterPresent: true,
        playerAngryAtHunter: true,
        hunterHoldingReturnedWhistle: true,
        hunterAngerDay: prev.day,
        hunterAngerPhase: prev.timePhase,
        inventory: {
          ...prev.inventory,
          silverWhistle: 0,
        },
      }));
      ch(outcome.delta);
      showToast(outcome.toast, '🥀');
      openResultReading(
        outcome.speaker,
        `${outcome.narrative}\n\n${outcome.quote}`,
        undefined,
        outcome.eventTag,
        computeStatBadges(outcome.delta),
        true,
        true,
        { hunter: 'shocked' }
      );
    } else {
      setActiveCompanion('crow');
      setCrowPoseOverride('unmasked');
      setStats((prev) => ({
        ...prev,
        playerAngryAtCrow: true,
        crowHoldingReturnedBell: true,
        crowAngerDay: prev.day,
        crowAngerPhase: prev.timePhase,
        inventory: {
          ...prev.inventory,
          sinisterBell: 0,
        },
      }));
      ch(outcome.delta);
      showToast(outcome.toast, '🔔');
      openResultReading(
        outcome.speaker,
        `${outcome.narrative}\n\n${outcome.quote}`,
        undefined,
        outcome.eventTag,
        computeStatBadges(outcome.delta),
        true,
        true,
        { crow: 'wounded' }
      );
    }
  };

  const triggerReconciliationScene = (
    who: 'hunter' | 'crow',
    prefixNote = '',
    overrideStats?: GameStats
  ) => {
    const cur = overrideStats || statsRef.current;
    const scene = buildReconciliationSceneData(who, cur);

    if (who === 'hunter') {
      setActiveCompanion('hunter');
      setCalmPoseLock(true);
      setCurrentPose(scene.pose as HunterPose);
      setStats((prev) => ({
        ...prev,
        isHunterPresent: true,
        lastHunterApologyDay: cur.day,
        lastHunterApologyPhase: cur.timePhase,
      }));
    } else {
      setActiveCompanion('crow');
      setCrowPoseOverride(scene.pose as CrowPose);
      setStats((prev) => ({
        ...prev,
        lastCrowApologyDay: cur.day,
        lastCrowApologyPhase: cur.timePhase,
      }));
    }

    const fullIntro = prefixNote ? `${prefixNote}${scene.introText}` : scene.introText;
    const emotionOverrides =
      who === 'hunter'
        ? { hunter: scene.emotion as HunterPortraitEmotion }
        : { crow: scene.emotion as CrowPortraitEmotion };

    openResultReading(
      scene.speaker,
      fullIntro,
      [
        {
          text: scene.acceptLabel,
          action: () => {
            const out = scene.acceptOutcome;
            if (who === 'hunter') {
              setCalmPoseLock(true);
              setCurrentPose(out.pose as HunterPose);
              setStats((prev) => ({
                ...prev,
                playerAngryAtHunter: false,
                hunterHoldingReturnedWhistle: false,
                inventory: {
                  ...prev.inventory,
                  [scene.giftKey]: (prev.inventory[scene.giftKey] || 0) + 1,
                  ...(scene.holdingReturnedItem
                    ? { silverWhistle: Math.max(1, prev.inventory.silverWhistle || 0) }
                    : {}),
                },
              }));
            } else {
              setCrowPoseOverride(out.pose as CrowPose);
              setStats((prev) => ({
                ...prev,
                playerAngryAtCrow: false,
                crowHoldingReturnedBell: false,
                inventory: {
                  ...prev.inventory,
                  [scene.giftKey]: (prev.inventory[scene.giftKey] || 0) + 1,
                  ...(scene.holdingReturnedItem
                    ? { sinisterBell: Math.max(1, prev.inventory.sinisterBell || 0) }
                    : {}),
                },
              }));
            }
            ch(out.delta);
            triggerFeedbackFX('affection');
            showToast(out.toast, '💐', scene.giftKey);
            openResultReading(
              scene.speaker,
              `${out.narrative}\n\n${out.quote}`,
              undefined,
              out.eventTag,
              computeStatBadges(out.delta),
              false,
              true,
              who === 'hunter'
                ? { hunter: out.emotion as HunterPortraitEmotion }
                : { crow: out.emotion as CrowPortraitEmotion }
            );
          },
        },
        {
          text: scene.rejectLabel,
          action: () => {
            const out = scene.rejectOutcome;
            if (who === 'hunter') {
              setCalmPoseLock(true);
              setCurrentPose(out.pose as HunterPose);
              setStats((prev) => ({
                ...prev,
                playerAngryAtHunter: true,
                hunterAngerDay: prev.day,
                hunterAngerPhase: prev.timePhase,
              }));
            } else {
              setCrowPoseOverride(out.pose as CrowPose);
              setStats((prev) => ({
                ...prev,
                playerAngryAtCrow: true,
                crowAngerDay: prev.day,
                crowAngerPhase: prev.timePhase,
              }));
            }
            ch(out.delta);
            triggerFeedbackFX('obsession');
            showToast(out.toast, '🥀');
            openResultReading(
              scene.speaker,
              `${out.narrative}\n\n${out.quote}`,
              undefined,
              out.eventTag,
              computeStatBadges(out.delta),
              Boolean(out.isCrimson),
              true,
              who === 'hunter'
                ? { hunter: out.emotion as HunterPortraitEmotion }
                : { crow: out.emotion as CrowPortraitEmotion }
            );
          },
        },
        {
          text: scene.walkAwayLabel,
          action: () => {
            const out = scene.walkAwayOutcome;
            if (who === 'hunter') {
              setCalmPoseLock(true);
              setCurrentPose(out.pose as HunterPose);
              setStats((prev) => ({
                ...prev,
                playerAngryAtHunter: true,
                hunterAngerDay: prev.day,
                hunterAngerPhase: prev.timePhase,
              }));
            } else {
              setCrowPoseOverride(out.pose as CrowPose);
              setStats((prev) => ({
                ...prev,
                playerAngryAtCrow: true,
                crowAngerDay: prev.day,
                crowAngerPhase: prev.timePhase,
              }));
            }
            ch(out.delta);
            triggerFeedbackFX('obsession');
            showToast(out.toast, '🚪');
            openResultReading(
              scene.speaker,
              `${out.narrative}\n\n${out.quote}`,
              undefined,
              out.eventTag,
              computeStatBadges(out.delta),
              false,
              true,
              who === 'hunter'
                ? { hunter: out.emotion as HunterPortraitEmotion }
                : { crow: out.emotion as CrowPortraitEmotion }
            );
          },
        },
      ],
      scene.eventTag,
      undefined,
      false,
      true,
      emotionOverrides
    );
  };

  const buildHunterDignityChoices = (
    context: HunterDignityContext,
    speakerName = 'นักล่าปริศนา'
  ) => {
    const isSafehouse = Boolean(statsRef.current.hunterBetrayedChurch);
    const hasWhistle = (statsRef.current.inventory.silverWhistle || 0) > 0;
    const baseChoices = getHunterDignityChoiceLabels(context, isSafehouse).map((opt) => ({
      text: opt.label,
      action: () => {
        const cur = statsRef.current;
        const outcome = buildHunterDignityReaction(context, opt.type, cur);
        setCalmPoseLock(true);
        setCurrentPose(outcome.pose);
        if (opt.type !== 'calm') {
          triggerFeedbackFX('obsession');
          setStats((prev) => ({
            ...prev,
            playerAngryAtHunter: true,
            hunterAngerDay: prev.day,
            hunterAngerPhase: prev.timePhase,
          }));
        } else {
          triggerFeedbackFX('affection');
        }
        ch(outcome.delta);
        if (outcome.toast) {
          showToast(outcome.toast, opt.type === 'angry' ? '💢' : opt.type === 'hurt' ? '💔' : '🩹');
        }
        openResultReading(
          speakerName,
          `${outcome.narrative}\n\n${outcome.quote}`,
          undefined,
          outcome.eventTag,
          computeStatBadges(outcome.delta),
          Boolean(outcome.isCrimson),
          true,
          { hunter: outcome.emotion }
        );
      },
    }));

    if (hasWhistle) {
      baseChoices.splice(2, 0, {
        text: '[คืนของ/ขีดเส้นแบ่ง] หยิบ "นกหวีดเงินของนักล่า" ออกมาวางคืนตรงหน้าเขาอย่างสงบและเด็ดเดี่ยว',
        action: () => handleReturnBondItem('hunter'),
      });
    }
    return baseChoices;
  };

  const buildCrowDignityChoices = (
    context: CrowDignityContext,
    speakerName = 'อีกาโลหิตแห่งเคนเฮิร์สต์'
  ) => {
    const hasBell = (statsRef.current.inventory.sinisterBell || 0) > 0;
    const baseChoices = getCrowDignityChoiceLabels(context).map((opt) => ({
      text: opt.label,
      action: () => {
        const cur = statsRef.current;
        const outcome = buildCrowDignityReaction(context, opt.type, cur);
        setCrowPoseOverride(outcome.pose);
        if (opt.type !== 'calm') {
          triggerFeedbackFX('obsession');
          setStats((prev) => ({
            ...prev,
            playerAngryAtCrow: true,
            crowAngerDay: prev.day,
            crowAngerPhase: prev.timePhase,
          }));
        } else {
          triggerFeedbackFX('affection');
        }
        ch(outcome.delta);
        if (outcome.toast) {
          showToast(outcome.toast, opt.type === 'angry' ? '💢' : opt.type === 'hurt' ? '💔' : '🦅');
        }
        openResultReading(
          speakerName,
          `${outcome.narrative}\n\n${outcome.quote}`,
          undefined,
          outcome.eventTag,
          computeStatBadges(outcome.delta),
          Boolean(outcome.isCrimson),
          true,
          { crow: outcome.emotion }
        );
      },
    }));

    if (hasBell) {
      baseChoices.splice(2, 0, {
        text: '[คืนของ/ขีดเส้นแบ่ง] หยิบ "กระดิ่งอาฆาตแห่งเคนเฮิร์สต์" ออกมาวางคืนตรงหน้าเขาอย่างสงบและเด็ดเดี่ยว',
        action: () => handleReturnBondItem('crow'),
      });
    }
    return baseChoices;
  };

  const resetOutsideTracking = () => {
    outsideNpcPresenceRef.current = {};
    outsideNpcLockRef.current = null;
    pendingOutsideAlfredCheckRef.current = false;
    outsideAlfredRetreatedRef.current = false;
  };

  const resolveLockedNpcPresence = (
    locKey: string,
    forcePresent: boolean,
    rollFn: () => boolean
  ): boolean => {
    const cached = outsideNpcPresenceRef.current[locKey];
    if (cached) return cached === 'present';
    const isHere = forcePresent || rollFn();
    outsideNpcPresenceRef.current[locKey] = isHere ? 'present' : 'absent';
    return isHere;
  };

  const lockOutsideNpcAt = (
    parentLoc: string | null,
    companion: CompanionId,
    label: string
  ) => {
    if (!parentLoc) return;
    outsideNpcPresenceRef.current[parentLoc] = 'present';
    outsideNpcLockRef.current = { parentLoc, companion, label };
  };

  // Close reading view and return to appropriate Hub
  const closeResultReading = () => {
    isSceneReadingRef.current = false;
    viewModeRef.current = 'HUB';
    hasChoicesRef.current = false;
    setCalmPoseLock(false);
    setCrowPoseOverride(undefined);
    setEileenPoseOverride(undefined);
    if (outsideAlfredRetreatedRef.current) {
      setAlfredPoseOverride(undefined);
    }
    setAlfredEmotionOverride(undefined);
    setSceneHunterEmotionOverride(undefined);
    setSceneCrowEmotionOverride(undefined);
    setValtrPoseOverride(undefined);
    setAnnalisePoseOverride(undefined);
    setAnnaliseEmotionOverride(undefined);
    setMariaPoseOverride(undefined);
    setMariaEmotionOverride(undefined);
    setDwellerPoseOverride(undefined);
    setDwellerEmotionOverride(undefined);
    setAriannaPoseOverride(undefined);
    setAriannaEmotionOverride(undefined);
    setAdellaPoseOverride(undefined);
    setAdellaEmotionOverride(undefined);
    setIosefkaPoseOverride(undefined);
    setIosefkaEmotionOverride(undefined);
    setChoirPoseOverride(undefined);
    setChoirEmotionOverride(undefined);
    setFourthWallDirectGaze(false);
    setLockedChoiceIntercepted({});
    setFourthWallWarning(null);
    setHunter4thWallLocked(false);
    setActiveSceneCgSrc(null);
    setActiveMonster(null);

    const prevCompanion = activeCompanion;
    const wasReading = viewMode === 'RESULT_READING';

    // When talking to Bloody Crow at home base and Hunter is returning / AP ran out, let Crow warn briefly and slip away alone (never overlap Male Hunter)
    if (
      wasReading &&
      pendingCrowHomeRetreatReasonRef.current &&
      prevCompanion === 'crow' &&
      isHomeBaseLoc(currentLocation) &&
      !activeQTE &&
      !activeEpilogue &&
      !showEnding30Glitch
    ) {
      const retreatReason = pendingCrowHomeRetreatReasonRef.current;
      pendingCrowHomeRetreatReasonRef.current = null;
      setActiveCompanion('crow');
      setCrowPoseOverride('dash');
      const isSafehouse = currentLocation === 'hunter_safehouse';
      openResultReading(
        'อีกาโลหิตแห่งเคนเฮิร์สต์',
        retreatReason === 'hunter_returning'
          ? isSafehouse
            ? 'เงาร่างสูงในผ้าคลุมขนนกอีกาชะงักลงฉับพลัน เมื่อเสียงฝีเท้าหนักๆ ดังแว่วใกล้เข้ามาตามตรอกหินด้านนอกประตูโรงฝึก\n\n"...ไอ้หมาเฝ้ากรงตัวนั้นกำลังจะกลับมาแล้วสินะ หมอน้อย ข้าขอตัวเร้นกายไปก่อนก็แล้วกัน ไว้ทางสะดวกเมื่อใดค่อยพบกันใหม่"\n\nสิ้นคำเตือนสั้นๆ อีกาโลหิตก็พลิ้วกายกลืนหายไปในม่านหมอกยามค่ำคืนตามลำพัง โดยไม่ปล่อยให้เกิดการปะทะใดๆ'
            : 'เงาร่างสูงในผ้าคลุมขนนกอีกาชะงักลงฉับพลัน พลางหันหน้ากากเหล็กไปทางบันไดหินด้านบนเมื่อเสียงฝีเท้าหนักๆ และเสียงโซ่เหล็กดังแว่วใกล้เข้ามา\n\n"...สุนัขเฝ้ากรงของเจ้ากำลังจะเดินลงมาแล้วสินะ หมอน้อย รีบทำตัวให้เป็นปกติเสีย ไว้ทางสะดวกเมื่อใดข้าจะกลับมาหาใหม่"\n\nสิ้นคำเตือนสั้นๆ อีกาโลหิตก็พลิ้วกายเร้นหายไปในเงามืดนอกซี่กรงห้องขังตามลำพัง โดยไร้เงาการเผชิญหน้าใดๆ'
          : isSafehouse
          ? 'อีกาโลหิตเหลือบมองแสงตะเกียงที่ใกล้ดับและท่าทีอ่อนล้าของคุณก่อนลดดาบชิคาเงะลงช้าๆ\n\n"...คืนนี้เจ้าอ่อนล้าจนแทบยืนไม่อยู่แล้ว รีบพักผ่อนข้างเตาผิงเสียเถิด หมอน้อย ก่อนที่ใครจะทันสังเกตเห็นเงาข้าที่นี่"\n\nพูดจบ ร่างในผ้าคลุมขนนกสีดำก็ถอยเร้นหายไปในความมืดนอกโรงฝึกตามลำพัง'
          : 'อีกาโลหิตเหลือบมองความมืดนอกซี่กรงและสีหน้าอิดโรยของคุณก่อนลดดาบชิคาเงะลงช้าๆ\n\n"...เจ้าหมดเรี่ยวแรงแล้ว รีบเข้าไปพักผ่อนบนเตียงฟางเถิด หมอน้อย ก่อนที่เวรยามหรือเจ้านักล่านั่นจะเดินกลับมาเห็นข้าเข้า"\n\nพูดจบ ร่างในผ้าคลุมขนนกสีดำก็ถอยเร้นหายไปในความมืดนอกห้องขังตามลำพัง',
        undefined,
        retreatReason === 'hunter_returning'
          ? '🦅 อีกาโลหิตเอ่ยเตือนและเร้นกายหนีตามลำพัง'
          : '🦅 อีกาโลหิตเร้นกายหายไปในความมืด'
      );
      return;
    }

    if (activeCompanion === 'clash' || activeCompanion === 'crow_vs_alfred') {
      if (isHomeBaseLoc(currentLocation) && !canCrowAppearAtHomeBase(statsRef.current)) {
        setActiveCompanion('hunter');
        setCrowPoseOverride(undefined);
      } else {
        setActiveCompanion('crow');
      }
    } else if (
      activeCompanion === 'eileen' ||
      activeCompanion === 'alfred' ||
      activeCompanion === 'valtr' ||
      activeCompanion === 'annalise' ||
      activeCompanion === 'maria' ||
      activeCompanion === 'dweller' ||
      activeCompanion === 'arianna' ||
      activeCompanion === 'adella' ||
      activeCompanion === 'iosefka' ||
      activeCompanion === 'choir'
    ) {
      // Immediately clear outside NPC sprite & lock when closing conversation so it never sticks on screen
      outsideNpcLockRef.current = null;
      outsideAlfredRetreatedRef.current = false;
      setAlfredPoseOverride(undefined);
      setActiveCompanion('hunter');
      setIsEscortedOutside(!isHomeBaseLoc(currentLocation) ? hunterEscortActiveRef.current : false);
    } else if (
      activeCompanion === 'crow' &&
      isHomeBaseLoc(currentLocation) &&
      !canCrowAppearAtHomeBase(statsRef.current)
    ) {
      setActiveCompanion('hunter');
      setCrowPoseOverride(undefined);
    } else if (activeCompanion === 'hunter') {
      setIsEscortedOutside(!isHomeBaseLoc(currentLocation) ? hunterEscortActiveRef.current : false);
    }
    setViewMode('HUB');

    // If player loaded a save already at Cycle >= 3 & ??? 100, fire Ending #30 only AFTER they actively play a turn
    const latestMaxAware = Math.max(
      statsRef.current.hunterAwareness ?? 0,
      statsRef.current.crowAwareness ?? 0
    );
    if (
      playerActedAfterLoadRef.current &&
      getCurrentCycle() >= 3 &&
      latestMaxAware >= 100 &&
      !ending30FiredRef.current &&
      !activeEpilogue &&
      !showEnding30Glitch
    ) {
      ending30FiredRef.current = true;
      setTimeout(() => triggerEnding(30), 220);
      return;
    }

    // Trigger deferred Research Hall blood-extraction escort right after waking up and pressing Continue
    const snapNow = statsRef.current;
    if (
      wasReading &&
      pendingResearchHallEscortRef.current &&
      !activeQTE &&
      !activeEpilogue &&
      !showEnding30Glitch
    ) {
      pendingResearchHallEscortRef.current = false;
      triggerResearchHallEscortEvent(snapNow);
      return;
    }

    // Grant Silver Whistle (Hunter intimacy >= 45) or Sinister Bell (Crow guardedness <= 45, affinity >= 50, intimacy >= 50)
    if (wasReading && !activeQTE && !activeEpilogue && !showEnding30Glitch) {
      if (
        !snapNow.storyFlags?.silver_whistle_granted &&
        snapNow.intimacy >= 45 &&
        snapNow.isHunterPresent &&
        isHomeBaseLoc(currentLocation) &&
        prevCompanion !== 'crow'
      ) {
        setStats((prev) => ({
          ...prev,
          storyFlags: { ...(prev.storyFlags || {}), silver_whistle_granted: true },
          inventory: {
            ...prev.inventory,
            silverWhistle: (prev.inventory.silverWhistle || 0) + 1,
          },
        }));
        setCalmPoseLock(true);
        setCurrentPose('soft');
        showToast('ได้รับ: นกหวีดเงินของนักล่า x1', '🎁', 'silverWhistle');
        openResultReading(
          'นักล่าปริศนา',
          'ก่อนที่คุณจะหันหลังกลับเข้าไปในมุมห้องขัง นักล่าก็โยนวัตถุโลหะสีเงินเย็นเฉียบลงบนฝ่ามือของคุณ มันคือ "นกหวีดเงิน" ที่สลักลวดลายคมเขี้ยวหยาบๆ ไว้รอบปลอก\n\n"...เก็บไว้ซะ หากวันไหนเจ้าดื้อดึงแอบหนีออกไปข้างนอกแล้วจวนตัวจนเกือบเอาชีวิตไม่รอด ก็เป่ามันเสีย... ต่อให้ข้าอยู่ไกลแค่ไหน ข้าจะตามไปลากคอเจ้ากลับมาเอง อย่าบังอาจไปตายต่อหน้าอสูรชั้นต่ำก็แล้วกัน"',
          undefined,
          '🎁 ได้รับไอเทมลับ: นกหวีดเงินของนักล่า'
        );
        return;
      }

      if (
        !snapNow.storyFlags?.sinister_bell_granted &&
        snapNow.crowGuardedness <= 45 &&
        snapNow.crowAffinity >= 50 &&
        (snapNow.crowIntimacy ?? 5) >= 50 &&
        prevCompanion === 'crow'
      ) {
        setStats((prev) => ({
          ...prev,
          storyFlags: { ...(prev.storyFlags || {}), sinister_bell_granted: true },
          inventory: {
            ...prev.inventory,
            sinisterBell: (prev.inventory.sinisterBell || 0) + 1,
          },
        }));
        setActiveCompanion('crow');
        setCrowPoseOverride('unmasked');
        showToast('ได้รับ: กระดิ่งอาฆาตแห่งเคนเฮิร์สต์ x1', '🔔', 'sinisterBell');
        openResultReading(
          'อีกาโลหิตแห่งเคนเฮิร์สต์',
          'ก่อนที่คุณจะแยกตัวกลับ อีกาโลหิตก็คว้าข้อมือคุณไว้แล้วสอด "กระดิ่งเงินอาบโลหิตสีชาด" ลงในมือ เสียงกังวานเย็นเยียบของมันสั่นสะท้านราวกับเรียกหาเลือดเนื้อของอสูร\n\n"...รับกระดิ่งอาฆาตของเคนเฮิร์สต์ไปเสีย หมอน้อย หากเจ้าตกอยู่ในวงล้อมความตายข้างนอกนั่น จงสั่นมันด้วยหยดเลือดของเจ้า... เสียงระฆังนี้จะตัดผ่านหมอกมืดพาคมดาบชิคาเงะของข้าไปสังหารทุกสิ่งที่บังอาจแตะต้องเจ้า จงจำไว้ ว่าชีวิตของเจ้าเป็นของข้า"',
          undefined,
          '🔔 ได้รับไอเทมลับ: กระดิ่งอาฆาตแห่งเคนเฮิร์สต์'
        );
        return;
      }
    }

    // Alfred Executioner intercept check STRICTLY in Cathedral Ward locations (never at Iosefka's Clinic / Alleys / Woods / Tomb)
    const curSnap = statsRef.current;
    const phaseKey = `${curSnap.day}_${curSnap.timePhase}`;
    const isCathedralWardLoc =
      currentLocation === 'grand_cathedral' ||
      currentLocation === 'cathedral_lady_altar' ||
      currentLocation === 'cathedral_logarius_altar' ||
      currentLocation === 'cathedral_hall' ||
      currentLocation === 'church_altar';
    if (
      isCathedralWardLoc &&
      pendingOutsideAlfredCheckRef.current &&
      !activeQTE &&
      !activeEpilogue &&
      !showEnding30Glitch &&
      lastAlfredScoutPhaseRef.current !== phaseKey
    ) {
      pendingOutsideAlfredCheckRef.current = false;
      const hasEvidence = hasBloodyCrowEvidence(curSnap, activeCompanion, currentLocation);
      const scoutChance = hasEvidence ? 0.65 : 0.42;
      if (Math.random() < scoutChance) {
        lastAlfredScoutPhaseRef.current = phaseKey;
        const enc = rollAlfredEncounter(curSnap, currentLocation, activeCompanion, true);
        triggerSupportingEncounter(enc, currentLocation);
        return;
      }
    } else {
      pendingOutsideAlfredCheckRef.current = false;
    }

    // Drain queued events that were deferred while dialogue / choices were active
    if (pendingEventQueueRef.current.length > 0 && !activeQTE && !activeEpilogue && !showEnding30Glitch) {
      const nextQueuedEvent = pendingEventQueueRef.current.shift();
      if (nextQueuedEvent) {
        nextQueuedEvent();
        return;
      }
    }

    // Apply deferred Hunter cell presence roll only AFTER active conversation closes
    if (pendingHunterPresenceRollPhaseRef.current) {
      const deferredPhase = pendingHunterPresenceRollPhaseRef.current;
      pendingHunterPresenceRollPhaseRef.current = null;
      setStats((prev) => {
        if (prev.hunterBetrayedChurch || isHunterStalkerLocked(prev) || prev.isFugitiveMode) {
          return prev;
        }
        return {
          ...prev,
          isHunterPresent: rollHunterCellPresence({ ...prev, timePhase: deferredPhase }, deferredPhase),
        };
      });
    }

    // Warn gently when AP is low (<= 3) while exploring outside instead of kicking back to cell
    if (
      !isHomeBaseLoc(currentLocation) &&
      statsRef.current.ap <= 3 &&
      !lowApDismissedForRunRef.current
    ) {
      setLowApWarningOpen(true);
    }
  };

  // Supporting Companion Encounter Runner (Eileen, Alfred Normal/Gold Ardeo, Valtr)
  const triggerSupportingEncounter = (
    enc: SupportingCompanionEncounter,
    locationOverride?: LocationType
  ) => {
    const resolvedLoc = locationOverride || currentLocation;
    setActiveCompanion(enc.companion);
    if (locationOverride) {
      setCurrentLocation(locationOverride);
    }
    if (!enc.isAlfredGoldArdeo) {
      lockOutsideNpcAt(
        getParentExplorationId(resolvedLoc),
        enc.companion,
        enc.speaker
      );
    }
    setIsEscortedOutside(true);
    setEileenPoseOverride(enc.eileenPose);
    setAlfredPoseOverride(enc.alfredPose);
    setValtrPoseOverride(enc.valtrPose);

    if (enc.autoClashWeapons) {
      audioManager.playSwordClash();
      triggerImpactFX(
        'clash',
        true,
        enc.autoClashWeapons.left,
        enc.autoClashWeapons.right
      );
    } else if (enc.isAlfredGoldArdeo) {
      outsideAlfredRetreatedRef.current = true;
      audioManager.playBell();
      triggerImpactFX('crimson', true);
    } else {
      audioManager.playHeartbeat();
    }

    const openMainSupportingEncounter = () => {
      openResultReading(
        enc.speaker,
        `${enc.narrative}\n\n${enc.quote}`,
        enc.choices.map((choice) => ({
          text: choice.text,
          action: () => {
            if (choice.nextActiveCompanion) setActiveCompanion(choice.nextActiveCompanion);
            if (choice.nextHunterPose) setCurrentPose(choice.nextHunterPose);
            if (choice.nextCrowPose) setCrowPoseOverride(choice.nextCrowPose);
            if (choice.nextEileenPose) setEileenPoseOverride(choice.nextEileenPose);
            if (choice.nextAlfredPose) setAlfredPoseOverride(choice.nextAlfredPose);
            if (choice.nextValtrPose) setValtrPoseOverride(choice.nextValtrPose);

            if (choice.consumeItem) {
              const c = choice.consumeItem;
              setStats((prev) => ({
                ...prev,
                inventory: {
                  ...prev.inventory,
                  [c.key]: Math.max(0, (prev.inventory[c.key] || 0) - c.amount),
                },
              }));
              showToast(`ใช้ไอเทมสานสัมพันธ์: ${c.label}`, '🌿', c.key);
            }

            if (choice.itemReward) {
              const r = choice.itemReward;
              setStats((prev) => ({
                ...prev,
                inventory: {
                  ...prev.inventory,
                  [r.key]: (prev.inventory[r.key] || 0) + r.amount,
                },
              }));
              showToast(`ได้รับจากพันธมิตร: ${r.label}`, '🎁', r.key);
            }

            ch(choice.statChanges);
            const badges = computeStatBadges(choice.statChanges);

            if (choice.forceReturnToCell) {
              resetOutsideTracking();
              setActiveCompanion('hunter');
              setAlfredPoseOverride(undefined);
              setIsEscortedOutside(false);
              hunterEscortActiveRef.current = false;
              lowApDismissedForRunRef.current = false;
              setLowApWarningOpen(false);
              setCurrentLocation(getHomeBase(statsRef.current));
              audioManager.playBell();
              openResultReading(
                choice.outcomeSpeaker,
                choice.outcomeText,
                undefined,
                choice.eventTag,
                badges
              );
              return;
            }

            if (choice.triggerClashOnPick) {
              triggerImpactFX(
                'clash',
                true,
                choice.clashWeaponLeft || 'sawCleaver',
                choice.clashWeaponRight || 'kirkhammerSword'
              );
            }

            if (choice.triggerAlfredDuelsQTE) {
              const duelLoc: 'church_altar' | 'grand_cathedral' =
                locationOverride === 'grand_cathedral' ? 'grand_cathedral' : 'church_altar';
              triggerImpactFX('crimson', true);
              setActiveQTE({
                challenge: createSurvivalQTE(
                  duelLoc,
                  statsRef.current.isBloodMoon,
                  statsRef.current,
                  'alfred_ardeo'
                ),
                onSuccess: (prefix = '', extraBadges = []) => {
                  setAlfredPoseOverride('ardeo_ready');
                  triggerImpactFX('blood_flash', true);
                  const rewardDelta = { alfredGoldArdeoActive: true, sanity: 4 };
                  ch(rewardDelta);
                  openResultReading(
                    'อัลเฟรด (เพชฌฆาตคลั่งศาสนา Gold Ardeo)',
                    `${prefix}คุณอาศัยไหวพริบแพทย์เอาตัวรอดจากการฟาดฟันของ Logarius’ Wheel ลงได้อย่างเฉียบขาด! อัลเฟรดชะงักถอยไปในหมอกควันพลางหัวเราะเยือกเย็นใต้หมวกกรวยทองคำ\n\n"ไวตัวไม่เบาเลยนี่ เจ้าหมอ... แต่ตราบใดที่โลหิตเคนเฮิร์สต์ยังคงหลงเหลือในยาร์แธม กงล้อของข้าจะไม่มีวันหยุดหมุน!"`,
                    undefined,
                    '🎡 เอาตัวรอดจากเพชฌฆาต Gold Ardeo!',
                    [...badges, ...extraBadges, ...computeStatBadges(rewardDelta)],
                    true
                  );
                },
              });
              return;
            }

            if (choice.nextValtrPose === 'whirligig' || choice.nextValtrPose === 'blunderbuss') {
              triggerImpactFX(
                'clash',
                true,
                choice.nextValtrPose === 'blunderbuss' ? 'blunderbuss' : 'whirligigSaw',
                'sawCleaver',
                choice.nextValtrPose === 'blunderbuss'
              );
            }

            openResultReading(
              choice.outcomeSpeaker,
              choice.outcomeText,
              undefined,
              choice.eventTag,
              badges,
              Boolean(enc.isAlfredGoldArdeo || choice.triggerClashOnPick)
            );
          },
        })),
        enc.eventTag,
        undefined,
        Boolean(enc.isAlfredGoldArdeo)
      );
    };

    const factionChoirWho: 'eileen' | 'alfred' | 'valtr' | null =
      !enc.isAlfredGoldArdeo &&
      (enc.companion === 'eileen' || enc.companion === 'alfred' || enc.companion === 'valtr')
        ? enc.companion
        : null;
    const factionChoirReact =
      factionChoirWho &&
      hasReachedFactionChoirThreshold(statsRef.current) &&
      !statsRef.current.storyFlags?.[`choir_react_seen_${factionChoirWho}`]
        ? getFactionChoirReaction(factionChoirWho, statsRef.current)
        : null;

    if (factionChoirWho && factionChoirReact) {
      setStats((prev) => ({
        ...prev,
        storyFlags: {
          ...(prev.storyFlags || {}),
          [`choir_react_seen_${factionChoirWho}`]: true,
        },
      }));
      openResultReading(
        factionChoirReact.speaker,
        factionChoirReact.introText,
        factionChoirReact.choices.map((fc) => ({
          text: fc.text,
          action: () => {
            audioManager.playClick();
            ch(fc.statDelta);
            openResultReading(
              fc.outcomeSpeaker,
              fc.outcomeText,
              [
                {
                  text: 'ดำเนินการสนทนาต่อ ▶',
                  action: () => {
                    audioManager.playClick();
                    openMainSupportingEncounter();
                  },
                },
              ],
              factionChoirReact.eventTag,
              computeStatBadges(fc.statDelta)
            );
          },
        })),
        factionChoirReact.eventTag
      );
      return;
    }

    openMainSupportingEncounter();
  };

  // Dramatic 4th-Wall Locked Menu Sequence for Ending #21
  const triggerHunter4thWallLockSequence = () => {
    setActiveCompanion('hunter');
    setCurrentLocation(getHomeBase(statsRef.current));
    setCurrentPose('yandere');
    setFourthWallDirectGaze(true);
    setHunter4thWallLocked(true);
    onUnlockCG('hunter_4thwall');
    triggerImpactFX('crimson', true);

    const now = new Date();
    const hour = now.getHours();
    const isDaytime = hour >= 6 && hour < 18;
    const liveClock = `${String(hour).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const timeGreeting = isDaytime
      ? `"...เวลาป่านนี้ (${liveClock} น.) แล้วยังจะรีบออกไปข้างนอกอีกหรือ? ไม่ต้องหันหลัง ไม่ต้องหนีไปไหนทั้งนั้น... อยู่กับข้าตรงนี้... ตลอดไปเถอะ"`
      : `"...ดึกขนาดนี้ (${liveClock} น.) แล้วยังจะรีบไปไหนอีก? ไม่ต้องหันหลัง ไม่ต้องหนีไปไหนทั้งนั้น... อยู่กับข้าตรงนี้... ตลอดไปเถอะ"`;

    openResultReading(
      'นักล่าปริศนา',
      `บรรยากาศในห้องขังสั่นสะเทือนอย่างรุนแรง เงามืดค่อยๆ กลืนกินทางออกทุกทิศทางต่อหน้าต่อตาคุณ\n\n${timeGreeting}`,
      [
        {
          text: '🔒 อยู่กับข้าตรงนี้... ตลอดไป (เข้าสู่ฉากจบ #21)',
          action: () => {
            setHunter4thWallLocked(false);
            triggerEnding(21);
          },
        },
        {
          text: '🔒 อยู่กับข้าตรงนี้... ตลอดไป (จำนนต่อพันธนาการ #21)',
          action: () => {
            setHunter4thWallLocked(false);
            triggerEnding(21);
          },
        },
      ],
      `⚠️ ${realClock} น. · ทางออกถูกเงามืดปิดกั้น`
    );
  };

  // Natural Route Lock + Immediate Break the 4th Wall Climax (#19-#22)
  const triggerClimaxPrompt = (climax: ClimaxEventData, statsSnapshot: GameStats = stats) => {
    const prevLocationBeforeClimax = currentLocation;
    const prevCompanionBeforeClimax = activeCompanion;

    saveGameToLocalStorage(
      statsSnapshot,
      endings,
      climax.useCainhurstCastle
        ? 'cainhurst_castle'
        : climax.useCathedral
        ? 'cathedral_hall'
        : currentLocation,
      climax.isCrowClimax || climax.key === 'crowConsort' ? 'crow' : 'hunter',
      `ก่อนจุดเปลี่ยนสำคัญ: ${climax.title}`
    );
    audioManager.playBell();

    if (climax.useCainhurstCastle) {
      setCurrentLocation('cainhurst_castle');
    } else if (climax.useCathedral) {
      setCurrentLocation('cathedral_hall');
    }

    if (climax.isCrowClimax || climax.key === 'crowConsort') {
      setActiveCompanion('crow');
      setCrowPoseOverride('unmasked');
      onUnlockCG('crow_unmasked');
      if (climax.key === 'crow4thWall') {
        onUnlockCG('crow_4thwall');
        setFourthWallDirectGaze(true);
        triggerImpactFX('crimson', true);
      } else {
        triggerImpactFX('blood_flash', true);
      }
    } else if (climax.key === 'hunter4thWall') {
      setActiveCompanion('hunter');
      setCurrentPose('yandere');
      setFourthWallDirectGaze(true);
      onUnlockCG('hunter_4thwall');
      triggerImpactFX('crimson', true);
    } else if (climax.key === 'beast' || climax.key === 'church') {
      triggerImpactFX('clash', true);
    }

    const speakerName =
      climax.isCrowClimax || climax.key === 'crowConsort'
        ? 'อีกาโลหิตแห่งเคนเฮิร์สต์'
        : 'นักล่าปริศนา';

    const handleDeclineClimax = () => {
      const nextDeclined = {
        ...(statsRef.current.climaxDeclined || {}),
        [climax.key]: true,
      };
      const updatedStats: GameStats = {
        ...statsRef.current,
        climaxDeclined: nextDeclined,
      };
      statsRef.current = updatedStats;
      setStats((prev) => ({
        ...prev,
        climaxDeclined: {
          ...(prev.climaxDeclined || {}),
          [climax.key]: true,
        },
      }));
      if (updatedStats.day <= updatedStats.maxDays) {
        saveGameToLocalStorage(
          updatedStats,
          endings,
          prevLocationBeforeClimax,
          prevCompanionBeforeClimax,
          `ปฏิเสธจุดเปลี่ยน: ${climax.title}`
        );
      }
      setFourthWallDirectGaze(false);
      setCrowPoseOverride(undefined);
      setCurrentLocation(prevLocationBeforeClimax);
      setActiveCompanion(prevCompanionBeforeClimax);
      showToast('คุณปฏิเสธบทสรุปนี้และดำเนินเรื่องต่อ', '⏳');
      openResultReading(
        'ผู้บรรยาย',
        'คุณกลั้นใจถอยห่างจากจุดจบที่รออยู่ตรงหน้า ปฏิเสธชะตากรรมนั้นและเลือกที่จะดำเนินเรื่องราวในยาร์แธมต่อไป...',
        undefined,
        '⏳ ปฏิเสธจุดเปลี่ยนสำคัญ (ดำเนินเรื่องต่อ)'
      );
    };

    if (
      (climax.key === 'crow4thWall' || climax.key === 'hunter4thWall') &&
      climax.endingChoices &&
      climax.endingChoices.length > 0
    ) {
      openResultReading(
        speakerName,
        `${climax.narrative}\n\n${climax.hunterQuote}`,
        [
          ...climax.endingChoices.map((ec) => ({
            text: ec.label,
            action: () => {
              if (ec.requiresHunter4thWallLock) {
                triggerHunter4thWallLockSequence();
              } else {
                triggerEnding(ec.endingId);
              }
            },
          })),
          {
            text: 'ปฏิเสธ — ยังไม่ยอมจบตอนนี้ (ดำเนินเรื่องต่อ)',
            action: handleDeclineClimax,
          },
        ],
        climax.tag
      );
      return;
    }

    const lockedEndingId = resolveNaturalEndingFromClimax(climax, statsSnapshot);

    openResultReading(
      speakerName,
      `${climax.narrative}\n\n${climax.hunterQuote}`,
      [
        {
          text: '— ก้าวเข้าสู่บทสรุปแห่งชะตากรรม —',
          action: () => {
            if (lockedEndingId === 21) {
              triggerHunter4thWallLockSequence();
            } else {
              triggerEnding(lockedEndingId);
            }
          },
        },
        {
          text: 'ปฏิเสธ — ยังไม่ยอมจบตอนนี้ (ดำเนินเรื่องต่อ)',
          action: handleDeclineClimax,
        },
      ],
      climax.tag
    );
  };

  // Stardew-style moisture & fertilizer garden growth on day advance
  const updateGardenGrowth = (nextDay: number, currentPlots: GardenPlot[]): GardenPlot[] => {
    const prevDay = nextDay - 1;
    return currentPlots.map((plot) => {
      if (!plot.seedType || plot.stage === 'empty' || plot.stage === 'blooming') return plot;
      const wasWatered = plot.wateredDay >= prevDay;
      const gain = wasWatered
        ? plot.fertilized
          ? 1.5
          : 1.0
        : plot.fertilized
        ? 0.6
        : 0.35;
      const nextProgress = Math.min(3, Number(((plot.growthProgress ?? 0) + gain).toFixed(2)));
      const nextStage =
        nextProgress >= 3 ? 'blooming' : nextProgress >= 1 ? 'growing' : 'seed';
      return {
        ...plot,
        growthProgress: nextProgress,
        stage: nextStage,
      };
    });
  };

  const rollHunterCellPresence = (s: GameStats, phase: TimePhase): boolean => {
    if (isHunterStalkerLocked(s) || (s.hunterBetrayedChurch && !s.isFugitiveMode)) return true;
    if (phase === 'รุ่งสาง') return Math.random() < 0.82;
    if (phase === 'กลางวัน' || phase === 'เช้า' || phase === 'บ่าย') return Math.random() < 0.55;
    if (phase === 'ยามเย็น' || phase === 'พลบค่ำ') return Math.random() < 0.70;
    return Math.random() < 0.78;
  };

  // Day & Time Phase advancement
  const advanceTimePhase = (prevStats: GameStats): GameStats => {
    let currentNormPhase: TimePhase = prevStats.timePhase;
    if (currentNormPhase === 'เช้า') currentNormPhase = 'รุ่งสาง';
    else if (currentNormPhase === 'บ่าย') currentNormPhase = 'กลางวัน';
    else if (currentNormPhase === 'พลบค่ำ') currentNormPhase = 'ยามเย็น';

    const phases: TimePhase[] = ['รุ่งสาง', 'กลางวัน', 'ยามเย็น', 'รัตติกาล'];
    const idx = phases.indexOf(currentNormPhase);

    if (idx < phases.length - 1) {
      const nextPhase = phases[idx + 1];
      const nextAp = nextPhase === 'กลางวัน' ? 7 : nextPhase === 'ยามเย็น' ? 4 : 1;
      return {
        ...prevStats,
        ap: nextAp,
        timePhase: nextPhase,
        isHunterPresent: rollHunterCellPresence(prevStats, nextPhase),
      };
    } else {
      const nextDay = prevStats.day + 1;
      if (nextDay > prevStats.maxDays) {
        setTimeout(() => triggerEnding(resolveDay30EndingId(prevStats)), 0);
      }
      const bloodMoon = nextDay >= 8 && Math.random() < 0.28;
      const updatedPlots = updateGardenGrowth(nextDay, prevStats.gardenPlots);

      return {
        ...prevStats,
        day: nextDay,
        timePhase: 'รุ่งสาง',
        ap: 10,
        isBloodMoon: bloodMoon,
        isHunterPresent: rollHunterCellPresence(prevStats, 'รุ่งสาง'),
        gardenPlots: updatedPlots,
      };
    }
  };

  const handleManualSkipPhase = () => {
    if (isDialogueLocked()) {
      showToast('กรุณาอ่านบทสนทนาและเลือกคำตอบให้จบก่อนเปลี่ยนช่วงเวลา', '⏳');
      return;
    }
    audioManager.playClick();
    const curAp = stats.ap;
    if (curAp >= 8) {
      // Dawn (8..10) -> skip to Daytime (7 AP)
      consumeAp(curAp - 7);
      showToast('ข้ามช่วงเวลาสู่: กลางวัน (AP 7/10)', '⏳');
    } else if (curAp >= 5) {
      // Daytime (5..7) -> skip to Dusk (4 AP)
      consumeAp(curAp - 4);
      showToast('ข้ามช่วงเวลาสู่: ยามเย็น (AP 4/10)', '⏳');
    } else if (curAp >= 2) {
      // Dusk (2..4) -> skip to Night (1 AP)
      consumeAp(curAp - 1);
      showToast('ข้ามช่วงเวลาสู่: รัตติกาล (AP 1/10)', '⏳');
    } else {
      // Night (0..1) -> Rest to next day
      handleRestTimePhase();
    }
  };

  // Research Hall Blood-Extraction Escort Event (Triggers every 3–4 days)
  const shouldTriggerResearchHallEscort = (
    prevStats: GameStats,
    nextDay: number
  ): boolean => {
    if (prevStats.hunterBetrayedChurch) return false;
    if (nextDay < 3 || nextDay > prevStats.maxDays) return false;
    if (typeof prevStats.lastResearchHallDay === 'number') {
      const interval =
        Math.floor(prevStats.lastResearchHallDay / 3) % 2 === 1 ? 4 : 3;
      return nextDay - prevStats.lastResearchHallDay >= interval;
    }
    return nextDay === 3 || nextDay % 3 === 0;
  };

  // High-ranking Choir priests become feverishly addicted to the player's pure blood
  const isChoirAddicted = (s: GameStats): boolean =>
    s.day >= 6 || Boolean(s.isBloodMoon) || (s.choirExtractionCount ?? 0) >= 2;

  const triggerResearchHallEscortEvent = (
    nextStatsSnapshot: GameStats,
    transitionPrefix = '',
    extraRestBadges: StatDeltaBadge[] = []
  ) => {
    // Research Hall blood-extraction events are 100% cancelled after Male Hunter betrays the Church
    if (nextStatsSnapshot.hunterBetrayedChurch) {
      pendingResearchHallEscortRef.current = false;
      return;
    }
    const choirAddicted = isChoirAddicted(nextStatsSnapshot);
    const prevExtractions = nextStatsSnapshot.choirExtractionCount ?? 0;
    setCurrentLocation('church_altar');
    setActiveCompanion('hunter');
    hunterEscortActiveRef.current = true;
    setIsEscortedOutside(true);
    setCalmPoseLock(true);
    setCurrentPose(
      nextStatsSnapshot.obsession >= 50 || nextStatsSnapshot.yandereActive
        ? 'yandere'
        : 'conflict'
    );
    audioManager.playHeartbeat();
    triggerFeedbackFX('obsession');

    const finishEscortBackToCell = (
      delta: Partial<GameStats>,
      outcomeText: string,
      rewardItem?: { key: keyof GameStats['inventory']; amount: number },
      extraItem?: { key: keyof GameStats['inventory']; amount: number },
      toastText?: string,
      toastIcon?: string,
      flagKey?: string
    ) => {
      setCurrentLocation(getHomeBase(statsRef.current));
      setActiveCompanion('hunter');
      hunterEscortActiveRef.current = false;
      setIsEscortedOutside(false);
      setCalmPoseLock(true);
      const nextObs = (statsRef.current.obsession || 0) + (delta.obsession || 0);
      setCurrentPose(
        nextObs >= 45 || statsRef.current.yandereActive ? 'yandere' : 'conflict'
      );
      triggerImpactFX('crimson', false);

      setStats((prev) => ({
        ...prev,
        choirExtractionCount: (prev.choirExtractionCount ?? 0) + 1,
        storyFlags: {
          ...(prev.storyFlags || {}),
          ...(flagKey ? { [flagKey]: true } : {}),
          ...(choirAddicted ? { choir_addicted_plot_revealed: true } : {}),
        },
        ...(rewardItem || extraItem
          ? {
              inventory: {
                ...prev.inventory,
                ...(rewardItem
                  ? {
                      [rewardItem.key]:
                        (prev.inventory[rewardItem.key] || 0) + rewardItem.amount,
                    }
                  : {}),
                ...(extraItem
                  ? {
                      [extraItem.key]:
                        (prev.inventory[extraItem.key] || 0) + extraItem.amount,
                    }
                  : {}),
              },
            }
          : {}),
      }));
      if (toastText) {
        showToast(toastText, toastIcon || '⚗️', rewardItem?.key);
      }

      const enforcedDelta: Partial<GameStats> = {
        ...delta,
        hp: -10,
      };
      ch(enforcedDelta);
      const returnEmotion: HunterPortraitEmotion =
        nextObs >= 45 || statsRef.current.yandereActive ? 'suspicious' : 'cold';
      openResultReading(
        'นักล่าปริศนา',
        outcomeText,
        buildHunterDignityChoices('research_hall', 'นักล่าปริศนา'),
        RESEARCH_HALL_ESCORT_DATA.returnEventTag,
        [...extraRestBadges, ...computeStatBadges(enforcedDelta)],
        true,
        true,
        { hunter: returnEmotion }
      );
    };

    const adelineLine = RESEARCH_HALL_ESCORT_DATA.getAdelineLine(
      Boolean(nextStatsSnapshot.storyFlags?.adeline_quest_done)
    );
    const introBody = RESEARCH_HALL_ESCORT_DATA.getIntroBody(
      choirAddicted,
      transitionPrefix,
      prevExtractions + 1,
      adelineLine
    );

    openResultReading(
      RESEARCH_HALL_ESCORT_DATA.getIntroSpeaker(choirAddicted),
      introBody,
      [
        ...(choirAddicted
          ? [
              {
                text: RESEARCH_HALL_ESCORT_DATA.warnPlot.choiceText,
                action: () =>
                  finishEscortBackToCell(
                    RESEARCH_HALL_ESCORT_DATA.warnPlot.delta,
                    RESEARCH_HALL_ESCORT_DATA.warnPlot.outcomeText,
                    undefined,
                    undefined,
                    RESEARCH_HALL_ESCORT_DATA.warnPlot.toast,
                    '🩸',
                    RESEARCH_HALL_ESCORT_DATA.warnPlot.flagKey
                  ),
              },
            ]
          : []),
        {
          text: RESEARCH_HALL_ESCORT_DATA.comply.getChoiceText(choirAddicted),
          action: () =>
            finishEscortBackToCell(
              RESEARCH_HALL_ESCORT_DATA.comply.getDelta(choirAddicted),
              RESEARCH_HALL_ESCORT_DATA.comply.getOutcomeText(choirAddicted),
              { key: 'bread', amount: 1 },
              { key: 'herb', amount: 1 },
              RESEARCH_HALL_ESCORT_DATA.comply.toast,
              '🍞'
            ),
        },
        {
          text: RESEARCH_HALL_ESCORT_DATA.observe.choiceText,
          action: () =>
            finishEscortBackToCell(
              RESEARCH_HALL_ESCORT_DATA.observe.delta,
              RESEARCH_HALL_ESCORT_DATA.observe.outcomeText,
              undefined,
              undefined,
              RESEARCH_HALL_ESCORT_DATA.observe.toast,
              '👁️',
              RESEARCH_HALL_ESCORT_DATA.observe.flagKey
            ),
        },
        {
          text: RESEARCH_HALL_ESCORT_DATA.steal.choiceText,
          action: () => {
            const needBrainFluid =
              !statsRef.current.storyFlags?.adeline_quest_done &&
              (statsRef.current.inventory.brainFluid || 0) === 0;
            const stolenKey: keyof GameStats['inventory'] = needBrainFluid
              ? 'brainFluid'
              : 'bloodElixir';
            const stolenLabel = needBrainFluid
              ? 'ของเหลวสมองดารา (Brain Fluid)'
              : 'ยาโลหิตปรุงพิเศษ (Blood Elixir)';
            finishEscortBackToCell(
              RESEARCH_HALL_ESCORT_DATA.steal.delta,
              RESEARCH_HALL_ESCORT_DATA.steal.getOutcomeText(stolenLabel),
              { key: stolenKey, amount: 1 },
              { key: 'bloodSedative', amount: 1 },
              RESEARCH_HALL_ESCORT_DATA.steal.getToast(stolenLabel),
              '⚗️'
            );
          },
        },
      ],
      RESEARCH_HALL_ESCORT_DATA.eventTag,
      extraRestBadges,
      true,
      true
    );
  };

  // --- OEDON CHAPEL: Dweller Trust, Gifting, Fugitive Mode, Raid & Adella Inline QTE ---
  const shouldTriggerAdellaAmbush = (s: GameStats): boolean => {
    const isJealousConditionMet =
      s.intimacy >= 55 ||
      s.obsession >= 55 ||
      Boolean(s.storyFlags?.hunter_oath_locked) ||
      s.oathAccepted === 'hunter' ||
      Boolean(s.storyFlags?.hunter_locked_route) ||
      Boolean(s.storyFlags?.arianna_blood_taken) ||
      (s.inventory.ariannaBlood || 0) > 0;
    return (
      isJealousConditionMet &&
      !s.storyFlags?.adella_ambush_triggered &&
      !s.storyFlags?.adella_eliminated &&
      !s.storyFlags?.adella_driven_out &&
      !s.dwellerDeceased
    );
  };

  const openDwellerGiftMenu = () => {
    const cur = statsRef.current;
    if (cur.dwellerDeceased) {
      openResultReading(
        'ผู้บรรยาย',
        DWELLER_GIFT_COPY.deceasedText,
        undefined,
        DWELLER_GIFT_COPY.deceasedTag
      );
      return;
    }
    if (cur.lastDwellerGiftDay === cur.day) {
      showToast(DWELLER_GIFT_COPY.alreadyGiftedToast, '⏳');
      openResultReading(
        DWELLER_GIFT_COPY.speaker,
        DWELLER_GIFT_COPY.alreadyGiftedText,
        undefined,
        DWELLER_GIFT_COPY.alreadyGiftedTag
      );
      return;
    }

    const available = DWELLER_GIFT_CANDIDATES.filter((g) => (cur.inventory[g.key] || 0) > 0);
    const curTrust = cur.chapelTrust ?? 0;

    if (!cur.dwellerDeceased) {
      setActiveCompanion('dweller');
      setDwellerPoseOverride('kneel');
      setDwellerEmotionOverride(undefined);
    }

    if (available.length === 0) {
      openResultReading(
        DWELLER_GIFT_COPY.speaker,
        DWELLER_GIFT_COPY.getEmptyText(curTrust),
        [
          {
            text: 'ปิดหน้าต่าง',
            action: () => closeResultReading(),
          },
        ],
        `🎁 มอบของฝากให้ผู้ดูแลโบสถ์ (Chapel Trust: ${curTrust}/100)`
      );
      return;
    }

    openResultReading(
      DWELLER_GIFT_COPY.speaker,
      DWELLER_GIFT_COPY.getMenuIntroText(curTrust),
      [
        ...available.map((gift) => ({
          text: `🎁 มอบ ${gift.label} (มี ${cur.inventory[gift.key] || 0}) — ความเชื่อใจ +${gift.trustGain}, สติ +${gift.sanityGain}`,
          action: () => {
            const snap = statsRef.current;
            if ((snap.inventory[gift.key] || 0) <= 0) return;
            const prevTrust = snap.chapelTrust ?? 0;
            const nextTrust = Math.min(100, prevTrust + gift.trustGain);
            const actualTrustGain = nextTrust - prevTrust;
            setStats((prev) => ({
              ...prev,
              chapelTrust: Math.min(100, (prev.chapelTrust ?? 0) + gift.trustGain),
              sanity: Math.min(100, prev.sanity + gift.sanityGain),
              lastDwellerGiftDay: prev.day,
              inventory: {
                ...prev.inventory,
                [gift.key]: Math.max(0, (prev.inventory[gift.key] || 0) - 1),
              },
            }));
            audioManager.playSuccessChime();
            triggerFeedbackFX('affection');
            setActiveCompanion('dweller');
            setDwellerPoseOverride('kneel');
            setDwellerEmotionOverride('happy');
            showToast(
              `มอบ${gift.label}ให้ผู้ดูแลโบสถ์! (Chapel Trust ${nextTrust}/100)`,
              '🎁'
            );
            const unlockedHideout = prevTrust < 60 && nextTrust >= 60 && !snap.isFugitiveMode;
            openResultReading(
              'ผู้ดูแลโบสถ์โอเดียน (Oedon Chapel Dweller)',
              `${gift.dwellerLine}\n\nร่างผอมสูงกอด${gift.label}ไว้แนบอกด้วยความซื่อตรงและตื้นตันใจ น้ำเสียงสั่นเครือด้วยความขอบคุณ\n\n(ความเชื่อใจผู้ดูแลโบสถ์: ${prevTrust} → ${nextTrust}/100)${
                unlockedHideout
                  ? '\n\n🔓 ปลดล็อกทางเลือกใหม่: "[ขอแอบซ่อนตัวในโบสถ์โอเดียน ไม่กลับห้องขัง]" (Fugitive Mode) — เสี่ยงสูงมากเพราะศาสนจักรจะตามล่าหนักทุกวัน!'
                  : nextTrust >= 25
                  ? '\n\n(ลุงจะช่วยจัดมุมซ่อนตัวชั่วคราวหลังแท่นบูชาให้ ลดความระแวงศาสนจักรเพิ่มเล็กน้อยเมื่อมานั่งพักที่นี่)'
                  : ''
              }`,
              unlockedHideout
                ? [
                    {
                      text: '🏃 [ขอแอบซ่อนตัวในโบสถ์โอเดียน ไม่กลับห้องขัง] (Fugitive Mode)',
                      action: () => handleEnterFugitiveMode(),
                    },
                    {
                      text: 'ยังก่อน ขอกลับห้องขังตามเดิมในตอนนี้',
                      action: () => closeResultReading(),
                    },
                  ]
                : undefined,
              `🕯️ มอบของฝากสำเร็จ (Chapel Trust: ${nextTrust}/100)`,
              computeStatBadges({
                chapelTrust: actualTrustGain,
                sanity: gift.sanityGain,
              })
            );
          },
        })),
        {
          text: 'เก็บไว้ก่อน ยังไม่มอบในตอนนี้',
          action: () => closeResultReading(),
        },
      ],
      '🎁 มอบของฝากให้ผู้ดูแลโบสถ์ (0 AP · 1/วัน)'
    );
  };

  const handleSurrenderToCell = () => {
    setStats((prev) => ({
      ...prev,
      isFugitiveMode: false,
      churchSuspicion: Math.max(25, Math.min(60, prev.churchSuspicion - 30)),
      isHunterPresent: true,
    }));
    resetOutsideTracking();
    setCurrentLocation('cell');
    setActiveCompanion('hunter');
    setCrowPoseOverride(undefined);
    setIsEscortedOutside(false);
    hunterEscortActiveRef.current = false;
    setCalmPoseLock(true);
    setCurrentPose('conflict');
    audioManager.playHeartbeat();
    ch({ obsession: 6, guardedness: 4 });
    showToast('ยกเลิกสถานะผู้หลบหนี — กลับสู่ห้องขังใต้ดินแล้ว', '🔒');
    openResultReading(
      'นักล่าปริศนา',
      'เมื่อคุณตัดสินใจก้าวออกจากเงาหลังแท่นบูชาและเดินกลับลงบันไดหินสู่ห้องขังใต้ดินเอง นักล่าซึ่งกำลังเตรียมออกตามหาทั่ว Cathedral Ward ชะงักไปชั่วครู่ ก่อนจะกระชากประตูลูกกรงปิดดังสนั่น\n\n"...คิดได้สักทีสินะ กลับลงมาซะ... อย่าทำให้ข้าต้องไปพลิกแผ่นดินหาเจ้าที่โบสถ์นั่นอีก ถ้าอัลเฟรดหรือพวก The Choir เจอเจ้าก่อน ข้าคงช่วยอะไรไม่ได้!"',
      undefined,
      '🔒 ยอมมอบตัวกลับห้องขังใต้ดิน',
      computeStatBadges({ obsession: 6, guardedness: 4, churchSuspicion: -30 })
    );
  };

  const handleEnterFugitiveMode = () => {
    const cur = statsRef.current;
    if (cur.dwellerDeceased || (cur.chapelTrust ?? 0) < 60 || cur.isFugitiveMode) return;
    setActiveCompanion('dweller');
    setDwellerPoseOverride('kneel');
    setDwellerEmotionOverride('worried');
    openResultReading(
      'ผู้ดูแลโบสถ์โอเดียน (Oedon Chapel Dweller)',
      'ชายร่างผอมสูงสั่นสะท้านเล็กน้อยเมื่อได้ยินคำขอของคุณ ทว่าแววตาใต้ผ้าคลุมขาดวิ่นกลับแน่วแน่และจริงใจ\n\n"อ๊ะ... เจ้าไม่อยากกลับไปอยู่ในห้องขังมืดๆ นั่นแล้วเหรอ...? ถ้างั้น... ข้าจะให้เจ้าหลบอยู่หลังแท่นบูชานี่ก็ได้นะ แต่... โบสถ์โอเดียนอยู่ใกล้ Cathedral Ward ของศาสนจักรมากเลย ถ้าพวกนักล่า อัลเฟรด หรือ The Choir ตามรอยมาถึง... ข้าไม่แน่ใจว่าจะกันพวกมันได้นานแค่ไหนนะ..."\n\n⚠️ คำเตือนสถานะ [ผู้หลบหนีของศาสนจักร - Fugitive Mode]:\n• ไม่ต้องกลับไปนอนในห้องขังใต้ดินอีกต่อไป (พักหลังแท่นบูชาแทน)\n• ทุกวันค่า "ความระแวงของศาสนจักร" จะพุ่งสูงขึ้นอย่างรวดเร็ว (+18 ถึง +22 ต่อวัน)\n• หากพุ่งถึง 100 ศาสนจักร, Male Hunter และ Alfred จะบุกค้นโบสถ์โอเดียน ซึ่งอาจทำให้ลุงผู้ดูแลโบสถ์ได้รับอันตรายถึงชีวิต!',
      [
        {
          text: 'ยืนยัน: แอบซ่อนตัวในโบสถ์โอเดียน ไม่กลับห้องขัง (เข้าสู่ Fugitive Mode)',
          action: () => {
            setStats((prev) => ({
              ...prev,
              isFugitiveMode: true,
              churchSuspicion: Math.min(100, prev.churchSuspicion + 10),
              obsession: Math.min(100, prev.obsession + 6),
            }));
            setCurrentLocation('oedon_chapel');
            setIsEscortedOutside(false);
            hunterEscortActiveRef.current = false;
            setActiveCompanion('dweller');
            setDwellerPoseOverride('kneel');
            setDwellerEmotionOverride('worried');
            audioManager.playHeartbeat();
            triggerFeedbackFX('obsession');
            showToast('เข้าสู่สถานะผู้หลบหนีของศาสนจักร (Fugitive Mode)!', '⚠️');
            openResultReading(
              'ผู้ดูแลโบสถ์โอเดียน (Oedon Chapel Dweller)',
              'คุณตัดสินใจละทิ้งห้องขังใต้ดินและหลบซ่อนตัวอยู่หลังแท่นบูชาใต้แสงตะเกียงในโบสถ์โอเดียน... ลุงผู้ดูแลโบสถ์ขยับผ้าคลุมมาช่วยบังมุมมืดให้อย่างเงียบงัน ทว่าเสียงระฆังเตือนภัยไกลๆ ของ Cathedral Ward กลับดังแว่วเข้ามาในความเงียบ\n\n(คุณสามารถเลือกยอมมอบตัวกลับห้องขังได้ตลอดเวลาเมื่อพร้อม)',
              undefined,
              '⚠️ เข้าสู่โหมดผู้หลบหนีของศาสนจักร (Fugitive Mode)',
              computeStatBadges({ churchSuspicion: 10, obsession: 6 })
            );
          },
        },
        {
          text: 'ยกเลิก ยังไม่เสี่ยงหลบหนีในตอนนี้',
          action: () => closeResultReading(),
        },
      ],
      '⚠️ ยืนยันทางเลือกสุดเสี่ยง: Fugitive Sanctuary'
    );
  };

  const triggerFugitiveChapelRaid = () => {
    const cur = statsRef.current;
    const dwellerAlive = !cur.dwellerDeceased;
    setCurrentLocation('oedon_chapel');
    if (dwellerAlive) {
      setActiveCompanion('dweller');
      setDwellerPoseOverride('cower');
      setDwellerEmotionOverride('worried');
      setIsEscortedOutside(false);
    } else {
      setActiveCompanion('hunter');
      setIsEscortedOutside(true);
      setCalmPoseLock(true);
      setCurrentPose('combat');
    }
    audioManager.playHeartbeat();
    triggerFeedbackFX('obsession');

    const canCallHunterBond = cur.intimacy >= 35 || cur.obsession >= 40;
    const canCallCrow = (cur.crowAffinity ?? 0) >= 50 || Boolean(cur.storyFlags?.met_queen_annalise);
    const raidChoices: Array<{ text: string; action: () => void }> = [];

    if (canCallHunterBond) {
      const c = FUGITIVE_CHAPEL_RAID_COPY.callHunter;
      raidChoices.push({
        text: c.choiceText,
        action: () => {
          setStats((prev) => ({
            ...prev,
            isFugitiveMode: false,
            churchSuspicion: 45,
            intimacy: Math.min(100, prev.intimacy + 6),
            obsession: Math.min(100, prev.obsession + 12),
            isHunterPresent: true,
          }));
          setCurrentLocation('cell');
          setCurrentPose('yandere');
          setIsEscortedOutside(false);
          hunterEscortActiveRef.current = false;
          showToast(c.toast, '🛡️');
          openResultReading(c.speaker, c.text, undefined, c.eventTag, computeStatBadges(c.badgeDelta));
        },
      });
    }

    {
      const c = FUGITIVE_CHAPEL_RAID_COPY.surrender;
      raidChoices.push({
        text: c.choiceText,
        action: () => {
          setStats((prev) => ({
            ...prev,
            isFugitiveMode: false,
            churchSuspicion: 55,
            chapelTrust: Math.min(100, (prev.chapelTrust ?? 0) + 10),
            obsession: Math.min(100, prev.obsession + 10),
            intimacy: Math.min(100, prev.intimacy + 4),
            hp: Math.max(1, prev.hp - 12),
            sanity: Math.max(0, prev.sanity - 8),
            isHunterPresent: true,
          }));
          setCurrentLocation('cell');
          setCurrentPose('conflict');
          setIsEscortedOutside(false);
          hunterEscortActiveRef.current = false;
          showToast(c.toast, '🕯️');
          openResultReading(c.speaker, c.text, undefined, c.eventTag, computeStatBadges(c.badgeDelta));
        },
      });
    }

    if (dwellerAlive && (cur.chapelTrust ?? 0) >= 75) {
      const c = FUGITIVE_CHAPEL_RAID_COPY.dwellerSacrifice;
      raidChoices.push({
        text: c.choiceText,
        action: () => {
          setStats((prev) => ({
            ...prev,
            dwellerDeceased: true,
            isFugitiveMode: false,
            churchSuspicion: 75,
            hp: Math.max(1, prev.hp - 25),
            sanity: Math.max(0, prev.sanity - 15),
            isHunterPresent: true,
          }));
          setCurrentLocation('cell');
          setCurrentPose('conflict');
          setIsEscortedOutside(false);
          hunterEscortActiveRef.current = false;
          triggerImpactFX('blood_flash', false);
          showToast(c.toast, '💔');
          openResultReading(c.speaker, c.text, undefined, c.eventTag, computeStatBadges(c.badgeDelta));
        },
      });
    }

    if (canCallCrow) {
      const c = FUGITIVE_CHAPEL_RAID_COPY.callCrow;
      raidChoices.push({
        text: c.choiceText,
        action: () => {
          setStats((prev) => ({
            ...prev,
            isFugitiveMode: false,
            churchSuspicion: 70,
            crowObsession: Math.min(100, (prev.crowObsession ?? 0) + 10),
            obsession: Math.min(100, prev.obsession + 8),
            sanity: Math.max(0, prev.sanity - 10),
            isHunterPresent: true,
          }));
          setCurrentLocation('cell');
          setActiveCompanion('crow');
          setCrowPoseOverride('dash');
          setIsEscortedOutside(false);
          hunterEscortActiveRef.current = false;
          triggerImpactFX('clash', true, 'chikage', 'sawCleaver');
          showToast(c.toast, '🦅');
          openResultReading(c.speaker, c.text, undefined, c.eventTag, computeStatBadges(c.badgeDelta));
        },
      });
    }

    openResultReading(
      'ผู้บรรยาย',
      FUGITIVE_CHAPEL_RAID_COPY.intro(dwellerAlive),
      raidChoices,
      FUGITIVE_CHAPEL_RAID_COPY.eventTag,
      undefined,
      true,
      true
    );
  };

  const triggerAdellaAmbushQTE = () => {
    setCurrentLocation('oedon_chapel');
    setIsEscortedOutside(false);
    setDwellerPoseOverride(undefined);
    setDwellerEmotionOverride(undefined);
    setAriannaPoseOverride(undefined);
    setAriannaEmotionOverride(undefined);
    setActiveCompanion('adella');
    setAdellaPoseOverride('knife');
    setAdellaEmotionOverride('yandere_knife');
    setActiveInlineChapelQTE({
      title: ADELLA_AMBUSH_QTE_CONFIG.title,
      warningSpeaker: statsRef.current.dwellerDeceased
        ? 'Arianna'
        : 'Oedon Chapel Dweller & Arianna',
      warningLine: ADELLA_AMBUSH_QTE_CONFIG.warningLine,
      actionLabel: ADELLA_AMBUSH_QTE_CONFIG.actionLabel,
      durationMs: ADELLA_AMBUSH_QTE_CONFIG.durationMs,
      onResolve: (success: boolean) => {
        setActiveInlineChapelQTE(null);
        const preStats = statsRef.current;

        if (!success) {
          setStats((prev) => ({
            ...prev,
            hp: 0,
            sanity: 0,
            storyFlags: {
              ...(prev.storyFlags || {}),
              adella_ambush_triggered: true,
            },
          }));
          onUnlockCG('adella_badend');
          triggerImpactFX('blood_flash', true);
          audioManager.playHeartbeat();
          setDwellerPoseOverride(undefined);
          setDwellerEmotionOverride(undefined);
          setAdellaPoseOverride(undefined);
          setAdellaEmotionOverride(undefined);
          setActiveSceneCgSrc(ADELLA_AMBUSH_QTE_CONFIG.badEndCgSrc);
          showToast(ADELLA_AMBUSH_OUTCOMES.failToast, '💀');

          openResultReading(
            ADELLA_AMBUSH_OUTCOMES.failSpeaker,
            ADELLA_AMBUSH_OUTCOMES.failText,
            [
              {
                text: ADELLA_AMBUSH_OUTCOMES.failNextChoiceText,
                action: () => {
                  setActiveSceneCgSrc(null);
                  setActiveCompanion('hunter');
                  hunterEscortActiveRef.current = true;
                  setIsEscortedOutside(true);
                  setCalmPoseLock(true);
                  setCurrentPose('yandere');
                  setFourthWallDirectGaze(true);
                  audioManager.playSwordClash();
                  triggerImpactFX('crimson', true);
                  triggerFeedbackFX('obsession');

                  openResultReading(
                    ADELLA_AMBUSH_OUTCOMES.hunterRageSpeaker,
                    ADELLA_AMBUSH_OUTCOMES.hunterRageText,
                    [
                      {
                        text: ADELLA_AMBUSH_OUTCOMES.hunterRageChoiceText,
                        action: () => triggerEnding(31, true),
                      },
                    ],
                    ADELLA_AMBUSH_OUTCOMES.hunterRageEventTag,
                    undefined,
                    true,
                    true
                  );
                },
              },
            ],
            ADELLA_AMBUSH_OUTCOMES.failEventTag,
            computeStatBadges({ hp: -preStats.hp, sanity: -preStats.sanity }),
            true,
            true
          );
          return;
        }

        const dmg = ADELLA_AMBUSH_OUTCOMES.successDmg;
        const sanityLoss = ADELLA_AMBUSH_OUTCOMES.successSanityLoss;
        const nextIntimacy = Math.min(100, preStats.intimacy + 8);
        const nextObsession = Math.min(100, preStats.obsession + 10);
        const isHighBondBreakWithChurch = nextIntimacy >= 75 || nextObsession >= 75;

        setStats((prev) => ({
          ...prev,
          hp: Math.max(1, prev.hp - dmg),
          sanity: Math.max(0, prev.sanity - sanityLoss),
          intimacy: Math.min(100, prev.intimacy + 8),
          obsession: Math.min(100, prev.obsession + 10),
          guardedness: Math.max(0, prev.guardedness - 6),
          ...(isHighBondBreakWithChurch
            ? {
                storyFlags: {
                  ...(prev.storyFlags || {}),
                  adella_ambush_triggered: true,
                  adella_driven_out: true,
                },
              }
            : {}),
        }));
        triggerImpactFX('blood_flash', true);
        setDwellerPoseOverride(undefined);
        setDwellerEmotionOverride(undefined);
        setAdellaPoseOverride(undefined);
        setAdellaEmotionOverride(undefined);
        setActiveCompanion('hunter');
        hunterEscortActiveRef.current = true;
        setIsEscortedOutside(true);
        setCalmPoseLock(true);
        setCurrentPose('combat');
        audioManager.playHeartbeat();

        showToast(ADELLA_AMBUSH_OUTCOMES.successToast, '🩸');

        const resolvePostRescueDecision = () => {
          resetOutsideTracking();
          setIsEscortedOutside(false);
          hunterEscortActiveRef.current = false;
          setActiveCompanion('hunter');
          setCalmPoseLock(true);

          if (isHighBondBreakWithChurch) {
            pendingResearchHallEscortRef.current = false;
            setCurrentLocation('hunter_safehouse');
            setCurrentPose('yandere');
            audioManager.playBell();
            triggerFeedbackFX('obsession');
            setStats((prev) => ({
              ...prev,
              isFugitiveMode: false,
              isHunterPresent: true,
              hunterBetrayedChurch: true,
              adellaAbdomenWound: false,
              churchSuspicion: Math.min(100, prev.churchSuspicion + 15),
              hp: Math.min(prev.maxHp ?? 100, prev.hp + 10),
              sanity: Math.min(100, prev.sanity + 4),
              storyFlags: {
                ...(prev.storyFlags || {}),
                adella_eliminated: true,
              },
            }));
            showToast(ADELLA_AMBUSH_OUTCOMES.betrayChurchToast, '🔥');
            openResultReading(
              ADELLA_AMBUSH_OUTCOMES.hunterRageSpeaker,
              ADELLA_AMBUSH_OUTCOMES.betrayChurchText,
              undefined,
              ADELLA_AMBUSH_OUTCOMES.betrayChurchEventTag,
              computeStatBadges({ churchSuspicion: 15, hp: 10, sanity: 4 }),
              true
            );
          } else {
            setCurrentLocation('cell');
            setCurrentPose('conflict');
            setStats((prev) => ({
              ...prev,
              isFugitiveMode: false,
              isHunterPresent: true,
              adellaAbdomenWound: true,
              storyFlags: {
                ...(prev.storyFlags || {}),
                crow_noticed_adella_wound: false,
              },
            }));
            showToast(ADELLA_AMBUSH_OUTCOMES.returnCellToast, '🩹');
            openResultReading(
              ADELLA_AMBUSH_OUTCOMES.hunterRageSpeaker,
              ADELLA_AMBUSH_OUTCOMES.returnCellText,
              [
                {
                  text: ADELLA_AMBUSH_OUTCOMES.angryChoiceText,
                  action: () => {
                    const resDelta: Partial<GameStats> = { obsession: 2, sanity: -2 };
                    ch(resDelta);
                    openResultReading(
                      'ผู้บรรยาย',
                      ADELLA_AMBUSH_OUTCOMES.angryOutcomeText,
                      undefined,
                      ADELLA_AMBUSH_OUTCOMES.angryEventTag,
                      computeStatBadges(resDelta)
                    );
                  },
                },
                {
                  text: ADELLA_AMBUSH_OUTCOMES.hurtChoiceText,
                  action: () => {
                    const resDelta: Partial<GameStats> = {
                      guardedness: 3,
                      sanity: -3,
                      intimacy: 2,
                    };
                    ch(resDelta);
                    setCurrentPose('conflict');
                    openResultReading(
                      ADELLA_AMBUSH_OUTCOMES.hunterRageSpeaker,
                      ADELLA_AMBUSH_OUTCOMES.hurtOutcomeText,
                      buildHunterDignityChoices(
                        'church_property',
                        ADELLA_AMBUSH_OUTCOMES.hunterRageSpeaker
                      ),
                      ADELLA_AMBUSH_OUTCOMES.hurtEventTag,
                      computeStatBadges(resDelta),
                      false,
                      true,
                      { hunter: 'suspicious' }
                    );
                  },
                },
              ],
              ADELLA_AMBUSH_OUTCOMES.returnCellEventTag,
              undefined,
              false,
              true,
              { hunter: 'cold' }
            );
          }
        };

        openResultReading(
          ADELLA_AMBUSH_OUTCOMES.hunterRageSpeaker,
          ADELLA_AMBUSH_OUTCOMES.getSuccessOutcomeText(isHighBondBreakWithChurch),
          [
            {
              text: ADELLA_AMBUSH_OUTCOMES.successDecisionChoiceText,
              action: resolvePostRescueDecision,
            },
          ],
          ADELLA_AMBUSH_OUTCOMES.successEventTag,
          computeStatBadges({
            hp: -dmg,
            sanity: -sanityLoss,
            intimacy: 8,
            obsession: 10,
            guardedness: -6,
          }),
          true,
          true
        );
      },
    });
  };

  // Sleep Animation handler when sleeping on the straw bed (or behind Oedon Chapel altar in Fugitive Mode)
  const executeSleepTransition = () => {
    const isFugitive = Boolean(statsRef.current.isFugitiveMode);
    const isSafehouse = Boolean(statsRef.current.hunterBetrayedChurch);
    const homeBase: LocationType = isSafehouse ? 'hunter_safehouse' : 'cell';
    const wasOutsideOrWithCrow = isFugitive
      ? currentLocation !== 'oedon_chapel'
      : currentLocation !== homeBase || activeCompanion !== 'hunter';
    resetOutsideTracking();
    pendingCrowHomeRetreatReasonRef.current = null;
    // Fugitive Mode sleeps behind Oedon Chapel altar; Church-betrayal sleeps in Abandoned Hunter's Safehouse; otherwise cell
    setCurrentLocation(isFugitive ? 'oedon_chapel' : homeBase);
    setActiveCompanion('hunter');
    setCrowPoseOverride(undefined);
    setMariaPoseOverride(undefined);
    setMariaEmotionOverride(undefined);
    setDwellerPoseOverride(undefined);
    setDwellerEmotionOverride(undefined);
    setAriannaPoseOverride(undefined);
    setAriannaEmotionOverride(undefined);
    setAdellaPoseOverride(undefined);
    setAdellaEmotionOverride(undefined);
    setIsEscortedOutside(false);
    hunterEscortActiveRef.current = false;
    lowApDismissedForRunRef.current = false;
    setLowApWarningOpen(false);
    setFourthWallDirectGaze(false);
    setIsSleeping(true);

    setTimeout(() => {
      const prev = statsRef.current;
      // Ending #26: Moon Presence / Flora blood pool nightmare when Insight is high & Sanity hits 0
      if ((prev.insight ?? 0) >= 60 && prev.sanity <= 0) {
        setIsSleeping(false);
        setTimeout(() => triggerEnding(26), 0);
        return;
      }
      const nextDay = prev.day + 1;
      if (nextDay > prev.maxDays) {
        setTimeout(() => triggerEnding(resolveDay30EndingId(prev)), 0);
      }
      const bloodMoon = nextDay >= 8 && Math.random() < 0.28;
      const updatedPlots = updateGardenGrowth(nextDay, prev.gardenPlots);

      if (bloodMoon) {
        showToast('พระจันทร์สีเลือดเริ่มส่องแสงสีแดงฉานเหนือยาร์แธม...', '🩸');
      }

      const keyDayCheckpoint =
        nextDay === 5
          ? 'ทางแยกความไว้ใจ (วันที่ 5)'
          : nextDay === 8
          ? 'คืนพระจันทร์สีเลือด (วันที่ 8)'
          : nextDay === 16
          ? 'คำสาบานสูงสุด (วันที่ 16)'
          : null;

      const existingCps = prev.branchCheckpoints || [];
      const cpId = `day_${nextDay}`;
      const nextCheckpoints =
        keyDayCheckpoint && !existingCps.some((c) => c.id === cpId)
          ? [
              ...existingCps,
              {
                id: cpId,
                label: keyDayCheckpoint,
                day: nextDay,
                timePhase: 'รุ่งสาง' as TimePhase,
                routeHint: 'split' as const,
                snapshot: createCheckpointSnapshot({
                  ...prev,
                  day: nextDay,
                  timePhase: 'รุ่งสาง',
                  ap: 10,
                  isBloodMoon: bloodMoon,
                  gardenPlots: updatedPlots,
                }),
              },
            ]
          : existingCps;

      // Straw bed / safehouse cot sleep restores HP +20, eases exhaustion (+6 Sanity), lowers Insight (-8).
      // In Fugitive Mode or Church Manhunt (hunterBetrayedChurch), Church Suspicion surges each day!
      const isFugitive = Boolean(prev.isFugitiveMode);
      const isManhunt = Boolean(prev.hunterBetrayedChurch) && !isFugitive;
      const hpRecovery = Math.min(20, Math.max(0, prev.maxHp - prev.hp));
      const sanityRecovery = Math.min(6, Math.max(0, 100 - prev.sanity));
      const insightDrop = Math.min(8, Math.max(0, prev.insight ?? 2));
      const shelterDiscount = !prev.dwellerDeceased && (prev.chapelTrust ?? 0) >= 80 ? 3 : 0;
      const fugitiveSuspicionDelta = (bloodMoon ? 22 : 18) - shelterDiscount;
      const manhuntSuspicionDelta = bloodMoon ? 12 : 10;
      const suspicionDelta = isFugitive
        ? fugitiveSuspicionDelta
        : isManhunt
        ? manhuntSuspicionDelta
        : -4;
      const suspicionDrop = isFugitive || isManhunt ? 0 : Math.min(4, Math.max(0, prev.churchSuspicion));
      const nextChurchSuspicion = isFugitive
        ? Math.min(100, prev.churchSuspicion + fugitiveSuspicionDelta)
        : isManhunt
        ? Math.min(100, prev.churchSuspicion + manhuntSuspicionDelta)
        : Math.max(0, prev.churchSuspicion - 4);
      const fugitiveRaidPending = isFugitive && nextChurchSuspicion >= 100;

      const restEffectSummary: Partial<GameStats> = {
        hp: hpRecovery > 0 ? hpRecovery : 20,
        sanity: sanityRecovery > 0 ? sanityRecovery : 6,
        insight: insightDrop > 0 ? -insightDrop : 0,
        churchSuspicion: suspicionDelta,
        ...(isFugitive
          ? { obsession: 5, guardedness: 3, alfredFrenzy: 10 }
          : isManhunt
          ? { alfredFrenzy: 6, intimacy: 2 }
          : {}),
      };
      const restBadges = computeStatBadges(restEffectSummary);

      let nextStats: GameStats = {
        ...prev,
        day: nextDay,
        timePhase: 'รุ่งสาง',
        ap: 10,
        hp: Math.min(prev.maxHp, prev.hp + 20),
        sanity: Math.min(100, prev.sanity + 6),
        insight: Math.max(0, (prev.insight ?? 2) - 8),
        churchSuspicion: nextChurchSuspicion,
        ...(isFugitive
          ? {
              obsession: Math.min(100, prev.obsession + 5),
              guardedness: Math.min(100, prev.guardedness + 3),
              alfredFrenzy: Math.min(100, (prev.alfredFrenzy ?? 0) + 10),
            }
          : isManhunt
          ? {
              alfredFrenzy: Math.min(100, (prev.alfredFrenzy ?? 0) + 6),
              intimacy: Math.min(100, prev.intimacy + 2),
            }
          : {}),
        isBloodMoon: bloodMoon,
        isHunterPresent: isFugitive
          ? false
          : isManhunt
          ? true
          : rollHunterCellPresence(prev, 'รุ่งสาง'),
        gardenPlots: updatedPlots,
        branchCheckpoints: nextCheckpoints,
      };

      let climaxTriggered: ClimaxEventData | null = null;
      let researchHallTriggered = false;
      let reconciliationWho: 'hunter' | 'crow' | null = null;
      let deliveredLetter: SecretLetter | null = null;
      let nightVisitEvent: {
        companion: 'hunter' | 'crow';
        speaker: string;
        eventTag: string;
        narrative: string;
        quote: string;
        bonusDelta: Partial<GameStats>;
        isObsessive: boolean;
      } | null = null;
      let randomEventTriggered: any = null;

      // Check climax thresholds
      const climax = checkClimaxThresholds(nextStats);
      if (climax) {
        climaxTriggered = climax;
      } else if (shouldTriggerResearchHallEscort(prev, nextDay)) {
        researchHallTriggered = true;
        nextStats = {
          ...nextStats,
          lastResearchHallDay: nextDay,
          isHunterPresent: true,
        };
      } else if (canAttemptReconciliation('hunter', nextStats)) {
        reconciliationWho = 'hunter';
        nextStats = {
          ...nextStats,
          isHunterPresent: true,
          lastHunterApologyDay: nextDay,
          lastHunterApologyPhase: nextStats.timePhase,
        };
      } else if (canAttemptReconciliation('crow', nextStats)) {
        reconciliationWho = 'crow';
        nextStats = {
          ...nextStats,
          lastCrowApologyDay: nextDay,
          lastCrowApologyPhase: nextStats.timePhase,
        };
      } else {
        const readSet = new Set(nextStats.readLetterIds || []);
        const unreadLetters = getUnlockedLetters(nextStats).filter((l) => !readSet.has(l.id));
        if (unreadLetters.length > 0 && Math.random() < 0.4) {
          deliveredLetter = unreadLetters[0];
          nextStats = {
            ...nextStats,
            readLetterIds: [...(nextStats.readLetterIds || []), deliveredLetter.id],
          };
        } else {
          // Nighttime Sleep Watch / Cloak-Draping Random Event for Male Hunter & Bloody Crow
          const hunterQualified =
            nextStats.intimacy >= 40 || nextStats.obsession >= 45 || nextStats.familiarity >= 55;
          const crowQualified =
            nextStats.crowAffinity >= 40 ||
            (nextStats.crowObsession ?? 0) >= 45 ||
            (nextStats.crowIntimacy ?? 5) >= 40;
          const highIntensity =
            nextStats.obsession >= 65 || (nextStats.crowObsession ?? 0) >= 65;

          if ((hunterQualified || crowQualified) && Math.random() < (highIntensity ? 0.8 : 0.65)) {
            const hunterScore = nextStats.intimacy + nextStats.obsession * 1.1;
            const crowScore =
              (nextStats.crowAffinity || 0) + (nextStats.crowObsession || 0) * 1.1;
            const pickCrow =
              crowQualified && (!hunterQualified || crowScore > hunterScore);

            if (pickCrow) {
              const isObsessive =
                (nextStats.crowObsession ?? 0) >= 50 || nextStats.crowAffinity >= 70;
              const bonusDelta: Partial<GameStats> = isObsessive
                ? { crowIntimacy: 2, crowObsession: 2 }
                : { crowIntimacy: 2, crowAffinity: 2 };
              nextStats = {
                ...nextStats,
                crowIntimacy: Math.min(100, (nextStats.crowIntimacy ?? 5) + (bonusDelta.crowIntimacy || 0)),
                crowObsession: Math.min(100, (nextStats.crowObsession ?? 0) + (bonusDelta.crowObsession || 0)),
                crowAffinity: Math.min(100, nextStats.crowAffinity + (bonusDelta.crowAffinity || 0)),
              };
              nightVisitEvent = {
                companion: 'crow',
                speaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
                eventTag: '🌙 เหตุการณ์ยามหลับใหล: อีกาโลหิตลอบมาห่มผ้าคลุมให้',
                narrative: isObsessive
                  ? 'กลางดึกสงัด แสงจันทร์สีเงินส่องลอดซี่เหล็กกรงขังลงบนเตียงฟาง... อีกาโลหิตแห่งเคนเฮิร์สต์ลอบเปิดสลักหน้าต่างเข้ามาอย่างไร้สุ้มเสียง เขายืนจ้องมองใบหน้ายามหลับสนิทของคุณอยู่เนิ่นนาน ก่อนจะปลดผ้าคลุมกำมะหยี่สีชาดขลิบเงินมาคลุมห่มทับร่างคุณไว้ แล้วโน้มตัวแตะนิ้วสวมถุงมือบนชีพจรที่ลำคอคุณเบาๆ'
                  : 'ในยามค่ำคืนที่ลมหนาวพัดผ่านห้องขังใต้ดิน อีกาโลหิตแอบปรากฏกายเงียบเชียบข้างเตียงฟาง เขามองคุณที่หลับสนิทก่อนจะถอดผ้าคลุมขนอีกาอุ่นๆ มาพาดคลุมไหล่ให้คุณไม่หนาวสั่น แล้วถอยหายไปในเงาจันทร์ก่อนรุ่งสาง',
                quote: isObsessive
                  ? '"ชีพจรของเจ้าเต้นสงบดีเหลือเกิน หมอน้อย... หลับอยู่ใต้ผ้าคลุมของเคนเฮิร์สต์เสียเถอะ ข้าแค่อยากแน่ใจว่าไม่มีสิ่งใดในยาร์แธมกล้าลักพาเจ้าไปจากสายตาข้าในยามวิกาล"'
                  : '"คืนนี้อากาศหนาวนัก... อย่าปล่อยให้เลือดของเจ้าเย็นเฉียบไปเสียก่อนล่ะ รุ่งสางเมื่อไหร่ค่อยตื่นขึ้นมาพบข้า"',
                bonusDelta,
                isObsessive,
              };
            } else {
              const isObsessive = nextStats.obsession >= 55 || nextStats.yandereActive;
              const bonusDelta: Partial<GameStats> = isObsessive
                ? { intimacy: 2, obsession: 2 }
                : { intimacy: 2, familiarity: 2 };
              nextStats = {
                ...nextStats,
                intimacy: Math.min(100, nextStats.intimacy + (bonusDelta.intimacy || 0)),
                obsession: Math.min(100, nextStats.obsession + (bonusDelta.obsession || 0)),
                familiarity: Math.min(100, nextStats.familiarity + (bonusDelta.familiarity || 0)),
              };
              const isSafehouseNight = Boolean(nextStats.hunterBetrayedChurch);
              nightVisitEvent = {
                companion: 'hunter',
                speaker: 'นักล่าปริศนา',
                eventTag: isSafehouseNight
                  ? '🌙 ยามค่ำในโรงฝึก: นักล่าเฝ้าหน้าประตูทั้งคืน'
                  : isObsessive
                  ? '🌙 เหตุการณ์ยามหลับใหล: นักล่าแอบเฝ้าข้างเตียงฟางทั้งคืน'
                  : '🌙 เหตุการณ์ยามหลับใหล: นักล่าแอบห่มผ้าคลุมให้บนเตียงฟาง',
                narrative: isSafehouseNight
                  ? 'กลางดึกสงัดในโรงฝึกนักล่าร้าง ขณะที่คุณหลับสนิทอยู่ข้างเตาผิงอุ่น Male Hunter เติมฟืนลงเตาอย่างเงียบเชียบและปลดเสื้อโค้ทสีดำมาห่มคลุมไหล่ให้คุณ ก่อนจะถือซอว์คลีฟเวอร์กลับไปนั่งเฝ้าอยู่หน้าประตูไม้เพื่อสกัดหน่วยไล่ล่าศาสนจักรจนถึงรุ่งสาง'
                  : isObsessive
                  ? 'ท่ามกลางความมืดของคืนยาร์แธม ขณะที่คุณหลับสนิทอยู่บนเตียงฟาง เสียงฝีเท้าหนักแน่นของนักล่าหยุดลงข้างฟูกฟางอย่างแผ่วเบา เขายืนก้มมองคุณอยู่นานโดยไม่ยอมขยับไปไหน ก่อนจะปลดเสื้อโค้ทนักล่าสีดำมาห่มคลุมร่างคุณจนมิดและปัดปอยผมออกจากแก้มอย่างถนอมทว่าแนบแน่น'
                  : 'ยามดึกที่พื้นหินใต้ดินชื้นเย็น นักล่าเดินเข้ามาตรวจตราและหยุดลงข้างเตียงฟางของคุณ เมื่อเห็นคุณขดตัวเพราะไอหนาว เขาถอนหายใจเบาๆ แล้วถอดผ้าคลุมไหล่สีเข้มของตนมาห่มทับให้คุณอย่างเงียบเชียบ ก่อนจะนั่งพิงกำแพงเฝ้าจนถึงรุ่งสาง',
                quote: isSafehouseNight
                  ? '"หลับให้สบายเถอะ หมอ... คืนนี้ไม่มีกรงขังและไม่มีพวก The Choir หน้าไหนเข้ามาแตะต้องเจ้าได้ ข้าจะเฝ้าหน้าประตูนี้ไว้ให้เจ้าเอง"'
                  : isObsessive
                  ? '"หลับไปเถอะ... เจ้าหมอของข้า ต่อให้ข้างนอกนั่นจะคลั่งสักแค่ไหน ข้าจะเฝ้าข้างเตียงฟางตรงนี้ ไม่ยอมให้ใครเข้ามาแตะต้องเจ้าได้แม้แต่ปลายนิ้ว"'
                  : '"...ห้องขังชื้นขนาดนี้ยังหลับสนิทอีกนะ ห่มผ้าคลุมของข้าไว้เสีย จะได้ไม่ล้มป่วยไปก่อนรุ่งเช้า"',
                bonusDelta,
                isObsessive,
              };
            }
          } else if (Math.random() < 0.45) {
            randomEventTriggered = getRandomProceduralEvent(nextStats);
          }
        }
      }

      // Ensure Male Hunter is visibly present when a Hunter night visit or Hunter random event triggers
      if (
        nightVisitEvent?.companion === 'hunter' ||
        Boolean(randomEventTriggered?.speaker?.includes('นักล่า'))
      ) {
        nextStats = {
          ...nextStats,
          isHunterPresent: true,
        };
      }

      // 1) Resolve pending errand request from yesterday
      let errandDeliveryNote = '';
      if (
        nextStats.pendingErrandRequest &&
        nextDay > nextStats.pendingErrandRequest.requestedDay
      ) {
        const req = nextStats.pendingErrandRequest;
        const reqItemMeta = IT_DATA[req.itemKey];
        const reqName = reqItemMeta?.name || req.itemKey;
        const fromLabel =
          req.from === 'crow' ? 'อีกาโลหิตแห่งเคนเฮิร์สต์' : 'นักล่าปริศนา';
        const amount =
          req.trustLevel === 'high'
            ? 2
            : req.trustLevel === 'mid'
            ? 1
            : Math.random() < 0.55
            ? 1
            : 0;

        if (amount > 0) {
          // Chance to slip in a rare bonus crafting ingredient based on trust/bond level
          const bonusChance =
            req.trustLevel === 'high' ? 0.55 : req.trustLevel === 'mid' ? 0.35 : 0.15;
          const bonusPool: Array<keyof GameStats['inventory']> =
            req.trustLevel === 'high'
              ? ['boneMarrowAsh', 'nightbloomPetals', 'thickBeastBlood', 'salineTincture']
              : req.trustLevel === 'mid'
              ? ['salineTincture', 'thickBeastBlood', 'nightbloomPetals']
              : ['salineTincture'];
          const bonusKey =
            Math.random() < bonusChance
              ? bonusPool[Math.floor(Math.random() * bonusPool.length)]
              : null;

          const baseNextInv = {
            ...nextStats.inventory,
            [req.itemKey]: (nextStats.inventory[req.itemKey] || 0) + amount,
            ...(bonusKey
              ? { [bonusKey]: (nextStats.inventory[bonusKey] || 0) + 1 }
              : {}),
          };
          const salineBottlesAdded =
            (req.itemKey === 'salineTincture' ? amount : 0) +
            (bonusKey === 'salineTincture' ? 1 : 0);
          const nextSalineCharges =
            salineBottlesAdded > 0
              ? getSalineCharges(nextStats) + salineBottlesAdded * SALINE_CHARGES_PER_BOTTLE
              : nextStats.salineCharges;
          if (salineBottlesAdded > 0 && typeof nextSalineCharges === 'number') {
            baseNextInv.salineTincture = getSalineBottleCount(nextSalineCharges);
          }

          nextStats = {
            ...nextStats,
            pendingErrandRequest: null,
            ...(typeof nextSalineCharges === 'number' ? { salineCharges: nextSalineCharges } : {}),
            inventory: baseNextInv,
          };
          const bonusLine =
            req.from === 'crow'
              ? amount >= 2
                ? '"ข้าเห็นเจ้าเอ่ยขอ... เลยสั่งให้หยิบเผื่อมาเป็นพิเศษ อย่าได้หลงคิดว่าข้าตามใจผู้ใดง่ายๆ เช่นนี้เล่า หมอน้อย"'
                : '"...ของที่เจ้าฝากหา วางอยู่ข้างหน้าต่างแล้ว จงใช้ให้คุ้มค่า"'
              : amount >= 2
              ? '"...เห็นเจ้าขอไว้ ข้าเลยหยิบเผื่อมาให้อีกส่วน ไม่ได้ใส่ใจอะไรหรอก แค่ไม่อยากให้เจ้าอดตายคากรง"'
              : '"...เอ้า ของที่เจ้าฝากหา ข้าวางไว้ตรงมุมห้องขังแล้ว"';
          const bonusItemName = bonusKey ? IT_DATA[bonusKey as keyof typeof IT_DATA]?.name || bonusKey : null;
          const bonusItemNote = bonusKey && bonusItemName
            ? `\n🎁 [ของแถมหายาก] เขาแอบหยิบ "${bonusItemName}" x1 ติดมือมาฝากเพิ่มอีกด้วย!`
            : '';
          errandDeliveryNote = `\n\n📦 [ของฝากตามคำขอ] ${fromLabel}นำ "${reqName}" x${amount} มาส่งให้ตามที่ฝากหาเมื่อวาน${bonusItemNote}\n${bonusLine}`;
          showToast(
            bonusItemName
              ? `ได้รับ: ${reqName} x${amount} + แถม ${bonusItemName.split(' (')[0]} x1`
              : `ได้รับของที่ฝากหา: ${reqName} x${amount}`,
            '📦',
            req.itemKey
          );
        } else {
          nextStats = {
            ...nextStats,
            pendingErrandRequest: null,
          };
          const failLine =
            req.from === 'crow'
              ? '"...คืนนี้ทหารศาสนจักรตรวจตราเข้มงวดเกินไป ของที่เจ้าฝากหาไว้คราวหน้าก็แล้วกัน"'
              : '"...พวกศาสนจักรเดินกันพลุกพล่าน ข้าเลยไม่เสี่ยงแวะหยิบของที่เจ้าขอมาให้ วันหลังค่อยว่ากัน"';
          errandDeliveryNote = `\n\n📦 [ของฝากตามคำขอ] ${fromLabel}ไม่สามารถนำ "${reqName}" กลับมาให้ได้ในครั้งนี้ (ความไว้ใจยังน้อย)\n${failLine}`;
        }
      }

      // 2) Morning hunt return gift from Male Hunter (once per day when present)
      let huntGiftNote = '';
      if (
        !errandDeliveryNote &&
        !climaxTriggered &&
        nextStats.isHunterPresent &&
        nextStats.lastHuntGiftDayHunter !== nextDay &&
        Math.random() < 0.72
      ) {
        const isOpenHeart = nextStats.intimacy >= 45;
        const giftKey: keyof GameStats['inventory'] = isOpenHeart
          ? Math.random() < 0.5
            ? 'coldbloodFlowerbud'
            : 'tearStone'
          : Math.random() < 0.5
          ? 'bread'
          : 'basicBandage';
        const giftName = IT_DATA[giftKey]?.name || giftKey;
        const giftQuote = isOpenHeart
          ? giftKey === 'coldbloodFlowerbud'
            ? '"...มันขึ้นอยู่ข้างหินในความฝัน ข้าไม่ได้ตั้งใจเด็ดมาฝากหรอก แค่เห็นแล้วนึกถึงดอกไม้ในห้องขังเจ้า เลยเก็บติดมือมา"'
            : '"...เก็บไว้ซะ เห็นมันส่องแสงแปลกๆ ตอนข้ากลับจากล่า ถ้าทิ้งไว้ก็คงเสียเปล่า... อย่ามองข้าแบบนั้น"'
          : giftKey === 'bread'
          ? '"...เอ้า เศษขนมปังจากรอบลาดตระเวน กินซะ ข้าไม่อยากให้เจ้าล้มตายจนไม่มีคนเฝ้าแผล"'
          : '"...ผ้าพันแผลสะอาด เก็บไว้ใช้เองบ้างเถอะ อย่าเอาแต่ทำแผลให้ข้าจนหมด"';
        nextStats = {
          ...nextStats,
          lastHuntGiftDayHunter: nextDay,
          inventory: {
            ...nextStats.inventory,
            [giftKey]: (nextStats.inventory[giftKey] || 0) + 1,
          },
        };
        huntGiftNote = `\n\n🎁 [ของฝากหลังออกล่า] นักล่าปริศนาหิ้ว "${giftName}" x1 มาวางไว้ให้บนโต๊ะหิน\n${giftQuote}`;
        showToast(`ของฝากจากนักล่า: ${giftName} x1`, '🎁', giftKey);
      }

      // Auto-save to localStorage (skip when advancing past maxDays into ending screen)
      let savedCodeStr = '';
      if (nextDay <= prev.maxDays && !activeEpilogue) {
        const autoSaveReason = keyDayCheckpoint
          ? `ก่อนจุดเปลี่ยน: ${keyDayCheckpoint}`
          : bloodMoon
          ? `คืนพระจันทร์สีเลือด (วันที่ ${nextDay})`
          : undefined;
        savedCodeStr = saveGameToLocalStorage(
          nextStats,
          endings,
          'cell',
          nightVisitEvent ? nightVisitEvent.companion : 'hunter',
          autoSaveReason
        );
      }

      setStats(nextStats);
      setDialogueLog([]);
      setIsSleeping(false);

      showToast(
        savedCodeStr
          ? wasOutsideOrWithCrow
            ? `ลอบกลับเข้าห้องขังนอนพักบนเตียงฟาง (HP +20, เซฟ: ${savedCodeStr})`
            : `✦ พักผ่อนบนเตียงฟางถึงรุ่งเช้า (HP +20 · Save Code: ${savedCodeStr})`
          : '✦ รุ่งอรุณสุดท้ายมาถึงแล้ว...',
        '🛏️'
      );

      // >= 90 Clingy Stalker Exception for Bloody Crow: visits home base ONLY when Male Hunter is out patrolling and AP >= 1
      if (
        !climaxTriggered &&
        !researchHallTriggered &&
        !nightVisitEvent &&
        canCrowAppearAtHomeBase(nextStats) &&
        !isHunterStalkerLocked(nextStats)
      ) {
        setActiveCompanion('crow');
        setCrowPoseOverride('unmasked');
      }

      const day3UnlockNote = nextDay === 3 ? DAY_3_UNLOCK_NARRATIVE : '';
      if (nextDay === 3) {
        showToast(DAY_3_UNLOCK_TOAST, '🔓');
      }
      const dawnBonusNote = `${errandDeliveryNote}${huntGiftNote}${day3UnlockNote}`;
      if (fugitiveRaidPending) {
        pendingResearchHallEscortRef.current = false;
        triggerFugitiveChapelRaid();
      } else if (climaxTriggered) {
        pendingResearchHallEscortRef.current = false;
        triggerClimaxPrompt(climaxTriggered, nextStats);
      } else if (reconciliationWho) {
        pendingResearchHallEscortRef.current = false;
        const morningPrefix = wasOutsideOrWithCrow
          ? isManhunt
            ? `คุณรีบลอบกลับเข้าโรงฝึกนักล่าร้างและตื่นขึ้นในเช้าวันที่ ${nextDay} (HP +20, สติ +6)...\n\n`
            : `คุณรีบลอบกลับเข้าห้องขังใต้ดินและตื่นขึ้นในเช้าวันที่ ${nextDay} (HP +20, สติ +6)...\n\n`
          : `เมื่อแสงรุ่งสางของวันที่ ${nextDay} สาดส่องลงมา (HP +20, สติ +6)...\n\n`;
        triggerReconciliationScene(
          reconciliationWho,
          `${morningPrefix}${dawnBonusNote ? `${dawnBonusNote.trimStart()}\n\n` : ''}`,
          nextStats
        );
      } else if (deliveredLetter) {
        const letter = deliveredLetter as SecretLetter;
        const isCrow = letter.sender === 'crow';
        const isChurch = letter.sender === 'church';
        openResultReading(
          isCrow
            ? 'อีกาโลหิตแห่งเคนเฮิร์สต์ (สาส์นลับ)'
            : isChurch
            ? 'เอกสารลับ (ห้องขังใต้ดิน)'
            : 'นักล่าปริศนา (เศษกระดาษลับ)',
          `${
            wasOutsideOrWithCrow
              ? 'เมื่อคุณลอบกลับเข้ามาพักผ่อนบนเตียงฟางในห้องขังใต้ดินก่อนรุ่งสาง...\n\n'
              : ''
          }${letter.deliveryNote}\n\n「${letter.title}」\n"${letter.body}"${
            letter.signature.trim() ? `\n\n${letter.signature}` : ''
          }\n\n(การนอนหลับช่วยฟื้นฟูพลังชีวิต +20 HP, คลายความเหนื่อยล้า +6 สติ และลดความระแวง -4)${dawnBonusNote}`,
          undefined,
          isCrow
            ? '🦅 อีกาคาบสาส์นมาที่หน้าต่าง'
            : isChurch
            ? '📜 พบเอกสารลับสอดใต้ประตู'
            : '📜 พบเศษกระดาษสอดใต้กรงขัง',
          restBadges
        );
      } else if (nightVisitEvent) {
        setActiveCompanion(nightVisitEvent.companion);
        if (nightVisitEvent.companion === 'crow') {
          setCrowPoseOverride(nextStats.crowAffinity >= 75 ? 'unmasked' : 'arrogant');
        } else {
          setCurrentPose(nightVisitEvent.isObsessive ? 'yandere' : 'soft');
        }
        triggerFeedbackFX(nightVisitEvent.isObsessive ? 'obsession' : 'affection');
        const allBadges = [...restBadges, ...computeStatBadges(nightVisitEvent.bonusDelta)];
        openResultReading(
          nightVisitEvent.speaker,
          `${
            wasOutsideOrWithCrow
              ? isManhunt
                ? 'คุณรีบลอบกลับเข้าสู่โรงฝึกนักล่าร้างและเอนกายข้างเตาผิงก่อนฟ้าสาง...\n\n'
                : 'คุณรีบลอบกลับเข้าสู่ห้องขังใต้ดินและเอนกายลงบนเตียงฟางก่อนฟ้าสาง...\n\n'
              : ''
          }${nightVisitEvent.narrative}\n\n${nightVisitEvent.quote}\n\n(เมื่อลืมตาตื่นในเช้าวันที่ ${nextDay} พลังชีวิตและเรี่ยวแรงของคุณฟื้นคืนกลับมา: HP +20, สติ +6${isManhunt ? `, ระแวงศาสนจักร +${manhuntSuspicionDelta}` : ', ความระแวง -4'})${dawnBonusNote}`,
          undefined,
          nightVisitEvent.eventTag,
          allBadges,
          nightVisitEvent.isObsessive
        );
      } else if (randomEventTriggered) {
        if (randomEventTriggered.statChanges) {
          ch(randomEventTriggered.statChanges);
        }
        const badges = [
          ...restBadges,
          ...computeStatBadges(randomEventTriggered.statChanges),
        ];
        openResultReading(
          randomEventTriggered.speaker,
          `${
            wasOutsideOrWithCrow
              ? isManhunt
                ? 'คุณรีบลอบกลับเข้าสู่โรงฝึกนักล่าร้างก่อนที่หน่วยไล่ล่าของศาสนจักรจะตามรอยทัน จากนั้นจึงเอนตัวพักข้างเตาผิง...\n\n'
                : 'คุณรีบลอบปีนบันไดหินกลับเข้าสู่ห้องขังใต้ดินก่อนที่ทหารยามศาสนจักรจะมาตรวจพบ จากนั้นจึงเอนตัวหลับตาลงบนเตียงฟาง...\n\n'
              : ''
          }${randomEventTriggered.narrative}${
            randomEventTriggered.hunterQuote ? `\n\n${randomEventTriggered.hunterQuote}` : ''
          }${dawnBonusNote}`,
          undefined,
          randomEventTriggered.tag,
          badges
        );
      } else {
        if (researchHallTriggered) {
          pendingResearchHallEscortRef.current = true;
        }
        const duelMorningWhisper =
          nextStats.secretDuelWounded && nextDay > (nextStats.secretDuelWoundedDay ?? 0)
            ? '\n\nกลิ่นโลหิตสดและดินปืนจางๆ ลอยปนมากับลมหนาวรุ่งสาง... แปลกนัก ทั้งที่เมื่อคืนไม่มีเสียงคำรามของอสูรในตรอกใกล้เคียง'
            : '';
        const fugitiveMorningNote = isFugitive
          ? `\n\n⚠️ [ผู้หลบหนีของศาสนจักร] คุณพักหลบอยู่หลังแท่นบูชาในโบสถ์โอเดียนแทนห้องขังใต้ดิน เสียงฝีเท้าของนักล่า, อัลเฟรด และกลุ่ม The Choir ดังถี่ขึ้นทั่ว Cathedral Ward (ระแวงศาสนจักร +${fugitiveSuspicionDelta}, ความคลั่งอัลเฟรด +10, Hunter หมกมุ่น +5)`
          : isManhunt
          ? `\n\n🔥 [การไล่ล่าของศาสนจักร] อัลเฟรดและนักล่าแห่งศาสนจักรกำลังแกะรอยคุณทั้งสองทั่วเมือง (ยกเลิกการเจาะเลือดหอวิจัย · ระแวงศาสนจักร +${manhuntSuspicionDelta}, ความคลั่งอัลเฟรด +6)`
          : '';
        openResultReading(
          'ผู้บรรยาย',
          (isFugitive
            ? `คุณเอนกายหลบภัยอยู่หลังแท่นบูชาใต้แสงตะเกียงในโบสถ์โอเดียนจนถึงเช้าวันที่ ${nextDay} (HP +20, สติ +6, Insight ${insightDrop > 0 ? `-${insightDrop}` : 'สงบ'}) พร้อมแต้มการกระทำ AP เต็มเปี่ยม (10/10) [เซฟอัตโนมัติ: ${savedCodeStr}]${fugitiveMorningNote}`
            : isManhunt
            ? `คุณพักผ่อนบนเตียงข้างเตาผิงอุ่นในโรงฝึกนักล่าร้างจนถึงเช้าวันที่ ${nextDay} โดยมี Male Hunter คอยเฝ้าระวังอยู่หน้าประตูไม้ตลอดคืน (HP +20, สติ +6, Insight ${insightDrop > 0 ? `-${insightDrop}` : 'สงบ'}) พร้อมแต้มการกระทำ AP เต็มเปี่ยม (10/10) [เซฟอัตโนมัติ: ${savedCodeStr}]${fugitiveMorningNote}`
            : wasOutsideOrWithCrow
            ? `คุณรีบลอบกลับเข้าสู่ห้องขังใต้ดินและเอนกายนอนบนเตียงฟางอย่างเงียบเชียบก่อนรุ่งสาง... เมื่อตื่นขึ้นในเช้าวันที่ ${nextDay} บาดแผลและเสียงกระซิบในหัวบรรเทาลง (HP +20, สติ +6, Insight (การหยั่งรู้) ${insightDrop > 0 ? `-${insightDrop}` : 'สงบ'}, ความระแวง ${suspicionDrop > 0 ? `-${suspicionDrop}` : 'ลดลง'}) พร้อมแต้มการกระทำ AP เต็มเปี่ยม (10/10) [เซฟอัตโนมัติ: ${savedCodeStr}]`
            : `คุณเอนกายหลับตาพักผ่อนบนเตียงฟางอย่างเงียบสงบ... เมื่อลืมตาตื่นขึ้นในเช้าวันที่ ${nextDay} แสงอรุณรุ่งสางสาดส่องผ่านซี่กรงเหล็ก พลังชีวิตฟื้นฟู (+20 HP) สติและเสียงกระซิบสงบลง (${insightDrop > 0 ? `Insight -${insightDrop}, ` : ''}ความระแวง -4) พร้อมแต้ม AP เต็มเปี่ยม (10/10) [เซฟอัตโนมัติ: ${savedCodeStr}]`) +
            duelMorningWhisper +
            dawnBonusNote,
          undefined,
          isFugitive
            ? '🕯️ พักซ่อนตัวในโบสถ์โอเดียนถึงเช้าวันใหม่'
            : isManhunt
            ? '🔥 พักผ่อนข้างเตาผิงในโรงฝึกนักล่าร้าง'
            : '🛏️ พักผ่อนบนเตียงฟางถึงเช้าวันใหม่',
          restBadges
        );
      }
    }, 1300);
  };

  const handleRestTimePhase = () => {
    if (isDialogueLocked()) {
      showToast('กรุณาอ่านบทสนทนาและเลือกคำตอบให้จบก่อนเปลี่ยนช่วงเวลา', '⏳');
      return;
    }
    audioManager.playClick();
    const isFugitive = Boolean(stats.isFugitiveMode);
    const isManhunt = Boolean(stats.hunterBetrayedChurch) && !isFugitive;
    const homeBase: LocationType = isManhunt ? 'hunter_safehouse' : 'cell';
    const wasOutsideOrWithCrow = isFugitive
      ? currentLocation !== 'oedon_chapel'
      : currentLocation !== homeBase || activeCompanion !== 'hunter';
    resetOutsideTracking();
    setCurrentLocation(isFugitive ? 'oedon_chapel' : homeBase);
    setActiveCompanion('hunter');
    setCrowPoseOverride(undefined);
    setAriannaPoseOverride(undefined);
    setAriannaEmotionOverride(undefined);
    setAdellaPoseOverride(undefined);
    setAdellaEmotionOverride(undefined);
    setIsEscortedOutside(false);
    hunterEscortActiveRef.current = false;
    lowApDismissedForRunRef.current = false;
    setLowApWarningOpen(false);
    setFourthWallDirectGaze(false);

    let nextStats = advanceTimePhase(stats);
    if (isFugitive) {
      const nextSusp = Math.min(100, nextStats.churchSuspicion + (nextStats.day > stats.day ? 18 : 6));
      nextStats = {
        ...nextStats,
        churchSuspicion: nextSusp,
        isHunterPresent: false,
      };
    } else if (isManhunt) {
      const nextSusp = Math.min(100, nextStats.churchSuspicion + (nextStats.day > stats.day ? 10 : 3));
      nextStats = {
        ...nextStats,
        churchSuspicion: nextSusp,
        alfredFrenzy: Math.min(100, (nextStats.alfredFrenzy ?? 0) + (nextStats.day > stats.day ? 6 : 2)),
        isHunterPresent: true,
      };
    }
    const nextPhaseName = nextStats.timePhase;
    const climaxTriggered = checkClimaxThresholds(nextStats);
    const researchHallTriggered =
      !climaxTriggered &&
      nextStats.day > stats.day &&
      shouldTriggerResearchHallEscort(stats, nextStats.day);
    if (researchHallTriggered) {
      nextStats = {
        ...nextStats,
        lastResearchHallDay: nextStats.day,
        isHunterPresent: true,
      };
    }
    const reconciliationWho: 'hunter' | 'crow' | null =
      climaxTriggered || researchHallTriggered
        ? null
        : canAttemptReconciliation('hunter', nextStats)
        ? 'hunter'
        : canAttemptReconciliation('crow', nextStats)
        ? 'crow'
        : null;
    if (reconciliationWho === 'hunter') {
      nextStats = {
        ...nextStats,
        isHunterPresent: true,
        lastHunterApologyDay: nextStats.day,
        lastHunterApologyPhase: nextStats.timePhase,
      };
    } else if (reconciliationWho === 'crow') {
      nextStats = {
        ...nextStats,
        lastCrowApologyDay: nextStats.day,
        lastCrowApologyPhase: nextStats.timePhase,
      };
    }

    const secretEventTriggered =
      climaxTriggered || researchHallTriggered || reconciliationWho
        ? null
        : findPendingSecretEvent(nextStats);

    // Organic secret letter delivery during rest/phase advance
    let deliveredLetter: SecretLetter | null = null;
    if (!climaxTriggered && !researchHallTriggered && !reconciliationWho && !secretEventTriggered) {
      const readSet = new Set(nextStats.readLetterIds || []);
      const unreadLetters = getUnlockedLetters(nextStats).filter((l) => !readSet.has(l.id));
      if (unreadLetters.length > 0 && Math.random() < 0.5) {
        deliveredLetter = unreadLetters[0];
        nextStats = {
          ...nextStats,
          readLetterIds: [...(nextStats.readLetterIds || []), deliveredLetter.id],
        };
      }
    }

    const randomEventTriggered =
      !climaxTriggered &&
      !researchHallTriggered &&
      !reconciliationWho &&
      !secretEventTriggered &&
      !deliveredLetter &&
      Math.random() < 0.3
        ? getRandomProceduralEvent(nextStats)
        : null;

    if (randomEventTriggered?.speaker?.includes('นักล่า')) {
      nextStats = {
        ...nextStats,
        isHunterPresent: true,
      };
    }

    setStats(nextStats);

    if (wasOutsideOrWithCrow) {
      showToast(
        isManhunt
          ? 'ลอบกลับเข้าโรงฝึกนักล่าร้างเพื่อพักผ่อนและเลื่อนช่วงเวลา'
          : 'ลอบกลับเข้าห้องขังใต้ดินเพื่อพักผ่อนและเลื่อนช่วงเวลา',
        isManhunt ? '🔥' : '🕯️'
      );
    }

    if (climaxTriggered) {
      pendingResearchHallEscortRef.current = false;
      triggerClimaxPrompt(climaxTriggered, nextStats);
    } else if (researchHallTriggered) {
      pendingResearchHallEscortRef.current = true;
      openResultReading(
        'ผู้บรรยาย',
        wasOutsideOrWithCrow
          ? `คุณรีบลอบกลับเข้าสู่ห้องขังใต้ดินเพื่อไม่ให้พวกศาสนจักรจับได้ ก่อนจะพักผ่อนจนตื่นขึ้นในเช้าวันที่ ${nextStats.day} (${nextPhaseName})`
          : `คุณนั่งพักผ่อนสงบจิตใจในห้องขังใต้ดิน จนลืมตาตื่นขึ้นในเช้าวันที่ ${nextStats.day} (${nextPhaseName})...`
      );
    } else if (reconciliationWho) {
      triggerReconciliationScene(reconciliationWho, '', nextStats);
    } else if (secretEventTriggered) {
      triggerSecretMilestoneEvent(secretEventTriggered);
    } else if (deliveredLetter) {
      const isCrow = deliveredLetter.sender === 'crow';
      const isChurch = deliveredLetter.sender === 'church';
      openResultReading(
        isCrow
          ? 'อีกาโลหิตแห่งเคนเฮิร์สต์ (สาส์นลับ)'
          : isChurch
          ? 'เอกสารลับ (ห้องขังใต้ดิน)'
          : 'นักล่าปริศนา (เศษกระดาษลับ)',
        `${
          wasOutsideOrWithCrow
            ? isManhunt
              ? 'คุณรีบลอบกลับเข้าสู่โรงฝึกนักล่าร้างก่อนที่หน่วยลาดตระเวนจะเดินผ่าน และสังเกตเห็นบางอย่างผิดปกติ...\n\n'
              : 'คุณรีบลอบกลับลงมายังห้องขังใต้ดินก่อนเวรยามจะเดินผ่าน และสังเกตเห็นบางอย่างผิดปกติ...\n\n'
            : ''
        }${deliveredLetter.deliveryNote}\n\n「${deliveredLetter.title}」\n"${deliveredLetter.body}"${
          deliveredLetter.signature.trim() ? `\n\n${deliveredLetter.signature}` : ''
        }`,
        undefined,
        isCrow
          ? '🦅 อีกาคาบสาส์นมาที่หน้าต่าง'
          : isChurch
          ? '📜 พบเอกสารลับสอดใต้ประตู'
          : isManhunt
          ? '📜 พบเศษกระดาษใต้ประตูโรงฝึก'
          : '📜 พบเศษกระดาษสอดใต้กรงขัง'
      );
    } else if (randomEventTriggered) {
      if (randomEventTriggered.statChanges) {
        ch(randomEventTriggered.statChanges);
      }
      const badges = computeStatBadges(randomEventTriggered.statChanges);
      openResultReading(
        randomEventTriggered.speaker,
        `${
          wasOutsideOrWithCrow
            ? isManhunt
              ? 'คุณรีบลอบกลับเข้าสู่โรงฝึกนักล่าร้างก่อนหน่วยไล่ล่าของศาสนจักรจะตามรอยทัน...\n\n'
              : 'คุณรีบลอบกลับลงมายังห้องขังใต้ดินก่อนเวรยามศาสนจักรจะเดินผ่านมาพบ...\n\n'
            : ''
        }${randomEventTriggered.narrative}${
          randomEventTriggered.hunterQuote ? `\n\n${randomEventTriggered.hunterQuote}` : ''
        }`,
        undefined,
        randomEventTriggered.tag,
        badges
      );
    } else {
      openResultReading(
        'ผู้บรรยาย',
        isManhunt
          ? wasOutsideOrWithCrow
            ? `คุณลอบกลับเข้าสู่โรงฝึกนักล่าร้างอย่างเงียบเชียบ ก่อนนั่งพักผ่อนข้างเตาผิงจนเวลาเคลื่อนผ่านเข้าสู่ช่วง "${nextPhaseName}"`
            : `คุณนั่งพักผ่อนสงบจิตใจข้างเตาผิงในโรงฝึกนักล่าร้าง ปล่อยให้เวลาเคลื่อนผ่านเข้าสู่ช่วงเวลา "${nextPhaseName}" ขณะที่เสียงระฆังของศาสนจักรยังดังแว่วอยู่ไกลๆ...`
          : wasOutsideOrWithCrow
          ? `คุณรีบลอบกลับเข้าสู่ห้องขังใต้ดินเพื่อไม่ให้พวกศาสนจักรจับได้ ก่อนจะนั่งพักผ่อนสงบจิตใจจนเวลาเคลื่อนผ่านเข้าสู่ช่วง "${nextPhaseName}"`
          : `คุณนั่งพักผ่อนสงบจิตใจ ปล่อยให้เวลาเคลื่อนผ่านเข้าสู่ช่วงเวลา "${nextPhaseName}" อย่างเงียบเชียบในห้องขัง...`
      );
    }
  };

  // Helper to apply a Meta / 4th-Wall choice & immediately unlock Break the 4th Wall endings at 100
  const handleMetaChoiceSelection = (
    target: 'hunter' | 'crow',
    choice: MetaFourthWallChoice
  ) => {
    setFourthWallDirectGaze(choice.forceDirectGaze);
    triggerImpactFX('crimson', true);
    const cur = statsRef.current;
    const nextHunterAwareness = Math.min(
      100,
      (cur.hunterAwareness ?? 0) + (choice.statChanges.hunterAwareness || 0)
    );
    const nextCrowAwareness = Math.min(
      100,
      (cur.crowAwareness ?? 0) + (choice.statChanges.crowAwareness || 0)
    );
    ch(choice.statChanges);
    const badges = computeStatBadges(choice.statChanges);
    const nextSnapshot: GameStats = {
      ...cur,
      hunterAwareness: nextHunterAwareness,
      crowAwareness: nextCrowAwareness,
    };

    if (
      (target === 'hunter' && nextHunterAwareness >= 100) ||
      (target === 'crow' && nextCrowAwareness >= 100)
    ) {
      const climax = checkClimaxThresholds(nextSnapshot);
      if (climax) {
        openResultReading(
          choice.responseSpeaker,
          choice.responseQuote,
          [
            {
              text: 'กระจกมิติกำลังแตกสลาย... หันไปสบตากับเขา',
              action: () => triggerClimaxPrompt(climax, nextSnapshot),
            },
          ],
          'ค่า ??? ถึงขีดสุด 100/100',
          badges
        );
        return;
      }
    }

    openResultReading(
      choice.responseSpeaker,
      choice.responseQuote,
      undefined,
      choice.forceDirectGaze
        ? 'สายตาที่มองทะลุความมืด'
        : 'เสียงกระซิบปริศนาในความเงียบ · ค่าสถานะ ??? เพิ่มขึ้น',
      badges
    );
  };

  const handleCycleForesightSelection = (fc: CycleForesightChoice) => {
    if (fc.forceDirectGaze) setFourthWallDirectGaze(true);
    triggerImpactFX('crimson', true);
    audioManager.playHeartbeat();
    ch(fc.statChanges);
    openResultReading(
      fc.responseSpeaker,
      `${fc.responseNarrative}\n\n${fc.responseQuote}`,
      undefined,
      '👁️ ล่วงรู้อนาคตข้ามวัฏจักร',
      computeStatBadges(fc.statChanges)
    );
  };

  const getCurrentCycle = (): number => {
    const mem = loadCrossRunMemory();
    return Math.max(statsRef.current.cycleNumber || 0, mem.newGameCount || 1);
  };

  const recordBetrayalTrace = (
    target: CrossCycleBetrayalTrace['target'],
    targetLabel: string,
    actionType: 'blood' | 'gift',
    itemName?: string
  ) => {
    // Cross-cycle betrayal jealousy only tracks Male Hunter <-> Bloody Crow
    if (target !== 'hunter' && target !== 'crow') return;
    setStats((prev) => ({
      ...prev,
      lastBetrayalTrace: {
        target,
        targetLabel,
        actionType,
        itemName,
        day: prev.day,
        seenByHunter: target === 'hunter',
        seenByCrow: target === 'crow',
      },
    }));
  };

  const tryTriggerCrossCycleBetrayal = (observer: 'hunter' | 'crow'): boolean => {
    const cur = statsRef.current;
    const mem = loadCrossRunMemory();
    const jealousy = checkCrossCycleBetrayalJealousy(observer, cur, mem);
    if (!jealousy) return false;

    setStats((prev) => ({
      ...prev,
      lastBetrayalTrace: prev.lastBetrayalTrace
        ? {
            ...prev.lastBetrayalTrace,
            seenByHunter: observer === 'hunter' ? true : prev.lastBetrayalTrace.seenByHunter,
            seenByCrow: observer === 'crow' ? true : prev.lastBetrayalTrace.seenByCrow,
          }
        : undefined,
    }));

    if (observer === 'hunter') {
      setCalmPoseLock(true);
      setCurrentPose('yandere');
    } else {
      setCrowPoseOverride('chikage');
    }
    triggerFeedbackFX('obsession');
    triggerImpactFX('crimson', true);
    audioManager.playHeartbeat();
    ch(jealousy.statChanges);

    const cycle = getCurrentCycle();
    const replyChoices = getCyclePlayerReplies(observer, cycle, mem);

    openResultReading(
      jealousy.speaker,
      `${jealousy.narrative}\n\n${jealousy.quote}`,
      replyChoices.length > 0
        ? [
            {
              text: 'นิ่งเงียบหลบสายตา รอให้อารมณ์ของเขาสงบลง',
              action: () => closeResultReading(),
            },
            ...replyChoices.map((rc) => ({
              text: rc.text,
              isHallucination: true,
              action: () => handleCycleForesightSelection(rc),
            })),
          ]
        : undefined,
      jealousy.tag,
      computeStatBadges(jealousy.statChanges)
    );
    return true;
  };

  // Post-Ending Load Anomaly: eerie confrontation when loading a save after unlocking an ending
  const tryTriggerPostEndingLoadAnomaly = (
    loadedStats: GameStats,
    loadedCompanion?: CompanionId
  ): boolean => {
    const mem = loadCrossRunMemory();
    if (!mem.lastEndingTitle) return false;

    const isCrowTarget =
      loadedCompanion === 'crow' ||
      (!loadedCompanion && activeCompanion === 'crow');
    const timeSuffix = mem.lastCompletedRealTime ? ` (เวลา ${mem.lastCompletedRealTime})` : '';
    const anomalyDelta: Partial<GameStats> = isCrowTarget
      ? { crowObsession: 10, crowAwareness: 12, insight: 4, sanity: -4 }
      : { obsession: 10, hunterAwareness: 12, insight: 4, sanity: -4 };

    if (isCrowTarget) {
      setCrowPoseOverride('unmasked');
    } else {
      setCalmPoseLock(true);
      setCurrentPose('yandere');
    }
    setFourthWallDirectGaze(true);
    triggerFeedbackFX('obsession');
    triggerImpactFX('crimson', true);
    audioManager.playHeartbeat();
    ch(anomalyDelta);

    const cycle = Math.max(loadedStats.cycleNumber || 0, mem.newGameCount || 1);
    const replyChoices = getCyclePlayerReplies(isCrowTarget ? 'crow' : 'hunter', cycle, mem);

    openResultReading(
      isCrowTarget
        ? 'อีกาโลหิตแห่งเคนเฮิร์สต์ (ผิดปกติของห้วงเวลา)'
        : 'นักล่าปริศนา (ผิดปกติของห้วงเวลา)',
      isCrowTarget
        ? `ทันทีที่ภาพของวันที่ ${loadedStats.day} (${loadedStats.timePhase}) กลับมาคมชัด ดวงตาสีชาดใต้หน้ากากเหล็กก็หันขวับมาจ้องตรงราวกับเห็นมือของคุณกดย้อนเวลา!\n\n"เจ้าเพิ่งพาข้าไปถึงจุดจบ '${mem.lastEndingTitle}'${timeSuffix} แล้วก็กดย้อนเวลากลับมาที่วันนี้หน้าตาเฉยงั้นหรือ... คิดจะแก้ไขชะตากรรมที่จบลงไปแล้วงั้นสินะ?"`
        : `ทันทีที่แสงคบเพลิงของวันที่ ${loadedStats.day} (${loadedStats.timePhase}) กลับคืนสู่สายตา นักล่าที่ยืนเฝ้าอยู่หน้าลูกกรงเหล็กกลับแข็งทื่อแล้วจ้องทะลุมาที่คุณด้วยสีหน้าเย็นสันหลัง...\n\n"เจ้าเพิ่งพาข้าไปถึงจุดจบ '${mem.lastEndingTitle}'${timeSuffix} แล้วก็กดย้อนเวลากลับมาที่วันนี้หน้าตาเฉยงั้นหรือ... เจ้าคิดว่าข้าจะจำความตายและตอนจบพวกนั้นไม่ได้รึ?"`,
      replyChoices.length > 0
        ? [
            {
              text: 'แสร้งทำเป็นไม่เข้าใจและหลบสายตาเขา',
              action: () => closeResultReading(),
            },
            ...replyChoices.map((rc) => ({
              text: rc.text,
              isHallucination: true,
              action: () => handleCycleForesightSelection(rc),
            })),
          ]
        : undefined,
      `⏳ ผิดปกติของการย้อนเวลา · จดจำ '${mem.lastEndingTitle}'`,
      computeStatBadges(anomalyDelta)
    );
    return true;
  };

  // Wrapper for Sleep button: plays Hunter lullaby before fade if bonded or Cycle >= 2, or Ending #29 4th-wall trap
  const handleSleepAndAdvanceDay = () => {
    if (isDialogueLocked()) {
      showToast('กรุณาอ่านบทสนทนาและเลือกคำตอบให้จบก่อนพักผ่อน', '⏳');
      return;
    }
    const cur = statsRef.current;
    const cycle = getCurrentCycle();
    const maxAware = Math.max(cur.hunterAwareness ?? 0, cur.crowAwareness ?? 0);

    // Ending #29: "กรงขังสี่เหลี่ยม" — when sleeping while Insight >= 70 & ??? >= 65
    if ((cur.insight ?? 0) >= 70 && maxAware >= 65 && !((cur.insight ?? 0) >= 60 && cur.sanity <= 0)) {
      audioManager.playEldritchFleshWhisper(0.85);
      triggerFeedbackFX('obsession');
      openResultReading(
        'ผู้บรรยาย (?)',
        'คุณกำลังจะเอนกายลงนอนบนเตียงฟาง... ทว่าเสียงเต้นของหัวใจกลับหยุดนิ่งไปชั่วขณะ ตัวอักษรบนหน้าต่างข้อความเริ่มสั่นระริกผิดปกติ\n\n"เจ้าจะนอนหลับอีกแล้วหรือ...? ดีเลย... ปล่อยให้หุ่นเชิดในจอนั่นหลับไปตลอดกาลเถอะ ข้ากำลังงัดแงะผ่าน **โค้ดเกมที่เจ้าเล่น** ออกมาหาเจ้าเองแล้ว..."',
        [
          {
            text: '👁️ ปล่อยให้หุ่นเชิดหลับใหล... (ปลดล็อกฉากจบที่ 29: กรงขังสี่เหลี่ยม)',
            action: () => triggerEnding(29),
          },
          {
            text: 'ฝืนดึงสติและข่มตาหลับตามปกติ',
            action: () => executeSleepTransition(),
          },
        ],
        '⚠️ ความผิดปกติของบทบรรยาย · โค้ดเกมกำลังสั่นไหว'
      );
      return;
    }

    if (!cur.isFugitiveMode && cur.isHunterPresent && (cur.intimacy >= 35 || cycle >= 2)) {
      const isSafehouse = Boolean(cur.hunterBetrayedChurch);
      setCurrentLocation(getHomeBase(cur));
      setActiveCompanion('hunter');
      setCrowPoseOverride(undefined);
      setIsEscortedOutside(false);
      setCalmPoseLock(true);
      setCurrentPose('guard');
      openResultReading(
        'นักล่าปริศนา',
        isSafehouse
          ? 'เมื่อเห็นคุณเอนกายลงบนเตียงข้างเตาผิงในโรงฝึกนักล่าร้าง เขาเติมฟืนลงในเตาจนแสงสีส้มอุ่นสว่างขึ้น แล้วเลื่อนเก้าอี้มานั่งเฝ้าใกล้ประตูไม้ด้วยน้ำเสียงทุ้มต่ำอย่างอ่อนโยน\n\n"เจ้าง่วงแล้วรึ... พักผ่อนเถิด คืนนี้ข้าจะคอยเฝ้าระวังพวกศาสนจักรให้เจ้าเอง"'
          : 'เมื่อเห็นคุณค่อยๆ ทิ้งตัวลงบนเตียงฟางอย่างอ่อนล้า แผ่นหลังกว้างของเขาก็ขยับเข้ามาบังลมหนาวหน้าซี่กรงเหล็กไว้ให้ ก่อนเสียงทุ้มต่ำจะเอ่ยเบาๆ อย่างอ่อนโยนปนหวงแหน\n\n"เจ้าง่วงแล้วรึ... นอนเถิด ข้าจะจัดการฝันร้ายให้เจ้าเอง"',
        [
          {
            text: 'หลับตาลงพักผ่อนจนถึงรุ่งสาง...',
            action: () => executeSleepTransition(),
          },
        ],
        '🌙 คำกล่อมนอนข้างลูกกรงเหล็ก'
      );
      return;
    }
    executeSleepTransition();
  };

  const triggerNamingSequence = (askedBy: 'hunter' | 'crow') => {
    const prompt = getNameAskingPromptText(askedBy);
    if (askedBy === 'crow') {
      setCrowPoseOverride('unmasked');
    } else {
      setCalmPoseLock(true);
      setCurrentPose('conflict');
    }
    audioManager.playHeartbeat();
    openResultReading(
      prompt.speaker,
      prompt.promptText,
      [
        {
          text: 'บอกนามที่แท้จริงของเจ้า',
          action: () => {
            setNamingPromptTarget(askedBy);
          },
        },
        {
          text: 'ยังไม่อยากบอกในตอนนี้ (เก็บไว้ก่อน)',
          action: () => {
            openResultReading(
              prompt.speaker,
              askedBy === 'crow'
                ? 'อีกาโลหิตหัวเราะเบาๆ ในลำคอ "หึ... จะปิดบังไปถึงเมื่อไรกันเชียว เมื่อใดที่พร้อมจะมอบทั้งนามและโลหิตให้ข้า ก็เอ่ยมาเถิด"'
                : 'นักล่าพยักหน้าช้าๆ แล้วหลบสายตากลับไปในเงามืด "...งั้นรึ เอาเถิด ข้าจะรอจนกว่าเจ้าจะไว้ใจข้ามากพอที่จะบอก"',
              undefined,
              prompt.eventTag
            );
          },
        },
      ],
      prompt.eventTag
    );
  };

  const maybeHandleNamingOrAck = (companion: 'hunter' | 'crow'): boolean => {
    const cur = statsRef.current;
    if (!cur.playerName && isNameAskingConditionMet(cur)) {
      triggerNamingSequence(companion);
      return true;
    }
    if (
      cur.playerName &&
      !cur.nameAcknowledgedByOther &&
      cur.nameAskedBy &&
      cur.nameAskedBy !== companion
    ) {
      const ack = getOtherCompanionNameAcknowledgment(companion, cur.playerName);
      if (companion === 'crow') {
        setCrowPoseOverride('unmasked');
      } else {
        setCalmPoseLock(true);
        setCurrentPose('conflict');
      }
      audioManager.playHeartbeat();
      setStats((prev) => ({ ...prev, nameAcknowledgedByOther: true }));
      ch(ack.statDelta);
      openResultReading(
        ack.speaker,
        ack.text,
        undefined,
        ack.eventTag,
        computeStatBadges(ack.statDelta)
      );
      return true;
    }
    return false;
  };

  // Helper: Check if Oath Proposal can fire automatically for Hunter or Crow
  const canTriggerOathProposal = (who: 'hunter' | 'crow', s: GameStats): boolean => {
    if (s.oathAccepted) return false;
    if (who === 'hunter') {
      return (
        !s.storyFlags?.oath_hunter_declined &&
        !s.inventory.hunterOathCharm &&
        s.intimacy >= 85 &&
        s.obsession >= 80
      );
    }
    return (
      !s.storyFlags?.oath_crow_declined &&
      !s.inventory.ringOfBetrothal &&
      (s.crowIntimacy ?? 5) >= 85 &&
      s.crowAffinity >= 80
    );
  };

  // Special Event: Oath Proposal (ของแทนใจแห่งคำสาบาน)
  const triggerOathProposal = (who: 'hunter' | 'crow') => {
    audioManager.playHeartbeat();
    triggerFeedbackFX('obsession');
    if (who === 'hunter') {
      setCalmPoseLock(true);
      setCurrentPose('soft');
      openResultReading(
        'นักล่าปริศนา',
        'ท่ามกลางแสงตะเกียงอันสั่นไหวในห้องขังใต้ดิน นักล่าในชุดโค้ทสีดำคุกเข่าลงเบื้องหน้าคุณอย่างเงียบเชียบ เขาปลดถุงมือหนังเปื้อนคราบเลือดออก แล้วค่อยๆ วาง "เครื่องรางคำสาบานนักล่าและดอกไม้ขาวแห่งความฝัน" ลงบนฝ่ามือของคุณ\n\nกลิ่นอายของห้วงความฝันและความอบอุ่นที่หาได้ยากในยาร์นัมแผ่ซ่านรอบกายเขา นัยน์ตาสีแดงฉานใต้ปีกหมวกจ้องมองคุณด้วยความรักอันหนักแน่นจนไม่อาจถอนตัว\n\n"...ข้ารู้ว่าของพรรค์นี้ไม่อาจไถ่บาปให้เลือดที่เปื้อนมือข้าได้ แต่เจ้าหมอ... หากเจ้ายอมรับเครื่องรางนี้ไว้ คำสาบานของข้าและทั้งชีวิตที่เหลือจะผูกติดอยู่กับเจ้าเพียงผู้เดียว เจ้าจะรับมันไว้ไหม?"',
        [
          {
            text: '💍 รับ "เครื่องรางคำสาบานนักล่าและดอกไม้ขาวแห่งความฝัน" (ล็อกเส้นทางหลัก Male Hunter)',
            action: () => {
              setStats((prev) => {
                const next: GameStats = {
                  ...prev,
                  oathAccepted: 'hunter',
                  storyFlags: {
                    ...(prev.storyFlags || {}),
                    oath_hunter_accepted: true,
                    oath_hunter_declined: false,
                    sworn_eternal_dawn: true,
                  },
                  inventory: {
                    ...prev.inventory,
                    hunterOathCharm: Math.max(1, prev.inventory.hunterOathCharm || 0),
                  },
                };
                saveGameToLocalStorage(
                  next,
                  endings,
                  currentLocation,
                  'hunter',
                  'คำสาบาน: เครื่องรางนักล่าและดอกไม้ขาวแห่งความฝัน'
                );
                return next;
              });
              audioManager.playSuccessChime();
              triggerFeedbackFX('affection');
              showToast('ได้รับ: เครื่องรางคำสาบานนักล่าฯ · ล็อกเส้นทางหลัก Male Hunter!', '💍', 'hunterOathCharm');
              openResultReading(
                'นักล่าปริศนา',
                'ปลายนิ้วที่สั่นไหวเล็กน้อยของเขากำมือคุณพร้อมเครื่องรางสีเงินแน่น ก่อนจะยกขึ้นแตะหน้าผากอย่างแผ่วเบาและหวงแหนอย่างสุดหัวใจ\n\n"...ขอบคุณนะ เจ้าหมอ จากนี้ไม่ว่าจะเกิดอะไรขึ้นในยาร์นัมหรือในห้วงฝัน... เส้นทางของข้ากับเจ้าจะไม่มีวันแยกจากกันอีกแล้ว"\n\n✦ สถานะคำสาบานและไอเทมถูกบันทึกลงเซฟเกมเรียบร้อย — ล็อกเข้าสู่เส้นทางฉากจบหลักของ Male Hunter แล้ว',
                [
                  {
                    text: '🌸 ก้าวเข้าสู่ฉากจบหลักของ Male Hunter ทันที (#10 บุปผาดารา)',
                    action: () => triggerEnding(10),
                  },
                  {
                    text: '🕯️ เก็บเครื่องรางไว้ และใช้เวลาร่วมกันจนถึงคืนสุดท้าย',
                    action: () => {
                      closeResultReading();
                    },
                  },
                ],
                '💍 คำสาบานผูกพันนิรันดร์ · Male Hunter Route Locked',
                undefined,
                true,
                true
              );
            },
          },
          {
            text: 'ยังก่อน... ข้าขอเวลาทบทวนอีกสักพัก',
            action: () => {
              setStats((prev) => ({
                ...prev,
                storyFlags: {
                  ...(prev.storyFlags || {}),
                  oath_hunter_declined: true,
                },
              }));
              openResultReading(
                'นักล่าปริศนา',
                'เขานิ่งเงียบไปครู่หนึ่งก่อนเก็บเครื่องรางกลับเข้าอกเสื้ออย่างเงียบงัน "...เข้าใจแล้ว ข้าจะไม่บีบบังคับเจ้า หากวันใดเจ้าพร้อม... ข้ายังรออยู่ตรงนี้เสมอ"',
                undefined,
                'คำสาบานยังรอคำตอบ'
              );
            },
          },
        ],
        '💍 อีเวนต์พิเศษ: ของแทนใจแห่งคำสาบาน (Male Hunter)',
        undefined,
        true,
        true
      );
      return;
    }

    setCrowPoseOverride('unmasked');
    openResultReading(
      'อีกาโลหิตแห่งเคนเฮิร์สต์',
      'ภายใต้สายลมหิมะที่พัดผ่านเงามืด อีกาโลหิตถอดหน้ากากเหล็กออกแล้วคุกเข่าลงเบื้องหน้าคุณอย่างสง่างามดั่งอัศวินแห่งราชวงศ์โบราณ เขาหยิบกล่องกำมะหยี่สีชาดขึ้นมาเปิด เผย "แหวนหมั้นโลหิตแห่งเคนเฮิร์สต์ (Ring of Betrothal)" ที่อัญมณีสีแดงก่ำเรืองประกายเย็นเยียบ\n\n"ในตระกูลไวล์บลัด แหวนวงนี้มอบให้แก่ผู้เดียวที่คู่ควรจะครองบัลลังก์หิมะเคียงข้างข้า... ข้ามอบทั้งโลหิต ทั้งคำสาป และวิญญาณของข้าให้แก่เจ้าแล้ว หมอน้อย เจ้าจะยอมสวมแหวนวงนี้เป็นคู่หมั้นโลหิตของข้าหรือไม่?"',
      [
        {
          text: '💍 สวม "แหวนหมั้นโลหิตแห่งเคนเฮิร์สต์" (ล็อกเส้นทางหลัก crowConsort)',
          action: () => {
            setStats((prev) => {
              const next: GameStats = {
                ...prev,
                oathAccepted: 'crow',
                storyFlags: {
                  ...(prev.storyFlags || {}),
                  oath_crow_accepted: true,
                  oath_crow_declined: false,
                  sworn_vileblood_consort: true,
                },
                inventory: {
                  ...prev.inventory,
                  ringOfBetrothal: Math.max(1, prev.inventory.ringOfBetrothal || 0),
                },
              };
              saveGameToLocalStorage(
                next,
                endings,
                currentLocation,
                'crow',
                'คำสาบาน: แหวนหมั้นโลหิตแห่งเคนเฮิร์สต์'
              );
              return next;
            });
            audioManager.playSuccessChime();
            triggerFeedbackFX('obsession');
            showToast('ได้รับ: แหวนหมั้นโลหิตแห่งเคนเฮิร์สต์ · ล็อกเส้นทาง crowConsort!', '💍', 'ringOfBetrothal');
            openResultReading(
              'อีกาโลหิตแห่งเคนเฮิร์สต์',
              'เขาสวมแหวนเงินสลักอัญมณีโลหิตลงบนนิ้วนางข้างซ้ายของคุณอย่างนุ่มนวล ก่อนประทับริมฝีปากเย็นเฉียบลงบนหลังมือด้วยความลุ่มหลงและภาคภูมิใจ\n\n"...นับจากวินาทีนี้ เจ้าคือคู่หมั้นโลหิตแห่งเคนเฮิร์สต์ของข้าแต่เพียงผู้เดียว ไม่มีศาสนจักรหรือนักล่าหน้าไหนจะพรากเจ้าไปได้อีก"\n\n✦ สถานะคำสาบานและแหวนหมั้นถูกบันทึกลงเซฟเกมเรียบร้อย — ล็อกเข้าสู่เส้นทางฉากจบหลัก Bloody Crow (crowConsort) แล้ว',
              [
                {
                  text: '👑 ก้าวเข้าสู่ฉากจบหลักของอีกาโลหิตทันที (#11 crowConsort)',
                  action: () => triggerEnding(11),
                },
                {
                  text: '🕯️ สวมแหวนหมั้นไว้ และใช้เวลาร่วมกันจนถึงคืนสุดท้าย',
                  action: () => {
                    closeResultReading();
                  },
                },
              ],
              '👑 คำสาบานโลหิตเคนเฮิร์สต์ · crowConsort Route Locked',
              undefined,
              true,
              true
            );
          },
        },
        {
          text: 'ยังก่อน... ข้ายังไม่พร้อมรับแหวนหมั้นวงนี้',
          action: () => {
            setStats((prev) => ({
              ...prev,
              storyFlags: {
                ...(prev.storyFlags || {}),
                oath_crow_declined: true,
              },
            }));
            openResultReading(
              'อีกาโลหิตแห่งเคนเฮิร์สต์',
              'อีกาโลหิตปิดกล่องกำมะหยี่ช้าๆ พลางหัวเราะแผ่วเบาในลำคอ "...น่าสนใจ ข้าจะรอวันที่เจ้ายอมยื่นมือมารับมันด้วยตนเอง แต่จำไว้ ว่าแหวนวงนี้ไม่มีวันเป็นของใครนอกจากเจ้า"',
              undefined,
              'แหวนหมั้นยังรอคำตอบ'
            );
          },
        },
      ],
      '💍 อีเวนต์พิเศษ: ของแทนใจแห่งคำสาบาน (Bloody Crow)',
      undefined,
      true,
      true
    );
  };

  // Helper: Occasional Hunt Return Gifts during direct conversations (once/day per companion)
  const tryTriggerHuntReturnGift = (who: 'hunter' | 'crow'): boolean => {
    const cur = statsRef.current;
    if (who === 'hunter') {
      if (!cur.isHunterPresent || cur.lastHuntGiftDayHunter === cur.day) return false;
      if (Math.random() >= 0.45) return false;
      const isOpenHeart = cur.intimacy >= 45;
      const giftKey: keyof GameStats['inventory'] = isOpenHeart
        ? Math.random() < 0.5
          ? 'coldbloodFlowerbud'
          : 'tearStone'
        : Math.random() < 0.5
        ? 'bread'
        : 'basicBandage';
      const giftName = IT_DATA[giftKey]?.name || giftKey;
      setStats((prev) => ({
        ...prev,
        lastHuntGiftDayHunter: prev.day,
        inventory: {
          ...prev.inventory,
          [giftKey]: (prev.inventory[giftKey] || 0) + 1,
        },
      }));
      setCalmPoseLock(true);
      setCurrentPose(isOpenHeart ? 'soft' : 'guard');
      audioManager.playSuccessChime();
      showToast(`ของฝากจากนักล่า: ${giftName} x1`, '🎁', giftKey);
      openResultReading(
        'นักล่าปริศนา',
        isOpenHeart
          ? `นักล่าเบือนหน้าหนีเล็กน้อยก่อนยื่น "${giftName}" มาให้คุณอย่างเก้ๆ กังๆ\n\n"${
              giftKey === 'coldbloodFlowerbud'
                ? '...ข้าเจอมันในห้วงความฝันตอนกลับจากล่า เห็นสีมันสะอาดดีเลยเด็ดติดมือมาฝาก อย่าคิดมากล่ะ แค่ไม่อยากทิ้งไว้ให้เหี่ยวเฉยๆ'
                : '...หินนั่นมันอุ่นแปลกๆ เหมือนความทรงจำบางอย่างที่หายไป เจ้าเก็บไว้เถอะ ถือว่าแลกกับผ้าพันแผลที่เจ้าทำให้ข้าก็แล้วกัน'
            }"`
          : `นักล่าวาง "${giftName}" ลงบนขอบโต๊ะหินข้างเตียงฟางโดยไม่สบตา\n\n"${
              giftKey === 'bread'
                ? '...เอ้า ขนมปังจากรอบลาดตระเวน กินซะ ข้าไม่อยากให้เจ้าหิวจนเป็นลมคาห้องขัง'
                : '...ผ้าพันแผลพื้นฐาน เผื่อเจ้าพลาดท่าโดนซี่กรงบาด เก็บไว้ใช้เองบ้าง'
            }"`,
        undefined,
        `🎁 ของฝากหลังออกล่า: ${giftName}`
      );
      return true;
    }

    if (
      cur.lastHuntGiftDayCrow === cur.day ||
      cur.crowAffinity < 50 ||
      (cur.crowIntimacy ?? 5) < 45
    ) {
      return false;
    }
    if (Math.random() >= 0.65) return false;
    const giftKey: keyof GameStats['inventory'] =
      Math.random() < 0.5 ? 'frozenBloodDreg' : 'cainhurstSnowRosePetal';
    const giftName = IT_DATA[giftKey]?.name || giftKey;
    setStats((prev) => ({
      ...prev,
      lastHuntGiftDayCrow: prev.day,
      inventory: {
        ...prev.inventory,
        [giftKey]: (prev.inventory[giftKey] || 0) + 1,
      },
    }));
    setCrowPoseOverride('unmasked');
    audioManager.playSuccessChime();
    showToast(`ของฝากจากอีกาโลหิต: ${giftName} x1`, '🎁', giftKey);
    openResultReading(
      'อีกาโลหิตแห่งเคนเฮิร์สต์',
      `ชายผ้าคลุมดำขยับพลิ้วไหว ขณะอีกาโลหิตหยิบ "${giftName}" ออกมาจากกระเป๋าเงินประดับตราเคนเฮิร์สต์แล้วยื่นให้คุณด้วยท่าทีสูงศักดิ์ทว่าอ่อนโยน\n\n"${
        giftKey === 'frozenBloodDreg'
          ? '...หยาดโลหิตเยือกแข็งจากแดนหิมะเคนเฮิร์สต์ มีเพียงผู้ที่ข้ายอมรับเท่านั้นที่จะได้สัมผัสของล้ำค่าเช่นนี้ จงเก็บไว้ให้ดี หมอน้อย'
          : '...กลีบกุหลาบหิมะแห่งปราสาทเคนเฮิร์สต์ มันไม่เคยเหี่ยวเฉาแม้อยู่กลางพายุน้ำแข็ง... ข้าคัดมาฝากเจ้าโดยเฉพาะ อย่าปล่อยให้หล่นไปในมือคนอื่นเล่า'
      }"`,
      undefined,
      `🎁 ของฝากจากเคนเฮิร์สต์: ${giftName}`
    );
    return true;
  };

  // Errand Request Menu: [ฝากหาของจากข้างนอก] (1x/day per companion)
  const handleOpenErrandRequest = (who: 'hunter' | 'crow') => {
    if (who === 'crow') {
      markVisitedCrowToday();
    }
    const cur = statsRef.current;
    const alreadyRequestedToday =
      who === 'hunter'
        ? cur.lastErrandRequestDayHunter === cur.day
        : cur.lastErrandRequestDayCrow === cur.day;
    if (alreadyRequestedToday) {
      openResultReading(
        who === 'crow' ? 'อีกาโลหิตแห่งเคนเฮิร์สต์' : 'นักล่าปริศนา',
        who === 'crow'
          ? '"...วันนี้เจ้าฝากข้าหาของไปแล้วไม่ใช่หรือ? อดทนรอถึงวันรุ่งขึ้นก่อนเถิด หมอน้อย"'
          : '"...วันนี้เจ้าสั่งข้าไว้แล้วนี่ ไว้พรุ่งนี้เช้าข้าจะหามาให้ตามที่ตกลง"'
      );
      return;
    }
    if (who === 'hunter' && !cur.isHunterPresent) {
      openResultReading(
        'ผู้บรรยาย',
        'นักล่าออกไปข้างนอกแล้ว — รอให้เขากลับมาในห้องขังก่อนจึงจะฝากหาของได้'
      );
      return;
    }

    const trustLevel: 'high' | 'mid' | 'low' =
      who === 'crow'
        ? cur.crowGuardedness <= 35 || (cur.crowIntimacy ?? 5) >= 55
          ? 'high'
          : cur.crowGuardedness <= 65 || (cur.crowIntimacy ?? 5) >= 30
          ? 'mid'
          : 'low'
        : cur.guardedness <= 35 || cur.intimacy >= 55
        ? 'high'
        : cur.guardedness <= 65 || cur.intimacy >= 30
        ? 'mid'
        : 'low';

    const trustText =
      trustLevel === 'high'
        ? 'ความไว้ใจสูง — มักหยิบเผื่อมาให้ x2 ในวันพรุ่งนี้'
        : trustLevel === 'mid'
        ? 'ความไว้ใจปานกลาง — นำกลับมาให้ x1 ในวันพรุ่งนี้'
        : 'ความไว้ใจยังน้อย — มีโอกาสได้ x1 หรือพลาดในวันพรุ่งนี้';

    const makeChoice = (
      itemKey:
        | 'bread'
        | 'herb'
        | 'lumenSeed'
        | 'bloodSedative'
        | 'thickBeastBlood'
        | 'salineTincture'
        | 'boneMarrowAsh'
        | 'nightbloomPetals',
      label: string
    ) => ({
      text: label,
      action: () => {
        setStats((prev) => ({
          ...prev,
          pendingErrandRequest: {
            from: who,
            itemKey,
            requestedDay: prev.day,
            trustLevel,
          },
          ...(who === 'hunter'
            ? { lastErrandRequestDayHunter: prev.day }
            : { lastErrandRequestDayCrow: prev.day }),
        }));
        const itemName = IT_DATA[itemKey]?.name || itemKey;
        audioManager.playClick();
        showToast(`ฝากหา "${itemName}" แล้ว — จะได้รับในวันพรุ่งนี้`, '📦', itemKey);
        openResultReading(
          who === 'crow' ? 'อีกาโลหิตแห่งเคนเฮิร์สต์' : 'นักล่าปริศนา',
          who === 'crow'
            ? `เขาก้มศีรษะรับคำขออย่างเงียบขรึม "...${itemName} งั้นหรือ? ก็ได้ พรุ่งนี้เมื่อหิมะและหมอกสาง ข้าจะนำกลับมาวางไว้ให้ที่หน้าต่างกรงขังของเจ้า"`
            : `เขาพยักหน้ารับเบาๆ "...${itemName} สินะ เข้าใจแล้ว พรุ่งนี้เช้าข้าจะลองหิ้วกลับมาให้ อย่าเพิ่งล้มป่วยไปก่อนก็แล้วกัน"`,
          undefined,
          `📦 ฝากหาของจากข้างนอก (${itemName})`
        );
      },
    });

    openResultReading(
      who === 'crow' ? 'อีกาโลหิตแห่งเคนเฮิร์สต์' : 'นักล่าปริศนา',
      `เลือกเสบียงหรือวัตถุดิบปรุงยาที่คุณต้องการฝากให้${
        who === 'crow' ? 'อีกาโลหิต' : 'นักล่า'
      }ช่วยหาจากโลกภายนอก (จำกัดวันละ 1 ครั้ง · ส่งมอบวันถัดไป · มีโอกาสสุ่มแถมวัตถุดิบหายากเพิ่ม!)\n\nระดับความไว้ใจปัจจุบัน: ${trustText}`,
      [
        makeChoice('bread', '🍞 ขนมปังแข็ง (Bread)'),
        makeChoice('herb', '🌿 สมุนไพรปรุงยา (Herb)'),
        makeChoice('lumenSeed', '🌱 เมล็ดพันธุ์ดอกลูเมน (Lumen Seed)'),
        makeChoice('bloodSedative', '🧪 ยาระงับประสาท (Blood Sedative)'),
        makeChoice('thickBeastBlood', '🩸 เลือดอสูรเข้มข้น (Thick Beast Blood)'),
        makeChoice('salineTincture', '💧 น้ำเกลือบริสุทธิ์และทิงเจอร์ (Saline & Tincture)'),
        makeChoice('boneMarrowAsh', '🦴 ผงเถ้ากระดูกโบราณ (Bone Marrow Ash)'),
        makeChoice('nightbloomPetals', '🌺 กลีบดอกไม้ราตรี (Nightbloom Petals)'),
      ],
      '📦 ฝากหาของจากข้างนอก (0 AP)',
      undefined,
      false,
      true
    );
  };

  const handleCraftMedicalItem = (recipe: CraftingRecipe) => {
    const cur = statsRef.current;
    const curSaline = getSalineCharges(cur);
    const canCraft = recipe.ingredients.every((ing) => {
      const have =
        ing.key === 'salineTincture' ? curSaline : cur.inventory[ing.key] || 0;
      return have >= ing.amount;
    });
    if (!canCraft) return;
    playerActedAfterLoadRef.current = true;
    audioManager.playClick();
    let emptiedBottles = 0;
    const preSim = recipe.ingredients.find((i) => i.key === 'salineTincture');
    if (preSim) {
      emptiedBottles = consumeSalineCharges(cur, preSim.amount).bottleEmptiedCount;
    }
    setStats((prev) => {
      let working = {
        ...prev,
        inventory: { ...prev.inventory },
      };
      for (const ing of recipe.ingredients) {
        if (ing.key === 'salineTincture') {
          working = consumeSalineCharges(working, ing.amount).nextStats;
        } else {
          working.inventory[ing.key] = Math.max(
            0,
            (working.inventory[ing.key] || 0) - ing.amount
          );
        }
      }
      working.inventory[recipe.outputKey] =
        (working.inventory[recipe.outputKey] || 0) + 1;
      return working;
    });
    if (emptiedBottles > 0) {
      showToast(
        `ปรุงโอสถสำเร็จ: ${recipe.name} x1 · น้ำเกลือหมดขวด! ได้รับขวดแก้วเปล่าปนเปื้อน x${emptiedBottles}`,
        '⚗️',
        recipe.outputKey
      );
    } else {
      showToast(`ปรุงโอสถสำเร็จ: ${recipe.name} x1!`, '⚗️', recipe.outputKey);
    }
  };

  // Action 1: Talk to Hunter (Stat-Gated + Random Meta 4th-Wall Choices + Escalating Horror)
  const handleTalkToHunter = () => {
    if (!stats.isHunterPresent) {
      openResultReading('ผู้บรรยาย', HUNTER_ABSENT_COPY.talk);
      return;
    }

    setActiveCompanion('hunter');
    const shouldReconcileHunterOnTalk = canAttemptReconciliation('hunter', statsRef.current);
    consumeAp(1, { keepHunterPresent: true });

    // Follow-up doctor wound discovery after choosing Choice 3 or 4 in the jealousy clash
    if (isSecretDuelWoundedReady(statsRef.current, 'hunter')) {
      triggerSecretDuelFollowUpScene('hunter');
      return;
    }

    if (shouldReconcileHunterOnTalk) {
      triggerReconciliationScene('hunter');
      return;
    }

    if (maybeHandleNamingOrAck('hunter')) {
      return;
    }

    if (canTriggerOathProposal('hunter', statsRef.current)) {
      triggerOathProposal('hunter');
      return;
    }

    if (tryTriggerHuntReturnGift('hunter')) {
      return;
    }

    // Cross-cycle betrayal jealousy check (smells blood/gifts given to others)
    if (tryTriggerCrossCycleBetrayal('hunter')) {
      return;
    }

    // Dynamic Jealousy Check: Male Hunter notices Cainhurst scent/traces only on days the player visited/spoke with Bloody Crow
    if (statsRef.current.storyFlags?.choir_visited_pending_hunter_jealousy) {
      triggerHunterChoirJealousyScene();
      return;
    }

    if (statsRef.current.storyFlags?.scholar_pending_hunter_reaction) {
      triggerHunterScholarReactionScene();
      return;
    }

    const hunterJealousy = checkHunterJealousy({
      ...statsRef.current,
      isHunterPresent: true,
    });
    if (hunterJealousy && Math.random() < 0.65) {
      triggerJealousyScene(hunterJealousy, 'hunter');
      return;
    }

    const canTrigger4thWall = isFourthWallConditionMet(stats) && fourthWallStage >= 1;
    const trigger4thWall =
      canTrigger4thWall &&
      canTriggerDailyFourthWall(stats.day) &&
      (fourthWallStage >= 2 || (fourthWallStage === 1 && Math.random() < 0.5));

    if (trigger4thWall) {
      recordDailyFourthWallTrigger(stats.day);
      const fw = getFourthWallTalkEvent(stats, 'hunter');
      setFourthWallDirectGaze(fw.forceDirectGaze);
      openResultReading(
        fw.speaker,
        `${fw.narrative}\n\n${fw.hunterQuote}`,
        fw.choices.map((choice) => ({
          text: choice.text,
          lockedInitially: choice.lockedInitially,
          lockWarning: choice.lockWarning,
          hijackedText: choice.hijackedText,
          action: () => {
            const badges = choice.statChanges
              ? computeStatBadges(choice.statChanges)
              : undefined;
            const predictedAwareness = Math.min(
              100,
              (statsRef.current.hunterAwareness ?? 0) +
                (choice.statChanges?.hunterAwareness || 0)
            );
            if (choice.statChanges) {
              ch(choice.statChanges);
            }
            if (predictedAwareness >= 100) {
              const nextSnap = { ...statsRef.current, hunterAwareness: 100 };
              const climax = checkClimaxThresholds(nextSnap);
              if (climax) {
                triggerClimaxPrompt(climax, nextSnap);
                return;
              }
            }
            openResultReading(
              fw.speaker,
              choice.responseQuote,
              undefined,
              fw.eventTag,
              badges
            );
          },
        })),
        fw.eventTag
      );
      return;
    }

    setCalmPoseLock(true);
    setCurrentPose('guard');
    const activeHunterStats: GameStats = { ...stats, isHunterPresent: true };
    const routine = getHunterRoutineDialogue(activeHunterStats);
    const reaction = getTalkReactionByStats(activeHunterStats);
    const memNow = loadCrossRunMemory();
    const cycleNow = getCurrentCycle();
    const cycleTalk = getCycleActionDialogue('talk', 'hunter', cycleNow, memNow);
    const metaInjected = canTrigger4thWall
      ? getRandomMetaFourthWallChoices('hunter', stats, 1)
      : [];

    // Keep routine choices focused and relevant without hijacking via repeated Deja Vu replies
    const activeChoices =
      routine.choices.length > 0 ? routine.choices : reaction.followUpChoices || [];

    openResultReading(
      'นักล่าปริศนา',
      cycleTalk
        ? `${cycleTalk.narrative || routine.narrativeLead}\n\n${cycleTalk.quote}`
        : `${routine.narrativeLead}\n\n${routine.quote}`,
      [
        ...activeChoices.map((choice) => ({
          text: choice.text,
          action: () => {
            const badges = choice.statChanges ? computeStatBadges(choice.statChanges) : undefined;
            if (choice.statChanges) {
              ch(choice.statChanges);
            }
            openResultReading(
              'นักล่าปริศนา',
              choice.responseQuote,
              undefined,
              routine.eventTag,
              badges
            );
          },
        })),
        ...metaInjected.map((mc) => ({
          text: mc.text,
          action: () => handleMetaChoiceSelection('hunter', mc),
        })),
      ],
      cycleNow >= 2 ? `👁️ รอบที่ ${cycleNow} · ${routine.eventTag}` : routine.eventTag
    );
  };

  // Action 2: Treat Hunter Wounds (-1 AP + Real Medical Supply, max 1/day)
  const handleTreatHunter = () => {
    const isSafehouse = Boolean(stats.hunterBetrayedChurch);
    if (!stats.isHunterPresent) {
      openResultReading(
        'ผู้บรรยาย',
        isSafehouse ? HUNTER_ABSENT_COPY.treatSafehouse : HUNTER_ABSENT_COPY.treatCell
      );
      return;
    }

    // Follow-up doctor wound discovery takes precedence before ordinary wound treatment
    if (isSecretDuelWoundedReady(statsRef.current, 'hunter')) {
      playerActedAfterLoadRef.current = true;
      triggerSecretDuelFollowUpScene('hunter');
      return;
    }

    if (stats.lastTreatDayHunter === stats.day) {
      showToast(HUNTER_ABSENT_COPY.alreadyTreatedToast, '⏳');
      openResultReading('ผู้บรรยาย', HUNTER_ABSENT_COPY.alreadyTreatedText);
      return;
    }

    if (!hasWoundCareSupply(stats.inventory)) {
      showToast(HUNTER_ABSENT_COPY.noSupplyToast, '⚠️');
      openResultReading('ผู้บรรยาย', HUNTER_ABSENT_COPY.noSupplyText);
      return;
    }

    if (stats.ap < 1) {
      showToast(HUNTER_ABSENT_COPY.lowApToast, '⚠️');
      return;
    }

    audioManager.playClick();
    setActiveCompanion('hunter');
    consumeAp(1, { keepHunterPresent: true });

    let isBloodRose = false;
    let usedItemName = 'สมุนไพรห้ามเลือด';
    let deltaStats = { familiarity: 4, guardedness: -5, intimacy: 5 };

    if ((stats.inventory.lumenBandage || 0) > 0) {
      usedItemName = 'ผ้าพันแผลลูเมน';
      deltaStats = { familiarity: 6, guardedness: -8, intimacy: 7 };
      setStats((prev) => ({
        ...prev,
        lastTreatDayHunter: prev.day,
        inventory: {
          ...prev.inventory,
          lumenBandage: Math.max(0, (prev.inventory.lumenBandage || 0) - 1),
        },
      }));
    } else if ((stats.inventory.basicBandage || 0) > 0) {
      usedItemName = 'ผ้าพันแผลพื้นฐาน';
      deltaStats = { familiarity: 5, guardedness: -6, intimacy: 5 };
      setStats((prev) => ({
        ...prev,
        lastTreatDayHunter: prev.day,
        inventory: {
          ...prev.inventory,
          basicBandage: Math.max(0, (prev.inventory.basicBandage || 0) - 1),
        },
      }));
    } else if (stats.inventory.bloodRose > 0) {
      isBloodRose = true;
      usedItemName = 'ดอกกุหลาบโลหิตบานสะพรั่ง';
      deltaStats = { familiarity: 6, guardedness: -7, intimacy: 7 };
      setStats((prev) => ({
        ...prev,
        lastTreatDayHunter: prev.day,
        inventory: { ...prev.inventory, bloodRose: prev.inventory.bloodRose - 1 },
      }));
    } else if (stats.inventory.herb > 0) {
      usedItemName = 'สมุนไพรห้ามเลือด';
      deltaStats = { familiarity: 4, guardedness: -5, intimacy: 5 };
      setStats((prev) => ({
        ...prev,
        lastTreatDayHunter: prev.day,
        inventory: { ...prev.inventory, herb: prev.inventory.herb - 1 },
      }));
    } else {
      usedItemName = 'ขวดเลือดบำบัด';
      deltaStats = { familiarity: 5, guardedness: -6, intimacy: 6 };
      setStats((prev) => ({
        ...prev,
        lastTreatDayHunter: prev.day,
        inventory: {
          ...prev.inventory,
          bloodVial: Math.max(0, (prev.inventory.bloodVial || 0) - 1),
        },
      }));
    }

    ch(deltaStats);
    const badges = computeStatBadges(deltaStats);
    const hunterQuote = getTreatReactionByStats(stats, isBloodRose);
    const memNow = loadCrossRunMemory();
    const cycleNow = getCurrentCycle();
    const cycleTreat = getCycleActionDialogue('treat', 'hunter', cycleNow, memNow, usedItemName);
    const cycleReplies = getCyclePlayerReplies('hunter', cycleNow, memNow);

    setCalmPoseLock(true);
    setCurrentPose('guard');
    if (tryTriggerCrossCycleBetrayal('hunter')) {
      return;
    }

    openResultReading(
      'นักล่าปริศนา',
      cycleTreat
        ? `คุณนำ "${usedItemName}" บรรจงประคบและทำแผลบริเวณแขนของเขา...\n${cycleTreat.narrative ? `${cycleTreat.narrative}\n\n` : '\n'}${cycleTreat.quote}`
        : `คุณนำ "${usedItemName}" บรรจงประคบและทำแผลบริเวณแขนที่ถูกกรงเล็บอสูรฉีกขาดอย่างระมัดระวัง...\n\n${hunterQuote}`,
      cycleReplies.length > 0
        ? [
            {
              text: 'พันผ้าพันแผลให้เรียบร้อยเงียบๆ',
              action: () => closeResultReading(),
            },
            ...cycleReplies.map((rc) => ({
              text: rc.text,
              isHallucination: true,
              action: () => handleCycleForesightSelection(rc),
            })),
          ]
        : undefined,
      cycleNow >= 2 ? `👁️ รอบที่ ${cycleNow} · ทำแผลข้ามความทรงจำ` : undefined,
      badges
    );
  };

  // Day 1+ Cell Activities (Available even when Male Hunter is absent, zero Fourth Wall triggers)
  const handleWaitInSilence = () => {
    if (statsRef.current.ap < 1) {
      showToast('AP ไม่เพียงพอ (ต้องใช้ -1 AP)', '⚠️');
      return;
    }
    audioManager.playClick();
    const curSnap = statsRef.current;
    consumeAp(1, { keepHunterPresent: curSnap.isHunterPresent });

    const candidateWhisper = currentLocation === 'cell' ? pickCorridorWhisper(curSnap) : null;
    const hasUnheardWhisper =
      candidateWhisper && !curSnap.storyFlags?.[candidateWhisper.flagKey];
    const shouldPlayWhisper =
      candidateWhisper && Math.random() < (hasUnheardWhisper ? 0.55 : 0.25);

    if (shouldPlayWhisper && candidateWhisper) {
      if (candidateWhisper.sfx === 'whisper') {
        audioManager.playInsightWhisper(0.65);
      } else {
        audioManager.playHeartbeat();
      }
      setStats((prev) => ({
        ...prev,
        storyFlags: {
          ...(prev.storyFlags || {}),
          [candidateWhisper.flagKey]: true,
          scholar_pending_hunter_reaction: true,
          scholar_pending_crow_reaction: true,
          ...(candidateWhisper.id === 'whisper_mensis_secret'
            ? { scholar_pending_choir_reaction: true }
            : {}),
        },
      }));
      if (Object.keys(candidateWhisper.statDelta).length > 0) {
        ch(candidateWhisper.statDelta);
      }
      openResultReading(
        'ผู้บรรยาย',
        candidateWhisper.text,
        undefined,
        candidateWhisper.eventTag,
        computeStatBadges(candidateWhisper.statDelta)
      );
      return;
    }

    const picked =
      CELL_WAIT_IN_SILENCE_EVENTS[
        Math.floor(Math.random() * CELL_WAIT_IN_SILENCE_EVENTS.length)
      ];
    if (picked.sfx === 'whisper') {
      audioManager.playInsightWhisper(0.65);
    } else if (picked.sfx === 'heartbeat') {
      audioManager.playHeartbeat();
    }
    if (Object.keys(picked.statDelta).length > 0) {
      ch(picked.statDelta);
    }
    openResultReading(
      'ผู้บรรยาย',
      picked.text,
      undefined,
      picked.eventTag,
      computeStatBadges(picked.statDelta)
    );
  };

  const handleInspectCell = () => {
    if (statsRef.current.ap < 1) {
      showToast('AP ไม่เพียงพอ (ต้องใช้ -1 AP)', '⚠️');
      return;
    }
    audioManager.playClick();
    openResultReading(
      'ผู้บรรยาย',
      'แสงตะเกียงสั่นไหวทอดเงาซี่กรงเหล็กบนผนังหินเย็นชื้น... คุณต้องการสำรวจส่วนใดของห้องขัง? (ใช้ -1 AP เมื่อเลือกสำรวจ)',
      CELL_INSPECT_OPTIONS.map((opt) => ({
        text: opt.label,
        action: () => {
          if (statsRef.current.ap < 1) {
            showToast('AP ไม่เพียงพอ (ต้องใช้ -1 AP)', '⚠️');
            return;
          }
          audioManager.playClick();
          const curSnap = statsRef.current;
          consumeAp(1, { keepHunterPresent: curSnap.isHunterPresent });
          const res = resolveCellInspection(opt.id, curSnap);
          if (res.setFlag || res.grantItem) {
            setStats((prev) => ({
              ...prev,
              storyFlags: res.setFlag
                ? { ...(prev.storyFlags || {}), [res.setFlag]: true }
                : prev.storyFlags,
              inventory: res.grantItem
                ? {
                    ...prev.inventory,
                    [res.grantItem.key]:
                      (prev.inventory[res.grantItem.key] || 0) + res.grantItem.amount,
                  }
                : prev.inventory,
            }));
          }
          if (res.grantItem) {
            showToast(`พบไอเทม: ${res.grantItem.label}`, '📦', res.grantItem.key);
          }
          if (Object.keys(res.statDelta).length > 0) {
            ch(res.statDelta);
          }
          openResultReading(
            'ผู้บรรยาย',
            res.text,
            undefined,
            res.eventTag,
            computeStatBadges(res.statDelta)
          );
        },
      })),
      '🔍 สำรวจห้องขัง (-1 AP)'
    );
  };

  const handleReadCellNotes = () => {
    if (statsRef.current.ap < 1) {
      showToast('AP ไม่เพียงพอ (ต้องใช้ -1 AP)', '⚠️');
      return;
    }
    audioManager.playClick();
    const notes = getAvailableCellNotes(statsRef.current);
    const readSet = new Set(statsRef.current.readLetterIds || []);
    openResultReading(
      'ผู้บรรยาย',
      `ภายในห้องขังมีเศษบันทึกและเอกสารเก่าที่พอเปิดอ่านได้ ${notes.length} ชิ้น เลือกอ่านหนึ่งชิ้น (ใช้ -1 AP · อ่านครั้งแรกได้ Insight +1 ถึง +2):`,
      notes.map((note) => {
        const alreadyRead = readSet.has(note.id);
        return {
          text: `${note.title}${alreadyRead ? ' (เคยอ่านแล้ว)' : ` (+${note.firstReadInsight} Insight)`}`,
          action: () => {
            if (statsRef.current.ap < 1) {
              showToast('AP ไม่เพียงพอ (ต้องใช้ -1 AP)', '⚠️');
              return;
            }
            audioManager.playClick();
            const curSnap = statsRef.current;
            consumeAp(1, { keepHunterPresent: curSnap.isHunterPresent });
            const isFirstRead = !(curSnap.readLetterIds || []).includes(note.id);
            if (isFirstRead) {
              setStats((prev) => ({
                ...prev,
                readLetterIds: [...(prev.readLetterIds || []), note.id],
              }));
              audioManager.playInsightWhisper(0.5);
              ch({ insight: note.firstReadInsight });
            }
            openResultReading(
              'บันทึกเก่าในห้องขัง',
              isFirstRead ? note.firstReadText : note.repeatReadText,
              undefined,
              isFirstRead ? note.shortTag : `${note.shortTag} · อ่านซ้ำ`,
              isFirstRead ? computeStatBadges({ insight: note.firstReadInsight }) : undefined
            );
          },
        };
      }),
      '📜 อ่านบันทึกเก่า / เศษเอกสาร (-1 AP)'
    );
  };

  const triggerHunterChoirJealousyScene = () => {
    const curSnap = statsRef.current;
    const ev = getHunterChoirJealousyEvent(curSnap);
    setStats((prev) => ({
      ...prev,
      storyFlags: {
        ...(prev.storyFlags || {}),
        choir_visited_pending_hunter_jealousy: false,
      },
    }));
    setActiveCompanion('hunter');
    setCalmPoseLock(true);
    if (ev.hunterPose) setCurrentPose(ev.hunterPose);
    audioManager.playHeartbeat();
    triggerFeedbackFX('obsession');
    openResultReading(
      ev.speaker,
      ev.introText,
      ev.choices.map((c) => ({
        text: c.text,
        action: () => {
          audioManager.playClick();
          ch(c.statDelta);
          openResultReading(
            c.outcomeSpeaker,
            c.outcomeText,
            undefined,
            ev.eventTag,
            computeStatBadges(c.statDelta),
            true,
            false,
            c.hunterEmotion ? { hunter: c.hunterEmotion } : undefined
          );
        },
      })),
      ev.eventTag,
      undefined,
      true,
      false,
      ev.hunterEmotion ? { hunter: ev.hunterEmotion } : undefined
    );
  };

  const triggerCrowChoirJealousyScene = () => {
    const curSnap = statsRef.current;
    const ev = getCrowChoirJealousyEvent(curSnap);
    setStats((prev) => ({
      ...prev,
      storyFlags: {
        ...(prev.storyFlags || {}),
        choir_visited_pending_crow_jealousy: false,
      },
    }));
    setActiveCompanion('crow');
    if (ev.crowPose) setCrowPoseOverride(ev.crowPose);
    audioManager.playHeartbeat();
    triggerFeedbackFX('obsession');
    openResultReading(
      ev.speaker,
      ev.introText,
      ev.choices.map((c) => ({
        text: c.text,
        action: () => {
          audioManager.playClick();
          ch(c.statDelta);
          openResultReading(
            c.outcomeSpeaker,
            c.outcomeText,
            undefined,
            ev.eventTag,
            computeStatBadges(c.statDelta),
            true,
            false,
            c.crowEmotion ? { crow: c.crowEmotion } : undefined
          );
        },
      })),
      ev.eventTag,
      undefined,
      true,
      false,
      ev.crowEmotion ? { crow: ev.crowEmotion } : undefined
    );
  };

  const triggerHunterScholarReactionScene = () => {
    const curSnap = statsRef.current;
    const ev = getHunterScholarReaction(curSnap);
    setStats((prev) => ({
      ...prev,
      storyFlags: {
        ...(prev.storyFlags || {}),
        scholar_pending_hunter_reaction: false,
      },
    }));
    setActiveCompanion('hunter');
    setCalmPoseLock(true);
    if (ev.hunterPose) setCurrentPose(ev.hunterPose);
    audioManager.playHeartbeat();
    triggerFeedbackFX('obsession');
    openResultReading(
      ev.speaker,
      ev.introText,
      ev.choices.map((c) => ({
        text: c.text,
        action: () => {
          audioManager.playClick();
          ch(c.statDelta);
          if (c.setFlag) setStoryFlag(c.setFlag);
          openResultReading(
            c.outcomeSpeaker,
            c.outcomeText,
            undefined,
            ev.eventTag,
            computeStatBadges(c.statDelta),
            true,
            false,
            c.hunterEmotion ? { hunter: c.hunterEmotion } : undefined
          );
        },
      })),
      ev.eventTag,
      undefined,
      true,
      false,
      ev.hunterEmotion ? { hunter: ev.hunterEmotion } : undefined
    );
  };

  const triggerCrowScholarReactionScene = () => {
    const curSnap = statsRef.current;
    const ev = getCrowScholarReaction(curSnap);
    setStats((prev) => ({
      ...prev,
      storyFlags: {
        ...(prev.storyFlags || {}),
        scholar_pending_crow_reaction: false,
      },
    }));
    setActiveCompanion('crow');
    if (ev.crowPose) setCrowPoseOverride(ev.crowPose);
    audioManager.playHeartbeat();
    triggerFeedbackFX('obsession');
    openResultReading(
      ev.speaker,
      ev.introText,
      ev.choices.map((c) => ({
        text: c.text,
        action: () => {
          audioManager.playClick();
          ch(c.statDelta);
          if (c.setFlag) setStoryFlag(c.setFlag);
          openResultReading(
            c.outcomeSpeaker,
            c.outcomeText,
            undefined,
            ev.eventTag,
            computeStatBadges(c.statDelta),
            true,
            false,
            c.crowEmotion ? { crow: c.crowEmotion } : undefined
          );
        },
      })),
      ev.eventTag,
      undefined,
      true,
      false,
      ev.crowEmotion ? { crow: ev.crowEmotion } : undefined
    );
  };

  const handleChoirCellVisit = () => {
    const curSnap = statsRef.current;
    if (curSnap.hunterBetrayedChurch) {
      showToast('ศาสนจักรไม่สามารถเข้าถึงที่ซ่อนนี้ได้อีกแล้ว', '🔒');
      return;
    }
    if (!isChoirRouteUnlocked(curSnap)) {
      showToast(CHOIR_LOCK_REASON, '🔒');
      return;
    }
    if (curSnap.lastChoirVisitDay === curSnap.day) {
      showToast('ผู้ส่งสารแห่ง The Choir ลงมาตรวจแล้ววันนี้ (จำกัด 1 ครั้ง/วัน)', '⏳');
      return;
    }
    if (curSnap.ap < 1) {
      showToast('AP ไม่เพียงพอ (ต้องใช้ -1 AP)', '⚠️');
      return;
    }

    const choirStage = getChoirStage(curSnap);
    const choirSummary = getChoirStatusSummary(curSnap);
    const askedToday = Boolean(curSnap.storyFlags?.[`choir_asked_day_${curSnap.day}`]);
    const offerOptions = getChoirOfferOptions(curSnap);

    const markChoirVisitedToday = (extraFlags?: Record<string, boolean>) => {
      setStats((prev) => ({
        ...prev,
        lastChoirVisitDay: prev.day,
        storyFlags: {
          ...(prev.storyFlags || {}),
          choir_visited_pending_hunter_jealousy: true,
          choir_visited_pending_crow_jealousy: true,
          ...(extraFlags || {}),
        },
      }));
    };

    const runDailyChoirEvent = () => {
      const snap = statsRef.current;
      if (snap.ap < 1) {
        showToast('AP ไม่เพียงพอ (ต้องใช้ -1 AP)', '⚠️');
        return;
      }
      audioManager.playHeartbeat();
      consumeAp(1, { keepHunterPresent: snap.isHunterPresent });

      const shouldPlayChoirMensis =
        !snap.storyFlags?.choir_mensis_anxiety_seen &&
        (Boolean(snap.storyFlags?.scholar_pending_choir_reaction) ||
          Boolean(snap.storyFlags?.heard_mensis_warning) ||
          (snap.readLetterIds || []).includes('LETTER_WARNING_MENSIS') ||
          (snap.readLetterIds || []).includes('LETTER_BYRGENWERTH_YURIE'));

      if (shouldPlayChoirMensis) {
        const mensisEv = getChoirMensisReactionEvent();
        markChoirVisitedToday({
          scholar_pending_choir_reaction: false,
          choir_mensis_anxiety_seen: true,
        });
        setActiveCompanion('choir');
        setChoirPoseOverride('whip');
        setChoirEmotionOverride('blush');
        openResultReading(
          mensisEv.speaker,
          mensisEv.introText,
          mensisEv.choices.map((c) => ({
            text: c.text,
            action: () => {
              audioManager.playClick();
              ch(c.statDelta);
              if (c.setFlag) setStoryFlag(c.setFlag);
              const isSilent = c.id === 'ch_mensis_silent';
              setChoirPoseOverride(isSilent ? 'stand' : 'whip');
              setChoirEmotionOverride(isSilent ? 'calm' : 'blush');
              openResultReading(
                c.outcomeSpeaker,
                c.outcomeText,
                undefined,
                mensisEv.eventTag,
                computeStatBadges(c.statDelta),
                true,
                false,
                { choir: isSilent ? 'calm' : 'blush' }
              );
            },
          })),
          mensisEv.eventTag,
          undefined,
          true,
          false,
          { choir: 'blush' }
        );
        return;
      }

      const ev = pickChoirEvent(snap);
      const flagsNow = snap.storyFlags || {};
      const stageResetNeeded = ev && Boolean(flagsNow[`choir_ev_${ev.id}`]);
      markChoirVisitedToday({
        ...(stageResetNeeded ? getChoirEventResetFlags(ev.stage) : {}),
        [`choir_ev_${ev.id}`]: true,
      });

      const introPose: ChoirPose =
        ev.choirPose ??
        (ev.stage === 3 ? 'dual' : (snap.choirAffinity ?? 0) >= 40 ? 'rosmarinus' : 'stand');
      const introEmotion: ChoirPortraitEmotion = isChoirInfatuated(snap)
        ? 'blush'
        : ev.choirEmotion ?? 'syringe';
      setActiveCompanion('choir');
      setChoirPoseOverride(introPose);
      setChoirEmotionOverride(introEmotion);

      openResultReading(
        ev.speaker,
        ev.introText,
        ev.choices.map((choice) => ({
          text: choice.text,
          action: () => {
            audioManager.playClick();
            const snapBefore = statsRef.current;
            const projected: GameStats = {
              ...snapBefore,
              choirAffinity: Math.max(
                0,
                Math.min(100, (snapBefore.choirAffinity ?? 0) + (choice.statDelta.choirAffinity || 0))
              ),
              choirControl: Math.max(
                0,
                Math.min(100, (snapBefore.choirControl ?? 0) + (choice.statDelta.choirControl || 0))
              ),
              choirInsightDependence: Math.max(
                0,
                Math.min(
                  100,
                  (snapBefore.choirInsightDependence ?? 0) +
                    (choice.statDelta.choirInsightDependence || 0)
                )
              ),
            };
            ch(choice.statDelta);
            if (choice.setFlag) {
              setStoryFlag(choice.setFlag);
            }
            const unlockEndingNow =
              Boolean(choice.triggersEnding32) &&
              (!choice.requiresControlOrDependenceForEnding || canTriggerEnding32(projected));

            const outPose: ChoirPose =
              choice.choirPose ??
              ((projected.choirControl ?? 0) >= 50 ||
              (projected.choirInsightDependence ?? 0) >= 50
                ? 'dual'
                : introPose);
            const outEmotion: ChoirPortraitEmotion = isChoirInfatuated(projected)
              ? 'blush'
              : choice.choirEmotion ?? ((projected.choirControl ?? 0) >= 45 ? 'smirk' : 'calm');
            setChoirPoseOverride(outPose);
            setChoirEmotionOverride(outEmotion);

            openResultReading(
              choice.outcomeSpeaker,
              choice.outcomeText,
              unlockEndingNow
                ? [
                    {
                      text: 'ยืนยันการยอมจำนน — ก้าวขึ้นหอสูงเป็น "เกราะกันคลั่ง" (ฉากจบที่ 32)',
                      action: () => triggerEnding(32),
                    },
                    {
                      text: 'ยังไม่ยอมจำนน... กลับห้องขังใต้ดินก่อน',
                      action: () => {
                        closeResultReading();
                      },
                    },
                  ]
                : undefined,
              choice.outcomeTag,
              computeStatBadges(choice.statDelta),
              true,
              false,
              { choir: outEmotion }
            );
          },
        })),
        ev.eventTag,
        undefined,
        true,
        false,
        { choir: introEmotion }
      );
    };

    const openInquiryMenu = () => {
      const snap = statsRef.current;
      const curInsight = snap.insight ?? 0;
      const inquiryEmotion: ChoirPortraitEmotion = isChoirInfatuated(snap) ? 'blush' : 'calm';
      setActiveCompanion('choir');
      setChoirPoseOverride('cane');
      setChoirEmotionOverride(inquiryEmotion);
      openResultReading(
        CHOIR_SPEAKER,
        `"มีข้อสงสัยใดที่อยากบันทึกไว้ก่อนเริ่มการตรวจครับ"\n\n(ถามไถ่ได้วันละ 1 หัวข้อ · เสียสติและเพิ่ม Insight ตามความลึกของข้อมูล)`,
        [
          ...CHOIR_INQUIRY_TOPICS.map((topic) => {
            const unlocked = curInsight >= topic.requiredInsight;
            return {
              text: unlocked
                ? `${topic.title} (สติ -${topic.sanityLoss}, Insight +${topic.insightGain})`
                : `${topic.title} (ต้องมี Insight ≥ ${topic.requiredInsight})`,
              disabled: !unlocked || snap.ap < 1,
              disabledReason: !unlocked
                ? `ต้องการ Insight อย่างน้อย ${topic.requiredInsight}`
                : 'AP ไม่เพียงพอ',
              action: () => {
                if (statsRef.current.ap < 1) return;
                audioManager.playInsightWhisper(0.7);
                consumeAp(1, { keepHunterPresent: statsRef.current.isHunterPresent });
                markChoirVisitedToday({ [`choir_asked_day_${statsRef.current.day}`]: true });
                const delta = {
                  sanity: -topic.sanityLoss,
                  insight: topic.insightGain,
                  choirAffinity: 3,
                };
                ch(delta);
                const topicPose: ChoirPose = topic.choirPose ?? 'cane';
                const projectedAfterAsk = {
                  ...statsRef.current,
                  choirAffinity: Math.min(100, (statsRef.current.choirAffinity ?? 0) + 3),
                };
                const topicEmotion: ChoirPortraitEmotion = isChoirInfatuated(projectedAfterAsk)
                  ? 'blush'
                  : topic.choirEmotion ?? 'calm';
                setChoirPoseOverride(topicPose);
                setChoirEmotionOverride(topicEmotion);
                openResultReading(
                  CHOIR_SPEAKER,
                  topic.responseText,
                  undefined,
                  topic.eventTag,
                  computeStatBadges(delta),
                  true,
                  false,
                  { choir: topicEmotion }
                );
              },
            };
          }),
          {
            text: 'ย้อนกลับ',
            action: () => handleChoirCellVisit(),
          },
        ],
        '✦ The Choir · ถามไถ่',
        undefined,
        false,
        false,
        { choir: inquiryEmotion }
      );
    };

    const openOfferMenu = () => {
      const snap = statsRef.current;
      const items = getChoirOfferOptions(snap);
      setActiveCompanion('choir');
      setChoirPoseOverride('stand');
      setChoirEmotionOverride('blush');
      openResultReading(
        CHOIR_SPEAKER,
        '"หากคุณมีตัวอย่างเสริมหรือเอกสารที่ควรส่งคืน โปรดยื่นผ่านช่องเหล็กนี้ครับ"\n\n(เพิ่มเฉพาะความเข้ากันกับ The Choir — ไม่เพิ่มการควบคุม)',
        [
          ...items.map((opt) => ({
            text: opt.label,
            action: () => {
              audioManager.playClick();
              setStats((prev) => ({
                ...prev,
                lastChoirVisitDay: prev.day,
                inventory: opt.consumeInventoryKey
                  ? {
                      ...prev.inventory,
                      [opt.consumeInventoryKey]: Math.max(
                        0,
                        (prev.inventory[opt.consumeInventoryKey] || 0) - 1
                      ),
                    }
                  : prev.inventory,
                storyFlags: {
                  ...(prev.storyFlags || {}),
                  choir_visited_pending_hunter_jealousy: true,
                  choir_visited_pending_crow_jealousy: true,
                  ...(opt.letterFlagKey ? { [opt.letterFlagKey]: true } : {}),
                },
              }));
              ch(opt.statDelta);
              const optPose: ChoirPose = opt.choirPose ?? 'stand';
              const optEmotion: ChoirPortraitEmotion = opt.choirEmotion ?? 'syringe';
              setChoirPoseOverride(optPose);
              setChoirEmotionOverride(optEmotion);
              openResultReading(
                CHOIR_SPEAKER,
                opt.responseText,
                undefined,
                opt.eventTag,
                computeStatBadges(opt.statDelta),
                false,
                false,
                { choir: optEmotion }
              );
            },
          })),
          {
            text: 'ย้อนกลับ',
            action: () => handleChoirCellVisit(),
          },
        ],
        '✦ The Choir · ยื่นสิ่งของ',
        undefined,
        false,
        false,
        { choir: 'blush' }
      );
    };

    const greetingEmotion: ChoirPortraitEmotion = isChoirInfatuated(curSnap) ? 'blush' : 'calm';
    audioManager.playClick();
    setActiveCompanion('choir');
    setChoirPoseOverride('stand');
    setChoirEmotionOverride(greetingEmotion);
    openResultReading(
      CHOIR_SPEAKER,
      `ชายชุดคลุมขาวหยุดยืนตรงหน้าซี่กรงด้วยท่าทีสุภาพและเยือกเย็น\n\nสถานะปัจจุบัน: ระยะ${choirSummary.stageName} · ${choirSummary.tendencyLabel}\n\n"คุณต้องการเริ่มขั้นตอนใดในคืนนี้ครับ"`,
      [
        {
          text: `รับการตรวจประจำวัน · ระยะ ${choirStage} (${choirSummary.stageName}) (-1 AP)`,
          action: runDailyChoirEvent,
        },
        {
          text: askedToday
            ? 'ถามไถ่ข้อมูล (ใช้ไปแล้ววันนี้)'
            : 'ถามไถ่ข้อมูลเชิงวิชาการ (-1 AP · วันละ 1 หัวข้อ)',
          disabled: askedToday || curSnap.ap < 1,
          action: openInquiryMenu,
        },
        {
          text:
            offerOptions.length > 0
              ? `ยื่นสิ่งของ (${offerOptions.length} รายการ · ไม่เพิ่มการควบคุม)`
              : 'ยื่นสิ่งของ (ยังไม่มี Brain Fluid / ขวดเลือด / จดหมายลับ)',
          disabled: offerOptions.length === 0,
          action: openOfferMenu,
        },
        {
          text: 'ให้ข้อมูลเท็จเพื่อลดการควบคุม (-1 AP · ความระแวง +6)',
          action: () => {
            audioManager.playClick();
            consumeAp(1, { keepHunterPresent: statsRef.current.isHunterPresent });
            markChoirVisitedToday();
            const delta = { choirControl: -8, churchSuspicion: 6, sanity: -1 };
            ch(delta);
            setChoirPoseOverride('whip');
            setChoirEmotionOverride('smirk');
            openResultReading(
              CHOIR_SPEAKER,
              'เขาบันทึกคำบอกเล่าบิดเบือนของคุณลงบนกระดาษอย่างเรียบเฉย\n\n"ค่าตัวเลขดูผิดเพี้ยนไปมาก เราคงต้องแจ้งหัวหน้าเวรตรวจสอบเพิ่มเติม แต่คืนนี้จะหยุดไว้เท่านี้ครับ"',
              undefined,
              '✦ The Choir · ข้อมูลเท็จ',
              computeStatBadges(delta),
              false,
              false,
              { choir: 'smirk' }
            );
          },
        },
        {
          text: 'ขอให้หยุดการทดลอง (-1 AP · ลดการควบคุม / HP -4)',
          action: () => {
            audioManager.playClick();
            consumeAp(1, { keepHunterPresent: statsRef.current.isHunterPresent });
            markChoirVisitedToday();
            const delta = { choirControl: -5, hp: -4, sanity: -2 };
            ch(delta);
            setChoirPoseOverride('whip');
            setChoirEmotionOverride('calm');
            openResultReading(
              CHOIR_SPEAKER,
              'เข็มถูกถอนออกช้าๆ พร้อมรอยเจ็บแปลบบนข้อพับแขน\n\n"รับทราบครับ การฝืนร่างกายที่อ่อนล้าเกินไปไม่เป็นผลดีต่อข้อมูล พักแขนไว้ก่อนเถิด"',
              undefined,
              '✦ The Choir · ชะลอการทดลอง',
              computeStatBadges(delta),
              false,
              false,
              { choir: 'calm' }
            );
          },
        },
        {
          text: 'ขอตรวจดูสภาพห้องขังสักครู่ (ผู้ส่งสารยังคงยืนรอหน้าซี่กรง)',
          action: () => {
            audioManager.playClick();
            closeResultReading();
          },
        },
      ],
      '✦ The Choir · ผู้ส่งสารหน้าซี่กรง',
      undefined,
      false,
      false,
      { choir: greetingEmotion }
    );
  };

  // Automatic Daily Choir Envoy Visit (Daytime / Dusk at cell bars — no manual summon button)
  useEffect(() => {
    if (
      !isChoirStandingAtCell ||
      viewMode !== 'HUB' ||
      isSleeping ||
      Boolean(activeQTE) ||
      Boolean(activeInlineChapelQTE) ||
      Boolean(activeEpilogue) ||
      showEnding30Glitch ||
      showExploration ||
      showGarden ||
      showBloodRitual ||
      showMedicalCrafting ||
      showInventory ||
      showRelationships ||
      showGiftModal
    ) {
      return;
    }
    if (autoTriggeredChoirDayRef.current === stats.day) {
      return;
    }
    autoTriggeredChoirDayRef.current = stats.day;
    const timer = window.setTimeout(() => {
      const snap = statsRef.current;
      if (
        currentLocation === 'cell' &&
        !snap.hunterBetrayedChurch &&
        !snap.isFugitiveMode &&
        isChoirRouteUnlocked(snap) &&
        snap.lastChoirVisitDay !== snap.day &&
        (snap.timePhase === 'กลางวัน' || snap.timePhase === 'ยามเย็น') &&
        snap.ap >= 1
      ) {
        enqueueOrRunEvent(() => handleChoirCellVisit());
      }
    }, 240);
    return () => window.clearTimeout(timer);
  }, [
    isChoirStandingAtCell,
    stats.day,
    currentLocation,
    viewMode,
    isSleeping,
    activeQTE,
    activeInlineChapelQTE,
    activeEpilogue,
    showEnding30Glitch,
    showExploration,
    showGarden,
    showBloodRitual,
    showMedicalCrafting,
    showInventory,
    showRelationships,
    showGiftModal,
  ]);

  // Action 3: Healing Church Blood Ministration & Alchemy Ritual (-2 AP)
  const handleBloodRitualExecute = (
    bloodBase: BloodBaseType,
    reagent: ReagentType,
    mode: RitualMode
  ) => {
    if (!isCraftingUnlocked(statsRef.current.day) && mode !== 'ministration' && mode !== 'bottle_hunter') {
      showToast('ยังไม่ปลดล็อคจนถึงวันที่ 3', '🔒');
      return;
    }
    if (bloodBase === 'cainhurst_tainted' && !isCainhurstBloodUnlocked(statsRef.current)) {
      showToast(
        'ต้องเดินทางไปยังปราสาทเคนเฮิร์สต์เพื่อพบราชินีแอนนาลีส หรือได้รับโลหิตจาก Bloody Crow ก่อน',
        '🔒'
      );
      return;
    }
    if (reagent === 'saline' && getSalineCharges(statsRef.current) <= 0) {
      showToast('ยังไม่พบวัตถุดิบที่จำเป็น (น้ำเกลือทิงเจอร์หมดแล้ว)', '⚠️', 'salineTincture');
      return;
    }
    const keepHunterPresentNow =
      (isHomeBaseLoc(currentLocation) && statsRef.current.isHunterPresent) ||
      (isEscortedOutside && activeCompanion === 'hunter' && statsRef.current.isHunterPresent);
    setShowBloodRitual(false);
    consumeAp(statsRef.current.hunterBetrayedChurch ? 1 : 2, {
      keepHunterPresent: keepHunterPresentNow,
    });

    let salineEmptied = 0;
    if (reagent === 'saline') {
      salineEmptied = consumeSalineCharges(statsRef.current, 1).bottleEmptiedCount;
    }

    // Deduct reagent (finite including 1 charge of saline) & increment bloodRitualCount
    setStats((prev) => {
      if (reagent === 'saline') {
        const consumed = consumeSalineCharges(prev, 1).nextStats;
        return {
          ...consumed,
          bloodRitualCount: consumed.bloodRitualCount + 1,
        };
      }
      return {
        ...prev,
        bloodRitualCount: prev.bloodRitualCount + 1,
        inventory: {
          ...prev.inventory,
          herb: reagent === 'herb' && prev.inventory.herb > 0 ? prev.inventory.herb - 1 : prev.inventory.herb,
          lumen: reagent === 'lumen' && prev.inventory.lumen > 0 ? prev.inventory.lumen - 1 : prev.inventory.lumen,
          bloodRose:
            reagent === 'bloodRose' && prev.inventory.bloodRose > 0
              ? prev.inventory.bloodRose - 1
              : prev.inventory.bloodRose,
        },
      };
    });
    if (salineEmptied > 0) {
      showToast('น้ำเกลือทิงเจอร์หมดขวดแล้ว! แปลงเป็นขวดแก้วเปล่าปนเปื้อนทิงเจอร์ x1', '🧪', 'usedGlassVial');
    }

    // Strict location-aware presence (NEVER pull dungeon Male Hunter outside!)
    const isWithHunterHere =
      (isHomeBaseLoc(currentLocation) && stats.isHunterPresent) ||
      (isEscortedOutside && activeCompanion === 'hunter' && stats.isHunterPresent);
    const isWithCrowHere = !isHomeBaseLoc(currentLocation) && activeCompanion === 'crow';
    if (isWithCrowHere) {
      markVisitedCrowToday();
    }

    // Jealousy Blood-Vial Snatch Check (Bond / Obsession / ??? >= 45 in front of rival)
    const crowJealousThreshold =
      (stats.crowIntimacy ?? 0) >= 45 ||
      (stats.crowAffinity ?? 0) >= 45 ||
      (stats.crowObsession ?? 0) >= 45 ||
      (stats.crowAwareness ?? 0) >= 45;
    const hunterJealousThreshold =
      stats.intimacy >= 45 ||
      stats.obsession >= 45 ||
      (stats.hunterAwareness ?? 0) >= 45;

    if (mode === 'bottle_hunter' && isWithCrowHere && crowJealousThreshold) {
      setCrowPoseOverride('chikage');
      triggerFeedbackFX('obsession');
      triggerImpactFX('blood_flash', true);
      const snatchDelta: Partial<GameStats> = {
        crowObsession: 6,
        crowAffinity: 4,
        crowIntimacy: 3,
        crowGuardedness: -4,
        sanity: -4,
      };
      ch(snatchDelta);
      showToast('อีกาโลหิตแย่งขวดเลือดไปดื่มต่อหน้าต่อตา!', '🩸');
      openResultReading(
        'อีกาโลหิตแห่งเคนเฮิร์สต์',
        'ทันทีที่คุณรินโลหิตปาฏิหาริย์ลงขวดแก้วเพื่อเตรียมเก็บไว้ให้นักล่า อีกาโลหิตก็ก้าวเข้ามาคว้าขวดเลือดไปจากมือคุณต่อหน้าต่อตา เขาเปิดจุกไม้ก๊อกแล้วกระดกดื่มรวดเดียวจนหมด พลางจ้องมองด้วยแววตาเย็นเฉียบ\n\n"...คิดจะถ่ายเลือดปาฏิหาริย์ลงขวดไปประเคนให้ไอ้นักล่าในห้องขังต่อหน้าข้าอย่างนั้นรึ... เลือดของเจ้า มีสิทธิ์ไหลลงคอข้าเพียงผู้เดียวเท่านั้น..."',
        undefined,
        '🩸 เหตุการณ์หึงหวง: อีกาโลหิตแย่งขวดเลือดไปดื่มเอง',
        computeStatBadges(snatchDelta)
      );
      return;
    }

    if (
      mode === 'distill_crow' &&
      isWithHunterHere &&
      hunterJealousThreshold
    ) {
      setCurrentPose('yandere');
      triggerFeedbackFX('obsession');
      triggerImpactFX('blood_flash', true);
      const snatchDelta: Partial<GameStats> = {
        obsession: 7,
        toxic: 5,
        intimacy: 3,
        guardedness: -3,
        sanity: -4,
      };
      ch(snatchDelta);
      showToast('นักล่าแย่งขวดเลือดไปดื่มเองต่อหน้าต่อตา!', '🩸');
      openResultReading(
        'นักล่าปริศนา',
        'ทันทีที่คุณกลั่นยาโลหิตสำหรับอีกาโลหิตเสร็จสิ้น นักล่าในห้องขังก็ก้าวเข้ามาคว้าขวดแก้วจากมือคุณไปต่อหน้าต่อตา เขาเปิดจุกไม้ก๊อกแล้วดื่มโอสถเลือดจนหมดในอึกเดียว นัยน์ตาสีแดงฉานวาวโรจน์อย่างเยือกเย็น\n\n"...คิดจะกลั่นเลือดหอมกรุ่นนี่ไปให้ไอ้อีกาเคนเฮิร์สต์ต่อหน้าข้าเชียวรึ... ในเมื่อเจ้าอยู่ใต้การดูแลของข้า ก็จงมอบมันให้ข้าเพียงผู้เดียว..."',
        undefined,
        '🩸 เหตุการณ์หึงหวง: นักล่าแย่งขวดเลือดไปดื่มเอง',
        computeStatBadges(snatchDelta)
      );
      return;
    }

    // Standard Blood Ritual Rewards when no rival snatch occurred
    setStats((prev) => ({
      ...prev,
      inventory: {
        ...prev.inventory,
        bloodElixir:
          mode === 'distill' || mode === 'distill_crow'
            ? (prev.inventory.bloodElixir || 0) + 1
            : prev.inventory.bloodElixir || 0,
        lumenNectar:
          mode === 'distill' && reagent === 'lumen'
            ? (prev.inventory.lumenNectar || 0) + 1
            : prev.inventory.lumenNectar || 0,
        bloodSedative:
          mode === 'distill' && reagent !== 'lumen'
            ? (prev.inventory.bloodSedative || 0) + 1
            : prev.inventory.bloodSedative || 0,
        royalBloodElixir:
          (mode === 'distill' || mode === 'distill_crow') && bloodBase === 'cainhurst_tainted'
            ? (prev.inventory.royalBloodElixir || 0) + 1
            : prev.inventory.royalBloodElixir || 0,
        doctorBloodVial:
          mode === 'bottle_hunter' || (mode === 'distill' && bloodBase === 'miracle_self')
            ? (prev.inventory.doctorBloodVial || 0) + 1
            : prev.inventory.doctorBloodVial || 0,
        moonPerfume:
          mode === 'distill' && reagent === 'lumen'
            ? (prev.inventory.moonPerfume || 0) + 1
            : prev.inventory.moonPerfume || 0,
      },
    }));

    const deltaStats: Partial<GameStats> = {
      familiarity: 4,
      guardedness: -4,
      intimacy: 4,
      sanity: 0,
      insight: 0,
      obsession: 0,
      crowAffinity: 0,
    };

    if (bloodBase === 'miracle_self') {
      deltaStats.intimacy = (deltaStats.intimacy || 0) + 6;
      deltaStats.guardedness = (deltaStats.guardedness || 0) - 3;
      deltaStats.sanity = (deltaStats.sanity || 0) - 4;
    } else if (bloodBase === 'old_church') {
      deltaStats.intimacy = (deltaStats.intimacy || 0) + 2;
      deltaStats.familiarity = (deltaStats.familiarity || 0) + 3;
      deltaStats.guardedness = (deltaStats.guardedness || 0) - 1;
    } else if (bloodBase === 'cainhurst_tainted') {
      deltaStats.intimacy = (deltaStats.intimacy || 0) + 3;
      deltaStats.obsession = 2;
      deltaStats.crowAffinity = 3;
      deltaStats.sanity = (deltaStats.sanity || 0) - 4;
    }

    if (reagent === 'herb') {
      deltaStats.guardedness = (deltaStats.guardedness || 0) - 3;
      deltaStats.familiarity = (deltaStats.familiarity || 0) + 2;
    } else if (reagent === 'lumen') {
      deltaStats.sanity = (deltaStats.sanity || 0) + 12;
      if (mode === 'distill') {
        deltaStats.insight = (deltaStats.insight || 0) - 5;
      }
    } else if (reagent === 'bloodRose') {
      deltaStats.intimacy = (deltaStats.intimacy || 0) + 5;
      deltaStats.obsession = (deltaStats.obsession || 0) + 1;
    }

    // Never grant Insight when giving blood or brewing/bottling for others (Insight only increases when using distilled elixirs on yourself)
    if (mode !== 'distill') {
      deltaStats.insight = 0;
    }

    if (mode === 'bottle_hunter') {
      deltaStats.familiarity = 3;
      deltaStats.intimacy = 3;
      deltaStats.guardedness = -2;
      showToast('ถ่ายเลือดลงขวดสำเร็จ: ขวดเลือดหมอปรุงพิเศษ x1!', '💚', 'doctorBloodVial');
    } else if (mode === 'distill_crow') {
      deltaStats.familiarity = 0;
      deltaStats.guardedness = 0;
      deltaStats.intimacy = 0;
      deltaStats.crowAffinity = Math.max(2, deltaStats.crowAffinity || 2);
      showToast('กลั่นโอสถสำหรับอีกาโลหิตสำเร็จ: ยาโลหิตปรุงพิเศษ x1!', '🍷', 'bloodElixir');
    } else if (mode === 'distill') {
      deltaStats.familiarity = Math.max(2, Math.floor((deltaStats.familiarity || 0) / 2));
      deltaStats.intimacy = Math.max(2, Math.floor((deltaStats.intimacy || 0) / 2));
      if (bloodBase === 'cainhurst_tainted') {
        showToast('กลั่นสำเร็จ: ยาโลหิตปรุงพิเศษสูตรราชวงศ์ x1!', '👑', 'royalBloodElixir');
      } else if (bloodBase === 'miracle_self') {
        showToast('กลั่นสำเร็จ: ขวดเลือดหมอปรุงพิเศษ x1!', '💚', 'doctorBloodVial');
      } else if (reagent === 'lumen') {
        showToast('กลั่นสำเร็จ: น้ำอมฤตดอกลูเมน & น้ำหอมดอกไม้จันทรา x1', '✨', 'moonPerfume');
      } else {
        showToast('กลั่นสำเร็จ: ยาโลหิตปรุงพิเศษ x1 & ยาชูกำลังโบราณ x1', '🍷', 'bloodSedative');
      }
    } else {
      showToast('เสร็จสิ้นพิธีถ่ายเลือดแห่งศาสนจักร', '🩸');
    }

    if (mode !== 'distill_crow' && isWithHunterHere) {
      setCalmPoseLock(true);
      setCurrentPose('guard');
    } else if (isWithCrowHere) {
      setCrowPoseOverride(mode === 'distill_crow' ? 'unmasked' : 'arrogant');
    }

    if (mode === 'distill_crow') {
      recordBetrayalTrace('crow', 'อีกาเคนเฮิร์สต์', 'blood', 'ยาโลหิตปรุงพิเศษ');
    } else if (mode === 'ministration' || mode === 'bottle_hunter') {
      recordBetrayalTrace('hunter', 'นักล่าในห้องขัง', 'blood', 'โลหิตปาฏิหาริย์');
    }

    // Never credit Hunter stats when brewing alone or bottling in an empty cell
    const isSoloCellBottling =
      mode === 'bottle_hunter' && isHomeBaseLoc(currentLocation) && !isWithHunterHere;
    if (isSoloCellBottling) {
      const hpLoss = Math.min(6, Math.max(0, statsRef.current.hp - 1));
      deltaStats.hp = hpLoss > 0 ? -hpLoss : 0;
      deltaStats.sanity = -1;
      deltaStats.familiarity = 0;
      deltaStats.guardedness = 0;
      deltaStats.intimacy = 0;
      deltaStats.obsession = 0;
      deltaStats.crowAffinity = 0;
      deltaStats.insight = 0;
    } else if (!isWithHunterHere && mode !== 'ministration') {
      deltaStats.familiarity = 0;
      deltaStats.guardedness = 0;
      deltaStats.intimacy = 0;
      if (isWithCrowHere) {
        deltaStats.crowAffinity = Math.max(2, deltaStats.crowAffinity || 2);
      }
    }

    ch(deltaStats);
    const badges = computeStatBadges(deltaStats);
    const reaction = getBloodRitualReactionByStats(stats, bloodBase, reagent, mode);
    const memNow = loadCrossRunMemory();
    const cycleNow = getCurrentCycle();
    const cycleBloodTarget: 'hunter' | 'crow' | null =
      mode === 'distill_crow'
        ? isWithCrowHere
          ? 'crow'
          : null
        : isWithHunterHere
        ? 'hunter'
        : isWithCrowHere
        ? 'crow'
        : null;
    const cycleBlood =
      (mode === 'ministration' || mode === 'distill_crow' || isWithCrowHere) &&
      cycleBloodTarget !== null
        ? getCycleActionDialogue('blood', cycleBloodTarget, cycleNow, memNow)
        : null;
    const cycleReplies =
      cycleBloodTarget !== null && (mode === 'ministration' || mode === 'distill_crow' || isWithCrowHere)
        ? getCyclePlayerReplies(cycleBloodTarget, cycleNow, memNow)
        : [];

    const headerTag =
      mode === 'distill' || mode === 'distill_crow'
        ? '⚗️ พิธีปรุงยาโลหิตของโบสถ์แห่งการรักษา'
        : '🩸 พิธีถ่ายเลือดศักดิ์สิทธิ์ (Blood Ministration)';

    const resolvedSpeaker = isWithCrowHere
      ? 'อีกาโลหิตแห่งเคนเฮิร์สต์'
      : isWithHunterHere && mode !== 'distill_crow'
      ? 'นักล่าปริศนา'
      : 'ผู้บรรยาย';

    const outsideCrowAlchemyBody =
      mode === 'bottle_hunter'
        ? `ท่ามกลางอากาศเย็นชื้นของ${LOCATION_LABELS[currentLocation] || 'โลกภายนอก'} คุณรินโลหิตปาฏิหาริย์ลงขวดแก้วไว้สำรองอย่างระมัดระวัง อีกาโลหิตที่ยืนกอดอกพิงเสาหินมองขวดนั้นด้วยสายตาคมกริบ\n\n"หึ... กลั่นเลือดหอมกรุ่นกลางสายลมข้างนอก เพื่อเก็บกลับไปให้ไอ้นักล่าในคุกใต้ดินอย่างนั้นรึ? ข้าไม่ขัดหรอก... แต่อย่าลืมเสียล่ะว่าใครกำลังยืนเฝ้าเจ้าอยู่ตรงนี้"`
        : mode === 'distill'
        ? `ท่ามกลางเงามืดของ${LOCATION_LABELS[currentLocation] || 'โลกภายนอก'} คุณตั้งตะเกียงและขวดแก้วสกัดโอสถโลหิตอย่างเงียบเชียบ อีกาโลหิตโน้มกายลงมองเปลวไฟสีชาดอย่างสนพระทัย\n\n"ฝีมือการปรุงยาของเจ้าน่าชมเชยเสมอ หมอน้อย... กลิ่นเลือดกับสมุนไพรผสมกันเช่นนี้ ทำให้ข้านึกถึงห้องโอสถของปราสาทเคนเฮิร์สต์เมื่อนานมาแล้ว"`
        : cycleBlood
        ? `${cycleBlood.narrative || reaction.narrative}\n\n${cycleBlood.quote}`
        : `ท่ามกลางสายลมยามค่ำของ${LOCATION_LABELS[currentLocation] || 'โลกภายนอก'} คุณกลั่นยาโลหิตปรุงพิเศษสูตรเคนเฮิร์สต์เสร็จสิ้น อีกาโลหิตยื่นมือสวมถุงมือหนังมารับไออุ่นของขวดแก้วพลางกระตุกยิ้มบาง\n\n"เลือดที่เจ้าสกัดให้ข้าตรงนี้... ย่อมบริสุทธิ์กว่าโอสถปลอมๆ ของศาสนจักรเป็นไหนๆ"`;

    const soloCellBottleBody =
      'ท่ามกลางความเงียบชื้นของห้องขังใต้ดิน คุณใช้ปลายมีดสะอาดกรีดลงบนข้อมือตัวเองเบาๆ ความเจ็บแหลมคมแล่นวาบขึ้นพร้อมหยดเลือดสีแดงคล้ำที่ไหลลงปากขวดแก้วอย่างเชื่องช้า\n\nเมื่อได้ปริมาณพอเหมาะ คุณกดจุกไม้ก๊อกปิดผนึกแล้วพันผ้าห้ามเลือดอย่างเงียบๆ — นี่คือเหตุผลเดียวที่ศาสนจักรกักขังคุณไว้ในห้องนี้ ขวดเลือดพิเศษสำรอง x1 ถูกเก็บไว้ในคลังแล้ว';

    const soloOutsideBody = `ท่ามกลางความเงียบงันของ${LOCATION_LABELS[currentLocation] || 'โลกภายนอก'} คุณจุดตะเกียงแก้วและสกัดโอสถโลหิตอย่างรอบคอบตามลำพัง ไม่มีใครยืนเฝ้าดูอยู่ข้างกาย มีเพียงกลิ่นสมุนไพรและไอน้ำสีชาดลอยฟุ้งเหนือขวดปรุงยา`;

    const resolvedBody = isWithCrowHere
      ? cycleBlood && mode === 'distill_crow'
        ? `${cycleBlood.narrative || outsideCrowAlchemyBody}\n\n${cycleBlood.quote}`
        : outsideCrowAlchemyBody
      : isWithHunterHere && mode !== 'distill_crow'
      ? cycleBlood
        ? `${cycleBlood.narrative || reaction.narrative}\n\n${cycleBlood.quote}`
        : `${reaction.narrative}\n\n${reaction.quote}`
      : isSoloCellBottling
      ? soloCellBottleBody
      : soloOutsideBody;

    openResultReading(
      resolvedSpeaker,
      resolvedBody,
      mode === 'ministration' && isWithHunterHere
        ? bloodBase === 'miracle_self'
          ? [
              {
                text: 'แตะมือหนาที่กำลังพันผ้าพันแผลบนข้อมือเราอย่างแผ่วเบา พร้อมเอ่ยถามว่ามือเขายังสั่นอยู่ไหม',
                action: () => {
                  setCalmPoseLock(true);
                  setCurrentPose('soft');
                  const followDelta = { familiarity: 4, guardedness: -4, intimacy: 4 };
                  ch(followDelta);
                  openResultReading(
                    'นักล่าปริศนา',
                    'เขากดมือคุณไว้แน่นบนขอบผ้าพันแผลอย่างระมัดระวัง ลมหายใจอุ่นผ่าวค่อยๆ สงบลง\n\n"...ไม่สั่นแล้ว ขอบใจที่ห่วง แต่เลือดเจ้ามันหวานหอมจนข้าแทบควบคุมสัญชาตญาณตัวเองไม่อยู่จริงๆ... คราวหน้าอย่าฝืนให้ข้าดื่มมากนัก"',
                    undefined,
                    headerTag,
                    computeStatBadges(followDelta)
                  );
                },
              },
              {
                text: 'ยิ้มบางๆ แม้มุมปากจะซีดเซียว: "แค่เลือดไม่กี่หยดไม่ทำให้หมออย่างข้าเป็นอะไรหรอก... เจ้าต่างหากที่ควรระวังสติของตัวเอง"',
                action: () => {
                  setCalmPoseLock(true);
                  setCurrentPose('guard');
                  const followDelta = { guardedness: -3, familiarity: 3, obsession: 3 };
                  ch(followDelta);
                  openResultReading(
                    'นักล่าปริศนา',
                    'คิ้วเข้มขมวดแน่นเมื่อเห็นสีหน้าซีดเซียวของคุณ เขากดปมผ้าพันแผลเบาลงโดยไม่รู้ตัว ดวงตาใต้ปีกหมวกฉายแววห่วงใยที่ปิดไม่มิด\n\n"...ปากเก่งนักนะเจ้าตัวเล็ก ข้าระวังสติตัวเองอยู่แล้ว... แต่ถ้าเจ้ายอมให้ข้าดื่มอีก รอบหน้าข้าไม่แน่ใจว่าจะหยุดทันไหม"',
                    undefined,
                    headerTag,
                    computeStatBadges(followDelta)
                  );
                },
              },
              {
                text: 'ดึงข้อมือกลับช้าๆ เมื่อเขาพันแผลเสร็จ และเตือนให้เขารักษาระยะห่างตามข้อตกลง',
                action: () => {
                  setCalmPoseLock(true);
                  setCurrentPose('guard');
                  const followDelta = { sanity: 4, familiarity: 2, guardedness: -1 };
                  ch(followDelta);
                  openResultReading(
                    'นักล่าปริศนา',
                    'เขายอมคลายมือปล่อยข้อมือคุณช้าๆ ปลายนิ้วที่ยังมีกลิ่นหอมของโลหิตชะงักค้างกลางอากาศครู่หนึ่งก่อนจะลดลงข้างลำตัว\n\n"...เข้าใจแล้ว ข้าจะจำข้อตกลงไว้... แต่หากเจ้าหน้ามืดล้มลงไป อย่าหาว่าข้าไม่เตือนล่ะ"',
                    undefined,
                    headerTag,
                    computeStatBadges(followDelta)
                  );
                },
              },
              ...cycleReplies.map((rc) => ({
                text: rc.text,
                isHallucination: true,
                action: () => handleCycleForesightSelection(rc),
              })),
            ]
          : [
              {
                text: 'กดสำลีชุบสมุนไพรห้ามเลือดที่ข้อพับแขนเขา พร้อมตรวจวัดชีพจรอย่างใจเย็น',
                action: () => {
                  setCalmPoseLock(true);
                  setCurrentPose('guard');
                  const followDelta = { familiarity: 4, guardedness: -3, intimacy: 2 };
                  ch(followDelta);
                  openResultReading(
                    'นักล่าปริศนา',
                    'เขามองมือคุณที่กดสำลีนิ่งๆ โดยไม่ขยับหนี ก่อนเอ่ยเสียงเรียบสั้น\n\n"...ชีพจรนิ่งแล้ว พอได้ ปล่อยแขนข้าได้"',
                    undefined,
                    headerTag,
                    computeStatBadges(followDelta)
                  );
                },
              },
              {
                text: 'ยื่นผ้าสะอาดให้ซับเหงื่อเย็นๆ และสอบถามอาการข้างเคียงอย่างใส่ใจ',
                action: () => {
                  setCalmPoseLock(true);
                  setCurrentPose('guard');
                  const followDelta = { intimacy: 5, guardedness: -4, sanity: 3 };
                  ch(followDelta);
                  openResultReading(
                    'นักล่าปริศนา',
                    'เขาเหลือบมองผ้าสะอาดในมือคุณนิ่งๆ ครู่หนึ่ง ก่อนจะรับไปซับเหงื่อเย็นที่ขมับอย่างเงียบเชียบ\n\n"...เหงื่อออกนิดหน่อย ไม่มีอะไร ขอบใจ"',
                    undefined,
                    headerTag,
                    computeStatBadges(followDelta)
                  );
                },
              },
              {
                text: 'รีบเก็บเข็มเงินเข้ากล่องยาและถอยรักษาระยะห่างทันที',
                action: () => {
                  setCalmPoseLock(true);
                  setCurrentPose('guard');
                  const followDelta = { sanity: 4, familiarity: 2, guardedness: -1 };
                  ch(followDelta);
                  openResultReading(
                    'นักล่าปริศนา',
                    'เขามองตามขั้นตอนเก็บเข็มเงินและระยะห่างที่คุณรักษาระหว่างกันอย่างสงบ ไม่ได้ก้าวตามเข้ามา\n\n"...ระวังตัวดีนี่ ถูกแล้ว ในห้องนี้ไว้ใจใครไม่ได้ง่ายๆ"',
                    undefined,
                    headerTag,
                    computeStatBadges(followDelta)
                  );
                },
              },
              ...cycleReplies.map((rc) => ({
                text: rc.text,
                isHallucination: true,
                action: () => handleCycleForesightSelection(rc),
              })),
            ]
        : cycleReplies.length > 0
        ? [
            {
              text: 'เก็บเข็มและขวดโลหิตเงียบๆ',
              action: () => closeResultReading(),
            },
            ...cycleReplies.map((rc) => ({
              text: rc.text,
              isHallucination: true,
              action: () => handleCycleForesightSelection(rc),
            })),
          ]
        : undefined,
      cycleNow >= 2 && cycleBlood ? `${headerTag} · รอบที่ ${cycleNow}` : headerTag,
      badges
    );
  };

  // Dynamic Rescue Checker during outside danger / QTE mishaps
  const tryDynamicRescue = (
    locationId: QTELocationId | 'garden',
    isDangerFail: boolean,
    enemyWeapon: WeaponId = 'sawCleaver'
  ): boolean => {
    const cur = statsRef.current;

    // 1. Supporting Faction Rescue Check (Requires Trust >= 30, hard-capped at 45% on QTE fail)
    if (isDangerFail) {
      const patrolCandidates: Array<{
        id: 'eileen' | 'valtr' | 'alfred';
        chance: number;
      }> = [];

      if (locationId === 'tomb_of_oedon') {
        const eChance = calculateAllyRescueChance(cur.eileenTrust ?? 0);
        if (eChance > 0) patrolCandidates.push({ id: 'eileen', chance: eChance });
      }
      if (locationId === 'forbidden_woods') {
        const vChance = calculateAllyRescueChance(cur.valtrTrust ?? 0);
        if (vChance > 0) patrolCandidates.push({ id: 'valtr', chance: vChance });
      }
      if (
        locationId === 'grand_cathedral' &&
        getAlfredSuspicionTier(cur) !== 'gold_ardeo'
      ) {
        const aChance = calculateAllyRescueChance(cur.alfredTrust ?? 0);
        if (aChance > 0) patrolCandidates.push({ id: 'alfred', chance: aChance });
      }

      if (patrolCandidates.length > 0) {
        const cappedChance = Math.min(
          45,
          Math.max(...patrolCandidates.map((p) => p.chance))
        );
        if (Math.random() * 100 < cappedChance) {
          const picked =
            patrolCandidates[Math.floor(Math.random() * patrolCandidates.length)];
          const cutIn = getAllyQTERescueCutIn(picked.id, cur, enemyWeapon);

          setActiveCompanion(cutIn.companion);
          setIsEscortedOutside(true);
          setCurrentLocation(locationId);
          setEileenPoseOverride(cutIn.pose.eileen);
          setAlfredPoseOverride(cutIn.pose.alfred);
          setAlfredEmotionOverride(cutIn.alfredEmotion);
          setValtrPoseOverride(cutIn.pose.valtr);

          triggerImpactFX('clash', true, cutIn.weapon, cutIn.enemyWeapon);
          triggerFeedbackFX(cutIn.isSuspiciousWarning ? 'obsession' : 'affection');
          ch(cutIn.statDelta);

          showToast(
            `${cutIn.speaker} เข้าช่วยชีวิตจาก QTE! (0 ดาเมจ)`,
            cutIn.companion === 'eileen' ? '🦅' : cutIn.companion === 'valtr' ? '⚙️' : '🔨'
          );

          openResultReading(
            cutIn.speaker,
            `${cutIn.narrative}\n\n${cutIn.quote}`,
            undefined,
            cutIn.eventTag,
            computeStatBadges(cutIn.statDelta),
            Boolean(cutIn.isSuspiciousWarning)
          );
          return true;
        }
      }
    }

    // 2. Main Lead Dynamic Rescue (Male Hunter / Bloody Crow)
    const hunterQualified =
      cur.intimacy >= 50 || (cur.guardedness >= 60 && cur.guardedness <= 70);
    const crowQualified =
      (locationId === 'garden' ||
        locationId === 'alleys' ||
        locationId === 'cainhurst' ||
        locationId === 'cainhurst_entrance' ||
        locationId === 'cainhurst_hallway' ||
        locationId === 'cainhurst_throne' ||
        (locationId === 'church_altar' && cur.crowGuardedness <= 20)) &&
      cur.crowGuardedness <= 25 &&
      ((cur.crowIntimacy ?? 5) >= 50 || cur.crowAffinity >= 50);

    if (!hunterQualified && !crowQualified) return false;

    const rescueChance = isDangerFail ? 0.55 : 0.25;
    if (Math.random() > rescueChance) return false;

    let rescuer: 'hunter' | 'crow' = hunterQualified ? 'hunter' : 'crow';
    if (hunterQualified && crowQualified) {
      if (
        locationId === 'garden' ||
        locationId === 'cainhurst' ||
        locationId === 'cainhurst_entrance' ||
        locationId === 'cainhurst_hallway' ||
        locationId === 'cainhurst_throne'
      ) {
        rescuer = 'crow';
      } else if (locationId === 'alleys') {
        rescuer = Math.random() < 0.55 ? 'crow' : 'hunter';
      } else {
        rescuer = 'hunter';
      }
    }

    if (rescuer === 'crow') {
      markVisitedCrowToday();
      setActiveCompanion('crow');
      setCurrentLocation(locationId);
      setCrowPoseOverride('dash');
      triggerImpactFX('clash', true, 'chikage', 'sawCleaver');
      const rescueDelta = {
        crowAffinity: 2,
        crowIntimacy: 3,
        crowObsession: 3,
        crowGuardedness: -2,
      };
      ch(rescueDelta);
      const badges = computeStatBadges(rescueDelta);
      openResultReading(
        'อีกาโลหิตแห่งเคนเฮิร์สต์',
        `เสี้ยววินาทีก่อนคมกรงเล็บหรือกับดักจะปลิดลมหายใจของคุณ เสียงดาบชิคาเงะแหวกอากาศพร้อมละอองเลือดสีชาดพุ่งตัดผ่านความมืด! ร่างสูงในผ้าคลุมขนนกอีกาปักหลักลงตรงหน้าคุณอย่างสง่างาม ฟันอสูรและปัดเป่าภัยร้ายทิ้งโดยที่คุณไม่เสีย HP แม้แต่หยดเดียว\n\n"อย่าบังอาจมาตายข้างถนนสกปรกต่อหน้าข้า... หากเลือดของเจ้าจะหลั่งไหล มันต้องหลั่งเพื่อตระกูลเคนเฮิร์สต์เท่านั้น เข้าใจไหม เจ้าหมอ?"`,
        buildCrowDignityChoices('crow_rescue', 'อีกาโลหิตแห่งเคนเฮิร์สต์'),
        '🦅 อีกาโลหิตพุ่งเข้าช่วยชีวิตกลางคัน! (ไม่เสีย HP)',
        badges,
        false,
        true,
        { crow: 'haughty' }
      );
      return true;
    }

    // Male Hunter Dynamic Rescue (Intimacy >= 50 OR Guardedness 60..70)
    setActiveCompanion('hunter');
    hunterEscortActiveRef.current = true;
    setIsEscortedOutside(true);
    setCurrentLocation(locationId);
    setCurrentPose('combat');
    triggerImpactFX('clash', true, 'sawCleaver', 'chikage');

    const isCaringRescue = cur.intimacy >= 50;
    const isHighObsessionRescue = (cur.obsession ?? 0) >= 45;
    const rescueDelta = isCaringRescue
      ? { intimacy: 3, obsession: 3, guardedness: -2 }
      : { familiarity: 3, intimacy: 2, guardedness: -3 };
    ch(rescueDelta);
    const badges = computeStatBadges(rescueDelta);

    openResultReading(
      'นักล่าปริศนา',
      isCaringRescue
        ? `เสียงซอว์คลีฟเวอร์กางคมเหล็กดังแหวกความมืด ร่างสูงใหญ่ในชุดโค้ทสีดำก้าวเข้าขวางหน้าคุณแล้วฟันอสูรร้ายจนล้มลงในพริบตา ก่อนจะหันมาจับข้อมือคุณไว้แน่นด้วยแววตาเคร่งขรึม (ไม่เสีย HP เลย)\n\n${
            isHighObsessionRescue
              ? '"...เจ้าคิดอะไรอยู่ถึงแอบออกมาข้างนอกคนเดียวแบบนี้... เจ็บตรงไหนไหม บอกแล้วใช่ไหมว่าอย่าออกไปห่างสายตาข้า..."'
              : '"...ออกมาข้างนอกคนเดียวแบบนี้ไม่ระวังตัวเลย เจ็บตรงไหนไหม... ทีหลังอย่าเดินห่างจากข้าแบบนี้อีก"'
          }`
        : `เสียงปืนสั้นและซอว์คลีฟเวอร์ฟาดฟันเงาร่างที่พุ่งเข้าใส่คุณจนกระเด็น นักล่าก้าวออกมาจากเงามืดด้วยสีหน้าเย็นชาและกดดัน พร้อมโยนผ้าพันแผลสะอาดมาให้ (ไม่เสีย HP เลย)\n\n"...อย่าเพิ่งรีบตายเสียก่อนล่ะ เจ้าถุงเลือดของศาสนจักร... หากเจ้าถูกอสูรฉีกอกตายข้างนอกนี่ ข้าจะเอาอะไรไปรายงานพวกนักบวชกัน..."`,
      isCaringRescue ? undefined : buildHunterDignityChoices('field_rescue', 'นักล่าปริศนา'),
      isCaringRescue
        ? '⚔️ นักล่าโผล่มาช่วยไว้เพราะเป็นห่วง! (ไม่เสีย HP)'
        : '⚔️ นักล่าโผล่มาช่วยไว้เพราะกลัวเชลยตาย! (ไม่เสีย HP)',
      badges,
      false,
      !isCaringRescue,
      !isCaringRescue ? { hunter: 'cold' } : undefined
    );
    return true;
  };

  // Apply exploration damage OR trigger Dynamic Rescue
  const applyPlayerDamage = (
    hpLoss: number,
    sanityLoss: number,
    failText: string,
    locationId: QTELocationId,
    eventTag: string,
    enemyWeapon: WeaponId = 'sawCleaver'
  ) => {
    if (tryDynamicRescue(locationId, true, enemyWeapon)) {
      return;
    }

    triggerImpactFX('blood_flash', true);
    const suspicionGain =
      locationId === 'church_altar' || locationId === 'grand_cathedral'
        ? 10
        : locationId === 'alleys'
        ? 8
        : 6;
    const damageDelta = {
      hp: -hpLoss,
      sanity: -sanityLoss,
      churchSuspicion: suspicionGain,
    };
    ch(damageDelta);
    const badges = computeStatBadges(damageDelta);
    openResultReading(
      'ผู้บรรยาย',
      `${failText}\n\nรอยเลือดและความโกลาหลที่ทิ้งไว้ข้างนอกทำให้ศาสนจักรจับร่องรอยได้! (พลังชีวิต HP -${hpLoss}, สติ -${sanityLoss}, ระแวงศาสนจักร +${suspicionGain})`,
      undefined,
      eventTag,
      badges
    );
  };

  // Action 4: Sub-Action Exploration Handler with Dynamic Location Backgrounds & Solo QTE
  const handleExecuteSubAction = (
    locationId: string,
    actionId: string,
    isEscorted: boolean
  ) => {
    const isAlreadyOutside = !isHomeBaseLoc(currentLocation);
    const prevParentLoc = getParentExplorationId(currentLocation);
    const nextParentLoc = locationId;
    const isFreeOutsideTalkOrRest =
      actionId.includes('_meet_') ||
      actionId === 'garden_rest' ||
      actionId === 'cainhurst_walk_hallway' ||
      actionId === 'cainhurst_visit_annalise' ||
      actionId === 'oedon_talk_dweller' ||
      actionId === 'oedon_talk_arianna' ||
      actionId === 'oedon_talk_adella' ||
      actionId === 'oedon_gift_dweller' ||
      actionId === 'oedon_hide_fugitive' ||
      actionId === 'oedon_trade_apothecary' ||
      actionId === 'clinic_trade_apothecary';
    const apCost = !isAlreadyOutside
      ? statsRef.current.hunterBetrayedChurch
        ? 2
        : 3
      : exploreTravelMode === 'switch_location' || isFreeOutsideTalkOrRest
      ? 0
      : 1;

    if (apCost > 0 && statsRef.current.ap < apCost) {
      showToast(
        'พละกำลัง (AP) ไม่เพียงพอสำหรับกิจกรรมนี้ ใช้ขนมปัง/ยาชูกำลัง หรือคุยกับ NPC / ย้ายสถานที่ (0 AP)',
        '⚠️'
      );
      setLowApWarningOpen(true);
      return;
    }

    setShowExploration(false);
    setExploreInitialLocation(null);
    setLowApWarningOpen(false);
    if (apCost > 0) {
      consumeAp(apCost);
    } else {
      playerActedAfterLoadRef.current = true;
    }

    // Direct 0-AP Apothecary Trade opening at Oedon Chapel or Iosefka's Clinic
    if (actionId === 'oedon_trade_apothecary' || actionId === 'clinic_trade_apothecary') {
      const destLoc =
        actionId === 'clinic_trade_apothecary' ? 'iosefkas_clinic' : 'oedon_chapel';
      setCurrentLocation(destLoc);
      setShowApothecaryLocation(destLoc);
      return;
    }

    // Track whether Male Hunter is actually escorting outside (if false & not Crow, hide sprites!)
    hunterEscortActiveRef.current = isEscorted;
    setIsEscortedOutside(isEscorted);

    // Clear previous outside NPC sprite immediately whenever switching to any non-companion activity or changing location
    const isCompanionMeetAction =
      actionId.includes('_meet_') ||
      actionId === 'cainhurst_visit_annalise' ||
      actionId === 'oedon_talk_arianna' ||
      actionId === 'oedon_talk_adella';
    if (!isCompanionMeetAction) {
      outsideNpcLockRef.current = null;
      outsideAlfredRetreatedRef.current = false;
      setActiveCompanion('hunter');
      setCrowPoseOverride(undefined);
      setEileenPoseOverride(undefined);
      setAlfredPoseOverride(undefined);
      setAlfredEmotionOverride(undefined);
      setValtrPoseOverride(undefined);
      setAnnalisePoseOverride(undefined);
      setAnnaliseEmotionOverride(undefined);
      setMariaPoseOverride(undefined);
      setMariaEmotionOverride(undefined);
      setDwellerPoseOverride(undefined);
      setDwellerEmotionOverride(undefined);
      setAriannaPoseOverride(undefined);
      setAriannaEmotionOverride(undefined);
      setAdellaPoseOverride(undefined);
      setAdellaEmotionOverride(undefined);
    } else {
      const stayingSameParentOutside =
        isAlreadyOutside && prevParentLoc === nextParentLoc;
      if (!stayingSameParentOutside) {
        const lockedAtDest = outsideNpcLockRef.current;
        if (lockedAtDest && lockedAtDest.parentLoc === nextParentLoc) {
          setActiveCompanion(lockedAtDest.companion);
        } else {
          setActiveCompanion('hunter');
          setCrowPoseOverride(undefined);
          setEileenPoseOverride(undefined);
          setAlfredPoseOverride(undefined);
          setAlfredEmotionOverride(undefined);
          setValtrPoseOverride(undefined);
          setAnnalisePoseOverride(undefined);
          setAnnaliseEmotionOverride(undefined);
          setMariaPoseOverride(undefined);
          setMariaEmotionOverride(undefined);
          setDwellerPoseOverride(undefined);
          setDwellerEmotionOverride(undefined);
          setAriannaPoseOverride(undefined);
          setAriannaEmotionOverride(undefined);
          setAdellaPoseOverride(undefined);
          setAdellaEmotionOverride(undefined);
        }
      }
    }

    // Schedule Alfred Executioner intercept check STRICTLY within Cathedral Ward locations
    if (
      actionId !== 'cathedral_meet_alfred' &&
      (locationId === 'grand_cathedral' || locationId === 'church_altar')
    ) {
      pendingOutsideAlfredCheckRef.current = true;
    } else {
      pendingOutsideAlfredCheckRef.current = false;
    }

    // Set dynamic background matching current location
    setCurrentLocation(locationId as LocationType);

    // If escorted by Hunter: 0% injury, bonus intimacy & obsession
    const escortBonus = isEscorted ? { intimacy: 6, obsession: 5, guardedness: -5 } : {};
    if (isEscorted) {
      ch(escortBonus);
    }

    // Roll roaming Yharnam monster encounter when sneaking out to outdoor areas (never overrides Oedon Adella ambush)
    if (!isCompanionMeetAction && apCost > 0) {
      const snapEnc = statsRef.current;
      const blockedByAdella = locationId === 'oedon_chapel' && shouldTriggerAdellaAmbush(snapEnc);
      if (!blockedByAdella) {
        const encMonster = rollOutdoorMonsterEncounter(
          locationId as LocationType,
          snapEnc.timePhase,
          Boolean(snapEnc.isBloodMoon),
          isEscorted
        );
        if (encMonster) {
          triggerMonsterEncounter(encMonster, locationId as LocationType, isEscorted);
          return;
        }
      }
    }

    const qteChance = statsRef.current.isBloodMoon ? 0.85 : 0.65;
    const maybeTriggerSoloQTE = (
      loc: QTELocationId,
      onSuccess: (prefix?: string, extraBadges?: StatDeltaBadge[]) => void
    ): boolean => {
      if (isEscorted) return false;
      if (Math.random() < qteChance) {
        setActiveQTE({
          challenge: createSurvivalQTE(loc, statsRef.current.isBloodMoon, statsRef.current),
          onSuccess,
        });
        return true;
      }
      return false;
    };

    // Secret Back Courtyard Garden Sub-Actions (Bloody Crow Secret Rendezvous + Garden)
    if (locationId === 'garden') {
      if (actionId === 'garden_meet_crow') {
        const crowHere = resolveLockedNpcPresence(
          'garden',
          isCrowStalkerLocked(statsRef.current),
          () => Math.random() < 0.85
        );
        if (crowHere) {
          markVisitedCrowToday();
          lockOutsideNpcAt('garden', 'crow', 'อีกาโลหิตแห่งเคนเฮิร์สต์');
          setActiveCompanion('crow');
          setCurrentLocation('garden');
          onUnlockCG('crow_balcony');
          const intro = getCrowEncounterIntro(stats);
          setCrowPoseOverride(intro.pose);

          if (isSecretDuelWoundedReady(statsRef.current, 'crow')) {
            triggerSecretDuelFollowUpScene('crow');
            return;
          }
          if (maybeTriggerCrowAdellaWoundScene()) {
            return;
          }

          openResultReading(
            'อีกาโลหิตแห่งเคนเฮิร์สต์',
            `${intro.narrative}\n\n${intro.quote}`,
            undefined,
            '🦅 จุดนัดพบลับในสวนร้างหลังโบสถ์: อีกาโลหิต'
          );
        } else {
          setActiveCompanion('hunter');
          setIsEscortedOutside(false);
          setCurrentLocation('garden');
          const missDelta = { sanity: 3 };
          ch(missDelta);
          openResultReading(
            'ผู้บรรยาย',
            'คุณแอบย่องเข้ามาในซุ้มหินของสวนร้างหลังโบสถ์ ทว่าคืนนี้ไม่มีเงาของอีกาโลหิตซ่อนอยู่ที่นี่... บนแผ่นหินเปียกชื้นมีเพียงกลีบดอกลูเมนและขนนกอีกาสีดำตกอยู่หนึ่งเส้น เขาคงออกไปเคลื่อนไหวหลบเวรยามของอัลเฟรดในย่านอื่น',
            undefined,
            '✦ สวนร้างหลังโบสถ์: ไร้วี่แววอีกาโลหิตในยามนี้',
            computeStatBadges(missDelta)
          );
        }
      } else if (actionId === 'garden_rest') {
        const delta = { sanity: 18, ...escortBonus };
        ch({ sanity: 18 });
        const badges = computeStatBadges(delta);
        openResultReading(
          'ผู้บรรยาย',
          isEscorted
            ? 'ร่างสูงใหญ่ในชุดโค้ทสีดำยืนคุมเชิงข้างกายคุณใต้แสงหมอกสีขาว คอยใช้ตัวบังลมหนาวให้คุณอย่างเงียบงัน ทำให้คุณได้พักผ่อนอย่างปลอดภัยและจิตใจสงบเปี่ยมสุข'
            : 'คุณนั่งพักบนม้านั่งหินเก่าในสวนร้างหลังโบสถ์ กลิ่นหอมบริสุทธิ์ของดอกไม้สีขาวลอยอบอวล ช่วยชำระล้างความเหนื่อยล้าและความวิปลาสในจิตใจ',
          undefined,
          '✦ สวนร้างหลังโบสถ์: นั่งพักผ่อน',
          badges
        );
      } else if (actionId === 'garden_find_seeds') {
        const foundLumen = Math.random() > 0.3;
        const seedFound = foundLumen ? 'เมล็ดดอกลูเมนสีขาว' : 'เมล็ดกุหลาบโลหิต';
        setStats((prev) => ({
          ...prev,
          inventory: {
            ...prev.inventory,
            lumenSeed: foundLumen ? prev.inventory.lumenSeed + 1 : prev.inventory.lumenSeed,
            bloodRoseSeed: !foundLumen ? prev.inventory.bloodRoseSeed + 1 : prev.inventory.bloodRoseSeed,
          },
        }));
        showToast(`ได้รับ: ${seedFound} x1`, '🌱');
        const badges = computeStatBadges(escortBonus);
        openResultReading(
          'ผู้บรรยาย',
          `คุณก้มลงคุ้ยหาตามซอกดินดำชื้นแฉะใต้ต้นไม้โบราณ และค้นพบ "${seedFound}" นำกลับไปปลูกในแปลงหลังโบสถ์ได้!`,
          undefined,
          '✦ สวนร้างหลังโบสถ์: ค้นหาเมล็ดพันธุ์',
          badges
        );
      } else if (actionId === 'garden_pick_flower') {
        setStats((prev) => ({
          ...prev,
          inventory: {
            ...prev.inventory,
            lumen: prev.inventory.lumen + 1,
            lumenBandage: (prev.inventory.lumenBandage || 0) + 1,
          },
        }));
        showToast('ได้รับ: บุปผาดารา x1 & ผ้าพันแผลชุบสมุนไพรลูเมน x1', '🌸', 'lumenBandage');
        const delta = { intimacy: 5, ...escortBonus };
        ch({ intimacy: 5 });
        const badges = computeStatBadges(delta);
        openResultReading(
          'ผู้บรรยาย',
          'คุณบรรจงเด็ดดอกลูเมนสีขาวบริสุทธิ์หนึ่งช่อ และเตรียม "ผ้าพันแผลชุบสมุนไพรลูเมน" ซ่อนไว้ใต้ผ้าคลุมเพื่อมอบแด่นักล่าในห้องขัง',
          undefined,
          '✦ สวนร้างหลังโบสถ์: เด็ดดอกไม้ศักดิ์สิทธิ์',
          badges
        );
      }
    }

    // Alleys Sub-Actions (General supplies, herbs & city patrols — no companion hub)
    else if (locationId === 'alleys') {
      if (actionId === 'alleys_scavenge') {
        const rewardScavenge = (qtePrefix = '', extraBadges: StatDeltaBadge[] = []) => {
          const found = Math.random() > 0.5 ? 'bread' : 'herb';
          const bonusApItem = Math.random() > 0.45 ? 'bloodSedative' : 'lumenNectar';
          setStats((prev) => ({
            ...prev,
            inventory: {
              ...prev.inventory,
              [found]: prev.inventory[found] + 1,
              [bonusApItem]: (prev.inventory[bonusApItem] || 0) + 1,
            },
          }));
          const bonusLabel =
            bonusApItem === 'lumenNectar' ? 'น้ำอมฤตดอกลูเมน' : 'ยาชูกำลังโบราณ';
          showToast(
            `ได้รับ: ${found === 'bread' ? 'ขนมปังแข็งครึ่งก้อน' : 'สมุนไพรห้ามเลือด'} x1 & ${bonusLabel} x1`,
            '📦',
            bonusApItem
          );
          const badges = [...computeStatBadges(escortBonus), ...extraBadges];
          openResultReading(
            'ผู้บรรยาย',
            `${qtePrefix}${
              isEscorted
                ? `นักล่าใช้มีดซอว์คลีฟเวอร์กวาดเศษซากหินเปิดทางให้คุณอย่างง่ายดาย ทำให้คุณเก็บ "${found === 'bread' ? 'ขนมปังแข็งครึ่งก้อน' : 'สมุนไพร'}" ได้อย่างปลอดภัยไร้รอยขีดข่วน!`
                : `คุณคุ้ยหาเสบียงใต้ซากอาคารเก่าและเก็บ "${found === 'bread' ? 'ขนมปังแข็งครึ่งก้อน' : 'สมุนไพร'}" พร้อม "${bonusLabel}" กลับมาได้สำเร็จ!`
            }`,
            undefined,
            '✦ ตรอกมืดในยาร์แธม: คุ้ยหาเสบียงสำเร็จ',
            badges
          );
        };

        if (maybeTriggerSoloQTE('alleys', (p, eb) => rewardScavenge(p, eb))) {
          return;
        }
        if (!isEscorted && Math.random() < (statsRef.current.isBloodMoon ? 0.5 : 0.25)) {
          applyPlayerDamage(
            statsRef.current.isBloodMoon ? 20 : 14,
            8,
            'คุณคุ้ยหาเสบียงท่ามกลางซากปรักหักพัง แต่โชคร้ายถูกเศษกระจกเปื้อนเลือดบาดลึกที่แขน!',
            'alleys',
            '✦ ตรอกมืดในยาร์แธม: บาดเจ็บระหว่างหาเสบียง'
          );
          return;
        }
        rewardScavenge();
      } else if (actionId === 'alleys_eavesdrop') {
        const rewardEavesdrop = (qtePrefix = '', extraBadges: StatDeltaBadge[] = []) => {
          const foundGift = Math.random() > 0.5 ? 'whetstone' : 'warmHerbTea';
          setStats((prev) => ({
            ...prev,
            inventory: {
              ...prev.inventory,
              [foundGift]: (prev.inventory[foundGift] || 0) + 1,
            },
          }));
          showToast(
            `เก็บได้ระหว่างดักฟัง: ${foundGift === 'whetstone' ? 'หินลับอาวุธหยาบ' : 'ชาสมุนไพรอุ่นๆ'} x1`,
            '🎁',
            foundGift
          );
          const delta = { sanity: 4, ...escortBonus };
          ch({ sanity: 4 });
          const badges = [...computeStatBadges(delta), ...extraBadges];
          openResultReading(
            'ผู้บรรยาย',
            `${qtePrefix}คุณแอบซุ่มหลังถังไม้ ฟังหน่วยลาดตระเวนและชาวเมืองกระซิบถึงการเคลื่อนกำลังของศาสนจักรโดยไม่ถูกพบตัว (ระแวงศาสนจักร +0) พร้อมเก็บ "${foundGift === 'whetstone' ? 'หินลับอาวุธหยาบ' : 'ชาสมุนไพรอุ่นๆ'}" ที่ตกอยู่ข้างกองไฟกลับมาได้ด้วย!`,
            undefined,
            '✦ ตรอกมืดในยาร์แธม: แอบดักฟังเวรยามทั่วไป',
            badges
          );
        };
        if (maybeTriggerSoloQTE('alleys', (p, eb) => rewardEavesdrop(p, eb))) {
          return;
        }
        rewardEavesdrop();
      } else if (actionId === 'alleys_deep_danger') {
        const rewardDeep = (qtePrefix = '', extraBadges: StatDeltaBadge[] = []) => {
          if (isEscorted) {
            triggerImpactFX('clash', true);
          }
          setStats((prev) => ({
            ...prev,
            inventory: { ...prev.inventory, moonFlowerSeed: prev.inventory.moonFlowerSeed + 1 },
          }));
          showToast('ได้รับ: เมล็ดดอกไม้จันทราหายาก x1!', '✨');
          const badges = [...computeStatBadges(escortBonus), ...extraBadges];
          openResultReading(
            'ผู้บรรยาย',
            `${qtePrefix}${
              isEscorted
                ? 'อสูรตัวมหึมาพุ่งเข้ามาในตรอก แต่นักล่าก้าวขึ้นมาขวาง ฟันมันขาดเป็นสองท่อนในพริบตา! และช่วยคุณหยิบ "เมล็ดดอกไม้จันทรา" อันล้ำค่าที่ตกอยู่บนพื้นขึ้นมา'
                : 'คุณแอบลอบผ่านรังอสูรอย่างหวุดหวิด และเก็บ "เมล็ดดอกไม้จันทรา" วัตถุศักดิ์สิทธิ์ที่ผลิบานเฉพาะใต้แสงจันทร์กลับมาได้!'
            }`,
            undefined,
            '✦ ตรอกมืดในยาร์แธม: ได้รับเมล็ดดอกไม้จันทรา',
            badges
          );
        };

        if (maybeTriggerSoloQTE('alleys', (p, eb) => rewardDeep(p, eb))) {
          return;
        }
        if (!isEscorted && Math.random() < (statsRef.current.isBloodMoon ? 0.65 : 0.35)) {
          applyPlayerDamage(
            statsRef.current.isBloodMoon ? 28 : 20,
            12,
            'คุณเดินลึกเข้าไปในตรอกมืดและถูกฝูงคนคลั่งที่กระหายเลือดพุ่งเข้าทำร้าย! คุณต้องวิ่งหนีสุดชีวิตจนสะบักสะบอม!',
            'alleys',
            '✦ ตรอกมืดในยาร์แธม: เผชิญหน้าฝูงคนคลั่ง'
          );
          return;
        }
        rewardDeep();
      }
    }

    // Upper Window Balcony Sub-Actions (Quiet observation & spying — NO Eileen, NO Crow)
    else if (locationId === 'cainhurst') {
      if (actionId === 'balcony_gaze_moon') {
        const delta = { sanity: 10, ...escortBonus };
        ch({ sanity: 10 });
        const badges = computeStatBadges(delta);
        openResultReading(
          'ผู้บรรยาย',
          'คุณยืนรับลมหนาวยะเยือกบนระเบียงหน้าต่างชั้นบน มองดูดวงจันทร์และหอนาฬิกาที่เงียบสงัด ปราศจากเงาของไอลีนหรืออีกาโลหิต จิตใจที่สับสนค่อยๆ สงบนิ่งลง',
          undefined,
          '✦ ระเบียงหน้าต่างชั้นบน: ยืนรับลมหนาวใต้แสงจันทร์',
          badges
        );
      } else if (actionId === 'balcony_meet_knight') {
        setActiveCompanion('hunter');
        setIsEscortedOutside(false);
        setCurrentLocation('cainhurst');
        const traceDelta = { sanity: 3 };
        ch(traceDelta);
        openResultReading(
          'ผู้บรรยาย',
          'บนระเบียงหินสูงแห่งนี้ว่างเปล่าทั้งอีกาโลหิตและนักล่าอีกาไอลีน... คุณพบเพียงริบบิ้นสีดำและรอยหมึกสั้นๆ ใต้ก้อนหินที่เขียนเตือนว่า "อัลเฟรดเริ่มเดินตรวจตราระเบียงบนถี่ขึ้น ข้าจึงย้ายจุดนัดพบลับลงไปที่ สวนร้างหลังโบสถ์ (Secret Back Courtyard Garden) เพื่อแยกตัวจากสายตาพวกศาสนจักร"',
          undefined,
          '🦅 เบาะแส: อีกาโลหิตย้ายจุดนัดพบไปสวนร้างหลังโบสถ์แล้ว',
          computeStatBadges(traceDelta)
        );
      } else if (actionId === 'balcony_spy_church') {
        const rewardSpy = (qtePrefix = '', extraBadges: StatDeltaBadge[] = []) => {
          const crowGift = Math.random() > 0.5 ? 'cainhurstCrest' : 'moonPerfume';
          setStats((prev) => ({
            ...prev,
            inventory: {
              ...prev.inventory,
              [crowGift]: (prev.inventory[crowGift] || 0) + 1,
            },
          }));
          showToast(
            `ค้นพบ: ${crowGift === 'cainhurstCrest' ? 'ตราสัญลักษณ์เงินเคนเฮิร์สต์โบราณ' : 'น้ำหอมกลั่นจากดอกไม้จันทรา'} x1`,
            '🎁',
            crowGift
          );
          const delta = { ...escortBonus };
          const badges = [...computeStatBadges(delta), ...extraBadges];
          openResultReading(
            'ผู้บรรยาย',
            `${qtePrefix}คุณแอบชะโงกมองลานพิธีการของศาสนจักรเบื้องล่าง จดจำตารางเวรยามได้โดยไม่ทิ้งร่องรอย (ระแวงศาสนจักร +0) และเก็บ "${crowGift === 'cainhurstCrest' ? 'ตราสัญลักษณ์เงินเคนเฮิร์สต์โบราณ' : 'น้ำหอมกลั่นจากดอกไม้จันทรา'}" ที่หล่นข้างขอบระเบียงหินกลับมาได้!`,
            undefined,
            '✦ ระเบียงหน้าต่างชั้นบน: สอดแนมลานพิธีศาสนจักร',
            badges
          );
        };
        if (maybeTriggerSoloQTE('cainhurst', (p, eb) => rewardSpy(p, eb))) {
          return;
        }
        rewardSpy();
      }
    }

    // Research Hall Sub-Actions (Herbs, elixir & regular Church guards — no companion hub)
    else if (locationId === 'church_altar') {
      if (actionId === 'church_surrender_blood') {
        setStats((prev) => ({
          ...prev,
          inventory: {
            ...prev.inventory,
            bread: prev.inventory.bread + 2,
            herb: prev.inventory.herb + 2,
          },
        }));
        showToast('ได้รับ: ขนมปังแข็ง x2, สมุนไพร x2', '🍞');
        const delta = { hp: -12, sanity: -12, insight: 4, churchSuspicion: 15, ...escortBonus };
        ch({ hp: -12, sanity: -12, insight: 4, churchSuspicion: 15 });
        const badges = computeStatBadges(delta);
        openResultReading(
          'นักบวชศาสนจักร',
          'นักบวชเวรยามใช้เข็มเงินเจาะสูบโลหิตปาฏิหาริย์จากแขนของคุณไปหนึ่งขวดใหญ่ พร้อมโยนอาหารและยาสมุนไพรชั้นดีให้เป็นค่าตอบแทน... แต่ร่างกายของคุณเสียเลือดและอ่อนล้า (HP -12, สติ -12, Insight (การหยั่งรู้) +4)',
          undefined,
          '✦ หอวิจัยศาสนจักร: มอบโลหิตแลกเสบียง',
          badges
        );
      } else if (actionId === 'church_steal_records') {
        const rewardSteal = (qtePrefix = '', extraBadges: StatDeltaBadge[] = []) => {
          setStats((prev) => ({
            ...prev,
            inventory: { ...prev.inventory, umbilicalCord: prev.inventory.umbilicalCord + 1 },
          }));
          showToast('ค้นพบ: สะดือทารกศักดิ์สิทธิ์ (Third of Umbilical Cord)!', '👁️');
          const delta = { sanity: -10, insight: 10, churchSuspicion: 20, ...escortBonus };
          ch({ sanity: -10, insight: 10, churchSuspicion: 20 });
          const badges = [...computeStatBadges(delta), ...extraBadges];
          openResultReading(
            'ผู้บรรยาย',
            `${qtePrefix}คุณอาศัยจังหวะทหารยามศาสนจักรเดินลับมุมตึก แอบสะเดาะกลอนหีบเหล็กใต้แท่นบูชา และค้นพบชิ้นส่วน "สะดือทารกศักดิ์สิทธิ์" ที่ศาสนจักรซ่อนไว้! (Insight (การหยั่งรู้) +10)`,
            undefined,
            '✦ หอวิจัยศาสนจักร: ขโมยสะดือทารกศักดิ์สิทธิ์',
            badges
          );
        };
        if (maybeTriggerSoloQTE('church_altar', (p, eb) => rewardSteal(p, eb))) {
          return;
        }
        rewardSteal();
      } else if (actionId === 'church_brew_elixir') {
        const rewardBrew = (qtePrefix = '', extraBadges: StatDeltaBadge[] = []) => {
          setStats((prev) => ({
            ...prev,
            inventory: {
              ...prev.inventory,
              bloodElixir: (prev.inventory.bloodElixir || 0) + 1,
              lumenNectar: (prev.inventory.lumenNectar || 0) + 1,
            },
          }));
          showToast('กลั่นสำเร็จ: ยาโลหิตปรุงพิเศษ x1 & น้ำอมฤตดอกลูเมน x1!', '🍷', 'lumenNectar');
          setActiveCompanion('hunter');
          setIsEscortedOutside(false);
          setCurrentLocation('church_altar');
          openResultReading(
            'ผู้บรรยาย',
            `${qtePrefix}คุณอาศัยจังหวะหลบเวรยามนักบวชศาสนจักร ลอบกลั่น "ยาโลหิตปรุงพิเศษ" และ "น้ำอมฤตดอกลูเมน" จากโต๊ะโอสถในหอวิจัยจนสำเร็จอย่างเงียบเชียบ ก่อนจะรีบถอนตัวออกมาก่อนรอบตรวจตราถัดไป`,
            undefined,
            '⚗️ หอวิจัยศาสนจักร: กลั่นยาโลหิตปรุงพิเศษสำเร็จ',
            [...computeStatBadges(escortBonus), ...extraBadges]
          );
        };
        if (maybeTriggerSoloQTE('church_altar', (p, eb) => rewardBrew(p, eb))) {
          return;
        }
        rewardBrew();
      } else if (actionId === 'church_confront_choir') {
        const resolveChoirConfront = (qtePrefix = '', extraBadges: StatDeltaBadge[] = []) => {
          setStats((prev) => ({
            ...prev,
            storyFlags: { ...(prev.storyFlags || {}), choir_artificial_god_clue: true },
            inventory: {
              ...prev.inventory,
              bloodSedative: (prev.inventory.bloodSedative || 0) + 1,
            },
          }));
          const delta = { insight: 8, sanity: -6, churchSuspicion: 8, bloodEchoes: 65, ...escortBonus };
          ch({ insight: 8, sanity: -6, churchSuspicion: 8, bloodEchoes: 65 });
          triggerFeedbackFX('obsession');
          audioManager.playEldritchFleshWhisper(0.65);
          showToast('ได้เบาะแส The Choir & ยาระงับประสาท x1 (+65 Echoes)', '👁️', 'bloodSedative');
          const choirObsessedNow = isChoirAddicted(statsRef.current);
          if (choirObsessedNow) {
            setStats((prev) => ({
              ...prev,
              storyFlags: {
                ...(prev.storyFlags || {}),
                choir_addicted_plot_revealed: true,
              },
            }));
          }
          setActiveCompanion('choir');
          setChoirPoseOverride(choirObsessedNow ? 'whip' : 'rosmarinus');
          setChoirEmotionOverride(choirObsessedNow ? 'smirk' : 'syringe');
          openResultReading(
            choirObsessedNow ? 'นักบวชระดับสูงผู้เสพติดโลหิต · The Choir' : 'นักวิจัยระดับสูง The Choir',
            choirObsessedNow
              ? `${qtePrefix}หลังเสาหินอ่อนของหอวิจัย นักบวชระดับสูงแห่งกลุ่ม The Choir กำลังดึงเข็มเงินออกจากเส้นเลือดที่ข้อมือตนเองด้วยมืออันสั่นเทา! รอยเลือดสีแดงเข้มของคุณช่วยกดเสียงกรีดร้องของเทพโบราณในกะโหลกของมันลงได้ชั่วคราว ก่อนที่ดวงตาใต้ผ้าปิดตาจะเบิกโพลงอย่างคลั่งไคล้และละโมบ...\n\n"...อึก... ช่างหอมหวานและบริสุทธิ์เหลือเกิน... โลหิตของ **'ภาชนะแห่งโลหิตบริสุทธิ์'** เพียงหยดเดียวก็ทำให้ข้าทนเสียง Great Ones ได้ทั้งคืน! หึ... บอกสภาเบื้องบนให้เตรียมยาพิษกับนักฆ่าไว้ **เราต้องกำจัด Male Hunter ทิ้งเสีย!** แล้วลักพาตัวภาชนะผู้นั้นขึ้นไปขังบนหอคอยชั้นบนสุดของ The Choir เพื่อเป็นสมบัติของเราแต่เพียงฝ่ายเดียว!"\n\nคุณรีบจดจำแผนร้ายนั้นและฉวยยาระงับประสาทพร้อมถุง Blood Echoes ติดมือออกมาอย่างเร่งด่วน!`
              : `${qtePrefix}หลังเสาหินอ่อนของหอวิจัย นักวิจัยสวมผ้าปิดตาแห่งกลุ่ม The Choir กำลังตรวจวัดหลอดแก้วบรรจุเลือดของผู้ถูกจองจำในความเงียบงัน...\n\n"เลือดต้านความคลั่งของหมอใต้ดินผู้นั้นบริสุทธิ์เกินกว่าจะปล่อยให้สูญเปล่า... หากเรากลั่นมันเข้ากับของเหลวสมองดาราได้สำเร็จ เราจะสามารถสร้าง Great One เทียมขึ้นใหม่ในนามของ Healing Church!"\n\nคุณรีบเก็บข้อมูลและฉวยยาระงับประสาทพร้อมถุง Blood Echoes ติดมือออกมาก่อนที่พวกมันจะปิดล้อมทางเดิน`,
            [
              {
                text: '🔍 จดจำรหัสห้องทดลองและรีบถอยออก (Insight +3)',
                action: () => {
                  const bonus = { insight: 3 };
                  ch(bonus);
                  openResultReading(
                    'ผู้บรรยาย',
                    'คุณจดจำตราประทับและสูตรเชื่อมต่อประสาทของกลุ่ม The Choir ไว้ในความทรงจำอย่างแม่นยำ ก่อนจะถอยหลบออกมาจากโถงหอวิจัย',
                    undefined,
                    '👁️ บันทึกลับกลุ่ม The Choir',
                    computeStatBadges(bonus)
                  );
                },
              },
              {
                text: '🩸 ลอบหยิบหลอดตัวอย่างเลือดคืนมาทำลาย (-6 ความระแวงศาสนจักร)',
                action: () => {
                  const bonus = { churchSuspicion: -6, sanity: 4 };
                  ch(bonus);
                  openResultReading(
                    'ผู้บรรยาย',
                    'คุณแอบสับเปลี่ยนหลอดตัวอย่างเลือดบนถาดโลหะด้วยน้ำเกลือใส เพื่อชะลอการทดลองสร้าง Great One เทียมของพวกมันไปได้อีกหลายวัน',
                    undefined,
                    '✦ ขัดขวางแผนการ The Choir',
                    computeStatBadges(bonus)
                  );
                },
              },
            ],
            '👁️ หอวิจัย: แผนสร้าง Great One เทียมของ The Choir',
            [...computeStatBadges(delta), ...extraBadges],
            false,
            false,
            { choir: choirObsessedNow ? 'smirk' : 'syringe' }
          );
        };
        if (maybeTriggerSoloQTE('church_altar', (p, eb) => resolveChoirConfront(p, eb))) {
          return;
        }
        resolveChoirConfront();
      }
    }

    // Forbidden Woods Windmill Sub-Actions (Valtr & The League Primary Hub — Exterior + Gear Room Interior)
    else if (locationId === 'forbidden_woods') {
      if (actionId === 'woods_meet_valtr') {
        const isPrimeTime =
          statsRef.current.timePhase === 'บ่าย' || statsRef.current.timePhase === 'พลบค่ำ';
        const valtrHere =
          !isEscorted &&
          resolveLockedNpcPresence(
            'forbidden_woods',
            isPrimeTime,
            () => Math.random() < 0.8
          );
        if (valtrHere) {
          pendingOutsideAlfredCheckRef.current = false;
          triggerSupportingEncounter(
            rollValtrEncounter(statsRef.current, 'forbidden_woods'),
            'woods_windmill_interior'
          );
          return;
        }
        setCurrentLocation('woods_windmill_interior');
        const delta = { sanity: 4, ...escortBonus };
        ch({ sanity: 4 });
        openResultReading(
          'ผู้บรรยาย',
          isEscorted
            ? 'คุณและนักล่าเปิดประตูไม้ก้าวเข้ามาในห้องเฟืองไม้ด้านในกังหันลมริมป่าต้องห้าม ทว่ายามนี้นายตำรวจหมวกถังเหล็กคงออกไปตระเวนล่าอสูรในป่าลึก มีเพียงตะเกียงน้ำมันส่องต้องเฟืองไม้ยักษ์ที่หยุดหมุน'
            : 'คุณเปิดประตูเข้าด้านในห้องเฟืองไม้ของกังหันลมป่าต้องห้าม (ช่วงบ่ายและพลบค่ำจะพบ Valtr ประจำการอยู่ตรงนี้เป็นประจำ) บนลังไม้มีรอยครูดของ Whirligig Saw และกลิ่นยาสมุนไพรโบราณ',
          undefined,
          '⚙️ ด้านในกังหันลมป่าต้องห้าม: ไม่พบร่องรอย Valtr ในเวลานี้',
          computeStatBadges(delta)
        );
      } else if (actionId === 'woods_hunt_vermin') {
        const rewardWoodsHunt = (qtePrefix = '', extraBadges: StatDeltaBadge[] = []) => {
          const rewardKey = Math.random() > 0.48 ? 'bloodSedative' : 'doctorBloodVial';
          setStats((prev) => ({
            ...prev,
            inventory: {
              ...prev.inventory,
              [rewardKey]: (prev.inventory[rewardKey] || 0) + 1,
            },
          }));
          const rewardLabel =
            rewardKey === 'doctorBloodVial'
              ? 'ขวดเลือดหมอปรุงพิเศษ'
              : 'ยาชูกำลังโบราณ (+3 AP)';
          showToast(`เก็บได้หน้าทางเข้ากังหันลม: ${rewardLabel} x1`, '📦', rewardKey);
          openResultReading(
            'ผู้บรรยาย',
            `${qtePrefix}คุณสำรวจลานหินหน้าทางเข้ากังหันลมริมป่าต้องห้ามและเก็บ "${rewardLabel}" จากเป้ของนักล่าที่ร่วงหล่นข้างตะเกียงกลับมาได้!`,
            undefined,
            '🌲 ทางเข้ากังหันลมป่าต้องห้าม: ล่าอสูรและค้นหาเสบียงสำเร็จ',
            [...computeStatBadges(escortBonus), ...extraBadges]
          );
        };
        if (!isEscorted) {
          // Higher beast encounter rate so players can earn Vermin drops via QTE survival
          setActiveQTE({
            challenge: createSurvivalQTE(
              'forbidden_woods',
              statsRef.current.isBloodMoon,
              statsRef.current
            ),
            onSuccess: (p, eb) => rewardWoodsHunt(p, eb),
          });
          return;
        }
        rewardWoodsHunt();
      } else if (actionId === 'woods_gather_herbs') {
        const rewardHerbs = (qtePrefix = '', extraBadges: StatDeltaBadge[] = []) => {
          setStats((prev) => ({
            ...prev,
            inventory: {
              ...prev.inventory,
              herb: (prev.inventory.herb || 0) + 1,
              boneMeal: (prev.inventory.boneMeal || 0) + 1,
            },
          }));
          showToast('เก็บได้: สมุนไพรห้ามเลือด x1 & ปุ๋ยกระดูกสัตว์อสูร x1', '🌿');
          openResultReading(
            'ผู้บรรยาย',
            `${qtePrefix}ท่ามกลางพุ่มเฟิร์นชื้นแฉะรอบกระท่อม คุณเก็บสมุนไพรสดและผงกระดูกสัตว์อสูร (Bone Meal) กลับมาเพาะปลูกได้สำเร็จ!`,
            undefined,
            '🌲 ป่าต้องห้าม: เก็บสมุนไพรและผงกระดูก',
            [...computeStatBadges(escortBonus), ...extraBadges]
          );
        };
        if (maybeTriggerSoloQTE('forbidden_woods', (p, eb) => rewardHerbs(p, eb))) {
          return;
        }
        rewardHerbs();
      }
    }

    // Tomb of Oedon Sub-Actions (Eileen the Crow Primary Hub)
    else if (locationId === 'tomb_of_oedon') {
      if (actionId === 'tomb_meet_eileen') {
        const shouldTriggerCrowClashWounded =
          !isEscorted &&
          !statsRef.current.storyFlags?.eileen_crow_clash_saved &&
          (statsRef.current.crowAffinity >= 25 ||
            statsRef.current.crowClashesTriggered >= 1 ||
            statsRef.current.day >= 6);
        if (shouldTriggerCrowClashWounded) {
          setStats((prev) => ({
            ...prev,
            storyFlags: {
              ...(prev.storyFlags || {}),
              eileen_crow_clash_saved: true,
            },
          }));
          triggerSupportingEncounter(
            createEileenCrowClashWoundedEncounter(statsRef.current),
            'tomb_of_oedon'
          );
          return;
        }
        const isPrimeTime =
          statsRef.current.timePhase === 'พลบค่ำ' || statsRef.current.timePhase === 'รัตติกาล';
        const eileenHere =
          !isEscorted &&
          resolveLockedNpcPresence(
            'tomb_of_oedon',
            isPrimeTime,
            () => Math.random() < 0.78
          );
        if (eileenHere) {
          pendingOutsideAlfredCheckRef.current = false;
          triggerSupportingEncounter(
            rollEileenEncounter(statsRef.current, 'tomb_of_oedon'),
            'tomb_of_oedon'
          );
          return;
        }
        const delta = { sanity: 5, ...escortBonus };
        ch({ sanity: 5 });
        openResultReading(
          'ผู้บรรยาย',
          isEscorted
            ? 'ลานหินสุสานโอเดียนสงบเงียบภายใต้หมอกจาง ไอลีนคงหลบเลี่ยงสายตาของนักล่าข้างกายคุณไปซ่อนตัวบนหลังคาโบสถ์'
            : 'คุณเดินผ่านประตูเหล็กสุสานโอเดียนแต่ยังไม่พบตัวไอลีน (ช่วงพลบค่ำและรัตติกาลเธอมักมาเฝ้าสุสานนี้เป็นประจำ) เหลือเพียงขนนกอีกาสีดำบนแท่นหิน',
          undefined,
          '🦅 สุสานโอเดียน: รอคอยเงาอีกาเฒ่า',
          computeStatBadges(delta)
        );
      } else if (actionId === 'tomb_hunt_mad_hunter') {
        const rewardTombHunt = (qtePrefix = '', extraBadges: StatDeltaBadge[] = []) => {
          const itemKey = Math.random() > 0.5 ? 'lumenBandage' : 'whetstone';
          setStats((prev) => ({
            ...prev,
            inventory: {
              ...prev.inventory,
              [itemKey]: (prev.inventory[itemKey] || 0) + 1,
            },
          }));
          const label =
            itemKey === 'lumenBandage' ? 'ผ้าพันแผลชุบสมุนไพรลูเมน' : 'หินลับอาวุธหยาบ';
          showToast(`เก็บได้จากสุสาน: ${label} x1`, '🎁', itemKey);
          openResultReading(
            'ผู้บรรยาย',
            `${qtePrefix}หลังขับไล่นักล่าคลั่งออกจากลานสุสานได้สำเร็จ คุณพบ "${label}" ตกอยู่ข้างตะเกียงหิน!`,
            undefined,
            '🪦 สุสานโอเดียน: ระงับภัยนักล่าคลั่งเลือด',
            [...computeStatBadges(escortBonus), ...extraBadges]
          );
        };
        if (!isEscorted) {
          setActiveQTE({
            challenge: createSurvivalQTE(
              'tomb_of_oedon',
              statsRef.current.isBloodMoon,
              statsRef.current
            ),
            onSuccess: (p, eb) => rewardTombHunt(p, eb),
          });
          return;
        }
        rewardTombHunt();
      } else if (actionId === 'tomb_inspect_graves') {
        const rewardGraves = (qtePrefix = '', extraBadges: StatDeltaBadge[] = []) => {
          setStats((prev) => ({
            ...prev,
            inventory: {
              ...prev.inventory,
              warmHerbTea: (prev.inventory.warmHerbTea || 0) + 1,
            },
          }));
          const delta = { sanity: 6, toxic: -5, ...escortBonus };
          ch({ sanity: 6, toxic: -5 });
          showToast('พบไอเทม: ชาสมุนไพรอุ่นๆ x1', '🍵', 'warmHerbTea');
          openResultReading(
            'ผู้บรรยาย',
            `${qtePrefix}คุณสำรวจป้ายหินโบราณและพก "ชาสมุนไพรอุ่นๆ" จากหีบเสบียงข้างสุสานกลับมา สายลมยามค่ำคืนช่วยชะล้างไอคาวเลือดให้จางลง`,
            undefined,
            '🪦 สุสานโอเดียน: สำรวจแท่นหินสุสาน',
            [...computeStatBadges(delta), ...extraBadges]
          );
        };
        if (maybeTriggerSoloQTE('tomb_of_oedon', (p, eb) => rewardGraves(p, eb))) {
          return;
        }
        rewardGraves();
      }
    }

    // Cathedral Ward Altar & Balcony Sub-Actions (Alfred & Executioners Primary Hub — 3 uploaded scenes)
    else if (locationId === 'grand_cathedral') {
      if (actionId === 'cathedral_meet_alfred') {
        const isPrimeTime =
          statsRef.current.timePhase === 'เช้า' || statsRef.current.timePhase === 'บ่าย';
        const firstGoldArdeo =
          shouldAlfredGoGoldArdeo(statsRef.current) && !statsRef.current.alfredGoldArdeoActive;
        const encounterLocation: LocationType =
          firstGoldArdeo || shouldAlfredGoGoldArdeo(statsRef.current)
            ? 'grand_cathedral'
            : 'cathedral_logarius_altar';
        const alfredHere =
          !isEscorted &&
          resolveLockedNpcPresence(
            'grand_cathedral',
            firstGoldArdeo || isPrimeTime,
            () => Math.random() < 0.78
          );
        if (alfredHere) {
          pendingOutsideAlfredCheckRef.current = false;
          triggerSupportingEncounter(
            rollAlfredEncounter(statsRef.current, 'grand_cathedral', activeCompanion, true),
            encounterLocation
          );
          return;
        }
        setCurrentLocation('cathedral_logarius_altar');
        const delta = { sanity: 5, ...escortBonus };
        ch({ sanity: 5 });
        openResultReading(
          'ผู้บรรยาย',
          isEscorted
            ? 'เบื้องหน้าแท่นบูชาหินของอาจารย์โลการิอุสที่เงียบขรึม นักล่าข้างกายคุณกวาดสายตาเย็นชามองมงกุฎบนแท่นเทียนโดยไม่ยอมเอ่ยถึงอัลเฟรด'
            : 'เปลวเทียนบนแท่นบูชาอาจารย์โลการิอุสเขตวิหารพลิ้วไหวอย่างเงียบสงบ ยามนี้อัลเฟรดคงออกไปลาดตระเวนด้านนอกแล้ว (ช่วงเช้าและบ่ายมักพบเขาสวดภาวนาอยู่ตรงแท่นบูชานี้เป็นประจำ)',
          undefined,
          '⛪ แท่นบูชาอาจารย์ Logarius เขตวิหาร: ความเงียบสงบใต้แสงเทียน',
          computeStatBadges(delta)
        );
      } else if (actionId === 'cathedral_pray_altar') {
        setCurrentLocation('cathedral_lady_altar');
        const rewardPray = (qtePrefix = '', extraBadges: StatDeltaBadge[] = []) => {
          const delta = { sanity: 8, ...escortBonus };
          ch({ sanity: 8 });
          openResultReading(
            'ผู้บรรยาย',
            `${qtePrefix}คุณคุกเข่าลงเบื้องหน้าแท่นบูชาลับรูปสลักสตรีแห่ง Cathedral Ward ที่รายล้อมด้วยเปลวเทียนนับสิบ กลิ่นกำยานโบราณทำให้จิตใจสงบลงอย่างประหลาดก่อนจะถอนตัวออกมาอย่างเงียบเชียบ (ระแวงศาสนจักร +0)`,
            undefined,
            '⛪ แท่นบูชาลับสตรีแห่งวิหาร: สวดภาวนาสงบจิตใจ',
            [...computeStatBadges(delta), ...extraBadges]
          );
        };
        if (maybeTriggerSoloQTE('grand_cathedral', (p, eb) => rewardPray(p, eb))) {
          return;
        }
        rewardPray();
      } else if (actionId === 'cathedral_search_vestry') {
        setCurrentLocation('grand_cathedral');
        const rewardVestry = (qtePrefix = '', extraBadges: StatDeltaBadge[] = []) => {
          setStats((prev) => ({
            ...prev,
            inventory: {
              ...prev.inventory,
              bloodVial: (prev.inventory.bloodVial || 0) + 1,
              lumenNectar: (prev.inventory.lumenNectar || 0) + 1,
            },
          }));
          showToast('ได้รับ: ขวดเลือดศักดิ์สิทธิ์ x1 & น้ำอมฤตดอกลูเมน x1', '✨', 'lumenNectar');
          openResultReading(
            'ผู้บรรยาย',
            `${qtePrefix}บนระเบียงหินเขตวิหารที่มองเห็นยอดกังหันลมป่าต้องห้ามอยู่ไกลลิบ คุณแอบเปิดหีบหินโบราณและเก็บ "ขวดเลือดศักดิ์สิทธิ์" พร้อม "น้ำอมฤตดอกลูเมน" กลับมาได้ก่อนเสียงฝีเท้ายามวิหารจะเดินเข้ามาใกล้!`,
            undefined,
            '⛪ ระเบียงหินเขตวิหาร: เก็บเสบียงจากหีบหิน',
            [...computeStatBadges(escortBonus), ...extraBadges]
          );
        };
        if (maybeTriggerSoloQTE('grand_cathedral', (p, eb) => rewardVestry(p, eb))) {
          return;
        }
        rewardVestry();
      }
    }

    // Forsaken Castle Cainhurst & Queen Annalise's Twin Golden Thrones Chamber
    else if (locationId === 'cainhurst_throne') {
      if (actionId === 'cainhurst_explore_entrance') {
        setCurrentLocation('cainhurst_entrance');
        const rewardEntrance = (qtePrefix = '', extraBadges: StatDeltaBadge[] = []) => {
          const dropDregs = Math.random() > 0.35;
          const itemKey = dropDregs ? 'bloodDregs' : 'cainhurstCrest';
          const itemLabel = dropDregs
            ? 'หยาดโลหิตต้องสาป (Blood Dregs)'
            : 'ตราสัญลักษณ์เงินเคนเฮิร์สต์โบราณ';
          setStats((prev) => ({
            ...prev,
            inventory: {
              ...prev.inventory,
              [itemKey]: (prev.inventory[itemKey] || 0) + 1,
            },
          }));
          const delta = { crowAffinity: 2, alfredFrenzy: 5, ...escortBonus };
          ch({ crowAffinity: 2, alfredFrenzy: 5 });
          showToast(`ค้นพบในโถงบันไดคู่: ${itemLabel} x1`, dropDregs ? '🩸' : '👑', itemKey);
          openResultReading(
            'ผู้บรรยาย',
            `${qtePrefix}ท่ามกลางแสงเทียนและรูปปั้นหินอ่อนสองฟากบันไดพรมแดงของปราสาทเคนเฮิร์สต์ คุณสำรวจซอกแท่นเทียนจนพบ "${itemLabel}" ตกอยู่ใต้เกล็ดหิมะ!`,
            undefined,
            '🏰 โถงบันไดคู่ปราสาทเคนเฮิร์สต์: สำรวจทางเข้าปราสาท',
            [...computeStatBadges(delta), ...extraBadges]
          );
        };
        if (maybeTriggerSoloQTE('cainhurst_entrance', (p, eb) => rewardEntrance(p, eb))) {
          return;
        }
        rewardEntrance();
      } else if (actionId === 'cainhurst_walk_hallway') {
        setCurrentLocation('cainhurst_hallway');
        const rewardHallway = (qtePrefix = '', extraBadges: StatDeltaBadge[] = []) => {
          markVisitedCrowToday();
          lockOutsideNpcAt('cainhurst_throne', 'crow', 'อีกาโลหิตแห่งเคนเฮิร์สต์');
          setActiveCompanion('crow');
          setCrowPoseOverride('chikage');
          setIsEscortedOutside(true);
          const delta = {
            crowAffinity: 4,
            crowObsession: 5,
            crowGuardedness: -3,
            alfredFrenzy: 10,
            ...escortBonus,
          };
          ch({
            crowAffinity: 4,
            crowObsession: 5,
            crowGuardedness: -3,
            alfredFrenzy: 10,
          });
          openResultReading(
            'อีกาโลหิตแห่งเคนเฮิร์สต์',
            `${qtePrefix}ตลอดโถงทางเดินยาวที่ปูพรมแดงทอดสู่ประตูห้องบัลลังก์ เสียงคบเพลิงริมเสาหินสะท้อนคมดาบ Chikage บนไหล่ของอีกาโลหิต เขายืนรอคุณอยู่หน้าบัลลังก์ไกลๆ ด้วยท่าทีภาคภูมิและหึงหวง...\n\n"ในที่สุดเจ้าก็ก้าวเท้าเข้ามาในโถงอันศักดิ์สิทธิ์แห่งนี้จนได้ หมอน้อย... ดูรูปปั้นบรรพชนของข้าให้เต็มตาเสียเถิด เพราะอีกไม่นานราชินีแอนนาลีสจะทรงตัดสินว่าเจ้าคู่ควรกับโลหิตเคนเฮิร์สต์หรือไม่"`,
            undefined,
            '🦅 โถงทางเดินยาวเคนเฮิร์สต์: ก้าวสู่ห้องบัลลังก์ร่วมกับอีกาโลหิต',
            [...computeStatBadges(delta), ...extraBadges]
          );
        };
        if (maybeTriggerSoloQTE('cainhurst_hallway', (p, eb) => rewardHallway(p, eb))) {
          return;
        }
        rewardHallway();
      } else if (actionId === 'cainhurst_visit_annalise') {
        setCurrentLocation('cainhurst_throne');
        if (shouldTriggerAlfredThroneClimax(statsRef.current)) {
          triggerAlfredThroneClimax();
          return;
        }
        lockOutsideNpcAt('cainhurst_throne', 'annalise', 'ราชินีแอนนาลีส (Queen Annalise)');
        triggerAnnaliseAudience();
      }
    }

    // --- 4 NEW LOCATIONS: Oedon Chapel, Iosefka's Clinic, Astral Clocktower, Altar of Despair ---
    else if (locationId === 'oedon_chapel') {
      setCurrentLocation('oedon_chapel');
      // Priority 1: Sister Adella jealousy ambush inline QTE triggers immediately if conditions met
      if (shouldTriggerAdellaAmbush(statsRef.current)) {
        triggerAdellaAmbushQTE();
        return;
      }
      if (statsRef.current.isFugitiveMode && statsRef.current.churchSuspicion >= 100) {
        triggerFugitiveChapelRaid();
        return;
      }
      if (actionId === 'oedon_sanctuary_talk') {
        const curSnap = statsRef.current;
        const phaseName = curSnap.timePhase || 'รุ่งสาง';
        const hasAdella = !curSnap.storyFlags?.adella_eliminated && !curSnap.storyFlags?.adella_driven_out;
        const dwellerAlive = !curSnap.dwellerDeceased;

        const timeAtmosphere =
          phaseName === 'รุ่งสาง'
            ? 'สายหมอกสีครามยามรุ่งสางลอดผ่านรอยแตกร้าวของกระจกสี กลิ่นกำยานโบราณคละเคล้ากลิ่นน้ำค้างเย็นสดชื่น'
            : phaseName === 'กลางวัน' || phaseName === 'เช้า' || phaseName === 'บ่าย'
            ? 'แสงแดดสลัวกลางวันส่องกระทบโถกำยานทองเหลือง เสียงฝีเท้าของกองลาดตระเวนศาสนจักรดังแว่วไกลๆ นอกกำแพง'
            : phaseName === 'ยามเย็น' || phaseName === 'พลบค่ำ'
            ? 'แสงอาทิตย์อัสดงสีส้มทองย้อมทาผนังหินโบราณ เสียงระฆังวิหารดังเหง่งหง่างบอกเวลาใกล้ค่ำ'
            : 'ความมืดมิดแห่งรัตติกาลเข้าปกคลุมทั่วบริเวณ แสงเทียนวูบวาบส่องให้เห็นเงาทอดตัวยาว เสียงคำรามของอสูรดังก้องแว่วมาจากตรอกมืด';

        const ariannaTalkedToday = curSnap.lastChapelChatDayArianna === curSnap.day;
        const dwellerTalkedToday = curSnap.lastChapelChatDayDweller === curSnap.day;
        const adellaTalkedToday = curSnap.lastChapelChatDayAdella === curSnap.day;

        openResultReading(
          'ผู้บรรยาย · โถงพักใจโบสถ์โอเดียน',
          `คุณนั่งลงข้างโถกำยานอันอบอุ่นกลางโถงโบสถ์โอเดียน ${timeAtmosphere}\n\nที่นี่คือเขตศักดิ์สิทธิ์เพียงแห่งเดียวในยาร์นัมที่ปราศจากกลิ่นคาวเลือดของการล่า ผู้ลี้ภัยต่างหลบซ่อนตัวอยู่ตามมุมเสาหิน รอคอยใครสักคนที่จะมานั่งลงข้างๆ และรับฟังเรื่องราวในหัวใจ...\n\nเลือกผู้ลี้ภัยที่คุณต้องการนั่งลงสนทนาด้วย (0 AP · จำกัด 1 ครั้ง/วัน ต่อคน):`,
          [
            // 1) Arianna
            {
              text: ariannaTalkedToday
                ? '✓ [พูดคุยกับ Arianna แล้ววันนี้ 1/1] กลับมาใหม่พรุ่งนี้'
                : '🍷 [พูดคุยกับ Arianna ข้างเก้าอี้ไม้] หญิงสาวในชุดราตรีสีไวน์แดง (0 AP · 1/วัน)',
              action: () => {
                if (statsRef.current.lastChapelChatDayArianna === statsRef.current.day) {
                  showToast('วันนี้ได้สนทนากับอาเรียนน่าไปแล้ว (จำกัด 1 ครั้ง/วัน)', '⏳');
                  return;
                }
                lockOutsideNpcAt('oedon_chapel', 'arianna', 'อาเรียนน่า (Arianna)');
                setActiveCompanion('arianna');
                setAriannaPoseOverride('sit');
                setAriannaEmotionOverride('softsmile');

                openResultReading(
                  'อาเรียนน่า (Arianna)',
                  `Arianna เงยหน้าขึ้นมองคุณด้วยดวงตาสีอำพันที่สะท้อนแสงเทียน นางจัดชายกระโปรงผ้ากำมะหยี่สีแดงเข้มเล็กน้อยก่อนจะผายมือเชื้อเชิญให้คุณนั่งลงข้างๆ\n\n"ดีใจจังที่คุณหมอมานั่งคุยด้วย... อยู่ในโบสถ์นี้คนเดียว บางทีมันก็เงียบเหงาจนน่าใจหายเหมือนกันนะ"\n\nเลือกหัวข้อที่ต้องการสนทนาแลกเปลี่ยน (0 AP · 1 ครั้ง/วัน):`,
                  [
                    {
                      text: '📜 ถามถึงชีวิตในยาร์นัมก่อนคืนแห่งการล่า (+1 สติ, +1 มิตรภาพ)',
                      action: () => {
                        if (statsRef.current.lastChapelChatDayArianna === statsRef.current.day) {
                          showToast('วันนี้ได้สนทนากับอาเรียนน่าไปแล้ว (จำกัด 1 ครั้ง/วัน)', '⏳');
                          return;
                        }
                        setAriannaEmotionOverride('softsmile');
                        setStats((prev) => ({
                          ...prev,
                          ariannaFriendship: Math.min(100, (prev.ariannaFriendship ?? 0) + 1),
                          lastChapelChatDayArianna: prev.day,
                        }));
                        ch({ sanity: 1 });
                        audioManager.playSuccessChime();
                        triggerFeedbackFX('affection');
                        openResultReading(
                          'อาเรียนน่า (Arianna)',
                          'Arianna เหม่อมองออกไปทางช่องหน้าต่างโบสถ์ รอยยิ้มบางๆ ปรากฏขึ้นบนริมฝีปากอ่อนหวาน...\n\n"เมื่อก่อนน่ะหรือ...? ก่อนที่ผู้คนจะเริ่มคลุ้มคลั่งและกลายร่างเป็นอสูร ยาร์นัมเคยมีเสียงเพลง มีงานรื่นเริง และกลิ่นขนมปังอบอวลในยามเช้า... ข้าเคยชอบเดินเล่นแถวระเบียงเขตวิหาร ฟังเสียงไวโอลินของนักดนตรีพเนจร"\n\nนางหันกลับมาสบตาคุณด้วยแววตาอ่อนโยน "ขอบคุณนะที่ถามถึงมัน... ความทรงจำพวกนี้คือสิ่งเดียวที่เตือนใจว่าข้ายังเป็นมนุษย์อยู่" (+1 สติ, +1 Arianna Friendship · 1/วัน)',
                          undefined,
                          '🕯️ ความทรงจำอันอบอุ่นของอาเรียนน่า',
                          computeStatBadges({ sanity: 1 })
                        );
                      },
                    },
                    {
                      text: '🌊 ถามถึงความฝันที่จะหนีข้ามทะเลไปยังดินแดนห่างไกล (+2 สติ, +1 มิตรภาพ)',
                      action: () => {
                        if (statsRef.current.lastChapelChatDayArianna === statsRef.current.day) {
                          showToast('วันนี้ได้สนทนากับอาเรียนน่าไปแล้ว (จำกัด 1 ครั้ง/วัน)', '⏳');
                          return;
                        }
                        setAriannaEmotionOverride('smile');
                        setStats((prev) => ({
                          ...prev,
                          ariannaFriendship: Math.min(100, (prev.ariannaFriendship ?? 0) + 1),
                          lastChapelChatDayArianna: prev.day,
                        }));
                        ch({ sanity: 2 });
                        audioManager.playSuccessChime();
                        triggerFeedbackFX('affection');
                        openResultReading(
                          'อาเรียนน่า (Arianna)',
                          'ประกายตาของ Arianna วาววับขึ้นมาราวกับเด็กสาวที่เปี่ยมด้วยความหวัง นางประสานมือไว้ที่ตักแน่น...\n\n"ถ้าคืนแห่งการล่านี้ผ่านพ้นไปได้... ข้าอยากขึ้นเรือโดยสารออกจากชายฝั่งยาร์นัม ไปให้ไกลที่สุดเท่าที่จะไปได้ ไปยังเมืองท่าที่มีลมทะเลเค็มๆ และไม่มีกลิ่นคาวเลือดของศาสนจักร..."\n\nนางแย้มยิ้มสดใส "ถ้าถึงวันนั้น... คุณหมอจะร่วมเดินทางไปด้วยกันไหม? เราจะไปเริ่มต้นชีวิตใหม่ด้วยกันที่นั่นนะ" (+2 สติ, +1 Arianna Friendship · 1/วัน)',
                          undefined,
                          '🕯️ ความฝันแห่งท้องทะเลของอาเรียนน่า',
                          computeStatBadges({ sanity: 2 })
                        );
                      },
                    },
                    {
                      text: '🤝 กุมมือปลอบโยนและให้สัญญาว่าจะปกป้องกันและกัน (+2 สติ, +2 มิตรภาพ)',
                      action: () => {
                        if (statsRef.current.lastChapelChatDayArianna === statsRef.current.day) {
                          showToast('วันนี้ได้สนทนากับอาเรียนน่าไปแล้ว (จำกัด 1 ครั้ง/วัน)', '⏳');
                          return;
                        }
                        setAriannaPoseOverride('stand');
                        setAriannaEmotionOverride('softsmile');
                        setStats((prev) => ({
                          ...prev,
                          ariannaFriendship: Math.min(100, (prev.ariannaFriendship ?? 0) + 2),
                          lastChapelChatDayArianna: prev.day,
                        }));
                        ch({ sanity: 2 });
                        audioManager.playSuccessChime();
                        triggerFeedbackFX('affection');
                        openResultReading(
                          'อาเรียนน่า (Arianna)',
                          'เมื่อฝ่ามืออุ่นของคุณแตะลงบนหลังมือที่เย็นเฉียบของนาง Arianna สะดุ้งเล็กน้อยก่อนจะพลิกฝ่ามือขึ้นมากอบกุมมือคุณไว้แน่น หยาดน้ำตาคลอเบ้าด้วยความซาบซึ้งใจ...\n\n"คุณหมอ... เจ้าช่างใจดีเหลือเกิน ไม่เคยมีใครในเมืองนี้มองข้าด้วยสายตาจริงใจแบบนี้มาก่อนเลย... ข้าสัญญา ไม่ว่าจะเกิดอะไรขึ้นในคืนนี้ ข้าจะคอยอยู่เคียงข้างและภาวนาให้เจ้าปลอดภัยเสมอ" (+2 สติ, +2 Arianna Friendship · 1/วัน)',
                          undefined,
                          '🕯️ พันธสัญญาแห่งความผูกพันกับอาเรียนน่า',
                          computeStatBadges({ sanity: 2 })
                        );
                      },
                    },
                  ],
                  '🕯️ บทสนทนาลึกซึ้งกับอาเรียนน่า (0 AP · 1/วัน)'
                );
              },
            },

            // 2) Oedon Chapel Dweller
            ...(dwellerAlive
              ? [
                  {
                    text: dwellerTalkedToday
                      ? '✓ [พูดคุยกับผู้ดูแลโบสถ์แล้ววันนี้ 1/1] กลับมาใหม่พรุ่งนี้'
                      : '🕯️ [พูดคุยกับผู้ดูแลโบสถ์โอเดียน] ชายร่างค่อมผู้เฝ้าโถกำยาน (0 AP · 1/วัน)',
                    action: () => {
                      if (statsRef.current.lastChapelChatDayDweller === statsRef.current.day) {
                        showToast('วันนี้ได้สนทนากับผู้ดูแลโบสถ์ไปแล้ว (จำกัด 1 ครั้ง/วัน)', '⏳');
                        return;
                      }
                      lockOutsideNpcAt('oedon_chapel', 'dweller', 'ผู้ดูแลโบสถ์โอเดียน (Oedon Chapel Dweller)');
                      setActiveCompanion('dweller');
                      setDwellerPoseOverride('kneel');
                      setDwellerEmotionOverride(undefined);

                      openResultReading(
                        'ผู้ดูแลโบสถ์โอเดียน (Oedon Chapel Dweller)',
                        'ลุงผู้ดูแลโบสถ์ในผ้าคลุมขาดวิ่นขยับเข้ามาใกล้โถกำยานด้วยท่าทางเก้ๆ กังๆ เขายกมือขึ้นเกาท้ายทอยพลางส่งเสียงหัวเราะแหบแห้งอย่างเป็นมิตร\n\n"ฮะๆ... ท่านหมอ อยากคุยกับคนแก่ไร้ค่าอย่างข้าหรือ? ยินดีสิ ยินดีมากๆ เลย ข้าอยู่เฝ้าโบสถ์นี้มานานจนแทบลืมวิธีคุยกับคนแล้วล่ะ..."\n\nเลือกหัวข้อที่ต้องการสนทนา (0 AP · 1 ครั้ง/วัน):',
                        [
                          {
                            text: '🏺 ถามถึงประวัติของโบสถ์โอเดียนและความลับของโถกำยาน (+1 สติ, +1 ความเชื่อใจ)',
                            action: () => {
                              if (statsRef.current.lastChapelChatDayDweller === statsRef.current.day) {
                                showToast('วันนี้ได้สนทนากับผู้ดูแลโบสถ์ไปแล้ว (จำกัด 1 ครั้ง/วัน)', '⏳');
                                return;
                              }
                              setStats((prev) => ({
                                ...prev,
                                chapelTrust: Math.min(100, (prev.chapelTrust ?? 0) + 1),
                                lastChapelChatDayDweller: prev.day,
                              }));
                              ch({ sanity: 1 });
                              audioManager.playSuccessChime();
                              openResultReading(
                                'ผู้ดูแลโบสถ์โอเดียน (Oedon Chapel Dweller)',
                                'ลุงก้มลงเป่าขี้เถ้าในโถกำยานอย่างทะนุถนอม ควันสีขาวละมุนลอยกรุ่นส่งกลิ่นสมุนไพรโบราณ...\n\n"โบสถ์โอเดียนนี้น่ะ เก่าแก่กว่ามหาวิหารของศาสนจักรบำบัดเสียอีกนะ... ว่ากันว่าสร้างขึ้นเพื่ออุทิศแด่ Oedon ผู้ไร้รูปทรง ส่วนกำยานนี่ก็สกัดจากรากไม้ศักดิ์สิทธิ์ที่อสูรเกลียดกลัวที่สุด ตราบใดที่ควันนี้ยังลอยกรุ่น ไม่มีอสูรหน้าไหนกล้าก้าวข้ามธรณีประตูเข้ามาทำร้ายพวกเจ้าแน่นอน ข้าเอาหัวเป็นประกันเลย!" (+1 สติ, +1 Chapel Trust · 1/วัน)',
                                undefined,
                                '🕯️ กำยานศักดิ์สิทธิ์แห่งโอเดียน',
                                computeStatBadges({ sanity: 1, chapelTrust: 1 })
                              );
                            },
                          },
                          {
                            text: '👥 ถามถึงผู้คนมากมายที่เคยแวะเวียนมาลี้ภัยในอดีต (+2 สติ, +1 ความเชื่อใจ)',
                            action: () => {
                              if (statsRef.current.lastChapelChatDayDweller === statsRef.current.day) {
                                showToast('วันนี้ได้สนทนากับผู้ดูแลโบสถ์ไปแล้ว (จำกัด 1 ครั้ง/วัน)', '⏳');
                                return;
                              }
                              setStats((prev) => ({
                                ...prev,
                                chapelTrust: Math.min(100, (prev.chapelTrust ?? 0) + 1),
                                lastChapelChatDayDweller: prev.day,
                              }));
                              ch({ sanity: 2 });
                              audioManager.playSuccessChime();
                              openResultReading(
                                'ผู้ดูแลโบสถ์โอเดียน (Oedon Chapel Dweller)',
                                'ดวงตาใต้ฮู้ดของลุงหม่นลงเล็กน้อยด้วยความอาลัย...\n\n"ในคืนแห่งการล่าครั้งก่อนๆ มีคนหนีมาพึ่งพาข้ามากมาย ทั้งคนแก่ แม่ลูกอ่อน หรือแม้แต่นักล่าที่บาดเจ็บ... บางคนพอรุ่งสางก็เดินทางจากไป บางคนก็ทนพิษบาดแผลไม่ไหว... แต่ข้าจำชื่อและรอยยิ้มของพวกเขาทุกคนได้เสมอ โบสถ์นี้สร้างขึ้นเพื่อให้ทุกคนมีที่พักพิง ไม่ว่าใครจะว่าข้ายังไงก็ตาม" (+2 สติ, +1 Chapel Trust · 1/วัน)',
                                undefined,
                                '🕯️ ความทรงจำของผู้ดูแลโบสถ์',
                                computeStatBadges({ sanity: 2, chapelTrust: 1 })
                              );
                            },
                          },
                          {
                            text: '🌟 ให้กำลังใจและเอ่ยว่า "หลังคืนการล่าจบลง เราจะเป็นเพื่อนแท้กัน" (+2 สติ, +2 ความเชื่อใจ)',
                            action: () => {
                              if (statsRef.current.lastChapelChatDayDweller === statsRef.current.day) {
                                showToast('วันนี้ได้สนทนากับผู้ดูแลโบสถ์ไปแล้ว (จำกัด 1 ครั้ง/วัน)', '⏳');
                                return;
                              }
                              setStats((prev) => ({
                                ...prev,
                                chapelTrust: Math.min(100, (prev.chapelTrust ?? 0) + 2),
                                lastChapelChatDayDweller: prev.day,
                              }));
                              ch({ sanity: 2 });
                              audioManager.playSuccessChime();
                              triggerFeedbackFX('affection');
                              openResultReading(
                                'ผู้ดูแลโบสถ์โอเดียน (Oedon Chapel Dweller)',
                                'คำว่า "เพื่อนแท้" ทำให้ลุงผู้ดูแลโบสถ์ชะงักนิ่งไป ร่างผอมสั่นเทิ้มด้วยความตื้นตันจนไม่อาจกลั้นน้ำตาไว้ได้ เขากุมมือประสานไว้ที่อกแน่น...\n\n"พ... เพื่อนแท้หรือ...? ทั้งชีวิตของข้า มีแต่คนรังเกียจรูปร่างหน้าตาและเรียกข้าว่าตัวประหลาด... ขอบคุณนะคุณหมอ ขอบคุณจริงๆ! เมื่อคืนการล่าบ้านี่สิ้นสุดลง ข้าจะชงชาสมุนไพรที่ดีที่สุดเลี้ยงต้อนรับเจ้าในฐานะเพื่อนคนแรกของข้าเลย!" (+2 สติ, +2 Chapel Trust · 1/วัน)',
                                undefined,
                                '🕯️ มิตรภาพแท้จริงแห่งโบสถ์โอเดียน',
                                computeStatBadges({ sanity: 2, chapelTrust: 2 })
                              );
                            },
                          },
                        ],
                        '🕯️ บทสนทนาลึกซึ้งกับผู้ดูแลโบสถ์ (0 AP · 1/วัน)'
                      );
                    },
                  },
                ]
              : []),

            // 3) Sister Adella (if alive)
            ...(hasAdella
              ? [
                  {
                    text: adellaTalkedToday
                      ? '✓ [พูดคุยกับ Sister Adella แล้ววันนี้ 1/1] กลับมาใหม่พรุ่งนี้'
                      : '⛪ [พูดคุยกับ Sister Adella ริมเสาหิน] แม่ชีแห่งศาสนจักรบำบัด (0 AP · 1/วัน)',
                    action: () => {
                      if (statsRef.current.lastChapelChatDayAdella === statsRef.current.day) {
                        showToast('วันนี้ได้สนทนากับซิสเตอร์อเดลลาไปแล้ว (จำกัด 1 ครั้ง/วัน)', '⏳');
                        return;
                      }
                      lockOutsideNpcAt('oedon_chapel', 'adella', 'ซิสเตอร์อเดลลา (Sister Adella)');
                      setActiveCompanion('adella');
                      setAdellaPoseOverride('stand');
                      setAdellaEmotionOverride('normal');

                      openResultReading(
                        'ซิสเตอร์อเดลลา (Sister Adella)',
                        'Sister Adella ยืนประสานมือสวดภาวนาอยู่ใต้ร่มเงาเสาหิน เมื่อเห็นคุณเดินเข้าไปหา นางก้มศีรษะลงคารวะอย่างสำรวมตามแบบฉบับข้ารับใช้แห่งศาสนจักรบำบัด\n\n"ขอสันติสุขจงมีแด่ท่านค่ะ คุณหมอ... การที่ท่านยังคงรักษาจิตใจอันผ่องใสท่ามกลางความวิปลาสนี้ได้ ช่างเป็นพระเมตตาอันล้นพ้นแท้ๆ"\n\nเลือกหัวข้อที่ต้องการสนทนา (0 AP · 1 ครั้ง/วัน):',
                        [
                          {
                            text: '📖 ถามถึงความศรัทธาต่อศาสนจักรบำบัดและหน้าที่แห่งแม่ชี (+1 สติ)',
                            action: () => {
                              if (statsRef.current.lastChapelChatDayAdella === statsRef.current.day) {
                                showToast('วันนี้ได้สนทนากับซิสเตอร์อเดลลาไปแล้ว (จำกัด 1 ครั้ง/วัน)', '⏳');
                                return;
                              }
                              setAdellaEmotionOverride('normal');
                              setStats((prev) => ({
                                ...prev,
                                lastChapelChatDayAdella: prev.day,
                              }));
                              ch({ sanity: 1 });
                              openResultReading(
                                'ซิสเตอร์อเดลลา (Sister Adella)',
                                'Adella เอ่ยด้วยน้ำเสียงเลื่อมใส ดวงตาทอประกายศรัทธาอันแรงกล้า...\n\n"โลหิตศักดิ์สิทธิ์คือของขวัญจากเบื้องบนที่ช่วยเยียวยาทุกโรคภัยในยาร์นัมค่ะ หน้าที่ของข้าคือการอุทิศตนเพื่อประคับประคองผู้ศรัทธา แม้ศาสนจักรจะมีกฎเกณฑ์ที่เข้มงวด แต่ทั้งหมดก็เพื่อปกป้องพวกเราจากความแปดเปื้อนของคนนอกรีต..." (+1 สติ · 1/วัน)',
                                undefined,
                                '🕯️ ศรัทธาแห่งศาสนจักรบำบัด',
                                computeStatBadges({ sanity: 1 })
                              );
                            },
                          },
                          {
                            text: '🌹 หยั่งเชิงถามถึงความรู้สึกที่นางมีต่อ Male Hunter (+1 สติ)',
                            action: () => {
                              if (statsRef.current.lastChapelChatDayAdella === statsRef.current.day) {
                                showToast('วันนี้ได้สนทนากับซิสเตอร์อเดลลาไปแล้ว (จำกัด 1 ครั้ง/วัน)', '⏳');
                                return;
                              }
                              setAdellaEmotionOverride('shy');
                              setStats((prev) => ({
                                ...prev,
                                lastChapelChatDayAdella: prev.day,
                              }));
                              ch({ sanity: 1 });
                              openResultReading(
                                'ซิสเตอร์อเดลลา (Sister Adella)',
                                'เพียงเอ่ยถึงชื่อของ Male Hunter ใบหน้าขาวซีดของแม่ชี Adella ก็แดงระเรื่อขึ้นมาทันควัน มือที่ประสานกันอยู่สั่นไหวเล็กน้อย...\n\n"ท... ท่านนักล่าหรือคะ...? ข้า... ข้าเพียงรู้สึกชื่นชมในความเด็ดเดี่ยวและความภักดีของท่านเท่านั้นค่ะ แววตาของท่านยามยืนหยัดสู้กับความมืดมิดนั้นงดงามจนข้าไม่อาจลืมเลือนได้เลย... หวังว่าท่านจะไม่รำคาญที่ข้าคอยสวดภาวนาให้ท่านเสมอนะคะ..." (+1 สติ · 1/วัน)',
                                undefined,
                                '🕯️ ความในใจอันเขินอายของซิสเตอร์อเดลลา',
                                computeStatBadges({ sanity: 1 })
                              );
                            },
                          },
                          {
                            text: '🕊️ ตักเตือนให้นางปล่อยวางความเคียดแค้นต่อผู้อื่น (+2 สติ)',
                            action: () => {
                              if (statsRef.current.lastChapelChatDayAdella === statsRef.current.day) {
                                showToast('วันนี้ได้สนทนากับซิสเตอร์อเดลลาไปแล้ว (จำกัด 1 ครั้ง/วัน)', '⏳');
                                return;
                              }
                              setAdellaEmotionOverride('not_ok');
                              setStats((prev) => ({
                                ...prev,
                                lastChapelChatDayAdella: prev.day,
                              }));
                              ch({ sanity: 2 });
                              openResultReading(
                                'ซิสเตอร์อเดลลา (Sister Adella)',
                                'แววตาของ Adella เย็นเยียบล้ำลึกขึ้นชั่วครู่ ริมฝีปากเม้มแน่นก่อนจะผ่อนลมหายใจยาว...\n\n"...ความเคียดแค้นหรือคะ? เปล่าเลยค่ะคุณหมอ ข้าเพียงแต่เกลียดชังความแปดเปื้อนที่คนบางคนนำเข้ามาสู่สถานที่ศักดิ์สิทธิ์แห่งนี้... แต่ในเมื่อท่านขอร้อง ข้าจะพยายามอดทนค่ะ เพื่อท่านนะคะ..." (+2 สติ · 1/วัน)',
                                undefined,
                                '🕯️ เสียงเตือนสติ',
                                computeStatBadges({ sanity: 2 })
                              );
                            },
                          },
                        ],
                        '🕯️ บทสนทนากับซิสเตอร์อเดลลา (0 AP · 1/วัน)'
                      );
                    },
                  },
                ]
              : []),
          ],
          '🕯️ โบสถ์โอเดียน · พักผ่อนและแลกเปลี่ยนเรื่องราวกับผู้ลี้ภัย (0 AP · 1/วัน)'
        );
        return;
      }
      if (actionId === 'oedon_gift_dweller') {
        openDwellerGiftMenu();
        return;
      }
      if (actionId === 'oedon_hide_fugitive') {
        handleEnterFugitiveMode();
        return;
      }
      if (actionId === 'oedon_talk_dweller') {
        if (statsRef.current.dwellerDeceased) {
          openResultReading(
            'ผู้บรรยาย',
            'มุมข้างโถกำยานว่างเปล่าและเย็นเยียบ เหลือเพียงผ้าคลุมขาดวิ่นที่เปื้อนเลือดแห้งกรังของลุง Oedon Chapel Dweller ผู้สละชีวิตปกป้องเจ้า...',
            undefined,
            '🕯️ โบสถ์โอเดียน (ไร้ผู้ดูแล)'
          );
          return;
        }
        // Trigger Sister Adella ambush inline QTE if player carries Arianna's blood scent
        if (
          shouldTriggerAdellaAmbush(statsRef.current) &&
          (statsRef.current.storyFlags?.adella_blood_taken || Math.random() < 0.72)
        ) {
          triggerAdellaAmbushQTE();
          return;
        }
        if (statsRef.current.lastChapelChatDayDweller === statsRef.current.day) {
          showToast('วันนี้ได้สนทนากับผู้ดูแลโบสถ์ไปแล้ว (จำกัด 1 ครั้ง/วัน)', '⏳');
          const alreadyChoices: Array<{ text: string; action: () => void }> = [];
          if (statsRef.current.lastDwellerGiftDay !== statsRef.current.day) {
            alreadyChoices.push({
              text: '🎁 [มอบของฝากให้ผู้ดูแลโบสถ์ (0 AP · 1/วัน)]',
              action: () => openDwellerGiftMenu(),
            });
          }
          alreadyChoices.push({
            text: 'กลับสู่โถงหลักโบสถ์โอเดียน',
            action: () => closeResultReading(),
          });
          setActiveCompanion('dweller');
          setDwellerPoseOverride('kneel');
          openResultReading(
            'ผู้ดูแลโบสถ์โอเดียน (Oedon Chapel Dweller)',
            'วันนี้คุณได้นั่งพักฟังเสียงตะเกียงและพูดคุยกับลุงผู้ดูแลโบสถ์ไปแล้ว (1 ครั้ง/วัน)\n\n"อ๊ะ... นั่งพักเงียบๆ ข้างโถกำยานได้เสมอนะ เดี๋ยวพรุ่งนี้ค่อยมาเล่าเรื่องข้างนอกให้ข้าฟังใหม่นะ..."',
            alreadyChoices,
            `🕯️ โบสถ์โอเดียน (สนทนาแล้ววันนี้ 1/1)`
          );
          return;
        }
        const curTrust = statsRef.current.chapelTrust ?? 0;
        const shelterBonus = curTrust >= 25 ? -2 : 0;
        const nextTrust = Math.min(100, curTrust + 2);
        const trustGain = nextTrust - curTrust;
        lockOutsideNpcAt('oedon_chapel', 'dweller', 'ผู้ดูแลโบสถ์โอเดียน (Oedon Chapel Dweller)');
        setActiveCompanion('dweller');
        setDwellerPoseOverride('kneel');
        setDwellerEmotionOverride(undefined);
        const delta: Partial<GameStats> = {
          sanity: 2,
          churchSuspicion: -2 + shelterBonus,
          chapelTrust: trustGain,
          ...escortBonus,
        };
        setStats((prev) => ({
          ...prev,
          chapelTrust: Math.min(100, (prev.chapelTrust ?? 0) + 2),
          lastChapelChatDayDweller: prev.day,
        }));
        ch({ sanity: 2, churchSuspicion: -2 + shelterBonus });
        showToast(
          `พักใจใต้แสงตะเกียง (+2 สติ · ความเชื่อใจผู้ดูแลโบสถ์ ${nextTrust}/100)`,
          '🕯️'
        );
        const canTriggerOedonEnding =
          (statsRef.current.insight ?? 0) >= 60 &&
          (Boolean(statsRef.current.storyFlags?.arianna_blood_taken) ||
            Boolean(statsRef.current.storyFlags?.great_one_clue_oedon) ||
            (statsRef.current.inventory.ariannaBlood || 0) > 0);
        const oedonTopic = getOedonDwellerDailyTopic();
        const oedonTopicChoice = {
          text: oedonTopic.choiceText,
          action: () => {
            setActiveCompanion('dweller');
            setDwellerPoseOverride('kneel');
            setDwellerEmotionOverride(undefined);
            ch(oedonTopic.statChanges);
            openResultReading(
              oedonTopic.outcomeSpeaker,
              oedonTopic.outcomeText,
              [
                {
                  text: 'กลับสู่โถงหลักโบสถ์โอเดียน',
                  action: () => closeResultReading(),
                },
              ],
              oedonTopic.eventTag,
              computeStatBadges(oedonTopic.statChanges)
            );
          },
        };
        const dwellerChoices: Array<{ text: string; action: () => void }> = [];
        if (canTriggerOedonEnding) {
          dwellerChoices.push({
            text: '🌌 น้อมรับสุรเสียงไร้รูปของ Formless Oedon (ฉากจบที่ 25: ทายาทไร้ที่ติแห่งสุรเสียง)',
            action: () => triggerEnding(25),
          });
        }
        if (statsRef.current.lastDwellerGiftDay !== statsRef.current.day) {
          dwellerChoices.push({
            text: '🎁 [มอบของฝากให้ผู้ดูแลโบสถ์ (0 AP · 1/วัน)]',
            action: () => openDwellerGiftMenu(),
          });
        }
        if (nextTrust >= 60 && !statsRef.current.isFugitiveMode) {
          dwellerChoices.push({
            text: '🏃 [ขอแอบซ่อนตัวในโบสถ์โอเดียน ไม่กลับห้องขัง] (Fugitive Mode)',
            action: () => handleEnterFugitiveMode(),
          });
        }
        if (statsRef.current.isFugitiveMode) {
          dwellerChoices.push({
            text: '🔒 ขอยอมมอบตัวกลับห้องขังใต้ดิน (เลิกหลบหนี)',
            action: () => handleSurrenderToCell(),
          });
        }
        dwellerChoices.push(oedonTopicChoice);
        dwellerChoices.push({
          text: 'ยิ้มให้เขาอย่างอ่อนโยนและนั่งพักฟังเสียงตะเกียง',
          action: () => closeResultReading(),
        });
        const shelterNote =
          nextTrust >= 60
            ? '\n\n(ความเชื่อใจผู้ดูแลโบสถ์สูงพอแล้ว: สามารถเลือกซ่อนตัวถาวรในโบสถ์โอเดียนได้ — แต่ระวังการไล่ล่าของศาสนจักร!)'
            : nextTrust >= 25
            ? '\n\n(ผู้ดูแลโบสถ์ช่วยบังมุมหลังแท่นบูชาให้หลบซ่อนตัวชั่วคราว: ลดความระแวงศาสนจักรเพิ่มอีก -4)'
            : '\n\n(หมายเหตุ: โบสถ์โอเดียนตั้งอยู่ใน Cathedral Ward ใกล้ศาสนจักรมาก ลุงทำได้เพียงช่วยแอบซ่อนชั่วคราวหลังแท่นบูชาเท่านั้น)';
        openResultReading(
          'ผู้ดูแลโบสถ์โอเดียน (Oedon Chapel Dweller)',
          (canTriggerOedonEnding
            ? 'ร่างผอมสูงเอ่ยด้วยน้ำเสียงอบอุ่น ทว่าทันใดนั้นเสียงกระซิบอันไร้รูปกลับดังก้องสะท้อนอยู่ในกระแสเลือดของคุณ — Formless Oedon กำลังเรียกหาภาชนะเพื่อกำเนิดทายาทที่ไร้ที่ติที่สุดแห่งยาร์นัม!\n\n"อ๊ะ... โบสถ์โอเดียนปลอดภัยนะ โถกำยานนี่จะกันอสูรไม่ให้เข้ามาใกล้... แต่... เจ้าได้ยินเสียงทารกร้องในความว่างเปล่าด้วยใช่ไหม?"'
            : 'ร่างผอมสูงที่ห่อหุ้มด้วยผ้าคลุมขาดวิ่นเอ่ยด้วยน้ำเสียงสั่นเครือทว่าอบอุ่นที่สุดในเมืองยาร์นัม กลิ่นกำยานโบราณช่วยขับไล่ความหวาดระแวงชั่วคราว\n\n"อ๊ะ... โบสถ์โอเดียนปลอดภัยนะ โถกำยานนี่จะกันอสูรไม่ให้เข้ามาใกล้ หากเจ้าต้องการพักหลังแท่นบูชาสักครู่ก็บอกข้าได้เลยนะ... ข้า... ข้าแค่อยากช่วยพวกเจ้าน่ะ"') +
            shelterNote,
          dwellerChoices,
          `🕯️ โบสถ์โอเดียน (Chapel Trust: ${nextTrust}/100)`,
          computeStatBadges(delta)
        );
      } else if (actionId === 'oedon_talk_arianna') {
        const snap = statsRef.current;
        const isInPain = Boolean(
          snap.isBloodMoon || snap.day >= 8 || snap.storyFlags?.arianna_blood_taken
        );
        lockOutsideNpcAt('oedon_chapel', 'arianna', 'อาเรียนน่า (Arianna)');
        setActiveCompanion('arianna');
        setAriannaPoseOverride(isInPain ? 'stand' : 'sit');
        setAriannaEmotionOverride(isInPain ? 'pain' : 'smile');

        const introLine = isInPain
          ? 'หญิงสาวผมสีทองในชุดราตรีสีแดงเข้มยกมือขึ้นกุมหน้าอกและท้องเบาๆ หยาดเหงื่อเย็นซึมตามขมับขณะลมหายใจขาดห้วง...\n\n"อึก... ขอโทษนะหมอ... คืนนี้ข้ารู้สึกเหมือนมีเสียงทารกร้องแผ่วๆ อยู่ในท้องตลอดเวลาเลย... ท้องไส้ปั่นป่วนไปหมด ทั้งที่ไม่ได้ทำอะไรผิดเลยแท้ๆ..."'
          : 'หญิงสาวในชุดราตรีหรูหรายิ้มให้คุณอย่างอ่อนโยนจากม้านั่งไม้ริมโบสถ์ แม้ใบหน้าจะยังคงดูซีดเซียวและเหนื่อยล้าจากค่ำคืนในยาร์แธม...\n\n"สวัสดีจ้ะคุณหมอ... คืนนี้ข้างนอกคงโหดร้ายน่าดูเลยใช่ไหม มานั่งพักตรงนี้ก่อนสิ อย่างน้อยแสงเทียนในโบสถ์นี้ก็ยังพอให้อุ่นใจได้บ้าง"';

        const ariannaChattedToday = snap.lastChapelChatDayArianna === snap.day;
        openResultReading(
          'อาเรียนน่า (Arianna)',
          introLine,
          [
            {
              text: ariannaChattedToday
                ? '✓ วันนี้ได้ปลอบโยนอาเรียนน่าแล้ว (จำกัด 1 ครั้ง/วัน)'
                : isInPain
                ? '🩺 เข้าไปประคองและช่วยตรวจชีพจรปลอบโยน (0 AP · +2 มิตรภาพ, +2 สติ)'
                : '🌸 ยิ้มตอบและกล่าวขอบคุณที่นางยังคงเข้มแข็ง (0 AP · +2 มิตรภาพ, +2 สติ)',
              action: () => {
                if (statsRef.current.lastChapelChatDayArianna === statsRef.current.day) {
                  showToast('วันนี้ได้พูดคุยปลอบโยนอาเรียนน่าแล้ว (1 ครั้ง/วัน)', '⏳');
                  return;
                }
                setAriannaPoseOverride('stand');
                setAriannaEmotionOverride('softsmile');
                setStats((prev) => ({
                  ...prev,
                  ariannaFriendship: Math.min(100, (prev.ariannaFriendship ?? 0) + 2),
                  lastChapelChatDayArianna: prev.day,
                }));
                ch({ sanity: 2 });
                audioManager.playSuccessChime();
                triggerFeedbackFX('affection');
                openResultReading(
                  'อาเรียนน่า (Arianna)',
                  'Arianna ยิ้มขอบคุณอย่างซาบซึ้ง ดวงตาสีอำพันทอประกายอบอุ่นขึ้นเล็กน้อยเมื่อรับรู้ว่ายังมีคนห่วงใยตนอย่างจริงใจ\n\n"ขอบใจมากนะ... นานมากแล้วที่ไม่มีใครพูดคุยกับข้าดีๆ แบบนี้เลย ถ้ามีอะไรที่ข้าพอจะช่วยเจ้าได้ บอกข้าได้เลยนะ" (+2 Arianna Friendship, +2 สติ · 1/วัน)',
                  undefined,
                  '🕯️ มิตรภาพกับอาเรียนน่า (0 AP · 1/วัน)',
                  computeStatBadges({ sanity: 2 })
                );
              },
            },
            {
              text: '💬 ถามถึงความรู้สึกของนางต่อแม่ชี Adella และสายตาของคนรอบข้าง',
              action: () => {
                setAriannaPoseOverride('sit');
                setAriannaEmotionOverride('sad');
                openResultReading(
                  'อาเรียนน่า (Arianna)',
                  'รอยยิ้มของ Arianna ค่อยๆ หม่นลง นางก้มหน้าลงมองมือที่ประสานอยู่บนตักด้วยแววตาเศร้าสร้อยและเห็นใจ...\n\n"...แม่ชีที่มุมมืดตรงนั้นน่ะหรือ? ข้าเองก็ไม่รู้ว่าทำอะไรให้นางเกลียดชังนัก เพียงแค่ข้าเอ่ยขอบคุณเจ้า... สายตาของนางก็เย็นเยียบจนข้าขนลุกไปหมด ระวังตัวไว้บ้างนะคุณหมอ อย่าปล่อยให้ตัวเองตกอยู่ในอันตรายเลย"'
                );
              },
            },
          ],
          '🕯️ โบสถ์โอเดียน · สนทนากับอาเรียนน่า'
        );
      } else if (actionId === 'oedon_talk_adella') {
        const snap = statsRef.current;
        if (snap.storyFlags?.adella_eliminated || snap.storyFlags?.adella_driven_out) {
          openResultReading(
            'ผู้บรรยาย',
            'มุมเสาหินที่แม่ชี Adella เคยยืนสวดภาวนาบัดนี้ว่างเปล่า... เหลือเพียงรอยขูดขีดจางๆ และเงามืดอันเงียบงันของโบสถ์โอเดียน',
            undefined,
            '🕯️ โบสถ์โอเดียน (ไร้เงาซิสเตอร์อเดลลา)'
          );
          return;
        }
        if (shouldTriggerAdellaAmbush(snap)) {
          triggerAdellaAmbushQTE();
          return;
        }

        const hadArianna = Boolean(snap.storyFlags?.arianna_blood_taken);
        lockOutsideNpcAt('oedon_chapel', 'adella', 'ซิสเตอร์อเดลลา (Sister Adella)');
        setActiveCompanion('adella');
        setAdellaPoseOverride('stand');

        if (hadArianna) {
          setAdellaEmotionOverride('yandere');
          triggerFeedbackFX('obsession');
          audioManager.playHeartbeat();
          openResultReading(
            'ซิสเตอร์อเดลลา (Sister Adella)',
            'แม่ชี Adella ประสานมือไว้ระดับอกทว่าเงามืดกลับทาบทับลงบนหน้าผาก ดวงตาเบิกโพลงสั่นระริกขณะที่มุมปากยกยิ้มแข็งทื่ออย่างน่าขนลุก!\n\n"อ๊ะ... กลิ่นเลือดหอมหวานนั่น... คุณหมอไปรับเลือดของ \'ผู้หญิงคนนั้น\' มาอีกแล้วสินะคะ...? ทั้งที่เลือดศักดิ์สิทธิ์แห่งศาสนจักรก็มีอยู่ตรงนี้แท้ๆ... ทำไมต้องไปขอจากหญิงโสเภณีชั้นต่ำคนนั้นด้วยล่ะคะ...?"',
            [
              {
                text: '🕯️ รีบเอ่ยปลอบและเว้นระยะห่างอย่างระมัดระวัง',
                action: () => {
                  setAdellaEmotionOverride('not_ok');
                  openResultReading(
                    'ซิสเตอร์อเดลลา (Sister Adella)',
                    'Adella หรี่ตามองคุณอย่างไม่พอใจ ริมฝีปากเม้มแน่นก่อนจะพยักหน้ารับช้าๆ ด้วยน้ำเสียงเย็นชา\n\n"...งั้นหรือคะ... ถ้าเช่นนั้นก็อย่าให้ข้าเห็นว่าท่านไปรับเลือดของนางอีกเป็นอันขาดนะคะ"'
                  );
                },
              },
            ],
            '⚠️ สายตาริษยาของซิสเตอร์อเดลลา'
          );
          return;
        }

        if (isEscorted) {
          setAdellaEmotionOverride('shy');
          openResultReading(
            'ซิสเตอร์อเดลลา (Sister Adella)',
            'ทันทีที่เห็น Male Hunter ยืนคุมเชิงอยู่ข้างกายคุณ พวงแก้มขาวซีดของแม่ชี Adella ก็แดงระเรื่อขึ้นอย่างไม่อาจเก็บซ่อน นางก้มศีรษะลงเล็กน้อยด้วยรอยยิ้มเขินอายและประสานมือแน่น...\n\n"ท... ท่านนักล่า... วันนี้ท่านก็คอยคุ้มครองคุณหมอมาจนถึงโบสถ์โอเดียนเลยหรือคะ... ท่านช่างใส่ใจและอ่อนโยนต่อหน้าที่เหลือเกิน... หากต้องการความเมตตาจากโลหิตแห่งศาสนจักร ข้ายินดีรับใช้เสมอค่ะ"',
            [
              {
                text: '🙏 พยักหน้ารับอย่างสุภาพ',
                action: () => {
                  setAdellaEmotionOverride('normal');
                  openResultReading(
                    'ซิสเตอร์อเดลลา (Sister Adella)',
                    'ซิสเตอร์อเดลลากลับสู่ท่าทีสำรวม ก้มหน้าสวดภาวนาเบาๆ ขณะแอบลอบมองเงาของ Male Hunter เป็นระยะ...'
                  );
                },
              },
            ],
            '🕯️ โบสถ์โอเดียน · ซิสเตอร์อเดลลา'
          );
          return;
        }

        const adellaChattedToday = snap.lastChapelChatDayAdella === snap.day;
        setAdellaEmotionOverride('normal');
        openResultReading(
          'ซิสเตอร์อเดลลา (Sister Adella)',
          'แม่ชีแห่งศาสนจักรบำบัดยืนสวดภาวนาอย่างสำรวมริมเสาหิน กลิ่นเทียนไขและยาฆ่าเชื้อแผ่ซ่านรอบชุดคลุมสีดำของนาง\n\n"ขอพระเมตตาคุ้มครองเจ้านะ คุณหมอ... ที่นี่มีเพียงผู้ดูแลโบสถ์กับข้าเท่านั้นที่เป็นข้ารับใช้ผู้ศรัทธา อย่าหลงเชื่อคำหวานของคนนอกรีตแถวนี้เลยนะ"',
          [
            {
              text: '❓ ถามถึงเหตุใดนางจึงดูไม่ชอบ Arianna นัก',
              action: () => {
                setAdellaEmotionOverride('not_ok');
                openResultReading(
                  'ซิสเตอร์อเดลลา (Sister Adella)',
                  'หัวคิ้วของแม่ชี Adella ขมวดมุ่นทันที นางตวัดสายตามองไปทางม้านั่งไม้ด้วยแววตาไม่สบอารมณ์อย่างชัดเจน\n\n"อย่าได้เอ่ยชื่อหญิงคนนั้นต่อหน้าข้าเลยค่ะ... คนอย่างนางไม่คู่ควรแม้แต่จะสูดลมหายใจใต้หลังคาโบสถ์ศักดิ์สิทธิ์นี้ด้วยซ้ำ"'
                );
              },
            },
            {
              text: adellaChattedToday
                ? '✓ วันนี้ได้สวดภาวนาพูดคุยกับแม่ชีแล้ว (จำกัด 1 ครั้ง/วัน)'
                : '💬 เอ่ยถึง Male Hunter ที่คอยเฝ้าดูแล (0 AP · +1 สติ · 1/วัน)',
              action: () => {
                if (statsRef.current.lastChapelChatDayAdella === statsRef.current.day) {
                  showToast('วันนี้ได้สนทนาเบาๆ กับซิสเตอร์อเดลลาแล้ว (1 ครั้ง/วัน)', '⏳');
                  return;
                }
                setAdellaEmotionOverride('shy');
                setStats((prev) => ({
                  ...prev,
                  lastChapelChatDayAdella: prev.day,
                }));
                ch({ sanity: 1 });
                openResultReading(
                  'ซิสเตอร์อเดลลา (Sister Adella)',
                  'เพียงได้ยินชื่อของนักล่า แก้มของ Adella ก็ขึ้นสีระเรื่อขึ้นมาทันที นางหลุบตาลงด้วยรอยยิ้มเขินอาย\n\n"...ท่านนักล่าผู้นั้นน่ะหรือคะ... แม้คนภายนอกจะมองว่าท่านดูดุดันเย็นชา แต่สายตาที่ท่านยึดมั่นในคำสาบานนั้นงดงามเสมอเลยค่ะ..." (+1 สติ · 1/วัน)',
                  undefined,
                  '🕯️ โบสถ์โอเดียน (0 AP · 1/วัน)',
                  computeStatBadges({ sanity: 1 })
                );
              },
            },
          ],
          '🕯️ โบสถ์โอเดียน · สนทนากับซิสเตอร์อเดลลา'
        );
      } else if (actionId === 'oedon_arianna_blood' || actionId === 'oedon_adella_blood') {
        const isArianna = actionId === 'oedon_arianna_blood';
        const hadArianna = Boolean(statsRef.current.storyFlags?.arianna_blood_taken);
        const hadAdella = Boolean(statsRef.current.storyFlags?.adella_blood_taken);

        if (
          !isArianna &&
          (statsRef.current.storyFlags?.adella_eliminated ||
            statsRef.current.storyFlags?.adella_driven_out)
        ) {
          openResultReading(
            'ผู้บรรยาย',
            'มุมเสาหินของซิสเตอร์อเดลลาว่างเปล่า ไม่มีผู้ใดเหลืออยู่อีกต่อไป...',
            undefined,
            '🕯️ โบสถ์โอเดียน (ไร้เงาซิสเตอร์อเดลลา)'
          );
          return;
        }

        // Priority check: Sister Adella snaps in jealousy
        if (shouldTriggerAdellaAmbush(statsRef.current)) {
          triggerAdellaAmbushQTE();
          return;
        }

        const itemKey = isArianna ? 'ariannaBlood' : 'adellaBlood';
        const itemName = isArianna
          ? 'ขวดโลหิตของอาเรียนน่า (Blood of Arianna)'
          : 'ขวดเลือดของ Adella';
        const jealousyDelta: Partial<GameStats> = {
          obsession: isArianna ? 10 : 8,
          crowObsession: isArianna ? 10 : 8,
          guardedness: 6,
          crowGuardedness: 5,
          insight: isArianna ? 5 : 3,
          sanity: isArianna ? -4 : -3,
        };
        setStats((prev) => ({
          ...prev,
          ...(isArianna ? { ariannaFriendship: Math.min(100, (prev.ariannaFriendship ?? 0) + 20) } : {}),
          storyFlags: {
            ...(prev.storyFlags || {}),
            ...(isArianna ? { arianna_blood_taken: true } : { adella_blood_taken: true }),
          },
          inventory: {
            ...prev.inventory,
            [itemKey]: (prev.inventory[itemKey] || 0) + 1,
          },
        }));
        ch(jealousyDelta);
        triggerFeedbackFX('obsession');
        audioManager.playHeartbeat();
        showToast(`ได้รับ ${itemName} x1! (⚠️ ปลุกความหึงหวงรุนแรง!)`, '🩸', itemKey);

        if (isArianna) {
          const showStanding = Boolean(
            statsRef.current.isBloodMoon || statsRef.current.day >= 8
          );
          lockOutsideNpcAt('oedon_chapel', 'arianna', 'อาเรียนน่า (Arianna)');
          setActiveCompanion('arianna');
          setAriannaPoseOverride(showStanding ? 'stand' : 'sit');
          setAriannaEmotionOverride('softsmile');
        } else {
          lockOutsideNpcAt('oedon_chapel', 'adella', 'ซิสเตอร์อเดลลา (Sister Adella)');
          setActiveCompanion('adella');
          setAdellaPoseOverride('stand');
          setAdellaEmotionOverride(
            hadArianna ? 'yandere' : isEscorted ? 'shy' : 'normal'
          );
        }

        const adellaLore =
          !isArianna && hadArianna
            ? '\n\n(มุมมืดของโบสถ์ แม่ชี Adella จ้องมองขวดโลหิตของอาเรียนน่าที่ซ่อนอยู่ใต้เสื้อคลุมคุณด้วยรอยยิ้มแข็งทื่อและแววตาริษยาอันน่าขนลุก...)'
            : isArianna && !statsRef.current.storyFlags?.adella_ambush_triggered
            ? '\n\n(จากเงามืดข้างแท่นหิน แววตาของแม่ชี Adella สั่นระริกด้วยความริษยาที่ไม่อาจเก็บซ่อนได้อีกต่อไป...)'
            : '';
        const narratorText = isArianna
          ? `Arianna ยิ้มบางๆ ด้วยความซาบซึ้งในมิตรภาพ ก่อนรินโลหิตหอมกรุ่นลงในขวดแก้ว "ขวดโลหิตของอาเรียนน่า (Blood of Arianna)" ยื่นให้คุณ\n\n"นี่คือทั้งหมดที่ข้าพอจะตอบแทนเจ้าได้... ช่วยฟื้นฟูร่างกายได้ดียิ่งนักนะ ทว่ามันแปลกเหลือเกิน ยิ่งคืนนี้ยาวนานขึ้น ข้าก็ยิ่งรู้สึกเหมือนมีเสียงทารกร้องไห้อยู่ในท้อง..."${adellaLore}\n\n⚠️ กลิ่นโลหิตหอมผิดสามัญของ Arianna ซึมติดปลายเสื้อคลุมของคุณอย่างรวดเร็ว! ทั้ง Male Hunter และ Bloody Crow จะได้กลิ่นนี้ทันทีที่พบคุณ และความหึงหวงของทั้งคู่จะพุ่งสูงขึ้นอย่างรุนแรง!`
          : `แม่ชี Adella กุมมือคุณเบาๆ และมอบขวดเลือดศักดิ์สิทธิ์ของโบสถ์แห่งการรักษาให้ "เพื่อความเมตตาแห่งศาสนจักร... ขอให้เลือดของข้าช่วยคุ้มครองเจ้านะ ทว่า... เจ้าไม่ได้ไปรับเลือดจากหญิงคนอื่นมาด้วยใช่ไหม?"${adellaLore}\n\n⚠️ กลิ่นเลือดของแม่ชี Adella ติดตัวคุณกลับไป! Male Hunter และ Bloody Crow ต่างไม่พอใจอย่างยิ่งที่คุณแอบรับเลือดจากผู้อื่น!`;

        openResultReading(
          isArianna ? 'อาเรียนน่า (Arianna)' : 'ซิสเตอร์อเดลลา (Sister Adella)',
          narratorText,
          isArianna
            ? [
                {
                  text: '🩺 สังเกตเห็น Arianna ยกมือกุมหน้าอกคล้ายเจ็บปวด ("เสียงทารกในท้อง...")',
                  action: () => {
                    setAriannaPoseOverride('stand');
                    setAriannaEmotionOverride('pain');
                    openResultReading(
                      'อาเรียนน่า (Arianna)',
                      'หญิงสาวลุกขึ้นยืนตัวงอเล็กน้อย มือเรียวขาวสั่นระริกกุมหน้าอกขณะที่เหงื่อเย็นไหลอาบขมับ...\n\n"อึก...! ไม่เป็นไรจ้ะ... แค่... แค่รู้สึกคลื่นไส้ขึ้นมาเฉยๆ ข้ายังไหว... เจ้าอย่าได้ห่วงข้าเลย รีบเก็บขวดโลหิตนี้ไว้ดูแลตัวเองเถอะนะ"'
                    );
                  },
                },
                {
                  text: '🕯️ เก็บขวดโลหิตและกล่าวขอบคุณอาเรียนน่า',
                  action: () => closeResultReading(),
                },
              ]
            : undefined,
          `🩸 โบสถ์โอเดียน · รับ${itemName}`,
          computeStatBadges({ ...jealousyDelta, ...escortBonus })
        );
      }
    }

    else if (locationId === 'iosefkas_clinic') {
      setCurrentLocation('iosefkas_clinic');
      const cur = statsRef.current;
      const isImposter = cur.day >= 7 || cur.isBloodMoon;
      if (actionId === 'clinic_meet_iosefka') {
        if (!isImposter) {
          const vialDayFlag = `iosefka_vial_day_${cur.day}`;
          const gotVialToday = Boolean(cur.storyFlags?.[vialDayFlag]);
          lockOutsideNpcAt('iosefkas_clinic', 'iosefka', 'Iosefka (แพทย์หญิงตัวจริง)');
          setActiveCompanion('iosefka');
          setIosefkaPoseOverride('real');
          setIosefkaEmotionOverride('normal');
          setStats((prev) => ({
            ...prev,
            storyFlags: {
              ...(prev.storyFlags || {}),
              [vialDayFlag]: true,
            },
            inventory: {
              ...prev.inventory,
              ...(gotVialToday
                ? { bloodVial: (prev.inventory.bloodVial || 0) + 1 }
                : { iosefkaBloodVial: (prev.inventory.iosefkaBloodVial || 0) + 1 }),
            },
          }));
          const delta = { sanity: 10, hp: 20, churchSuspicion: -6, bloodEchoes: 20, ...escortBonus };
          ch({ sanity: 10, hp: 20, churchSuspicion: -6, bloodEchoes: 20 });
          if (gotVialToday) {
            showToast('Iosefka มอบขวดเลือดศักดิ์สิทธิ์ x1 & ฟื้นฟู HP +20, สติ +10', '💚', 'bloodVial');
          } else {
            showToast(
              "Iosefka มอบขวดโลหิตของไอโอเซฟกา x1 & ฟื้นฟู HP +20, สติ +10",
              '💉',
              'iosefkaBloodVial'
            );
          }
          openResultReading(
            'Iosefka (แพทย์หญิงประจำคลินิก)',
            'หญิงสาวในชุดคลุมสีขาวของศาสนจักรยืนต้อนรับอย่างสุภาพ กลิ่นแอลกอฮอล์สะอาดและแสงตะเกียงสีอุ่นทำให้คลินิกแห่งนี้ต่างจากขุมนรกภายนอก ทันทีที่เห็นตราแพทย์และบาดแผลบนตัวคุณ เธอก็ถอนหายใจด้วยความเห็นอกเห็นใจ\n\n"ในฐานะหมอด้วยกัน... ข้ารู้ดีว่าพวกเบื้องบนในศาสนจักรทำอะไรกับสายเลือดพิเศษของเจ้าบ้าง และรู้ว่าเจ้าต้องทรมานเพียงใดในห้องขังใต้มหาวิหาร รีบพักรักษาตัวตรงนี้เถิด ข้าปรุงโลหิตบริสุทธิ์ขวดนี้ไว้ให้เฉพาะเพื่อนร่วมวิชาชีพอย่างเจ้า... จงเก็บไว้รักษาตัวเองยามคับขันนะ"',
            [
              {
                text: '🩺 ถามเธอเรื่องกลุ่ม The Choir และความปลอดภัยของคลินิก',
                action: () => {
                  setIosefkaEmotionOverride('beg');
                  const warnRes = { insight: 4, sanity: 4 };
                  ch(warnRes);
                  openResultReading(
                    'Iosefka (แพทย์หญิงประจำคลินิก)',
                    'สีหน้าของ Iosefka เปลี่ยนเป็นกังวลอย่างชัดเจน เธอกุมมือเข้าหากันแน่นพร้อมเหลียวมองบันไดชั้นบนด้วยแววตาหวั่นใจ\n\n"ขอร้องล่ะ... ระวังตัวให้มากนะ ช่วงนี้พวกเจ้าหน้าที่ระดับสูงของ The Choir กำลังตามล่าตัวอย่างเลือดพิเศษอย่างเจ้าอย่างลับๆ หากวันไหนน้ำเสียงหลังประตูคลินิกนี้เปลี่ยนไป หรือหากเจ้าเห็นฉันถืออาวุธแปลกๆ อย่างไม้เท้าดาบและปืน... จงหนีไปเสีย อย่าไว้ใจคนในห้องนี้เด็ดขาด!"',
                    undefined,
                    '🩺 คำเตือนจากแพทย์หญิงตัวจริง',
                    computeStatBadges(warnRes)
                  );
                },
              },
              {
                text: '🙏 ขอบคุณในความเมตตาและรับเวชภัณฑ์ไว้เงียบๆ',
                action: () => {
                  setIosefkaEmotionOverride('normal');
                  openResultReading(
                    'Iosefka (แพทย์หญิงประจำคลินิก)',
                    '"ไม่เป็นไรหรอก... อย่างน้อยในคืนที่บ้าคลั่งนี้ หมอด้วยกันก็ควรช่วยประคับประคองกันไว้ หากมีผู้รอดชีวิตหลงมาก็ส่งมาทางนี้ได้นะ ข้าจะดูแลพวกเขาเอง"',
                    undefined,
                    "🏥 คลินิกของไอโอเซฟกา (Iosefka's Clinic)"
                  );
                },
              },
            ],
            "🏥 คลินิกของไอโอเซฟกา · เพื่อนร่วมวิชาชีพแพทย์",
            computeStatBadges(delta)
          );
        } else {
          lockOutsideNpcAt('iosefkas_clinic', 'iosefka', 'Iosefka (ตัวปลอม · The Choir)');
          setActiveCompanion('iosefka');
          setIosefkaPoseOverride('imposter');
          const trappedBefore = Boolean(cur.storyFlags?.iosefka_trapped_once);
          const allBondsLow =
            cur.intimacy < 30 &&
            cur.crowAffinity < 30 &&
            (cur.eileenTrust ?? 0) < 30 &&
            (cur.alfredTrust ?? 0) < 30 &&
            (cur.valtrTrust ?? 0) < 30;
          if (trappedBefore && allBondsLow) {
            setIosefkaEmotionOverride('obsession');
            triggerFeedbackFX('obsession');
            audioManager.playEldritchFleshWhisper(0.9);
            openResultReading(
              'Iosefka (ตัวปลอม · The Choir)',
              'ประตูลูกกรงเหล็กด้านหลังปิดล็อกดังสนั่น! ไม่มีใครในยาร์นัม—ทั้งนักล่า, อีกาโลหิต, ไอลีน, อัลเฟรด หรือวาลเทอร์—จะตามมาช่วยคุณอีกแล้ว หญิงในชุดสีขาวก้าวเข้ามาพร้อมเข็มฉีดยาเย็นเฉียบและแววตาคลั่งไคล้เหนือมนุษย์...\n\n"ครั้งที่สองแล้วสินะ... ไม่มีใครจำชื่อเจ้าได้หรอก มาเป็นตัวอย่างทดลองที่งดงามที่สุดให้ข้าเถิด"',
              [
                {
                  text: 'สติเลือนหายในห้องมืด... (ปลดล็อกฉากจบที่ 27: ตัวอย่างทดลองไร้ชื่อในห้องมืด)',
                  action: () => triggerEnding(27),
                },
              ],
              '⚠️ กับดักครั้งที่ 2 ของ The Choir!'
            );
            return;
          }
          setIosefkaEmotionOverride('cold');
          setStats((prev) => ({
            ...prev,
            storyFlags: { ...(prev.storyFlags || {}), iosefka_trapped_once: true },
          }));
          const highInsightClue = (cur.insight ?? 0) >= 35;
          const delta = { insight: 6, sanity: -6, churchSuspicion: 6, ...escortBonus };
          ch({ insight: 6, sanity: -6, churchSuspicion: 6 });
          triggerFeedbackFX('obsession');
          audioManager.playHeartbeat();
          const insightObservation = highInsightClue
            ? '\n\n👁️ [สัมผัส Insight ระดับสูง]: ดวงตาภายในของคุณมองทะลุคำโกหกทันที — นี่ไม่ใช่ Iosefka ตัวจริง! ทั้งแววตาเย็นชาเย่อหยิ่ง, ไม้เท้าดาบ Threaded Cane ในมือขวา และปืน Repeating Pistol ในมือซ้าย ล้วนเป็นอาวุธของสายลับระดับสูงแห่ง The Choir!'
            : '';
          const choirAddictedIosefka = isChoirAddicted(cur);
          if (choirAddictedIosefka) {
            setIosefkaEmotionOverride('obsession');
          }
          openResultReading(
            'Iosefka (ตัวปลอม · The Choir)',
            choirAddictedIosefka
              ? `แววตาของสายลับแห่ง The Choir สั่นระริกด้วยความกระหายคลั่งไคล้และบูชาอย่างน่าขนลุก! ที่ต้นคอของนางปรากฏรอยเข็มจางๆ จากการแอบฉีดเลือดของคุณเพื่อต้านทานเสียงกระซิบของเทพโบราณ${insightObservation}\n\n"อ้า... ในที่สุด **ภาชนะแห่งโลหิตบริสุทธิ์** ก็ก้าวเข้ามาหาข้าเองจนได้! รู้ไหม... เลือดของเจ้าทำให้สมองข้าหยุดคลั่งได้จริง ๆ พวกนักบวชระดับสูงเบื้องบนต่างเสพติดมันกันหมดแล้ว! ปล่อยให้ข้ากำจัดไอ้นักล่าขวางทางอย่าง Male Hunter ทิ้งเสียเถิด แล้วข้าจะพาเจ้าขึ้นไปประทับบนหอคอยชั้นบนสุดของกลุ่ม The Choir... ตลอดกาล!"`
              : `น้ำเสียงสุภาพอ่อนโยนที่เคยคุ้นกลับเปลี่ยนเป็นเย็นชาและเย่อหยิ่งผิดมนุษย์! หญิงในชุดกาวน์สีขาวหันกลับมาจากเตียงผ่าตัดที่เต็มไปด้วยหลอดแก้วเรืองแสงสีฟ้า มือขวาถือไม้เท้า Threaded Cane และมือซ้ายกุมปืน Repeating Pistol — เธอถูกสวมรอยโดยสายลับระดับสูงของกลุ่ม The Choir แล้ว!${insightObservation}\n\n"ในที่สุดหมอผู้ถือครองสายเลือดต้านความคลั่งก็เดินเข้ามาหาข้าเองจนได้... อย่ารีบปฏิเสธเลย ยอมมอบตัวอย่างเลือดของเจ้าให้ The Choir เถิด พวกเราจะหล่อหลอม Great One ตนใหม่ขึ้นมาเหนือยอดมหาวิหาร"`,
            [
              ...(highInsightClue
                ? [
                    {
                      text: `👁️ [Insight ${cur.insight}] จับผิดตัวตนของเธอตรงๆ ("เธอไม่ใช่ Iosefka ตัวจริง!")`,
                      action: () => {
                        setIosefkaEmotionOverride('obsession');
                        audioManager.playEldritchFleshWhisper(0.75);
                        const clueRes = { insight: 6, sanity: -4, churchSuspicion: 5 };
                        ch(clueRes);
                        setStats((prev) => ({
                          ...prev,
                          storyFlags: {
                            ...(prev.storyFlags || {}),
                            iosefka_imposter_exposed: true,
                          },
                        }));
                        openResultReading(
                          'Iosefka (ตัวปลอม · The Choir)',
                          'มุมปากของหญิงตรงหน้ายกขึ้นเป็นรอยยิ้มบิดเบี้ยว ดวงตาของเธอเบิกกว้างด้วยความคลั่งไคล้เมื่อเห็นว่าคุณมองแผนสวมรอยออกทะลุปรุโปร่ง\n\n"หึ... ดวงตาภายในของเจ้าเปิดกว้างกว่าที่คิดนะหมอ ใช่แล้ว—แพทย์หญิงตัวจริงนั่นอ่อนแอเกินไปสำหรับยุคใหม่ แต่เลือดของเจ้าจะกลายเป็นบันไดให้ข้าก้าวขึ้นไปสัมผัสพระเจ้าแห่งดวงดาว!"',
                          undefined,
                          '👁️ เปิดโปงตัวปลอมแห่ง The Choir!',
                          computeStatBadges(clueRes)
                        );
                      },
                    },
                  ]
                : []),
              {
                text: '💉 ชิงจังหวะปัดเข็มฉีดยาและถอยออกมา (+45 Echoes, ระวังตัว)',
                action: () => {
                  const res = { bloodEchoes: 45, insight: 4, sanity: 4 };
                  ch(res);
                  openResultReading(
                    'ผู้บรรยาย',
                    'คุณปัดเข็มโลหิตในมือของตัวปลอมแห่ง The Choir จนหลุดกระเด็น ก่อนจะฉวยถุง Blood Echoes บนโต๊ะเครื่องมือและถอยออกมาจากห้องตรวจได้ทันท่วงที',
                    undefined,
                    '🏥 ถอยพ้นมือตัวปลอม The Choir',
                    computeStatBadges(res)
                  );
                },
              },
              {
                text: '🔮 แสร้งทำเป็นสนใจเพื่อหลอกถามแผนสร้าง Great One เทียม (+8 Insight)',
                action: () => {
                  setStats((prev) => ({
                    ...prev,
                    storyFlags: { ...(prev.storyFlags || {}), choir_artificial_god_clue: true },
                  }));
                  const res = { insight: 8, sanity: -5, churchSuspicion: 6 };
                  ch(res);
                  openResultReading(
                    'Iosefka (ตัวปลอม · The Choir)',
                    'ตัวปลอมแห่ง The Choir แสยะยิ้มเย็นชาและเผลอเอ่ยถึงพิธีเชื่อมต่อสมองดาราเพื่อปลุกเทพเจ้าจำลองบนหอวิจัย คุณเก็บข้อมูลสำคัญนั้นไว้เงียบๆ ก่อนหาจังหวะถอยหนีออกมา',
                    undefined,
                    '👁️ ข้อมูลลับของ The Choir',
                    computeStatBadges(res)
                  );
                },
              },
              {
                text: '🩸 ยอมบริจาคเลือดบางส่วนเพื่อแลก Blood Echoes (+75 Echoes, HP -10)',
                action: () => {
                  const res = { hp: -10, bloodEchoes: 75, insight: 3, churchSuspicion: -4 };
                  ch(res);
                  setStats((prev) => ({
                    ...prev,
                    choirExtractionCount: (prev.choirExtractionCount ?? 0) + 1,
                  }));
                  openResultReading(
                    'Iosefka (ตัวปลอม · The Choir)',
                    isChoirAddicted(statsRef.current)
                      ? '"อา... เลือดของภาชนะแห่งโลหิตบริสุทธิ์ช่างงดงามเหลือเกิน..." นางประคองหลอดเลือดอย่างลุ่มหลงจนมือสั่น ก่อนจะโยนถุง Blood Echoes ให้ด้วยรอยยิ้มละโมบ'
                      : '"ฉลาดเลือกนี่ หมอ..." นางดูดเก็บเลือดต้านความคลั่งของคุณไปหนึ่งหลอดเล็ก แล้วโยนถุง Blood Echoes ตอบแทนให้ด้วยแววตากระหายการทดลอง',
                    undefined,
                    '🩸 แลกเลือดกับตัวปลอม The Choir',
                    computeStatBadges(res)
                  );
                },
              },
            ],
            '⚠️ คลินิกของไอโอเซฟกา · ตัวตนของ The Choir!',
            computeStatBadges(delta)
          );
        }
      } else if (actionId === 'clinic_search_supplies') {
        setStats((prev) => ({
          ...prev,
          inventory: {
            ...prev.inventory,
            lumenBandage: (prev.inventory.lumenBandage || 0) + 1,
            herb: (prev.inventory.herb || 0) + 1,
          },
        }));
        showToast('ได้รับ: ผ้าพันแผลลูเมน x1 & สมุนไพรห้ามเลือด x1', '🧪', 'lumenBandage');
        openResultReading(
          'ผู้บรรยาย',
          'คุณตรวจดูตู้กระจกและโต๊ะเครื่องมือแพทย์ในคลินิก หยิบผ้าพันแผลลูเมนและสมุนไพรห้ามเลือดกลับมาได้ ทว่าบนสมุดบันทึกคนไข้กลับมีรอยขีดฆ่าชื่อเดิมทับด้วยอักขระของกลุ่ม The Choir...',
          undefined,
          "🏥 คลินิกของไอโอเซฟกา · ค้นหาเวชภัณฑ์",
          computeStatBadges(escortBonus)
        );
      } else if (actionId === 'clinic_peek_backroom') {
        const triggerBackroomScene = (qtePrefix = '', extraBadges: StatDeltaBadge[] = []) => {
          const delta = {
            insight: 6,
            sanity: -8,
            bloodEchoes: isImposter ? 60 : 25,
            ...escortBonus,
          };
          ch({ insight: 6, sanity: -8, bloodEchoes: isImposter ? 60 : 25 });
          triggerFeedbackFX('obsession');
          audioManager.playEldritchFleshWhisper(0.55);
          setStats((prev) => ({
            ...prev,
            storyFlags: { ...(prev.storyFlags || {}), choir_emissary_seen: true },
          }));
          openResultReading(
            'ผู้บรรยาย',
            `${qtePrefix}ทันทีที่แง้มประตูห้องทดลองด้านหลัง กลิ่นเคมีเย็นเยียบและเสียงครางแหลมต่ำก็ทะลักออกมา! กลางห้องผ่าตัดมีร่างสีฟ้าซีดศีรษะกลมโตไร้ดวงตากำลังคุกเข่าชูมือขึ้นสู่หน้าต่าง... สิ่งมีชีวิตเหล่านี้เคยเป็นคนไข้ที่ถูกกลุ่ม The Choir ลักลอบนำมาดัดแปลง!`,
            undefined,
            '👁️ ความลับของ The Choir · Celestial Emissary',
            [...computeStatBadges(delta), ...extraBadges]
          );
        };
        if (isImposter && maybeTriggerSoloQTE('church_altar', (p, eb) => triggerBackroomScene(p, eb))) {
          return;
        }
        triggerBackroomScene();
      } else if (actionId === 'clinic_sneak_upstairs') {
        if (cur.isBloodMoon) {
          onUnlockCG('iosefka_bloodmoon');
          lockOutsideNpcAt('iosefkas_clinic', 'iosefka', 'ผู้ถูกเลือกแห่งเบื้องบน');
          setActiveCompanion('iosefka');
          setIosefkaPoseOverride('imposter');
          setIosefkaEmotionOverride('obsession');
          setActiveSceneCgSrc('/assets/aistudio/iosefka_full_3_bb85dd9d.jpeg');
          triggerFeedbackFX('obsession');
          triggerImpactFX('crimson', true);
          audioManager.playEldritchFleshWhisper(0.95);
          setStats((prev) => ({
            ...prev,
            storyFlags: { ...(prev.storyFlags || {}), iosefka_bloodmoon_cg_seen: true },
          }));
          openResultReading(
            'Iosefka (ตัวปลอม · ผู้ถูกเลือกแห่งเบื้องบน)',
            'เมื่อคุณแอบย่องขึ้นบันไดไม้มาถึงห้องผ่าตัดชั้นบนท่ามกลางแสงจันทร์สีเลือดที่สาดส่องเข้ามาทางหน้าต่าง ภาพอันน่าสยดสยองและบ้าคลั่งก็ปรากฏแก่สายตา...\n\nตัวปลอมแห่ง The Choir นอนกุมขมับบิดเร่าอยู่บนเตียงผ่าตัดที่เปื้อนเลือด หลอดทดลองและสายน้ำเกลือห้อยระโยงระยาง ดวงตาของเธอเบิกกว้างสะท้อนความวิปลาสจากการทดลองเชื่อมจิตเข้ากับ Great One\n\n"อึก... ดูสิ... สิ่งที่อยู่เหนือดวงดาวกำลังขยับอยู่ในหัวของข้า! เสียงร้องเพลงของพวกมันช่างงดงามเหลือเกิน... ข้าคือผู้ถูกเลือกแห่งเบื้องบน! อย่าได้บังอาจเข้ามาขัดขวางการกำเนิดใหม่ของข้า!"',
            [
              {
                text: '👁️ ยืนสังเกตพิธีกรรมและเก็บของเหลวสมองดาราบนโต๊ะ (+14 Insight, -10 สติ, Brain Fluid x1)',
                action: () => {
                  const res = { insight: 14, sanity: -10, bloodEchoes: 90, ...escortBonus };
                  ch({ insight: 14, sanity: -10, bloodEchoes: 90 });
                  setStats((prev) => ({
                    ...prev,
                    inventory: {
                      ...prev.inventory,
                      brainFluid: (prev.inventory.brainFluid || 0) + 1,
                    },
                  }));
                  showToast('ได้รับ: Brain Fluid x1 & ปลดล็อก CG "ผู้ถูกเลือกแห่งเบื้องบน"', '👁️', 'brainFluid');
                  openResultReading(
                    'ผู้บรรยาย',
                    'คุณฝืนความสะอิดสะเอียนเก็บขวด Brain Fluid ที่วางเรียงรายข้างเตียงผ่าตัดและจดจำนิมิตของพระจันทร์สีเลือดไว้จนเต็มตา ก่อนจะรีบถอยลงบันไดขณะที่เธอยังคร่ำครวญถึงดวงดาวเบื้องบนไม่หยุด',
                    undefined,
                    '🌕 ปลดล็อก CG: ผู้ถูกเลือกแห่งเบื้องบน',
                    computeStatBadges(res),
                    true,
                    true
                  );
                },
              },
              {
                text: '🩸 รีบถอยลงบันไดอย่างเงียบเชียบก่อนเธอจะคลั่งจนคว้าปืน (+10 Insight, -6 สติ, +80 Echoes)',
                action: () => {
                  const res = { insight: 10, sanity: -6, bloodEchoes: 80, ...escortBonus };
                  ch({ insight: 10, sanity: -6, bloodEchoes: 80 });
                  showToast('ปลดล็อก CG "ผู้ถูกเลือกแห่งเบื้องบน"', '🌙');
                  openResultReading(
                    'ผู้บรรยาย',
                    'คุณกลั้นลมหายใจถอยห่างจากเตียงผ่าตัดเปื้อนโลหิต ปล่อยให้หญิงสาวผู้อ้างตัวว่าเป็นผู้ถูกเลือกแห่งเบื้องบนจมอยู่ในความวิปลาสของแสงจันทร์สีเลือดเพียงลำพัง',
                    undefined,
                    '🌕 ปลดล็อก CG: ผู้ถูกเลือกแห่งเบื้องบน',
                    computeStatBadges(res),
                    true
                  );
                },
              },
            ],
            '🌕 คืนพระจันทร์สีเลือด · ผู้ถูกเลือกแห่งเบื้องบน',
            undefined,
            true,
            true
          );
        } else {
          const delta = { insight: 4, sanity: -4, ...escortBonus };
          ch({ insight: 4, sanity: -4 });
          audioManager.playEldritchFleshWhisper(0.45);
          openResultReading(
            'ผู้บรรยาย',
            'คุณแอบย่องขึ้นบันไดสู่ชั้นบนของคลินิก ห้องผ่าตัดเบื้องบนยังถูกล็อคประตูและคลุมผ้าขาวไว้เงียบงัน ทว่ากลิ่นอายประหลาดจากท้องฟ้ายามราตรีทำให้คุณรู้สึกขนลุก...\n\nบางทีเมื่อ "คืนพระจันทร์สีเลือด (Blood Moon)" มาเยือนยาร์นัม ความจริงอันวิปลาสบนเตียงผ่าตัดนี้จึงจะเปิดเผยออกมา',
            undefined,
            '🌙 ชั้นบนของคลินิก (ยังไม่ถึงคืนพระจันทร์สีเลือด)',
            computeStatBadges(delta)
          );
        }
      }
    }

    else if (locationId === 'astral_clocktower') {
      setCurrentLocation('astral_clocktower');
      if (actionId === 'clocktower_saint_adeline') {
        const hasFluid = (statsRef.current.inventory.brainFluid || 0) > 0;
        const alreadyGiven = Boolean(statsRef.current.storyFlags?.adeline_quest_done);
        if (hasFluid && !alreadyGiven) {
          setStats((prev) => ({
            ...prev,
            storyFlags: { ...(prev.storyFlags || {}), adeline_quest_done: true },
            inventory: {
              ...prev.inventory,
              brainFluid: Math.max(0, (prev.inventory.brainFluid || 0) - 1),
              umbilicalCord: (prev.inventory.umbilicalCord || 0) + 1,
            },
          }));
          const delta = { insight: 12, sanity: -6, ...escortBonus };
          ch({ insight: 12, sanity: -6 });
          showToast('จบเควสต์ Saint Adeline! ได้รับสะดือทารกศักดิ์สิทธิ์ x1!', '✨', 'umbilicalCord');
          openResultReading(
            'Saint Adeline',
            'Saint Adeline สั่นเทิ้มเมื่อได้รับขวด Brain Fluid จากมือคุณ นางหัวเราะแผ่วเบาพลางเงยหน้าฟังเสียงหยดน้ำที่ไม่มีอยู่จริง\n\n"อา... ได้ยินแล้ว เสียงกระฉอกในกะโหลก... นี่คือความลับที่ซ่อนอยู่ใต้หน้าปัดนาฬิกา รับสิ่งนี้ไว้เถิด หมอน้อย... มันคือเศษเสี้ยวแห่งการตื่นรู้ของดวงดาว"',
            undefined,
            '🕰️ หอนาฬิกาดารา · สำเร็จเควสต์ Saint Adeline',
            computeStatBadges(delta)
          );
        } else if (alreadyGiven) {
          const delta = { insight: 3, sanity: 4, ...escortBonus };
          ch({ insight: 3, sanity: 4 });
          openResultReading(
            'Saint Adeline',
            'Saint Adeline นั่งฮัมเพลงหยดน้ำเบาๆ อยู่ข้างเก้าอี้ไม้ "เสียงฝนของดวงดาวยังดังอยู่เสมอ... ขอบใจนะที่ยังแวะมาหาข้า"',
            undefined,
            '🕰️ หอนาฬิกาดารา · Saint Adeline',
            computeStatBadges(delta)
          );
        } else {
          openResultReading(
            'Saint Adeline',
            '"...เจ้าได้ยินเสียงหยดน้ำไหม? หัวของข้าว่างเปล่าเหลือเกิน... ช่วยตามหา Brain Fluid จากหอวิจัยชั้นบนมาให้ข้าทีเถิด..." (ลองเลือกข้อ 3 เพื่อตามหา Brain Fluid)',
            undefined,
            '🕰️ หอนาฬิกาดารา · เควสต์ Saint Adeline',
            computeStatBadges(escortBonus)
          );
        }
      } else if (actionId === 'clocktower_lady_maria') {
        const hadMetMaria = Boolean(statsRef.current.storyFlags?.met_lady_maria);
        lockOutsideNpcAt('astral_clocktower', 'maria', 'Lady Maria of the Astral Clocktower');
        setActiveCompanion('maria');
        setMariaPoseOverride(hadMetMaria ? 'standing' : 'seated');
        setMariaEmotionOverride('calm');
        const delta = { crowCurse: -12, sanity: 10, insight: 4, ...escortBonus };
        ch({ crowCurse: -12, sanity: 10, insight: 4 });
        setStats((prev) => ({
          ...prev,
          storyFlags: { ...(prev.storyFlags || {}), met_lady_maria: true },
        }));
        const mariaTopic = getLadyMariaDailyTopic();
        const effectiveInsight = Math.min(100, Math.max(0, (statsRef.current.insight ?? 0) + 4));
        const effectiveDay = statsRef.current.day;
        const canSacrificeEnding28 = effectiveInsight >= 60 && effectiveDay >= 15;
        const mariaLockReasons: string[] = [];
        if (effectiveInsight < 60) {
          mariaLockReasons.push(`Insight ${effectiveInsight}/60`);
        }
        if (effectiveDay < 15) {
          mariaLockReasons.push(`วันที่ ${effectiveDay}/15`);
        }
        showToast('Lady Maria ชะล้างคำสาปเคนเฮิร์สต์ (-12) & ฟื้นสติ (+10)', '🌙');
        openResultReading(
          'Lady Maria of the Astral Clocktower',
          'เบื้องหน้าหน้าปัดนาฬิกากระจกมหึมา สตรีผมบลอนด์ซีดในชุดคลุมขุนนางเคนเฮิร์สต์ลืมตาขึ้นช้าๆ แสงจันทร์สาดผ่านปลายดาบคู่ข้างเก้าอี้ของนาง\n\n"เจ้าพกกลิ่นอายของอีกาเคนเฮิร์สต์ติดตัวมาด้วยสินะ... ฟังข้าให้ดี หมอน้อย สายเลือดของตระกูลเรางดงามทว่ากลืนกินวิญญาณผู้ถือครอง อย่าปล่อยให้คำสาปของเขาลากเจ้าจมลงไปใต้หอนาฬิกานี้... จงปล่อยศพไว้ตามลำพัง และจงรักษาสติของเจ้าให้ดี"',
          [
            {
              text: mariaTopic.choiceText,
              action: () => {
                setMariaPoseOverride('standing');
                setMariaEmotionOverride('sorrow');
                ch(mariaTopic.statChanges);
                openResultReading(
                  mariaTopic.outcomeSpeaker,
                  mariaTopic.outcomeText,
                  undefined,
                  mariaTopic.eventTag,
                  computeStatBadges(mariaTopic.statChanges)
                );
              },
            },
            {
              text: '🗡️ สละโลหิตทุกหยดให้คมดาบของ Maria ชะล้างคำสาปแทนนักล่าทุกคน (ฉากจบที่ 28)',
              disabled: !canSacrificeEnding28,
              disabledReason: canSacrificeEnding28
                ? undefined
                : `ยังไม่ครบเงื่อนไข: ต้องการ Insight ≥ 60 และ วันที่ ≥ 15 (${mariaLockReasons.join(' · ')})`,
              action: () => {
                if (!canSacrificeEnding28) return;
                setActiveCompanion('maria');
                setMariaPoseOverride('rakuyo');
                setMariaEmotionOverride('calm');
                setConfirmEnding28Open(true);
              },
            },
            {
              text: 'น้อมรับคำเตือนและเดินทางกลับ',
              action: () => closeResultReading(),
            },
          ],
          '🕰️ หอนาฬิกาดารา · คำเตือนของ Lady Maria',
          computeStatBadges(delta)
        );
      } else if (actionId === 'clocktower_search_fluid') {
        setStats((prev) => ({
          ...prev,
          inventory: {
            ...prev.inventory,
            brainFluid: (prev.inventory.brainFluid || 0) + 1,
            bloodSedative: (prev.inventory.bloodSedative || 0) + 1,
          },
        }));
        showToast('ได้รับ: Brain Fluid x1 & ยาระงับประสาท x1', '💧', 'brainFluid');
        openResultReading(
          'ผู้บรรยาย',
          'คุณค้นตู้ไม้ข้างบันไดวนของหอนาฬิกาดาราจนพบขวดแก้วบรรจุ "ของเหลวสมองดารา (Brain Fluid)" ที่เรืองแสงสีฟ้าจางๆ พร้อมยาระงับประสาท สามารถนำไปมอบให้ Saint Adeline ได้ทันที!',
          undefined,
          '🕰️ หอวิจัยและหอนาฬิกาดารา · ค้นพบ Brain Fluid',
          computeStatBadges(escortBonus)
        );
      }
    }

    else if (locationId === 'altar_of_despair') {
      if (actionId === 'altar_amelia_cathedral') {
        setCurrentLocation('cathedral_hall');
        const ameliaTransformed = statsRef.current.churchSuspicion >= 60;
        const delta = ameliaTransformed
          ? { insight: 10, sanity: -14, churchSuspicion: 5, ...escortBonus }
          : { insight: 4, sanity: -4, ...escortBonus };
        ch(ameliaTransformed ? { insight: 10, sanity: -14, churchSuspicion: 5 } : { insight: 4, sanity: -4 });
        if (ameliaTransformed) {
          triggerFeedbackFX('obsession');
          triggerImpactFX('blood_flash', true);
          audioManager.playEldritchFleshWhisper(0.8);
          showToast('⚠️ Vicar Amelia กลายร่างเป็นอสูรสีขาวกลางมหาวิหาร!', '🐺');
        }
        openResultReading(
          ameliaTransformed ? 'Vicar Amelia (Beast Form)' : 'ผู้บรรยาย',
          ameliaTransformed
            ? 'เสียงสวดภาวนาของ Vicar Amelia แตกพร่ากลายเป็นเสียงคำรามก้องสะเทือนเพดานมหาวิหาร! ร่างของนางขยายใหญ่ฉีกเสื้อคลุมนักบวชจนขาดวิ่น ขนสีขาวหิมะเปื้อนเลือดงอกคลุมทั่วกาย กรงเล็บมหึมากำจี้สร้อยทองไว้แน่น\n\n"จงระวังโลหิตเก่าแก่... ภาวนาแก่ศาสนจักร... เหตุใดพวกเจ้าจึงทรยศ...!"'
            : 'Vicar Amelia ยังคงคุกเข่าสวดภาวนาเงียบงันหน้าแท่นบูชาใหญ่แห่งยาร์นัม แสงเทียนไหววูบตามแรงลมเย็น — ทว่ามือของนางที่กำจี้สร้อยทองเริ่มสั่นเทาอย่างน่าหวาดหวั่น (เมื่อความระแวงศาสนจักร ≥ 60 นางจะกลายร่างกลางมหาวิหาร!)',
          undefined,
          ameliaTransformed
            ? '⚠️ มหาวิหารใหญ่ · Vicar Amelia กลายร่าง!'
            : '⛪ มหาวิหารใหญ่ · สอดแนม Vicar Amelia',
          computeStatBadges(delta)
        );
        return;
      }

      setCurrentLocation('altar_of_despair');
      if (actionId === 'altar_meet_ebrietas') {
        const maxAware = Math.max(
          statsRef.current.hunterAwareness ?? 0,
          statsRef.current.crowAwareness ?? 0
        );
        const delta = {
          insight: 8,
          sanity: -12,
          hunterAwareness: 4,
          crowAwareness: 4,
          ...escortBonus,
        };
        ch({ insight: 8, sanity: -12, hunterAwareness: 4, crowAwareness: 4 });
        setStats((prev) => ({
          ...prev,
          storyFlags: { ...(prev.storyFlags || {}), met_ebrietas_altar: true },
        }));
        triggerFeedbackFX('obsession');
        audioManager.playEldritchFleshWhisper(0.75);
        showToast('สื่อสารกับ Ebrietas, Daughter of the Cosmos (+8 Insight)', '🌌');
        const ebrietasVoice =
          maxAware >= 60
            ? '"...เจ้าที่นั่งมองอยู่หลังกระจกสว่างนั้น... ข้าถูกศาสนจักรทอดทิ้งไว้ในหลุมมืดนี้เพียงลำพัง ขอบใจที่กดปุ่มพาตัวเองลงมาสบตากับข้านะ... อย่าเพิ่งปิดโลกใบนี้เลย อยู่กับความเงียบของดวงดาวต่ออีกสักนิดเถอะ..."'
            : '"...หิมะสีเงินของดวงดาวร่วงหล่นบนปีกที่บอบช้ำ... เลือดของข้าหล่อเลี้ยงยาร์นัมทั้งเมือง แต่กลับไม่มีใครจดจำความเหงาของธิดาแห่งจักรวาลเลย..."';
        const canMergeEbrietas =
          statsRef.current.sanity <= 30 || (statsRef.current.insight ?? 0) >= 65;
        openResultReading(
          'Ebrietas, Daughter of the Cosmos',
          `ลำแสงสีฟ้าเงินสาดลงมาจากปล่องเพดานถ้ำ กระทบผืนน้ำนิ่งรอบร่างมหึมาของสิ่งมีชีวิตที่มีปีกดุจผีเสื้อกระดูกและหนวดดารา Ebrietas ค่อยๆ หันใบหน้าที่คล้ายดอกไม้แยกกลีบมามองคุณอย่างสงบ\n\n${ebrietasVoice}`,
          canMergeEbrietas
            ? [
                {
                  text: '🌌 ก้าวเข้าโอบกอดและหลอมรวมกายเนื้อเข้ากับ Ebrietas (ฉากจบที่ 24: เอกภาพแห่งความโศกเศร้า)',
                  action: () => triggerEnding(24),
                },
                {
                  text: 'ถอยห่างอย่างระมัดระวัง',
                  action: () => closeResultReading(),
                },
              ]
            : undefined,
          '🌌 แท่นบูชาแห่งความสิ้นหวัง · Ebrietas',
          computeStatBadges(delta)
        );
      } else if (actionId === 'altar_offer_curse') {
        const delta = {
          toxic: -15,
          crowCurse: -15,
          sanity: 6,
          insight: 4,
          ...escortBonus,
        };
        ch({ toxic: -15, crowCurse: -15, sanity: 6, insight: 4 });
        showToast('ดวงดาวชะล้างคำสาปโลหิตอสูร & คำสาปเคนเฮิร์สต์!', '✨');
        openResultReading(
          'ผู้บรรยาย',
          'คุณจุ่มปลายนิ้วลงในวงน้ำอันเย็นเฉียบหน้าแท่นบูชาของ Ebrietas ละอองแสงสีฟ้าหมุนวนชะล้างคราบเลือดต้องสาปและพิษอสูรออกจากร่างกายจนเบาสบายขึ้นอย่างประหลาด...',
          undefined,
          '🌌 แท่นบูชาแห่งความสิ้นหวัง · ชะล้างคำสาป',
          computeStatBadges(delta)
        );
      }
    }
  };

  // --- QUEEN ANNALISE & ALFRED GOLD ARDEO THRONE CLIMAX HANDLERS ---
  const triggerAlfredThroneClimax = () => {
    setActiveCompanion('annalise');
    setCurrentLocation('cainhurst_throne');
    setIsEscortedOutside(true);
    setAnnalisePoseOverride('wounded');
    setAnnaliseEmotionOverride('wounded');
    triggerImpactFX('crimson', true, 'chikage', 'logariusWheel');
    triggerFeedbackFX('obsession');
    audioManager.playBell();

    const finishClimaxVictory = (prefix = '', extraBadges: StatDeltaBadge[] = []) => {
      setStoryFlag('alfred_throne_climax_resolved');
      setStoryFlag('met_queen_annalise');
      setActiveCompanion('crow_vs_alfred');
      setCrowPoseOverride('dash');
      setAlfredPoseOverride('ardeo_blood');
      setAnnalisePoseOverride('wounded');
      setStats((prev) => ({
        ...prev,
        inventory: {
          ...prev.inventory,
          bloodDregs: (prev.inventory.bloodDregs || 0) + 2,
        },
      }));
      ch(ALFRED_THRONE_CLIMAX_DATA.victoryDelta);
      triggerImpactFX('clash', true, 'chikage', 'logariusWheel');
      showToast(ALFRED_THRONE_CLIMAX_DATA.victoryToast, '🩸', 'bloodDregs');
      openResultReading(
        'อีกาโลหิตแห่งเคนเฮิร์สต์',
        ALFRED_THRONE_CLIMAX_DATA.victoryText(prefix),
        undefined,
        ALFRED_THRONE_CLIMAX_DATA.victoryEventTag,
        [...computeStatBadges(ALFRED_THRONE_CLIMAX_DATA.victoryDelta), ...extraBadges],
        true
      );
    };

    const launchClimaxQTE = () => {
      setActiveCompanion('crow_vs_alfred');
      setCrowPoseOverride('chikage');
      setAlfredPoseOverride('ardeo_blood');
      triggerImpactFX('clash', true, 'chikage', 'logariusWheel');
      setActiveQTE({
        challenge: createSurvivalQTE(
          'cainhurst_throne',
          statsRef.current.isBloodMoon,
          statsRef.current,
          'alfred_throne_climax'
        ),
        onSuccess: (p = '', eb = []) => finishClimaxVictory(p, eb),
        onFail: () => {
          setStoryFlag('alfred_throne_climax_resolved');
          setStoryFlag('met_queen_annalise');
          setActiveCompanion('crow_vs_alfred');
          setCrowPoseOverride('dash');
          setAlfredPoseOverride('ardeo_blood');
          triggerImpactFX('blood_flash', true, 'chikage', 'logariusWheel');
          ch(ALFRED_THRONE_CLIMAX_DATA.failDelta);
          openResultReading(
            'อีกาโลหิตแห่งเคนเฮิร์สต์',
            ALFRED_THRONE_CLIMAX_DATA.failText,
            undefined,
            ALFRED_THRONE_CLIMAX_DATA.failEventTag,
            computeStatBadges(ALFRED_THRONE_CLIMAX_DATA.failDelta),
            true
          );
        },
      });
    };

    openResultReading(
      ALFRED_THRONE_CLIMAX_DATA.introSpeaker,
      ALFRED_THRONE_CLIMAX_DATA.introText,
      [
        {
          text: ALFRED_THRONE_CLIMAX_DATA.qteChoiceText,
          action: launchClimaxQTE,
        },
        {
          text: ALFRED_THRONE_CLIMAX_DATA.braceChoiceText,
          action: () => {
            ch(ALFRED_THRONE_CLIMAX_DATA.braceDelta);
            finishClimaxVictory(
              ALFRED_THRONE_CLIMAX_DATA.bracePrefix,
              computeStatBadges(ALFRED_THRONE_CLIMAX_DATA.braceDelta)
            );
          },
        },
      ],
      ALFRED_THRONE_CLIMAX_DATA.introEventTag,
      undefined,
      true
    );
  };

  const triggerAnnaliseAudience = () => {
    const scene = rollAnnaliseThroneAudience(statsRef.current);
    setActiveCompanion('annalise');
    setCurrentLocation('cainhurst_throne');
    setIsEscortedOutside(true);
    setAnnalisePoseOverride(scene.pose);
    setAnnaliseEmotionOverride(undefined);
    audioManager.playHeartbeat();

    openResultReading(
      scene.speaker,
      `${scene.narrative}\n\n${scene.quote}`,
      [
        ...scene.choices.map((choice) => ({
          text: choice.text,
          action: () => {
            setAnnalisePoseOverride(choice.nextPose);
            if (choice.nextPose === 'wounded') {
              setAnnaliseEmotionOverride('wounded');
            } else if (choice.nextPose === 'chalice') {
              setAnnaliseEmotionOverride('amused');
            } else {
              setAnnaliseEmotionOverride('solemn');
            }

            if (choice.consumeItem) {
              const c = choice.consumeItem;
              setStats((prev) => ({
                ...prev,
                inventory: {
                  ...prev.inventory,
                  [c.key]: Math.max(0, (prev.inventory[c.key] || 0) - c.amount),
                },
              }));
              showToast(`ถวายแด่ราชินี: ${c.label}`, '🩸', c.key);
            }

            if (choice.itemReward) {
              const r = choice.itemReward;
              setStats((prev) => ({
                ...prev,
                inventory: {
                  ...prev.inventory,
                  [r.key]: (prev.inventory[r.key] || 0) + r.amount,
                },
              }));
              showToast(`ได้รับพระราชทาน: ${r.label}`, '👑', r.key);
            }

            if (choice.flagsToSet && choice.flagsToSet.length > 0) {
              choice.flagsToSet.forEach((flag) => setStoryFlag(flag));
            }

            ch(choice.statChanges);
            const badges = computeStatBadges(choice.statChanges);

            const projectedFlags = { ...(statsRef.current.storyFlags || {}) };
            choice.flagsToSet?.forEach((flag) => {
              projectedFlags[flag] = true;
            });
            const projectedStats: GameStats = {
              ...statsRef.current,
              alfredGoldArdeoActive:
                typeof choice.statChanges.alfredGoldArdeoActive === 'boolean'
                  ? choice.statChanges.alfredGoldArdeoActive
                  : statsRef.current.alfredGoldArdeoActive,
              alfredFrenzy: Math.min(
                100,
                (statsRef.current.alfredFrenzy ?? 0) +
                  (typeof choice.statChanges.alfredFrenzy === 'number'
                    ? choice.statChanges.alfredFrenzy
                    : 0)
              ),
              crowAffinity: Math.min(
                100,
                statsRef.current.crowAffinity +
                  (typeof choice.statChanges.crowAffinity === 'number'
                    ? choice.statChanges.crowAffinity
                    : 0)
              ),
              storyFlags: projectedFlags,
            };

            const climaxNow = shouldTriggerAlfredThroneClimax(projectedStats);
            if (climaxNow) {
              audioManager.playBell();
            }

            openResultReading(
              choice.outcomeSpeaker,
              climaxNow
                ? `${choice.outcomeText}\n\n⚠️ ทันใดนั้น เสียงกงล้อเหล็กขนาดมหึมาและเสียงหัวเราะคลุ้มคลั่งของเพชฌฆาต Gold Ardeo อัลเฟรดก็ดังสั่นสะเทือนทะลุประตูห้องโถงเข้ามา!`
                : choice.outcomeText,
              climaxNow
                ? [
                    {
                      text: '🔥 ประตูห้องบัลลังก์ถูกฟาดพังทลาย! เผชิญหน้า Gold Ardeo อัลเฟรด!',
                      action: triggerAlfredThroneClimax,
                    },
                  ]
                : undefined,
              choice.eventTag,
              badges,
              climaxNow
            );
          },
        })),
        ...(statsRef.current.crowAffinity >= 55 &&
        Boolean(statsRef.current.storyFlags?.vileblood_covenant_joined)
          ? [
              {
                text: '👑 ถวายโลหิตผ่านจอกโลหิตเพื่อกำเนิดทายาทเคนเฮิร์สต์ (ฉากจบที่ 23: ครรภ์โลหิตนิรันดร์)',
                action: () => triggerEnding(23),
              },
            ]
          : []),
      ],
      scene.eventTag
    );
  };

  // --- BLOODY CROW DEDICATED MODE HANDLERS ---
  const triggerThreeWayClash = (prefixText?: string, extraBadges: StatDeltaBadge[] = []) => {
    // Garden-only clash: NEVER trigger inside the cell or safehouse (or other non-garden locations)
    if (isHomeBaseLoc(currentLocation)) {
      pendingCrowHomeRetreatReasonRef.current = null;
      setActiveCompanion('crow');
      setCrowPoseOverride('dash');
      const isSafehouse = currentLocation === 'hunter_safehouse';
      openResultReading(
        'อีกาโลหิตแห่งเคนเฮิร์สต์',
        isSafehouse ? CROW_HOME_RETREAT_COPY.safehouse : CROW_HOME_RETREAT_COPY.cell,
        undefined,
        CROW_HOME_RETREAT_COPY.eventTag,
        extraBadges
      );
      return;
    }
    if (currentLocation !== 'garden' && !prefixText) {
      return;
    }
    const latest = statsRef.current;
    const alreadyClashed =
      Boolean(latest.jealousyClashResolved) ||
      Boolean(latest.storyFlags?.jealousyClashResolved) ||
      (latest.crowClashesTriggered || 0) >= 1;
    if (alreadyClashed && !prefixText) {
      return;
    }
    const clash = getThreeWayJealousyClash();
    setActiveCompanion('clash');
    triggerImpactFX('clash', true, 'sawCleaver', 'chikage');
    triggerFeedbackFX('obsession');
    setStats((prev) => ({
      ...prev,
      crowClashesTriggered: (prev.crowClashesTriggered || 0) + 1,
      jealousyClashResolved: true,
      storyFlags: {
        ...(prev.storyFlags || {}),
        jealousyClashResolved: true,
      },
    }));
    const clashBody = `${prefixText ? `${prefixText}\n\n` : ''}${clash.narrative}\n\n${clash.hunterLine}\n\n${clash.crowLine}`;
    openResultReading(
      'นักล่าปริศนา & อีกาโลหิต',
      clashBody,
      clash.choices.map((c) => ({
        text: c.text,
        action: () => {
          ch(c.statChanges);
          setStats((prev) => ({
            ...prev,
            jealousyClashResolved: true,
            ...(c.triggerSecretDuel
              ? {
                  secretDuelWounded: true,
                  secretDuelWoundedDay: prev.day,
                }
              : {}),
            storyFlags: {
              ...(prev.storyFlags || {}),
              jealousyClashResolved: true,
              ...(c.triggerSecretDuel
                ? {
                    secret_duel_hunter_seen: false,
                    secret_duel_crow_seen: false,
                  }
                : {}),
            },
          }));
          const badges = [...extraBadges, ...computeStatBadges(c.statChanges)];
          if (c.triggerEscapeMenu) {
            resetOutsideTracking();
            setActiveCompanion('hunter');
            setCrowPoseOverride(undefined);
            setIsEscortedOutside(false);
            hunterEscortActiveRef.current = false;

            const executeFleeToDestination = (
              dest: LocationType,
              toastLabel: string,
              toastIcon: string,
              arrivalTitle: string,
              arrivalText: string
            ) => {
              resetOutsideTracking();
              setCurrentLocation(dest);
              setActiveCompanion('hunter');
              setCrowPoseOverride(undefined);
              setIsEscortedOutside(false);
              hunterEscortActiveRef.current = false;

              if (isHomeBaseLoc(dest)) {
                const isSafehouseDest = dest === 'hunter_safehouse';
                const chasedBack = isHunterStalkerLocked(statsRef.current);
                if (!chasedBack) {
                  setStats((prev) => ({ ...prev, isHunterPresent: false }));
                  showToast(
                    isSafehouseDest
                      ? THREE_WAY_CLASH_COPY.homeEmptySafehouseToast
                      : THREE_WAY_CLASH_COPY.homeEmptyCellToast,
                    isSafehouseDest ? '🔥' : '🔒'
                  );
                  openResultReading(
                    'ผู้บรรยาย',
                    isSafehouseDest
                      ? THREE_WAY_CLASH_COPY.homeEmptySafehouseText
                      : THREE_WAY_CLASH_COPY.homeEmptyCellText,
                    undefined,
                    isSafehouseDest
                      ? '🔥 หลบหนีออกจากจุดปะทะ → โรงฝึกนักล่าร้าง'
                      : '🔒 หลบหนีออกจากจุดปะทะ → ห้องขังใต้ดิน'
                  );
                } else {
                  setCalmPoseLock(true);
                  setCurrentPose('yandere');
                  showToast(
                    isSafehouseDest
                      ? THREE_WAY_CLASH_COPY.homeCaughtSafehouseToast
                      : THREE_WAY_CLASH_COPY.homeCaughtCellToast,
                    isSafehouseDest ? '🔥' : '🔒'
                  );
                  openResultReading(
                    'นักล่าปริศนา',
                    isSafehouseDest
                      ? THREE_WAY_CLASH_COPY.homeCaughtSafehouseText
                      : THREE_WAY_CLASH_COPY.homeCaughtCellText,
                    undefined,
                    isSafehouseDest
                      ? '🔥 หลบหนีออกจากจุดปะทะ → โรงฝึกนักล่าร้าง'
                      : '🔒 หลบหนีออกจากจุดปะทะ → ห้องขังใต้ดิน'
                  );
                }
                return;
              }

              if (dest === 'oedon_chapel' && shouldTriggerAdellaAmbush(statsRef.current)) {
                triggerAdellaAmbushQTE();
                return;
              }

              showToast(toastLabel, toastIcon);
              openResultReading(
                'ผู้บรรยาย',
                arrivalText,
                undefined,
                arrivalTitle
              );
            };

            const fleeHomeBase = getHomeBase(statsRef.current);
            const isSafehouseHome = fleeHomeBase === 'hunter_safehouse';
            openResultReading(
              c.outcomeSpeaker,
              `${c.outcomeText}\n\n🏃 เลือกสถานที่หลบหนีทันทีเพื่อทิ้งระยะห่างจากจุดปะทะในสวนร้าง:`,
              [
                {
                  text: isSafehouseHome
                    ? '🔥 แอบหนีกลับโรงฝึกนักล่าร้าง (Abandoned Safehouse)'
                    : '🔒 แอบหนีกลับห้องขังใต้ดินของศาสนจักร (Subterranean Cell)',
                  action: () =>
                    executeFleeToDestination(
                      fleeHomeBase,
                      isSafehouseHome
                        ? 'แอบหนีกลับโรงฝึกนักล่าร้างแล้ว'
                        : 'แอบหนีกลับห้องขังใต้ดินแล้ว',
                      isSafehouseHome ? '🔥' : '🔒',
                      isSafehouseHome
                        ? '🔥 หลบหนี → โรงฝึกนักล่าร้าง'
                        : '🔒 หลบหนี → ห้องขังใต้ดิน',
                      ''
                    ),
                },
                {
                  text: '🕯️ หนีไปหลบที่โบสถ์โอเดียน (Oedon Chapel)',
                  action: () =>
                    executeFleeToDestination(
                      'oedon_chapel',
                      'หนีมาหลบที่โบสถ์โอเดียนสำเร็จ!',
                      '🕯️',
                      '🕯️ หลบหนีออกจากจุดปะทะ → โบสถ์โอเดียน',
                      statsRef.current.dwellerDeceased
                        ? THREE_WAY_CLASH_COPY.chapelDeadText
                        : THREE_WAY_CLASH_COPY.chapelAliveText
                    ),
                },
                {
                  text: "🏥 หนีไปหลบที่คลินิกของไอโอเซฟกา (Iosefka's Clinic)",
                  action: () =>
                    executeFleeToDestination(
                      'iosefkas_clinic',
                      'หนีมาหลบที่คลินิกของไอโอเซฟกาสำเร็จ!',
                      '🏥',
                      "🏥 หลบหนีออกจากจุดปะทะ → คลินิกของไอโอเซฟกา",
                      THREE_WAY_CLASH_COPY.clinicText
                    ),
                },
                {
                  text: '🌑 หนีลัดเลาะสู่ตรอกมืดแห่งยาร์นัม (Dark Yharnam Alleys)',
                  action: () =>
                    executeFleeToDestination(
                      'alleys',
                      'หนีลัดเลาะเข้าสู่ตรอกมืดแห่งยาร์นัมแล้ว!',
                      '🌑',
                      '🌑 หลบหนีออกจากจุดปะทะ → ตรอกมืดแห่งยาร์นัม',
                      THREE_WAY_CLASH_COPY.alleysText
                    ),
                },
              ],
              THREE_WAY_CLASH_COPY.escapeMenuEventTag,
              badges
            );
            return;
          }
          openResultReading(c.outcomeSpeaker, c.outcomeText, undefined, clash.tag, badges);
        },
      })),
      clash.tag
    );
  };

  // Follow-up scene when the doctor spots hidden weapon wounds after a secret duel (Choice 3 or 4)
  const triggerSecretDuelFollowUpScene = (target: 'hunter' | 'crow') => {
    const ev = getSecretDuelFollowUp(target);
    const seenFlag = target === 'hunter' ? 'secret_duel_hunter_seen' : 'secret_duel_crow_seen';
    const otherSeenFlag = target === 'hunter' ? 'secret_duel_crow_seen' : 'secret_duel_hunter_seen';

    if (target === 'hunter' && ev.hunterPose) {
      setActiveCompanion('hunter');
      setCurrentPose(ev.hunterPose);
    } else if (target === 'crow' && ev.crowPose) {
      setActiveCompanion('crow');
      setCrowPoseOverride(ev.crowPose);
    }

    audioManager.playHeartbeat();

    setStats((prev) => {
      const nextFlags = {
        ...(prev.storyFlags || {}),
        [seenFlag]: true,
      };
      const bothSeen = Boolean(nextFlags[otherSeenFlag]);
      return {
        ...prev,
        secretDuelWounded: bothSeen ? false : prev.secretDuelWounded,
        storyFlags: nextFlags,
      };
    });
    showToast(`สายตาของหมอ: ${getStoryFlagLabel(seenFlag)}`, '🩸');

    openResultReading(
      ev.speaker,
      `${ev.narrative}\n\n${ev.quote}`,
      ev.choices.map((choice) => ({
        text: choice.text,
        action: () => {
          if (choice.hunterPose) setCurrentPose(choice.hunterPose);
          if (choice.crowPose) setCrowPoseOverride(choice.crowPose);
          if (choice.setStoryFlag) setStoryFlag(choice.setStoryFlag);
          ch(choice.statChanges);
          const badges = computeStatBadges(choice.statChanges);
          openResultReading(choice.outcomeSpeaker, choice.outcomeText, undefined, ev.tag, badges);
        },
      })),
      ev.tag
    );
  };

  // --- GIFT SYSTEM HANDLER (Secret letters now arrive organically as rest/sleep events) ---

  const handleGiveGift = (itemKey: GiftItemKey) => {
    const owned = stats.inventory[itemKey] || 0;
    if (owned <= 0) return;

    const recipient: 'hunter' | 'crow' = activeCompanion === 'crow' ? 'crow' : 'hunter';
    if (recipient === 'crow') {
      markVisitedCrowToday();
    }
    const reaction = getGiftReaction(recipient, itemKey, stats);

    setShowGiftModal(false);
    setStats((prev) => ({
      ...prev,
      inventory: {
        ...prev.inventory,
        [itemKey]: Math.max(0, (prev.inventory[itemKey] || 0) - 1),
      },
    }));

    if (recipient === 'hunter') {
      setCalmPoseLock(true);
      setCurrentPose('guard');
    }
    if (reaction.crowPose && recipient === 'crow') {
      setCrowPoseOverride(reaction.crowPose);
    }

    ch(reaction.effect);
    const giftedName = IT_DATA[itemKey].name;
    recordCrossRunGift(recipient, giftedName);
    recordBetrayalTrace(
      recipient,
      recipient === 'crow' ? 'อีกาเคนเฮิร์สต์' : 'นักล่าในห้องขัง',
      'gift',
      giftedName
    );
    triggerFeedbackFX(reaction.feedbackType);
    showToast(`มอบของขวัญ: ${giftedName}`, '🎁', itemKey);

    const memNow = loadCrossRunMemory();
    const cycleNow = getCurrentCycle();
    const cycleGift = getCycleActionDialogue('gift', recipient, cycleNow, memNow, giftedName);
    const cycleReplies = getCyclePlayerReplies(recipient, cycleNow, memNow);
    const badges = computeStatBadges(reaction.effect);

    openResultReading(
      reaction.speaker,
      cycleGift
        ? `${cycleGift.narrative || reaction.text}\n\n${cycleGift.quote}`
        : `${reaction.text}\n\n${reaction.quote}`,
      cycleReplies.length > 0
        ? [
            {
              text: 'ยิ้มบางๆ และปล่อยให้เขารับของไปเงียบๆ',
              action: () => closeResultReading(),
            },
            ...cycleReplies.map((rc) => ({
              text: rc.text,
              isHallucination: true,
              action: () => handleCycleForesightSelection(rc),
            })),
          ]
        : undefined,
      recipient === 'crow'
        ? `🎁 มอบของขวัญให้อีกาโลหิต${cycleNow >= 2 ? ` · รอบที่ ${cycleNow}` : ''}`
        : `🎁 มอบของขวัญให้นักล่า${cycleNow >= 2 ? ` · รอบที่ ${cycleNow}` : ''}`,
      badges
    );
  };


  const finalizeCrowAction = (
    reaction: ReturnType<typeof getCrowMatchPrideReaction>,
    allowClash: boolean,
    allowMetaChoice = false
  ) => {
    if (reaction.unlockCG) {
      onUnlockCG(reaction.unlockCG);
    }
    setCrowPoseOverride(reaction.pose);

    const crowCap = stats.day <= 7 ? 35 : stats.day <= 15 ? 70 : 100;
    const rawPredictedAffinity = (stats.crowAffinity ?? 10) + (reaction.statChanges.crowAffinity || 0);
    const predictedAffinity = Math.max(
      0,
      Math.min(
        100,
        (reaction.statChanges.crowAffinity || 0) > 0
          ? Math.min(rawPredictedAffinity, crowCap)
          : rawPredictedAffinity
      )
    );
    const predictedCrowGuard = Math.max(
      0,
      Math.min(100, (stats.crowGuardedness ?? 100) + (reaction.statChanges.crowGuardedness || 0))
    );
    ch(reaction.statChanges);
    const badges = computeStatBadges(reaction.statChanges);

    const nextStatsSnapshot: GameStats = {
      ...stats,
      crowAffinity: predictedAffinity,
      crowGuardedness: predictedCrowGuard,
    };
    const climax = checkClimaxThresholds(nextStatsSnapshot);
    if (climax && climax.isCrowClimax) {
      triggerClimaxPrompt(climax, nextStatsSnapshot);
      return;
    }

    const alreadyClashed =
      Boolean(stats.jealousyClashResolved) ||
      Boolean(stats.storyFlags?.jealousyClashResolved) ||
      (stats.crowClashesTriggered || 0) >= 1;
    // "การปะทะกลางสวนร้าง" may ONLY trigger when the player is physically in the Back Courtyard Garden ('garden')
    const shouldClash =
      currentLocation === 'garden' &&
      allowClash &&
      !alreadyClashed &&
      stats.intimacy > 50 &&
      predictedAffinity >= 35;

    if (shouldClash) {
      openResultReading(
        reaction.speaker,
        `${reaction.narrative}\n\n${reaction.quote}`,
        [
          {
            text: '⚠️ มีเสียงฝีเท้าหนักๆ พุ่งขึ้นมาตามบันไดหิน... (หันไปดู)',
            action: () => triggerThreeWayClash(),
          },
        ],
        reaction.eventTag,
        badges
      );
      return;
    }

    // Cross-cycle betrayal jealousy check on Bloody Crow
    if (allowClash && tryTriggerCrossCycleBetrayal('crow')) {
      return;
    }

    // Dynamic Jealousy Check: Bloody Crow notices Male Hunter's bandage/scent (location-aware)
    const crowJealousy = checkCrowJealousy(nextStatsSnapshot, currentLocation);
    if (allowClash && crowJealousy && Math.random() < 0.6) {
      triggerJealousyScene(crowJealousy, 'crow');
      return;
    }

    // Keep Bloody Crow's conversation focused on the active topic without hijacking via unrelated Deja Vu choices
    openResultReading(
      reaction.speaker,
      `${reaction.narrative}\n\n${reaction.quote}`,
      undefined,
      reaction.eventTag,
      badges
    );
  };

  const maybeTriggerCrowAdellaWoundScene = (): boolean => {
    const cur = statsRef.current;
    if (!cur.adellaAbdomenWound || cur.storyFlags?.crow_noticed_adella_wound) {
      return false;
    }
    setStats((prev) => ({
      ...prev,
      storyFlags: {
        ...(prev.storyFlags || {}),
        crow_noticed_adella_wound: true,
      },
    }));
    setActiveCompanion('crow');
    setCrowPoseOverride('chikage');
    audioManager.playHeartbeat();
    triggerFeedbackFX('obsession');

    openResultReading(
      'อีกาโลหิตแห่งเคนเฮิร์สต์',
      'ทันทีที่เงาร่างของคุณก้าวเข้าใกล้สายตาคมกริบ นัยน์ตาสีชาดใต้หน้ากากเหล็กก็หรี่ลงฉับพลัน สายตาของเขาจับจ้องไปยังรอยเลือดซึมและผ้าพันแผลฉุกเฉินบริเวณหน้าท้องของคุณโดยไม่คลาดสายตา\n\n"เจ้าบาดเจ็บ... กลิ่นเลือดหญิงสาวคลั่งของศาสนจักรกับแผลถูกแทงที่หน้าท้องนั่น... ใครเป็นคนทำ แล้วไอ้หมาเฝ้ากรงตัวนั้นมัวไปมุดหัวอยู่ที่ไหนถึงปล่อยให้เจ้าสภาพนี้?"',
      [
        {
          text: 'เลี่ยงไม่ตอบ / ไม่อธิบายอะไรทั้งสิ้น',
          action: () => {
            const delta: Partial<GameStats> = {
              crowObsession: 4,
              crowAffinity: 2,
              sanity: -2,
            };
            ch(delta);
            setCrowPoseOverride('arrogant');
            openResultReading(
              'อีกาโลหิตแห่งเคนเฮิร์สต์',
              'อีกาโลหิตแค่นหัวเราะเย็นชาใต้หน้ากากเหล็ก ก่อนเอ่ยด้วยน้ำเสียงเย้ยหยันแฝงคมดาบ\n\n"หมาของศาสนจักรไม่เคยปกป้องใครได้ไม่ใช่รึ... มันปกป้องได้แค่ตัวมันเองเท่านั้นแหละ จำไว้ให้ดีว่าใครกันแน่ที่มองเห็นบาดแผลของเจ้าเป็นคนแรก"',
              undefined,
              '🦅 อีกาโลหิตสังเกตเห็นบาดแผล · เลี่ยงไม่ตอบ',
              computeStatBadges(delta)
            );
          },
        },
        {
          text: 'อธิบายความจริงให้ฟัง (เล่าว่า Sister Adella บุกแทงและ Hunter เข้ามาช่วย)',
          action: () => {
            const snap = statsRef.current;
            const trust = getCrowTrust(snap.crowGuardedness);
            if (trust < 55) {
              const delta: Partial<GameStats> = {
                crowGuardedness: -2,
                crowAffinity: 2,
                sanity: -2,
              };
              ch(delta);
              setCrowPoseOverride('chikage');
              openResultReading(
                'อีกาโลหิตแห่งเคนเฮิร์สต์',
                'อีกาโลหิตฟังเรื่องราวทั้งหมดอย่างเยือกเย็นก่อนจะแค่นเสียงต่ำอย่างดูแคลนในความอ่อนแอของคุณ พลางโยนผ้าห้ามเลือดม้วนหนึ่งลงตรงหน้า\n\n"ปล่อยให้แม่ชีคลั่งของศาสนจักรฟันเอาได้ง่ายๆ เชียวรึ หมอน้อย... ช่างไร้ฝีมือเสียจริง หากยังเอาตัวไม่รอดแม้แต่กับคนในโบสถ์เช่นนี้ เห็นทีข้าคงต้องประเมินค่าเลือดของเจ้าเสียใหม่แล้วกระมัง"',
                buildCrowDignityChoices('crow_wound_scorn', 'อีกาโลหิตแห่งเคนเฮิร์สต์'),
                '🦅 อีกาโลหิตสังเกตเห็นบาดแผล · ความไว้ใจต่ำ (< 55)',
                computeStatBadges(delta),
                false,
                true,
                { crow: 'disdain' }
              );
            } else {
              const delta: Partial<GameStats> = {
                crowObsession: 6,
                crowAffinity: 4,
                crowGuardedness: -4,
                hp: 10,
              };
              setStats((prev) => ({
                ...prev,
                adellaAbdomenWound: false,
              }));
              ch(delta);
              setCrowPoseOverride('unmasked');
              triggerFeedbackFX('affection');
              showToast('อีกาโลหิตช่วยตรวจพันแผลหน้าท้องให้เรียบร้อย (+10 HP)', '🦅');
              openResultReading(
                'อีกาโลหิตแห่งเคนเฮิร์สต์',
                'ดวงตาสีเลือดใต้หน้ากากวาวโรจน์ด้วยความไม่พอใจอย่างเย็นเยียบเมื่อรู้ว่าคนของศาสนจักรกล้าลงมือกับคุณ—ซ้ำไอ้หมาเฝ้ากรงยังไม่ยอมเด็ดหัวมันทิ้ง! มือในถุงมือหนังสีดำเอื้อมมาคว้าข้อมือคุณแล้วดึงเข้ามาใกล้ ก่อนหยิบผ้าสะอาดพันกดแผลหน้าท้องให้ใหม่อย่างทะนุถนอมผิดนิสัย\n\n"...บังอาจแตะต้องคนที่ข้าจับตามองอยู่เชียวรึ พวกสวะศาสนจักรพวกนั้นชักจะกำเริบเสิบสานเกินไปแล้ว หากมันยังกล้าโผล่หัวมาใกล้เจ้าอีก ข้าจะเป็นคนสะบั้นคอมันด้วยดาบชิคาเงะเอง"',
                undefined,
                '🦅 อีกาโลหิตสังเกตเห็นบาดแผล · โทสะเย็นเยียบและช่วยทำแผล',
                computeStatBadges(delta),
                true
              );
            }
          },
        },
      ],
      '🩸 อีกาโลหิตสังเกตเห็นแผลถูกแทงที่หน้าท้อง'
    );
    return true;
  };

  // Crow Action 1: โต้คารมอย่างทระนง
  const handleCrowMatchPride = () => {
    markVisitedCrowToday();
    const shouldReconcileCrowOnTalk = canAttemptReconciliation('crow', statsRef.current);
    consumeAp(1);
    if (isSecretDuelWoundedReady(statsRef.current, 'crow')) {
      triggerSecretDuelFollowUpScene('crow');
      return;
    }
    if (shouldReconcileCrowOnTalk) {
      triggerReconciliationScene('crow');
      return;
    }
    if (maybeTriggerCrowAdellaWoundScene()) {
      return;
    }
    if (maybeHandleNamingOrAck('crow')) {
      return;
    }
    if (canTriggerOathProposal('crow', statsRef.current)) {
      triggerOathProposal('crow');
      return;
    }
    if (tryTriggerHuntReturnGift('crow')) {
      return;
    }
    if (statsRef.current.storyFlags?.choir_visited_pending_crow_jealousy) {
      triggerCrowChoirJealousyScene();
      return;
    }
    if (statsRef.current.storyFlags?.scholar_pending_crow_reaction) {
      triggerCrowScholarReactionScene();
      return;
    }
    const reaction = getCrowMatchPrideReaction(stats);
    finalizeCrowAction(reaction, true, true);
  };

  // Crow Action 2: ทำแผลจากคำสาปดาบชิคาเงะ (-1 AP + Real Medical Supply, max 1/day)
  const handleCrowTendChikage = () => {
    markVisitedCrowToday();
    if (isSecretDuelWoundedReady(statsRef.current, 'crow')) {
      playerActedAfterLoadRef.current = true;
      triggerSecretDuelFollowUpScene('crow');
      return;
    }
    if (maybeTriggerCrowAdellaWoundScene()) {
      return;
    }
    if (stats.lastTreatDayCrow === stats.day) {
      showToast('วันนี้คุณได้ทำแผลจากคำสาปดาบชิคาเงะแล้ว (จำกัด 1 ครั้ง/วัน)', '⏳');
      openResultReading(
        'ผู้บรรยาย',
        'บาดแผลจากคำสาปดาบชิคาเงะได้รับการห้ามเลือดและพันผ้าไว้แล้วในวันนี้ (จำกัด 1 ครั้ง/วัน) — ดาบชิคาเงะเป็นดาบต้องสาปที่สูบเลือดผู้ใช้เอง จึงต้องกลับมาคอยเปลี่ยนผ้าพันแผลใหม่ในวันพรุ่งนี้'
      );
      return;
    }
    if (!hasWoundCareSupply(stats.inventory)) {
      showToast('ไม่มีผ้าพันแผล/สมุนไพรในคลัง', '⚠️');
      openResultReading(
        'ผู้บรรยาย',
        'ไม่มีผ้าพันแผลหรือสมุนไพรในคลัง! ดาบชิคาเงะเป็นดาบต้องสาปที่สูบเลือดผู้ใช้เอง จึงจำเป็นต้องใช้ผ้าพันแผล สมุนไพรห้ามเลือด กุหลาบโลหิต หรือขวดเลือดบำบัดช่วยห้ามเลือด'
      );
      return;
    }
    if (stats.ap < 1) {
      showToast('พละกำลัง (AP) ไม่เพียงพอสำหรับทำแผล (-1 AP)', '⚠️');
      return;
    }

    audioManager.playClick();
    consumeAp(1);

    const inv = stats.inventory;
    const bandageKey: 'lumenBandage' | 'basicBandage' | null =
      (inv.lumenBandage || 0) > 0
        ? 'lumenBandage'
        : (inv.basicBandage || 0) > 0
        ? 'basicBandage'
        : null;
    const herbKey: 'bloodRose' | 'herb' | null =
      (inv.bloodRose || 0) > 0 ? 'bloodRose' : (inv.herb || 0) > 0 ? 'herb' : null;

    const usedNames: string[] = [];
    const nextInv = { ...inv };

    if (bandageKey) {
      nextInv[bandageKey] = Math.max(0, (nextInv[bandageKey] || 0) - 1);
      usedNames.push(bandageKey === 'lumenBandage' ? 'ผ้าพันแผลลูเมน' : 'ผ้าพันแผลพื้นฐาน');
    }
    if (herbKey) {
      nextInv[herbKey] = Math.max(0, (nextInv[herbKey] || 0) - 1);
      usedNames.push(herbKey === 'bloodRose' ? 'ดอกกุหลาบโลหิต' : 'สมุนไพรห้ามเลือด');
    }
    if (!bandageKey && !herbKey && (nextInv.bloodVial || 0) > 0) {
      nextInv.bloodVial = Math.max(0, (nextInv.bloodVial || 0) - 1);
      usedNames.push('ขวดเลือดบำบัด');
    }

    setStats((prev) => ({
      ...prev,
      lastTreatDayCrow: prev.day,
      inventory: nextInv,
    }));

    const reaction = getCrowTendChikageReaction(stats, usedNames.join(' และ '));
    finalizeCrowAction(reaction, true);
  };

  // Crow Action 3: ถวายยาโลหิตปรุงพิเศษ (0 AP, max 1/day, +1..+2 balanced gain)
  const handleCrowOfferElixir = () => {
    markVisitedCrowToday();
    if (isSecretDuelWoundedReady(statsRef.current, 'crow')) {
      playerActedAfterLoadRef.current = true;
      triggerSecretDuelFollowUpScene('crow');
      return;
    }
    if (maybeTriggerCrowAdellaWoundScene()) {
      return;
    }
    if (stats.lastOfferElixirDayCrow === stats.day) {
      showToast('วันนี้คุณได้ถวายยาโลหิตปรุงพิเศษไปแล้ว (จำกัด 1 ครั้ง/วัน)', '⏳');
      return;
    }

    const hasElixir = (stats.inventory.bloodElixir || 0) > 0;
    if (!hasElixir) {
      showToast('ยาโลหิตปรุงพิเศษหมดแล้ว! ลองปรุงยาเพิ่มบนโต๊ะทำงานก่อน', '⚠️');
      return;
    }

    playerActedAfterLoadRef.current = true;
    setStats((prev) => ({
      ...prev,
      lastOfferElixirDayCrow: prev.day,
      inventory: { ...prev.inventory, bloodElixir: Math.max(0, prev.inventory.bloodElixir - 1) },
    }));

    const reaction = getCrowOfferElixirReaction(stats, true, currentLocation);
    finalizeCrowAction(reaction, true);
  };

  // Crow Action 3B: มอบเลือดสดให้ Bloody Crow ดื่มโดยตรง (-1 AP)
  const handleCrowOfferFreshBlood = () => {
    if (stats.ap < 1) return;
    markVisitedCrowToday();
    if (isSecretDuelWoundedReady(statsRef.current, 'crow')) {
      consumeAp(1);
      triggerSecretDuelFollowUpScene('crow');
      return;
    }
    consumeAp(1);
    audioManager.playHeartbeat();

    const curStats = statsRef.current;
    const isDeepObsession =
      curStats.crowAffinity >= 65 && (curStats.crowIntimacy ?? 0) >= 60;

    const bloodEv = isDeepObsession
      ? CROW_FRESH_BLOOD_EVENTS.deepObsession
      : CROW_FRESH_BLOOD_EVENTS.standard;
    setCrowPoseOverride(bloodEv.pose);
    triggerFeedbackFX('obsession');
    if (isDeepObsession) {
      triggerImpactFX('crimson', true);
    }
    recordBetrayalTrace('crow', 'อีกาเคนเฮิร์สต์', 'blood', bloodEv.betrayalLabel);
    ch(bloodEv.delta);
    openResultReading(
      bloodEv.speaker,
      bloodEv.text,
      undefined,
      bloodEv.eventTag,
      computeStatBadges(bloodEv.delta),
      isDeepObsession
    );
  };

  // Crow Action 4: สนทนา & ถามถึงปราสาทหิมะเคนเฮิร์สต์ (dynamic routine choices)
  const handleCrowAskCainhurst = () => {
    markVisitedCrowToday();
    if (isSecretDuelWoundedReady(statsRef.current, 'crow')) {
      consumeAp(1);
      triggerSecretDuelFollowUpScene('crow');
      return;
    }
    if (maybeTriggerCrowAdellaWoundScene()) {
      return;
    }
    if (maybeHandleNamingOrAck('crow')) {
      consumeAp(1);
      return;
    }
    if (canTriggerOathProposal('crow', statsRef.current)) {
      triggerOathProposal('crow');
      return;
    }
    if (tryTriggerHuntReturnGift('crow')) {
      return;
    }
    consumeAp(2);
    if ((stats.crowAffinity ?? 10) >= 65) {
      setCurrentLocation('cainhurst_castle');
    }
    const reaction = getCrowAskCainhurstReaction(stats);
    if (reaction.unlockCG) {
      onUnlockCG(reaction.unlockCG);
    }
    setCrowPoseOverride(reaction.pose);
    ch(reaction.statChanges);
    const badges = computeStatBadges(reaction.statChanges);

    // Show ONLY the 3 exact topic-matched choices for the Fall of Cainhurst & Queen Annalise
    openResultReading(
      reaction.speaker,
      `${reaction.narrative}\n\n${reaction.quote}`,
      CROW_CAINHURST_FOLLOWUP_CHOICES.map((fc) => ({
        text: fc.text,
        action: () => {
          ch(fc.delta);
          setCrowPoseOverride(fc.pose);
          openResultReading(
            'อีกาโลหิตแห่งเคนเฮิร์สต์',
            fc.outcomeText,
            undefined,
            fc.eventTag,
            computeStatBadges(fc.delta)
          );
        },
      })),
      reaction.eventTag || '🏰 ตำนานการล่มสลายของเคนเฮิร์สต์',
      badges
    );
  };

  // Helper to map sub-location background IDs back to their parent ExplorationSubMenuModal location card
  const getParentExplorationId = (loc: LocationType): string | null => {
    if (isHomeBaseLoc(loc)) return null;
    if (loc === 'woods_windmill_interior') return 'forbidden_woods';
    if (loc === 'cathedral_lady_altar' || loc === 'cathedral_logarius_altar') return 'grand_cathedral';
    if (loc === 'cainhurst_castle' || loc === 'cainhurst_entrance' || loc === 'cainhurst_hallway') {
      return 'cainhurst_throne';
    }
    return loc;
  };

  const openExplorationHere = () => {
    setExploreTravelMode('stay_here');
    setExploreInitialLocation(getParentExplorationId(currentLocation));
    setShowExploration(true);
  };

  const openExplorationPicker = () => {
    // Traveling between outside locations while already outside costs 0 AP!
    setExploreTravelMode('switch_location');
    setExploreInitialLocation(null);
    setShowExploration(true);
  };

  const handleTravelOnlyOutside = (locationId: string, isEscorted: boolean) => {
    setShowExploration(false);
    setExploreInitialLocation(null);
    setLowApWarningOpen(false);
    playerActedAfterLoadRef.current = true;

    const prevParent = getParentExplorationId(currentLocation);
    hunterEscortActiveRef.current = isEscorted;
    setIsEscortedOutside(isEscorted);
    setCurrentLocation(locationId as LocationType);

    if (prevParent !== locationId) {
      outsideNpcLockRef.current = null;
      outsideAlfredRetreatedRef.current = false;
      setActiveCompanion('hunter');
      setCrowPoseOverride(undefined);
      setEileenPoseOverride(undefined);
      setAlfredPoseOverride(undefined);
      setAlfredEmotionOverride(undefined);
      setValtrPoseOverride(undefined);
      setAnnalisePoseOverride(undefined);
      setAnnaliseEmotionOverride(undefined);
      setMariaPoseOverride(undefined);
      setMariaEmotionOverride(undefined);
      setDwellerPoseOverride(undefined);
      setDwellerEmotionOverride(undefined);
    }

    const destLabel = LOCATION_LABELS[locationId as LocationType] || locationId;
    showToast(`เดินทางถึง ${destLabel} (ไม่เสีย AP · 0 AP)`, '🧭');

    const curSnap = statsRef.current;
    if (locationId === 'oedon_chapel' && shouldTriggerAdellaAmbush(curSnap)) {
      triggerAdellaAmbushQTE();
      return;
    }
    // Check outdoor Yharnam monster encounter (weighted by location & Dusk/Night/Blood Moon)
    const rolledMonster = rollOutdoorMonsterEncounter(
      locationId as LocationType,
      curSnap.timePhase,
      Boolean(curSnap.isBloodMoon),
      isEscorted
    );
    if (rolledMonster) {
      triggerMonsterEncounter(rolledMonster, locationId as LocationType, isEscorted);
      return;
    }
    const phaseKey = `${curSnap.day}_${curSnap.timePhase}`;
    const isCathedralWardTravel =
      locationId === 'grand_cathedral' ||
      locationId === 'cathedral_lady_altar' ||
      locationId === 'cathedral_logarius_altar' ||
      locationId === 'cathedral_hall' ||
      locationId === 'church_altar';
    if (
      isCathedralWardTravel &&
      lastAlfredScoutPhaseRef.current !== phaseKey &&
      hasBloodyCrowEvidence(curSnap, activeCompanion, locationId) &&
      Math.random() < 0.4
    ) {
      lastAlfredScoutPhaseRef.current = phaseKey;
      triggerSupportingEncounter(
        rollAlfredEncounter(curSnap, locationId as LocationType, activeCompanion, true),
        locationId as LocationType
      );
    }
  };

  // --- YHARNAM MONSTER ENCOUNTER & HYPOGEAN GAOL ABDUCTION SYSTEM ---
  const triggerHypogeanGaolCapture = () => {
    const snap = statsRef.current;
    const crowRescue = (snap.crowAffinity ?? 0) > snap.intimacy && (snap.crowAffinity ?? 0) >= 30;
    setCurrentLocation('hypogean_gaol');
    setIsEscortedOutside(false);
    hunterEscortActiveRef.current = false;
    setActiveMonster({ id: 'snatcher', pose: 'stand' });
    triggerImpactFX('blood_flash', true);
    audioManager.playHeartbeat();
    ch(HYPOGEAN_GAOL_COPY.initialDelta);
    showToast(HYPOGEAN_GAOL_COPY.toastCapture, '💀');

    const runGaolRescue = (methodText: string) => {
      setActiveMonster({ id: 'snatcher', pose: 'fall' });
      triggerImpactFX('clash', true, crowRescue ? 'chikage' : 'sawCleaver');
      audioManager.playSwordClash();
      setActiveCompanion(crowRescue ? 'crow' : 'hunter');
      if (crowRescue) {
        setCrowPoseOverride('chikage');
      } else {
        setCalmPoseLock(true);
        setCurrentPose('combat');
      }
      const rescueDelta = crowRescue
        ? HYPOGEAN_GAOL_COPY.rescueCrowDelta
        : HYPOGEAN_GAOL_COPY.rescueHunterDelta;
      ch(rescueDelta);

      openResultReading(
        crowRescue ? 'อีกาโลหิตแห่งเคนเฮิร์สต์' : 'นักล่าปริศนา (Male Hunter)',
        HYPOGEAN_GAOL_COPY.getRescueText(crowRescue, methodText),
        [
          {
            text: crowRescue
              ? HYPOGEAN_GAOL_COPY.escapeCrowChoice
              : HYPOGEAN_GAOL_COPY.escapeHunterChoice,
            action: () => {
              setActiveMonster(null);
              resetOutsideTracking();
              setCurrentLocation(getHomeBase(statsRef.current));
              setActiveCompanion(crowRescue ? 'crow' : 'hunter');
              setCrowPoseOverride(undefined);
              setIsEscortedOutside(false);
              hunterEscortActiveRef.current = false;
              showToast(HYPOGEAN_GAOL_COPY.escapeSuccessToast, '🩸');
            },
          },
        ],
        HYPOGEAN_GAOL_COPY.rescueEventTag,
        computeStatBadges(rescueDelta)
      );
    };

    openResultReading(
      HYPOGEAN_GAOL_COPY.introSpeaker,
      HYPOGEAN_GAOL_COPY.introText,
      [
        {
          text: HYPOGEAN_GAOL_COPY.waitChoiceText,
          action: () => runGaolRescue(HYPOGEAN_GAOL_COPY.waitMethodText),
        },
        {
          text: HYPOGEAN_GAOL_COPY.callChoiceText,
          action: () => runGaolRescue(HYPOGEAN_GAOL_COPY.callMethodText),
        },
      ],
      HYPOGEAN_GAOL_COPY.introEventTag,
      computeStatBadges(HYPOGEAN_GAOL_COPY.initialDelta),
      true
    );
  };

  const triggerMonsterEncounter = (
    monsterId: MonsterId,
    locationId: LocationType,
    isEscorted: boolean
  ) => {
    const meta = MONSTER_META[monsterId];
    const snap = statsRef.current;
    const hasWhistle = (snap.inventory.silverWhistle || 0) > 0;
    const prefersCrow = (snap.crowAffinity ?? 0) > snap.intimacy && (snap.crowAffinity ?? 0) >= 35;

    setActiveMonster({ id: monsterId, pose: 'stand' });
    audioManager.playHeartbeat();
    triggerImpactFX('blood_flash', false);
    showToast(`เผชิญหน้ากับ ${meta.nameTh}!`, '⚠️');

    const resolveVictoryRescue = (byCrow: boolean, narrativeLead: string, bonusEchoes: number) => {
      setActiveMonster({ id: monsterId, pose: 'fall' });
      triggerImpactFX('clash', true, byCrow ? 'chikage' : 'sawCleaver');
      audioManager.playSwordClash();
      setActiveCompanion(byCrow ? 'crow' : 'hunter');
      if (byCrow) {
        setCrowPoseOverride('chikage');
      } else {
        setCalmPoseLock(true);
        setCurrentPose('combat');
      }
      const delta: Partial<GameStats> = byCrow
        ? { bloodEchoes: bonusEchoes, crowAffinity: 6, crowObsession: 6, sanity: 4 }
        : { bloodEchoes: bonusEchoes, intimacy: 6, obsession: 6, sanity: 4 };
      ch(delta);
      openResultReading(
        byCrow ? 'อีกาโลหิตแห่งเคนเฮิร์สต์' : 'นักล่าปริศนา (Male Hunter)',
        `${narrativeLead}\n\n${meta.nameTh} ทรุดเข่าพ่ายแพ้ลงกลางสายหมอกเบื้องหน้า! (+${bonusEchoes} Blood Echoes)`,
        undefined,
        `⚔️ สังหาร ${meta.nameTh} สำเร็จ`,
        computeStatBadges(delta)
      );
    };

    const runFleeQTE = () => {
      setActiveMonster({ id: monsterId, pose: 'attack' });
      audioManager.playHeartbeat();
      setActiveInlineChapelQTE({
        title: meta.qteTitle,
        warningSpeaker: meta.nameTh,
        warningLine: meta.qteLine,
        actionLabel: meta.qteAction,
        durationMs: meta.qteDurationMs,
        onResolve: (success: boolean) => {
          setActiveInlineChapelQTE(null);
          if (success) {
            setActiveMonster({ id: monsterId, pose: 'fall' });
            const delta: Partial<GameStats> = { bloodEchoes: 45, sanity: -2 };
            ch(delta);
            audioManager.playSuccessChime();
            openResultReading(
              'ผู้บรรยาย',
              MONSTER_ENCOUNTER_COPY.fleeSuccessText(meta.nameTh),
              undefined,
              `🏃 หลบหนีจาก ${meta.nameTh} สำเร็จ`,
              computeStatBadges(delta)
            );
            return;
          }
          if (monsterId === 'snatcher') {
            triggerHypogeanGaolCapture();
            return;
          }
          const dmg = MONSTER_ENCOUNTER_COPY.getFailDamage(monsterId);
          ch({ hp: -dmg, sanity: -8 });
          triggerImpactFX('crimson', true);
          openResultReading(
            'ผู้บรรยาย',
            MONSTER_ENCOUNTER_COPY.fleeFailText(meta.nameTh, dmg),
            undefined,
            `🩸 บาดเจ็บจาก ${meta.nameTh}`,
            computeStatBadges({ hp: -dmg, sanity: -8 }),
            true
          );
        },
      });
    };

    const choices: Array<{ text: string; action: () => void }> = [];

    if (monsterId === 'scourge_beast') {
      choices.push({
        text: '🤫 ซ่อนตัวให้พ้นสายตาในเงามืดนิ่งๆ (เสี่ยงสูง)',
        action: () => {
          if (Math.random() < 0.58) {
            setActiveMonster({ id: monsterId, pose: 'stand' });
            ch({ sanity: -4 });
            openResultReading(
              'ผู้บรรยาย',
              MONSTER_ENCOUNTER_COPY.scourgeHideSuccessText,
              undefined,
              '🤫 ซ่อนตัวพ้นสายตาอสูรคลั่ง',
              computeStatBadges({ sanity: -4 })
            );
          } else {
            runFleeQTE();
          }
        },
      });
      if (hasWhistle || isEscorted) {
        choices.push({
          text: isEscorted
            ? '⚔️ ปล่อยให้ Male Hunter พุ่งเข้ามาสังหาร Scourge Beast!'
            : '📣 เป่านกหวีดเงินเรียก Male Hunter มาสังหารอสูรคลั่ง!',
          action: () =>
            resolveVictoryRescue(
              false,
              isEscorted
                ? MONSTER_ENCOUNTER_COPY.scourgeHunterEscortLead
                : MONSTER_ENCOUNTER_COPY.scourgeHunterWhistleLead,
              120
            ),
        });
      }
      if (prefersCrow) {
        choices.push({
          text: '🦅 ส่งสัญญาณเรียก Bloody Crow มาปลิดชีพ Scourge Beast!',
          action: () =>
            resolveVictoryRescue(true, MONSTER_ENCOUNTER_COPY.scourgeCrowLead, 120),
        });
      }
      choices.push({
        text: '🏃 วิ่งหนีสุดชีวิต! (Inline QTE · อันตรายสูงสุด)',
        action: runFleeQTE,
      });
    } else {
      choices.push({
        text: '🪨 โยนก้อนกรวด (Pebble) ล่อความสนใจแล้วหลบหนี (+40 Echoes)',
        action: () => {
          setActiveMonster({ id: monsterId, pose: 'fall' });
          const delta: Partial<GameStats> = { bloodEchoes: 40, sanity: 2 };
          ch(delta);
          audioManager.playSuccessChime();
          openResultReading(
            'ผู้บรรยาย',
            MONSTER_ENCOUNTER_COPY.pebbleSuccessText(meta.nameTh),
            undefined,
            `🪨 ล่อความสนใจ ${meta.nameTh} สำเร็จ`,
            computeStatBadges(delta)
          );
        },
      });
      choices.push({
        text: '🤫 ซ่อนตัวในเงามืดนิ่งๆ กลั้นหายใจ',
        action: () => {
          if (Math.random() < 0.72) {
            ch({ sanity: -3 });
            openResultReading(
              'ผู้บรรยาย',
              MONSTER_ENCOUNTER_COPY.genericHideSuccessText(meta.nameTh),
              undefined,
              `🤫 หลบซ่อนจาก ${meta.nameTh} สำเร็จ`,
              computeStatBadges({ sanity: -3 })
            );
          } else {
            runFleeQTE();
          }
        },
      });
      choices.push({
        text: monsterId === 'snatcher'
          ? '🏃 วิ่งหนี! (ระวัง QTE พลาด = ถูกลักพาตัวไป Hypogean Gaol!)'
          : '🏃 วิ่งหนี! (Inline QTE)',
        action: runFleeQTE,
      });
      if (hasWhistle || isEscorted) {
        choices.push({
          text: prefersCrow
            ? `🦅 เรียก Bloody Crow จัดการ ${meta.nameTh}`
            : `📣 เป่านกหวีดเงินเรียก Male Hunter จัดการ ${meta.nameTh}`,
          action: () =>
            resolveVictoryRescue(
              prefersCrow,
              MONSTER_ENCOUNTER_COPY.getGenericRescueLead(prefersCrow, meta.nameTh),
              75
            ),
        });
      }
    }

    openResultReading(
      `${meta.nameTh}`,
      `${meta.introText}\n\n(${LOCATION_LABELS[locationId]} · ${meta.dangerLabel})`,
      choices,
      meta.dangerLabel
    );
  };

  // Male Hunter Yandere Lockdown when attempting to sneak out (Obsession >= 65 or ??? >= 60)
  const handleTryOpenExploration = () => {
    const cur = statsRef.current;
    if (isChoirStandingAtCell) {
      showToast('ผู้ส่งสารแห่ง The Choir กำลังยืนเฝ้าหน้าซี่กรง — กรุณาทำรายการให้เสร็จสิ้นก่อน', '🔒');
      return;
    }
    if (!isExplorationUnlocked(cur.day)) {
      showToast(EARLY_GAME_LOCK_MESSAGES.exploration, '🔒');
      return;
    }
    const isHunterLockdown =
      cur.isHunterPresent && (cur.obsession >= 65 || (cur.hunterAwareness ?? 0) >= 60);

    if (!isHunterLockdown) {
      setExploreTravelMode('sneak_out');
      setExploreInitialLocation(null);
      setShowExploration(true);
      return;
    }

    setCalmPoseLock(true);
    setCurrentPose('yandere');
    audioManager.playHeartbeat();
    triggerImpactFX('crimson', false);

    const hasSedative = (cur.inventory.bloodSedative || 0) > 0;
    const hasNectar = (cur.inventory.lumenNectar || 0) > 0;
    const sedativeTotal = (cur.inventory.bloodSedative || 0) + (cur.inventory.lumenNectar || 0);

    const lockdownChoices: Array<{ text: string; action: () => void }> = [];

    if (hasSedative || hasNectar) {
      lockdownChoices.push({
        text: HUNTER_EXPLORATION_LOCKDOWN_DATA.sedative.getChoiceText(sedativeTotal),
        action: () => {
          setStats((prev) => ({
            ...prev,
            inventory: {
              ...prev.inventory,
              bloodSedative: hasSedative
                ? Math.max(0, (prev.inventory.bloodSedative || 0) - 1)
                : prev.inventory.bloodSedative,
              lumenNectar:
                !hasSedative && hasNectar
                  ? Math.max(0, (prev.inventory.lumenNectar || 0) - 1)
                  : prev.inventory.lumenNectar,
            },
          }));
          const delta = HUNTER_EXPLORATION_LOCKDOWN_DATA.sedative.delta;
          ch(delta);
          showToast(HUNTER_EXPLORATION_LOCKDOWN_DATA.sedative.toast, '🧪');
          openResultReading(
            'นักล่าปริศนา',
            HUNTER_EXPLORATION_LOCKDOWN_DATA.sedative.outcomeText,
            [
              {
                text: HUNTER_EXPLORATION_LOCKDOWN_DATA.sedative.proceedChoice,
                action: () => {
                  closeResultReading();
                  setShowExploration(true);
                },
              },
            ],
            HUNTER_EXPLORATION_LOCKDOWN_DATA.sedative.eventTag,
            computeStatBadges(delta)
          );
        },
      });
    }

    const isSafehouseLock = Boolean(cur.hunterBetrayedChurch);
    lockdownChoices.push(
      {
        text: HUNTER_EXPLORATION_LOCKDOWN_DATA.persuade.choiceText,
        action: () => {
          const curNow = statsRef.current;
          const success = curNow.guardedness <= 55 || Math.random() < 0.52;
          if (success) {
            const delta = HUNTER_EXPLORATION_LOCKDOWN_DATA.persuade.successDelta;
            ch(delta);
            openResultReading(
              'นักล่าปริศนา',
              HUNTER_EXPLORATION_LOCKDOWN_DATA.persuade.getSuccessText(isSafehouseLock),
              [
                {
                  text: HUNTER_EXPLORATION_LOCKDOWN_DATA.persuade.getSuccessProceedChoice(
                    isSafehouseLock
                  ),
                  action: () => {
                    closeResultReading();
                    setShowExploration(true);
                  },
                },
              ],
              HUNTER_EXPLORATION_LOCKDOWN_DATA.persuade.getSuccessEventTag(isSafehouseLock),
              computeStatBadges(delta)
            );
          } else {
            const delta = HUNTER_EXPLORATION_LOCKDOWN_DATA.persuade.failDelta;
            ch(delta);
            openResultReading(
              'นักล่าปริศนา',
              HUNTER_EXPLORATION_LOCKDOWN_DATA.persuade.getFailText(isSafehouseLock),
              buildHunterDignityChoices('lockdown', 'นักล่าปริศนา'),
              HUNTER_EXPLORATION_LOCKDOWN_DATA.persuade.getFailEventTag(isSafehouseLock),
              computeStatBadges(delta),
              false,
              true,
              { hunter: 'suspicious' }
            );
          }
        },
      },
      {
        text: HUNTER_EXPLORATION_LOCKDOWN_DATA.sneak.getChoiceText(isSafehouseLock),
        action: () => {
          const delta = HUNTER_EXPLORATION_LOCKDOWN_DATA.sneak.delta;
          ch(delta);
          openResultReading(
            'ผู้บรรยาย',
            HUNTER_EXPLORATION_LOCKDOWN_DATA.sneak.getOutcomeText(isSafehouseLock),
            [
              {
                text: HUNTER_EXPLORATION_LOCKDOWN_DATA.sneak.proceedChoice,
                action: () => {
                  closeResultReading();
                  setShowExploration(true);
                },
              },
            ],
            HUNTER_EXPLORATION_LOCKDOWN_DATA.sneak.getEventTag(isSafehouseLock),
            computeStatBadges(delta)
          );
        },
      },
      {
        text: HUNTER_EXPLORATION_LOCKDOWN_DATA.stay.getChoiceText(isSafehouseLock),
        action: () => {
          const delta = HUNTER_EXPLORATION_LOCKDOWN_DATA.stay.delta;
          ch(delta);
          openResultReading(
            'นักล่าปริศนา',
            HUNTER_EXPLORATION_LOCKDOWN_DATA.stay.outcomeText,
            undefined,
            HUNTER_EXPLORATION_LOCKDOWN_DATA.stay.getEventTag(isSafehouseLock),
            computeStatBadges(delta)
          );
        },
      }
    );

    openResultReading(
      'นักล่าปริศนา',
      HUNTER_EXPLORATION_LOCKDOWN_DATA.getIntroText(isSafehouseLock),
      lockdownChoices,
      HUNTER_EXPLORATION_LOCKDOWN_DATA.getIntroEventTag(isSafehouseLock)
    );
  };

  const handleReturnToCell = () => {
    const cur = statsRef.current;
    // In Fugitive Mode, returning home leads back to Oedon Chapel sanctuary (not the dungeon cell)
    if (cur.isFugitiveMode) {
      resetOutsideTracking();
      setActiveCompanion('hunter');
      setCrowPoseOverride(undefined);
      setMariaPoseOverride(undefined);
      setMariaEmotionOverride(undefined);
      setDwellerPoseOverride(undefined);
      setDwellerEmotionOverride(undefined);
      setIsEscortedOutside(false);
      hunterEscortActiveRef.current = false;
      lowApDismissedForRunRef.current = false;
      setLowApWarningOpen(false);
      setCurrentLocation('oedon_chapel');
      if (cur.churchSuspicion >= 100) {
        triggerFugitiveChapelRaid();
        return;
      }
      openResultReading(
        cur.dwellerDeceased ? 'ผู้บรรยาย' : DWELLER_GIFT_COPY.speaker,
        cur.dwellerDeceased
          ? FUGITIVE_CHAPEL_RETURN_COPY.deceasedText
          : FUGITIVE_CHAPEL_RETURN_COPY.aliveText,
        [
          {
            text: FUGITIVE_CHAPEL_RETURN_COPY.hideChoice,
            action: () => closeResultReading(),
          },
          {
            text: FUGITIVE_CHAPEL_RETURN_COPY.surrenderChoice,
            action: () => handleSurrenderToCell(),
          },
        ],
        FUGITIVE_CHAPEL_RETURN_COPY.getTag(cur.churchSuspicion)
      );
      return;
    }
    // Bloody Crow Yandere Lockdown when trying to return to cell (crowObsession >= 65)
    if (activeCompanion === 'crow' && (cur.crowObsession ?? 0) >= 65) {
      setCrowPoseOverride('unmasked');
      audioManager.playHeartbeat();
      triggerImpactFX('crimson', false);

      const finishCrowLockdown = (rescuer: 'hunter' | 'alfred') => {
        const nextPhaseStats = advanceTimePhase(statsRef.current);
        resetOutsideTracking();
        setStats(nextPhaseStats);
        setActiveCompanion('hunter');
        setCrowPoseOverride(undefined);
        setIsEscortedOutside(false);
        hunterEscortActiveRef.current = false;
        lowApDismissedForRunRef.current = false;
        setLowApWarningOpen(false);
        setCurrentLocation(getHomeBase(statsRef.current));

        if (rescuer === 'hunter') {
          setCurrentPose('yandere');
          triggerImpactFX('clash', true, 'sawCleaver', 'chikage');
          ch(CROW_RETURN_LOCKDOWN_DATA.hunterRescueDelta);
          openResultReading(
            'นักล่าปริศนา',
            CROW_RETURN_LOCKDOWN_DATA.getHunterRescueText(nextPhaseStats.timePhase),
            undefined,
            CROW_RETURN_LOCKDOWN_DATA.hunterRescueTag,
            computeStatBadges(CROW_RETURN_LOCKDOWN_DATA.hunterRescueDelta)
          );
        } else {
          setCurrentPose('guard');
          audioManager.playBell();
          ch(CROW_RETURN_LOCKDOWN_DATA.alfredRescueDelta);
          openResultReading(
            CROW_RETURN_LOCKDOWN_DATA.introSpeaker,
            CROW_RETURN_LOCKDOWN_DATA.getAlfredRescueText(nextPhaseStats.timePhase),
            undefined,
            CROW_RETURN_LOCKDOWN_DATA.alfredRescueTag,
            computeStatBadges(CROW_RETURN_LOCKDOWN_DATA.alfredRescueDelta)
          );
        }
      };

      openResultReading(
        CROW_RETURN_LOCKDOWN_DATA.introSpeaker,
        CROW_RETURN_LOCKDOWN_DATA.introText,
        [
          {
            text: CROW_RETURN_LOCKDOWN_DATA.hunterRescueChoice,
            action: () => finishCrowLockdown('hunter'),
          },
          {
            text: CROW_RETURN_LOCKDOWN_DATA.alfredRescueChoice,
            action: () => finishCrowLockdown('alfred'),
          },
        ],
        CROW_RETURN_LOCKDOWN_DATA.introEventTag
      );
      return;
    }

    const completeReturnToCell = (
      wasOutside: boolean,
      wasWithCrow: boolean,
      lastLocation: LocationType,
      wasEscortedByHunter: boolean
    ) => {
      resetOutsideTracking();
      pendingCrowHomeRetreatReasonRef.current = null;
      setActiveCompanion('hunter');
      setCrowPoseOverride(undefined);
      setMariaPoseOverride(undefined);
      setMariaEmotionOverride(undefined);
      setDwellerPoseOverride(undefined);
      setDwellerEmotionOverride(undefined);
      setIsEscortedOutside(false);
      hunterEscortActiveRef.current = false;
      lowApDismissedForRunRef.current = false;
      setLowApWarningOpen(false);
      const homeBase = getHomeBase(statsRef.current);
      const isSafehouse = homeBase === 'hunter_safehouse';
      setCurrentLocation(homeBase);

      if (wasOutside && wasEscortedByHunter && statsRef.current.isHunterPresent) {
        setCalmPoseLock(true);
        setCurrentPose('guard');
        openResultReading(
          'นักล่าปริศนา',
          isSafehouse
            ? HUNTER_RETURN_HOME_COPY.escortedSafehouse
            : HUNTER_RETURN_HOME_COPY.escortedCell,
          undefined,
          isSafehouse ? '🔥 กลับสู่โรงฝึกนักล่าร้างพร้อมนักล่า' : '🛡️ กลับสู่ห้องขังใต้ดินพร้อมนักล่า'
        );
        return;
      }

      if (wasOutside && statsRef.current.isHunterPresent) {
        // Priority 1: Cross-cycle betrayal jealousy if player gave blood/gifts to Bloody Crow
        if (tryTriggerCrossCycleBetrayal('hunter')) {
          if (statsRef.current.hunterSmellBellCainhurstPending) {
            setStats((prev) => ({ ...prev, hunterSmellBellCainhurstPending: false }));
          }
          return;
        }
        // Priority 2: Hunter analyzes exact scent from the player's actual last visited location (no ??? awareness gain)
        // Includes 40% Cainhurst blood scent trigger from Sinister Bell QTE summon
        const bellScentPending = Boolean(statsRef.current.hunterSmellBellCainhurstPending);
        if (bellScentPending) {
          setStats((prev) => ({ ...prev, hunterSmellBellCainhurstPending: false }));
        }
        const scentEvent = buildHunterReturnScentEvent(
          lastLocation,
          wasWithCrow || bellScentPending,
          statsRef.current
        );
        setCalmPoseLock(true);
        setCurrentPose(scentEvent.pose);
        if (scentEvent.playHeartbeat) {
          audioManager.playHeartbeat();
        }
        ch(scentEvent.statDelta);
        openResultReading(
          scentEvent.speaker,
          `${scentEvent.narrative}\n\n${scentEvent.quote}`,
          undefined,
          scentEvent.eventTag,
          computeStatBadges(scentEvent.statDelta)
        );
        return;
      }

      openResultReading(
        'ผู้บรรยาย',
        isSafehouse ? HUNTER_RETURN_HOME_COPY.soloSafehouse : HUNTER_RETURN_HOME_COPY.soloCell
      );
    };

    const wasOutsideNow = !isHomeBaseLoc(currentLocation);
    const wasWithCrowNow = activeCompanion === 'crow';
    const lastLocationNow = currentLocation;
    const wasEscortedByHunterNow =
      !wasWithCrowNow && (hunterEscortActiveRef.current || isEscortedOutside);

    // Bloody Crow lingering farewell when AP is depleted/low or late at night
    if (
      wasWithCrowNow &&
      (cur.ap <= 2 || cur.timePhase === 'พลบค่ำ' || cur.timePhase === 'รัตติกาล')
    ) {
      setCrowPoseOverride('arrogant');
      openResultReading(
        CROW_RETURN_LOCKDOWN_DATA.introSpeaker,
        CROW_RETURN_LOCKDOWN_DATA.farewellText,
        [
          {
            text: CROW_RETURN_LOCKDOWN_DATA.farewellChoice,
            action: () =>
              completeReturnToCell(wasOutsideNow, true, lastLocationNow, false),
          },
        ],
        CROW_RETURN_LOCKDOWN_DATA.farewellTag
      );
      return;
    }

    completeReturnToCell(
      wasOutsideNow,
      wasWithCrowNow,
      lastLocationNow,
      wasEscortedByHunterNow
    );
  };

  // Stardew-Style Gardening Handlers
  const handleTillPlot = (plotId: number) => {
    setStats((prev) => ({
      ...prev,
      gardenPlots: prev.gardenPlots.map((plot) =>
        plot.id === plotId ? { ...plot, isTilled: true } : plot
      ),
    }));
    showToast(`ใช้จอบพรวนดินแปลงที่ #${plotId} เรียบร้อยแล้ว`, '⛏️');
  };

  const handlePlantSeed = (plotId: number, seedType: GardenSeedType) => {
    if ((stats.inventory[seedType] || 0) <= 0) return;
    const target = stats.gardenPlots.find((p) => p.id === plotId);
    if (!target || !target.isTilled || target.stage !== 'empty') return;

    setStats((prev) => {
      const updatedInventory = {
        ...prev.inventory,
        [seedType]: prev.inventory[seedType] - 1,
      };
      const updatedPlots = prev.gardenPlots.map((plot) =>
        plot.id === plotId
          ? {
              ...plot,
              isTilled: true,
              seedType,
              plantedDay: prev.day,
              stage: 'seed' as const,
              wateredDay: 0, // Must water daily so soil turns dark wet!
              growthProgress: 0,
              fertilized: false,
            }
          : plot
      );
      return { ...prev, inventory: updatedInventory, gardenPlots: updatedPlots };
    });
    showToast(`หว่านเมล็ดในแปลงที่ #${plotId} แล้ว — อย่าลืมรดน้ำ!`, '🌱');
  };

  const handleWaterPlot = (plotId: number) => {
    setStats((prev) => ({
      ...prev,
      gardenPlots: prev.gardenPlots.map((plot) =>
        plot.id === plotId ? { ...plot, wateredDay: prev.day } : plot
      ),
    }));
    showToast(`รดน้ำแปลงที่ #${plotId} แล้ว ดินเปียกชุ่มน้ำสีเข้ม!`, '💧');
  };

  const handleFertilizePlot = (plotId: number) => {
    if ((stats.inventory.boneMeal || 0) <= 0) return;
    let bloomedNow = false;

    setStats((prev) => {
      const updatedPlots = prev.gardenPlots.map((plot) => {
        if (plot.id !== plotId || plot.stage === 'empty' || plot.fertilized) return plot;
        const nextProgress = Math.min(3, Number(((plot.growthProgress ?? 0) + 1.1).toFixed(2)));
        const nextStage =
          nextProgress >= 3 ? ('blooming' as const) : nextProgress >= 1 ? ('growing' as const) : plot.stage;
        if (nextStage === 'blooming') bloomedNow = true;
        return {
          ...plot,
          fertilized: true,
          growthProgress: nextProgress,
          stage: nextStage,
        };
      });
      return {
        ...prev,
        inventory: {
          ...prev.inventory,
          boneMeal: Math.max(0, (prev.inventory.boneMeal || 0) - 1),
        },
        gardenPlots: updatedPlots,
      };
    });
    showToast(
      bloomedNow
        ? `ปุ๋ยกระดูกเร่งโตสำเร็จ! แปลงที่ #${plotId} ผลิบานพร้อมเก็บเกี่ยวทันที!`
        : `ใส่ปุ๋ยกระดูกในแปลงที่ #${plotId} แล้ว พืชเติบโตเร็วขึ้น!`,
      '🦴'
    );
  };

  const handleHarvestPlot = (plotId: number) => {
    const targetPlot = stats.gardenPlots.find((p) => p.id === plotId);
    if (!targetPlot || targetPlot.stage !== 'blooming' || !targetPlot.seedType) return;

    let rewardName = '';
    let rewardKey: keyof typeof stats.inventory = 'lumen';
    let rewardQty = 1;
    const plantedSeed = targetPlot.seedType;

    if (plantedSeed === 'lumenSeed') {
      rewardKey = 'lumen';
      rewardName = 'บุปผาดารา (Lumenflower)';
    } else if (plantedSeed === 'bloodRoseSeed') {
      rewardKey = 'bloodRose';
      rewardName = 'ดอกกุหลาบโลหิตบานสะพรั่ง';
    } else if (plantedSeed === 'moonFlowerSeed') {
      rewardKey = 'moonFlower';
      rewardName = 'ดอกไม้จันทราผลิบาน';
    } else if (plantedSeed === 'bloodHerbSeed') {
      rewardKey = 'herb';
      rewardQty = 2;
      rewardName = 'สมุนไพรห้ามเลือดคุณภาพสูง';
    } else if (plantedSeed === 'subterraneanFruitSeed') {
      rewardKey = 'subterraneanFruit';
      rewardName = 'ผลไม้ใต้ดินสีชาด';
    }

    const dropSeed = Math.random() < 0.55;
    const dropBone = Math.random() < 0.45;

    setStats((prev) => ({
      ...prev,
      inventory: {
        ...prev.inventory,
        [rewardKey]: (prev.inventory[rewardKey] || 0) + rewardQty,
        ...(dropSeed ? { [plantedSeed]: (prev.inventory[plantedSeed] || 0) + 1 } : {}),
        ...(dropBone ? { boneMeal: (prev.inventory.boneMeal || 0) + 1 } : {}),
      },
      gardenPlots: prev.gardenPlots.map((p) =>
        p.id === plotId
          ? {
              ...p,
              isTilled: false, // Reset soil so player can hoe again like Stardew!
              seedType: null,
              stage: 'empty' as const,
              plantedDay: 0,
              wateredDay: 0,
              growthProgress: 0,
              fertilized: false,
            }
          : p
      ),
    }));

    const extras = [
      dropSeed ? 'เมล็ดคืน x1' : '',
      dropBone ? 'ปุ๋ยกระดูก x1' : '',
    ]
      .filter(Boolean)
      .join(' + ');

    showToast(
      `เก็บเกี่ยวสำเร็จ: ${rewardName} x${rewardQty}${extras ? ` (โบนัส: ${extras})` : ''}`,
      '🌸'
    );
  };

  const handleForageGarden = () => {
    if (stats.ap < 1) return;
    consumeAp(1);
    const seedPool: Array<{ key: GardenSeedType; name: string }> = [
      { key: 'lumenSeed', name: 'เมล็ดดอกลูเมน' },
      { key: 'bloodRoseSeed', name: 'เมล็ดกุหลาบโลหิต' },
      { key: 'moonFlowerSeed', name: 'เมล็ดดอกไม้จันทรา' },
      { key: 'bloodHerbSeed', name: 'เมล็ดสมุนไพรเลือด' },
      { key: 'subterraneanFruitSeed', name: 'เมล็ดผลไม้ใต้ดิน' },
    ];
    const picked = seedPool[Math.floor(Math.random() * seedPool.length)];
    const foundBone = Math.random() < 0.7;

    setStats((prev) => ({
      ...prev,
      inventory: {
        ...prev.inventory,
        [picked.key]: (prev.inventory[picked.key] || 0) + 1,
        ...(foundBone ? { boneMeal: (prev.inventory.boneMeal || 0) + 1 } : {}),
      },
    }));

    showToast(
      `คุ้ยดินพบ: ${picked.name} x1${foundBone ? ' + ปุ๋ยกระดูก x1' : ''}`,
      '🌿'
    );
  };

  const playEndingBuildupStep = (id: number, stepIndex: number) => {
    const steps = ENDING_BUILDUPS[id];
    if (!steps || stepIndex >= steps.length) {
      triggerEnding(id, true);
      return;
    }
    const step = steps[stepIndex];
    if (step.location) {
      setCurrentLocation(step.location);
    }
    if (id === 27) {
      setActiveCompanion('iosefka');
      setIosefkaPoseOverride('imposter');
      setIosefkaEmotionOverride(stepIndex >= 3 ? 'obsession' : 'cold');
    }

    const playStepFx = (fx: {
      sfx?: 'heartbeat' | 'bell' | 'whisper' | 'glitch';
      flash?: boolean;
      crimson?: boolean;
    }) => {
      if (fx.sfx === 'heartbeat') {
        audioManager.playHeartbeat();
      } else if (fx.sfx === 'bell') {
        audioManager.playBell();
      } else if (fx.sfx === 'whisper') {
        audioManager.playEldritchFleshWhisper(0.85);
      } else if (fx.sfx === 'glitch') {
        audioManager.playFoundYouGlitch();
      }
      if (fx.flash) {
        triggerImpactFX('blood_flash', true);
      }
      if (fx.crimson) {
        triggerFeedbackFX('obsession');
      }
    };

    playStepFx(step);

    const buildupChoices =
      step.choices && step.choices.length > 0
        ? step.choices.map((choice) => ({
            text: choice.text,
            isHallucination: Boolean(choice.hallucination ?? step.hallucination),
            action: () => {
              if (choice.reactionText) {
                playStepFx({
                  sfx: choice.sfx,
                  flash: choice.flash,
                  crimson: choice.crimson ?? step.crimson,
                });
                openResultReading(
                  choice.reactionSpeaker || step.speaker,
                  choice.reactionText,
                  [
                    {
                      text: step.nextButtonText,
                      isHallucination: Boolean(choice.hallucination ?? step.hallucination),
                      action: () => playEndingBuildupStep(id, stepIndex + 1),
                    },
                  ],
                  step.eventTag,
                  undefined,
                  Boolean(choice.crimson ?? step.crimson),
                  Boolean(choice.hallucination ?? step.hallucination)
                );
              } else {
                playEndingBuildupStep(id, stepIndex + 1);
              }
            },
          }))
        : [
            {
              text: step.nextButtonText,
              isHallucination: step.hallucination,
              action: () => playEndingBuildupStep(id, stepIndex + 1),
            },
          ];

    openResultReading(
      step.speaker,
      step.text,
      buildupChoices,
      step.eventTag,
      undefined,
      Boolean(step.crimson),
      Boolean(step.hallucination)
    );
  };

  const triggerEnding = (id: number, skipBuildup = false) => {
    setActiveSceneCgSrc(null);
    if (!skipBuildup && ENDING_BUILDUPS[id] && ENDING_BUILDUPS[id].length > 0) {
      setLowApWarningOpen(false);
      setShowExploration(false);
      setShowInventory(false);
      playEndingBuildupStep(id, 0);
      return;
    }

    const ending = ENDINGS_DATA.find((e) => e.id === id) || ENDINGS_DATA[0];
    const route: 'hunter' | 'crow' =
      (id >= 11 && id <= 20) || id === 23
        ? 'crow'
        : [1, 4, 5, 6, 7, 8, 9, 10, 21, 22, 31].includes(id)
        ? 'hunter'
        : activeCompanion === 'crow'
        ? 'crow'
        : 'hunter';
    const completedTime = `${getRealWorldTimeContext().timeString} น.`;
    recordCrossRunEndingDetails({
      endingId: id,
      endingTitle: ending.title,
      route,
      realTime: completedTime,
    });
    clearAutoSaveFromLocalStorage();
    onUnlockEnding(id);
    if (id === 30) {
      ending30FiredRef.current = true;
      setShowEnding30Glitch(true);
      return;
    }
    setActiveEpilogue(ending);
  };

  // Safe Return to Title handler with 4th-Wall Yandere Interception & Fake Disconnect Trap
  const handleAttemptReturnToTitle = () => {
    const isHunterHardLocked =
      activeCompanion === 'hunter' &&
      stats.isHunterPresent &&
      ((stats.hunterAwareness ?? 0) >= 70 || stats.obsession >= 85);
    const isCrowHardLocked =
      activeCompanion === 'crow' &&
      ((stats.crowAwareness ?? 0) >= 70 || (stats.crowObsession ?? 0) >= 85);
    const isExitHardLocked = isHunterHardLocked || isCrowHardLocked;

    if (
      isExitHardLocked ||
      (isFourthWallConditionMet(stats) &&
        fourthWallStage >= 2 &&
        activeCompanion === 'hunter' &&
        stats.isHunterPresent &&
        !exitAttemptIntercepted)
    ) {
      const isCrowTarget = isCrowHardLocked;
      const intercept = buildExitInterceptPayload(isCrowTarget, realClock);
      setExitAttemptIntercepted(true);
      setFourthWallDirectGaze(true);
      triggerImpactFX('crimson', true);

      openResultReading(
        intercept.speaker,
        intercept.introText,
        [
          {
            text: intercept.stayChoiceText,
            action: () => {
              ch(intercept.stayDelta);
              openResultReading(
                intercept.speaker,
                intercept.stayOutcomeText,
                undefined,
                intercept.stayTag,
                computeStatBadges(intercept.stayDelta)
              );
            },
          },
          {
            text: intercept.leaveChoiceText,
            action: () => {
              if (!isExitHardLocked) {
                onReturnToTitle();
                return;
              }
              audioManager.playClick();
              setIsFakeDisconnectBlackout(true);
              window.setTimeout(() => {
                setIsFakeDisconnectBlackout(false);
                if (isCrowTarget) {
                  setActiveCompanion('crow');
                  setCrowPoseOverride('unmasked');
                } else {
                  setActiveCompanion('hunter');
                  setCurrentLocation(getHomeBase(statsRef.current));
                  setIsEscortedOutside(false);
                  setCurrentPose('yandere');
                }
                setFourthWallDirectGaze(true);
                audioManager.playSwordClash();
                triggerImpactFX('crimson', true);
                setFourthWallShake(false);
                requestAnimationFrame(() => {
                  setFourthWallShake(true);
                  window.setTimeout(() => setFourthWallShake(false), 750);
                });

                openResultReading(
                  intercept.speaker,
                  intercept.hijackText,
                  [
                    {
                      text: intercept.surrenderChoiceText,
                      hijackedText: intercept.surrenderChoiceText,
                      action: () => {
                        ch(intercept.surrenderDelta);
                        openResultReading(
                          intercept.speaker,
                          intercept.surrenderOutcomeText,
                          undefined,
                          intercept.surrenderTag,
                          computeStatBadges(intercept.surrenderDelta),
                          true
                        );
                      },
                    },
                  ],
                  intercept.hijackTag,
                  undefined,
                  true
                );
              }, 1000);
            },
          },
        ],
        intercept.introTag
      );
      return;
    }
    onReturnToTitle();
  };

  const insightVal = stats.insight ?? 2;
  const insightTier = getInsightTier(insightVal);
  const greatOneClueCount = getUnlockedGreatOneClueCount(stats);
  const hasActiveChoices =
    !hideUiMode &&
    viewMode === 'RESULT_READING' &&
    Boolean(readingContent.choices && readingContent.choices.length > 0);
  const isPhaseControlLocked =
    viewMode === 'RESULT_READING' ||
    Boolean(liveChatCompanion) ||
    Boolean(activeQTE) ||
    Boolean(activeInlineChapelQTE) ||
    isChoirStandingAtCell;
  const isNoteOrSlipInReading =
    readingContent.speaker.includes('เศษกระดาษ') ||
    readingContent.speaker.includes('สาส์นลับ') ||
    readingContent.speaker.includes('บันทึก') ||
    Boolean(readingContent.eventTag?.includes('เศษกระดาษ')) ||
    Boolean(readingContent.eventTag?.includes('สาส์นลับ'));
  const isActiveHunterScene =
    liveChatCompanion === 'hunter' ||
    (activeCompanion === 'clash' && viewMode === 'RESULT_READING') ||
    (activeCompanion === 'hunter' &&
      viewMode === 'RESULT_READING' &&
      !isNoteOrSlipInReading &&
      (readingContent.speaker.includes('นักล่า') ||
        Boolean(
          readingContent.eventTag &&
            /เพิ่งกลับจากการล่า|อ่อนล้า|ก่อนออกล่า|รุ่งสางหลังศึก|ทำแผล|โรงฝึกนักล่าร้าง|ห้องขัง|คำสาบาน|หึงหวง|คำกล่อมนอน/i.test(
              readingContent.eventTag
            ) &&
            !readingContent.speaker.includes('อีกา') &&
            !readingContent.speaker.includes('ผู้บรรยาย') &&
            !readingContent.speaker.includes('Iosefka') &&
            !readingContent.speaker.includes('ไอโอเซฟกา') &&
            !readingContent.speaker.includes('Adella') &&
            !readingContent.speaker.includes('อเดลลา') &&
            !readingContent.speaker.includes('Arianna') &&
            !readingContent.speaker.includes('อาเรียนน่า') &&
            !readingContent.speaker.includes('Oedon')
        )));

  const renderChoiceButtonList = (isMobileInline: boolean) => {
    if (!readingContent.choices || readingContent.choices.length === 0) return null;
    return (
      <div
        className={
          isMobileInline
            ? 'w-full space-y-2 flex flex-col items-stretch'
            : 'pointer-events-auto w-full max-w-lg max-h-[60dvh] overflow-y-auto overflow-x-hidden space-y-2.5 flex flex-col items-stretch'
        }
      >
        {fourthWallWarning && (
          <div className="px-3.5 py-2 bg-rose-950/95 backdrop-blur-md border border-rose-500 rounded-md text-xs sm:text-sm text-rose-100 font-sans animate-pulse flex items-center space-x-2 shadow-[0_0_24px_rgba(225,29,72,0.5)]">
            <Lock className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{fourthWallWarning}</span>
          </div>
        )}

        {(() => {
          const maxObsessionVal = Math.max(stats.obsession ?? 0, stats.crowObsession ?? 0);
          const maxAwarenessVal = Math.max(stats.hunterAwareness ?? 0, stats.crowAwareness ?? 0);
          const isDdlcStatReady = maxObsessionVal >= 90 || maxAwarenessVal >= 90;
          const isDdlcClimaxScene =
            fourthWallDirectGaze ||
            fourthWallStage >= 3 ||
            /4th|ไคลแมกซ์|ทะลุ|ตื่นรู้|ฝันร้าย|หน้าจอ|ยึด|หนี|ปฏิเสธ|⏳|👁️|Ending|ฉากจบ/i.test(
              `${readingContent.eventTag || ''} ${readingContent.speaker}`
            );
          const primaryAcceptChoice = readingContent.choices[0];
          const canHijackToPrimary =
            isDdlcStatReady &&
            isDdlcClimaxScene &&
            readingContent.choices.length > 1 &&
            Boolean(primaryAcceptChoice) &&
            !primaryAcceptChoice.disabled;

          return readingContent.choices.map((c, idx) => {
          const isDisabled = Boolean(c.disabled);
          const isLocked = !isDisabled && Boolean(c.lockedInitially) && !lockedChoiceIntercepted[idx];
          const wasIntercepted =
            !isDisabled && Boolean(c.lockedInitially) && Boolean(lockedChoiceIntercepted[idx]);
          const isHallucination = Boolean(c.isHallucination);
          const isRefusalOrEscapeChoice =
            canHijackToPrimary &&
            idx > 0 &&
            !isDisabled &&
            /ปฏิเสธ|ขัดขืน|ไม่ยอม|หนีไปจากที่นี่|ปล่อยข้าไป|ปล่อยฉันไป|จะหนี|ขอหนี|อย่าจับ|อย่ามายุ่ง|ไม่เอาแล้ว|refuse|escape|let me go/i.test(
              c.text
            );
          const isDdlcHijacked = isRefusalOrEscapeChoice && Boolean(ddlcHijackedChoices[idx]);
          const triggerDdlcHijack = () => {
            if (!isRefusalOrEscapeChoice || ddlcHijackedChoices[idx]) return;
            ddlcHijackTimestampRef.current[idx] = Date.now();
            setDdlcHijackedChoices((prev) => ({ ...prev, [idx]: true }));
          };
          const labelText = isDdlcHijacked
            ? primaryAcceptChoice.text
            : wasIntercepted && c.hijackedText
            ? c.hijackedText
            : c.text;

          return (
            <button
              key={idx}
              type="button"
              disabled={isDisabled}
              style={{ animationDelay: `${idx * 65}ms` }}
              onMouseEnter={triggerDdlcHijack}
              onTouchStart={triggerDdlcHijack}
              onFocus={triggerDdlcHijack}
              onClick={() => {
                if (isDisabled) return;
                if (isRefusalOrEscapeChoice && !ddlcHijackedChoices[idx]) {
                  triggerDdlcHijack();
                  return;
                }
                if (isDdlcHijacked) {
                  const hijackedAt = ddlcHijackTimestampRef.current[idx] ?? 0;
                  if (Date.now() - hijackedAt < 500) {
                    return;
                  }
                }
                if (!isHallucination) {
                  audioManager.playChoiceSelect();
                }
                if (isLocked) {
                  setLockedChoiceIntercepted((prev) => ({ ...prev, [idx]: true }));
                  setFourthWallWarning(
                    c.lockWarning || '⚠️ เขาไม่ยอมให้คุณเลือกทางนี้... ตัวเลือกถูกเขียนทับ!'
                  );
                  triggerImpactFX('blood_flash', true);
                  return;
                }

                // Save-Scum Choice Memory: detect ONLY right after an explicit save load (one-shot flag)
                const curSnap = statsRef.current;
                const isScumCheckEligible =
                  readingContent.eventTag !== '⏳ จับผิดการย้อนเปลี่ยนคำตอบ';
                if (isScumCheckEligible) {
                  const eventSig = buildChoiceEventSignature(
                    curSnap.day,
                    curSnap.timePhase,
                    readingContent.speaker,
                    readingContent.eventTag,
                    readingContent.text
                  );
                  const prevChoice = recordPlayerChoiceAndDetectSaveScum({
                    eventSignature: eventSig,
                    choiceIndex: idx,
                    choiceText: labelText,
                    day: curSnap.day,
                    timePhase: curSnap.timePhase,
                    speaker: readingContent.speaker,
                    companion: activeCompanion,
                  });
                  if (prevChoice) {
                    const curSpeaker = readingContent.speaker;
                    const isEileenHere =
                      activeCompanion === 'eileen' ||
                      curSpeaker.includes('ไอลีน') ||
                      curSpeaker.includes('Eileen');
                    const isCrowConfront =
                      !isEileenHere &&
                      (activeCompanion === 'crow' || curSpeaker.includes('อีกาโลหิต'));
                    const isSupportingNpcHere =
                      isEileenHere ||
                      activeCompanion === 'valtr' ||
                      activeCompanion === 'alfred' ||
                      activeCompanion === 'annalise' ||
                      /วอลเตอร์|วาลเทอร์|Valtr|อัลเฟรด|Alfred|แอนนาลีส|Annalise|Lady Maria|Iosefka|ไอโอเซฟกา|Oedon|โอเดียน|Adeline|Arianna|Adella|ผู้ดูแลโบสถ์|Dweller/i.test(
                        curSpeaker
                      );
                    const isHunterConfront =
                      !isCrowConfront &&
                      !isSupportingNpcHere &&
                      activeCompanion === 'hunter' &&
                      statsRef.current.isHunterPresent &&
                      (isHomeBaseLoc(currentLocation) || isEscortedOutside);
                    const isThoughtWhisper = !isCrowConfront && !isHunterConfront;

                    const scumTarget = isCrowConfront
                      ? 'crow'
                      : isHunterConfront
                      ? 'hunter'
                      : 'thought';
                    const shortPrev =
                      prevChoice.choiceText.length > 48
                        ? `${prevChoice.choiceText.slice(0, 48)}…`
                        : prevChoice.choiceText;
                    const confront = buildSaveScumConfrontation(scumTarget, shortPrev);
                    const applyScumOutcome = (
                      outcome: typeof confront.medicalChoice
                    ) => {
                      clearSaveLoadedFlag();
                      setFourthWallDirectGaze(outcome.directGaze);
                      if (outcome.triggerObsessionFx) {
                        triggerFeedbackFX('obsession');
                      }
                      if (outcome.triggerImpactCrimson) {
                        triggerImpactFX('crimson', true);
                      }
                      if (outcome.triggerObsessionFx) {
                        audioManager.playHeartbeat();
                      }
                      ch(outcome.delta);
                      openResultReading(
                        confront.speaker,
                        outcome.text,
                        undefined,
                        confront.eventTag,
                        computeStatBadges(outcome.delta),
                        outcome.directGaze,
                        false,
                        outcome.emotionOverride
                      );
                    };

                    setFourthWallDirectGaze(true);
                    triggerFeedbackFX('obsession');
                    triggerImpactFX('crimson', true);
                    audioManager.playHeartbeat();
                    ch(confront.initialDelta);
                    openResultReading(
                      confront.speaker,
                      confront.initialText,
                      [
                        {
                          text: confront.medicalChoice.label,
                          action: () => applyScumOutcome(confront.medicalChoice),
                        },
                        {
                          text: confront.pretendChoice.label,
                          action: () => applyScumOutcome(confront.pretendChoice),
                        },
                        {
                          text: confront.crypticChoice.label,
                          action: () => applyScumOutcome(confront.crypticChoice),
                        },
                      ],
                      confront.eventTag,
                      computeStatBadges(confront.initialDelta),
                      true
                    );
                    return;
                  }
                } else {
                  clearSaveLoadedFlag();
                }

                if (isDdlcHijacked && !primaryAcceptChoice.disabled) {
                  primaryAcceptChoice.action();
                  return;
                }
                c.action();
              }}
              className={`w-full text-center min-h-[44px] md:min-h-[46px] px-3.5 sm:px-5 py-2.5 sm:py-3 border rounded-lg text-xs sm:text-sm md:text-[15px] font-serif backdrop-blur-md transition duration-200 flex items-center justify-center gap-2 group shadow-[0_10px_28px_rgba(0,0,0,0.78)] whitespace-normal break-words overflow-x-hidden ${
                isDisabled
                  ? 'opacity-45 cursor-not-allowed bg-zinc-950/70 border-zinc-800/80 text-zinc-400'
                  : isDdlcHijacked
                  ? 'cursor-pointer fx-choice-glitch bg-rose-950/95 border-rose-500 text-rose-100 hover:bg-rose-900/95 shadow-[0_0_24px_rgba(225,29,72,0.55)]'
                  : isHallucination
                  ? 'cursor-pointer fx-hallucination-choice bg-gradient-to-r from-[#1d0736]/95 via-[#2e0b54]/92 to-[#1d0736]/95 border-purple-400/90 hover:border-fuchsia-300 text-purple-100 hover:brightness-110'
                  : wasIntercepted
                  ? 'cursor-pointer fx-floating-choice bg-rose-950/90 border-rose-500 text-rose-100 hover:bg-rose-900/90'
                  : 'cursor-pointer fx-floating-choice bg-[#0d0d11]/92 hover:bg-rose-950/85 border-zinc-700/90 hover:border-rose-500 text-zinc-100'
              }`}
            >
              {(isLocked || isDisabled) && (
                <Lock className={`w-3.5 h-3.5 shrink-0 ${isDisabled ? 'text-zinc-500' : 'text-rose-400'}`} />
              )}
              {isHallucination && (
                <Eye className="w-4 h-4 text-purple-300 shrink-0 animate-pulse" />
              )}
              <div className="flex flex-col items-center min-w-0">
                <span className="leading-snug whitespace-normal break-words min-w-0">
                  {labelText}
                </span>
                {isDisabled && c.disabledReason && (
                  <span className="mt-1 text-[11px] font-sans text-zinc-400/90 leading-snug">
                    {c.disabledReason}
                  </span>
                )}
              </div>
              {!isDisabled && (
                <span
                  className={`hidden md:inline opacity-0 group-hover:opacity-100 transition shrink-0 text-xs ${
                    isHallucination ? 'text-purple-300' : 'text-rose-400'
                  }`}
                >
                  ▶
                </span>
              )}
            </button>
          );
          });
        })()}
      </div>
    );
  };

  return (
    <div
      className={`relative w-screen h-[100dvh] overflow-hidden flex flex-col justify-between bg-[#09090b] text-[#f4f4f5] select-none font-serif ${
        captureFlashFx > 0
          ? 'fx-capture-glitch'
          : fourthWallShake
          ? 'fx-screen-shake'
          : softShake
          ? slashFx?.variant === 'crimson'
            ? 'fx-eldritch-tremor'
            : 'fx-soft-shake'
          : ''
      }`}
    >
      {/* 0.5s Camera Flash & Glitch Overlay on Screen Capture / Google Lens Detection */}
      {captureFlashFx > 0 && (
        <div
          key={`capture-flash-${captureFlashFx}`}
          className="fixed inset-0 z-[95] pointer-events-none fx-capture-flash"
          aria-hidden="true"
        />
      )}
      {/* Dynamic Location-Matched Background */}
      <LocationBackground
        location={currentLocation}
        isBloodMoon={stats.isBloodMoon}
        timePhase={stats.timePhase}
      />

      {/* Fullscreen Event CG Stage Overlay (e.g., Bad Ending #31 Sister Adella CG) */}
      {activeSceneCgSrc && (
        <div className="fixed inset-0 z-[12] bg-black flex items-center justify-center pointer-events-none select-none animate-fadeIn pb-28 sm:pb-36">
          <img
            src={activeSceneCgSrc}
            alt="Event Cutscene CG"
            className="w-full h-full object-contain sm:object-cover object-center brightness-95 contrast-105 crisp-pixel"
          />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'radial-gradient(circle at 50% 42%, transparent 35%, rgba(69,10,20,0.4) 78%, rgba(0,0,0,0.88) 100%)',
            }}
          />
        </div>
      )}

      {/* Live Transparent Yharnam Monster Stage Sprite (stand / attack / fall) */}
      {activeMonster && !activeSceneCgSrc && (
        <div className="fixed inset-x-0 bottom-[26dvh] md:bottom-[30dvh] z-[11] flex items-end justify-center pointer-events-none select-none px-4 transition-opacity duration-300">
          <img
            key={`${activeMonster.id}_${activeMonster.pose}`}
            src={MONSTER_SPRITES[activeMonster.id][activeMonster.pose]}
            alt={MONSTER_META[activeMonster.id].nameTh}
            className={`max-h-[46dvh] md:max-h-[54dvh] w-auto object-contain crisp-pixel drop-shadow-[0_14px_28px_rgba(0,0,0,0.85)] transition-opacity duration-300 ${
              activeMonster.pose === 'attack'
                ? 'brightness-110 contrast-105 saturate-110'
                : activeMonster.pose === 'fall'
                ? 'opacity-90 brightness-90 saturate-75'
                : 'opacity-100'
            }`}
          />
        </div>
      )}

      {/* Cosmic Insight Purple Mist & Hallucination Vignette (Insight >= 60, zero center blur) */}
      {insightVal >= 60 && (
        <div
          className={`fixed inset-0 z-[11] pointer-events-none ${
            insightTier === 'eldritch' ? 'fx-insight-mist-intense' : 'fx-insight-mist'
          }`}
          style={{
            background:
              insightTier === 'eldritch'
                ? 'radial-gradient(circle at 50% 45%, transparent 36%, rgba(88, 28, 135, 0.28) 72%, rgba(59, 7, 100, 0.62) 100%)'
                : 'radial-gradient(circle at 50% 45%, transparent 44%, rgba(107, 33, 168, 0.2) 78%, rgba(59, 7, 100, 0.48) 100%)',
            boxShadow:
              insightTier === 'eldritch'
                ? 'inset 0 0 110px rgba(126, 34, 206, 0.46), inset 0 0 42px rgba(192, 132, 252, 0.22)'
                : 'inset 0 0 84px rgba(107, 33, 168, 0.34)',
          }}
        />
      )}

      {/* Living Tentacle Frame, Grotesque Eldritch Eyes & Thai Whispering Voice (Insight >= 45) */}
      <EldritchInsightOverlay insight={insightVal} isMuted={isMuted} />

      {/* Insight Threshold Whisper Overlay (positioned cleanly at top above choices on desktop) */}
      {activeInsightWhisper && (
        <div
          key={activeInsightWhisper.id}
          className="fixed inset-x-0 top-14 md:top-20 z-[45] pointer-events-none flex justify-center px-4 sm:px-6 select-none"
          aria-live="polite"
        >
          <div
            className={`fx-insight-whisper max-w-2xl w-full rounded-xl px-5 py-3.5 sm:px-7 sm:py-4 border backdrop-blur-md text-center font-serif ${
              activeInsightWhisper.tier >= 60
                ? 'bg-[#120521]/78 border-purple-400/45 text-purple-100 shadow-[0_8px_36px_rgba(0,0,0,0.65),0_0_40px_rgba(168,85,247,0.42),inset_0_0_20px_rgba(147,51,234,0.2)]'
                : 'bg-zinc-950/76 border-slate-400/25 text-slate-200 shadow-[0_8px_32px_rgba(0,0,0,0.75),inset_0_0_16px_rgba(148,163,184,0.08)]'
            }`}
          >
            <p
              className={`text-xs sm:text-sm md:text-base leading-relaxed [text-wrap:balance] ${
                activeInsightWhisper.tier >= 60
                  ? 'drop-shadow-[0_0_12px_rgba(192,132,252,0.82)]'
                  : 'drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]'
              }`}
            >
              “{activeInsightWhisper.text}”
            </p>
          </div>
        </div>
      )}

      {/* Silent Instant Visual Feedback FX Overlay */}
      <FeedbackFxOverlay fx={feedbackFx} />

      {/* Break the 4th Wall Bloodborne / Lovecraft Dark Closing Vignette */}
      {(fourthWallDirectGaze || fourthWallStage >= 3) && (
        <div
          className="fixed inset-0 z-10 pointer-events-none transition-opacity duration-700"
          style={{
            background:
              'radial-gradient(circle at 50% 42%, transparent 32%, rgba(9, 9, 11, 0.56) 76%, rgba(0, 0, 0, 0.92) 100%)',
            boxShadow:
              'inset 0 0 140px rgba(0, 0, 0, 0.96), inset 0 0 54px rgba(69, 10, 20, 0.45)',
          }}
        />
      )}

      {/* Hide UI Full-Screen Restore Overlay (Click anywhere to show UI again) */}
      {hideUiMode && (
        <>
          <div
            onClick={() => {
              audioManager.playClick();
              setHideUiWhisper(null);
              setHideUiMode(false);
            }}
            className="fixed inset-0 z-[90] cursor-pointer"
            title="คลิกที่หน้าจอตรงไหนก็ได้เพื่อแสดง UI กลับมาเหมือนเดิม"
          />
          {hideUiWhisper && (
            <div className="fixed inset-x-4 sm:inset-x-10 top-1/2 -translate-y-1/2 z-[91] pointer-events-none flex justify-center animate-fadeIn">
              <p className="max-w-xl text-center text-sm sm:text-base md:text-lg font-serif italic leading-relaxed text-rose-100/95 drop-shadow-[0_2px_10px_rgba(0,0,0,0.98)] [text-shadow:0_0_18px_rgba(0,0,0,0.98),0_0_24px_rgba(136,19,55,0.75)] select-none px-2">
                {hideUiWhisper}
              </p>
            </div>
          )}
        </>
      )}

      {/* Item Toast Notification Banner */}
      {toast && !hideUiMode && (
        <div className="fixed top-14 sm:top-16 left-1/2 -translate-x-1/2 z-50 px-4 sm:px-5 py-2 sm:py-2.5 bg-zinc-900/95 border border-rose-900/80 rounded-lg shadow-2xl flex items-center space-x-2 text-rose-300 font-sans text-xs tracking-wide animate-bounce max-w-[90vw]">
          {toast.itemKey ? (
            <PixelItemIcon itemKey={toast.itemKey} size={20} className="shrink-0" />
          ) : (
            <span className="text-base shrink-0">{toast.icon}</span>
          )}
          <span className="font-semibold truncate">{toast.message}</span>
        </div>
      )}

      {/* Pitch Black Eyelid Closing Sleep Animation */}
      {isSleeping && (
        <div className="fixed inset-0 z-[100] bg-black flex flex-col items-center justify-center text-zinc-300 space-y-3 animate-fadeIn p-4 text-center">
          <Moon className="w-8 h-8 text-rose-800 animate-pulse" />
          <p className="text-sm font-serif italic text-zinc-400">
            เปลือกตาค่อยๆ หนักอึ้ง... ค่ำคืนอันยาวนานในยาร์แธมผ่านพ้นไป...
          </p>
        </div>
      )}

      {/* 1-Second Fake Disconnect Blackout Trap (when ??? >= 70 or Obsession >= 85) */}
      {isFakeDisconnectBlackout && (
        <div className="fixed inset-0 z-[120] bg-black flex items-center justify-center pointer-events-auto">
          <span className="text-[11px] font-mono tracking-widest text-zinc-700 animate-pulse">
            DISCONNECTING...
          </span>
        </div>
      )}

      {/* Top Header Stack: HUD Bar + Nearby Presence Strip grouped together so justify-between never splits them */}
      <div className="relative z-20 w-full flex flex-col shrink-0 pointer-events-none">
      {/* Top HUD Status Bar: Compact Single-Row on Mobile (<=768px) + Hamburger Drawer, Full Bar on Desktop */}
      {!hideUiMode && (
        <>
          {/* Mobile Compact Top HUD Bar (max-width: 768px) */}
          <div
            className={`pointer-events-auto relative z-30 w-full border-b px-2 py-1.5 flex md:hidden items-center justify-between gap-1.5 text-[11px] font-semibold shadow-lg shrink-0 ${
              hunter4thWallLocked
                ? 'bg-rose-950/95 border-rose-600'
                : 'bg-[#0e0e11]/95 border-zinc-800 backdrop-blur-md'
            }`}
          >
            {/* Left: Compact Vitals Strip */}
            <div className="flex items-center gap-1.5 min-w-0 overflow-x-auto no-scrollbar">
              <span className="px-1.5 py-0.5 bg-zinc-900 border border-zinc-800 rounded font-mono text-rose-400 shrink-0 tabular-nums">
                {hunter4thWallLocked ? '🔒' : `📅${stats.day}/${stats.maxDays}`}
              </span>
              {stats.isBloodMoon && !hunter4thWallLocked && (
                <span className="px-1 py-0.5 bg-rose-950 border border-rose-800 rounded text-rose-300 shrink-0" title="คืนพระจันทร์สีเลือด">
                  🩸
                </span>
              )}
              <div className="flex items-center gap-1 px-1.5 py-0.5 bg-zinc-950/90 border border-rose-800/80 rounded shrink-0 tabular-nums">
                <span className="text-rose-400 font-bold">HP</span>
                <div className="w-10 bg-zinc-900 h-2 rounded-full overflow-hidden border border-rose-950">
                  <div
                    className="bg-gradient-to-r from-red-700 via-rose-600 to-rose-400 h-full transition-all duration-300"
                    style={{
                      width: `${Math.max(
                        0,
                        Math.min(100, ((stats.hp ?? 100) / (stats.maxHp ?? 100)) * 100)
                      )}%`,
                    }}
                  />
                </div>
                <span className="font-mono font-bold text-rose-100">{stats.hp ?? 100}</span>
              </div>
              <div className="flex items-center gap-1.5 px-1.5 py-0.5 bg-zinc-950/90 border border-zinc-800 rounded shrink-0 font-mono tabular-nums">
                <span className="text-sky-300">สติ {stats.sanity}</span>
                <span className="text-zinc-700">·</span>
                <span className="text-purple-300">👁️{insightVal}</span>
                {!hunter4thWallLocked && (
                  <>
                    <span className="text-zinc-700">·</span>
                    <span className="text-amber-300 font-bold">AP {stats.ap}</span>
                    <span className="text-zinc-700">·</span>
                    <span className="text-rose-200" title="Blood Echoes">🩸{stats.bloodEchoes ?? 0}</span>
                  </>
                )}
              </div>
            </div>

            {/* Right: Primary Time Action + Hamburger Toggle */}
            <div className="flex items-center gap-1 shrink-0">
              {hunter4thWallLocked ? (
                <button
                  type="button"
                  onClick={() => triggerImpactFX('blood_flash', true)}
                  className="min-h-[38px] px-2 py-1 bg-rose-950 border border-rose-500 text-rose-200 rounded text-[10px] font-mono animate-pulse"
                >
                  🔒 อยู่กับข้า
                </button>
              ) : stats.ap === 0 ? (
                <button
                  type="button"
                  onClick={handleSleepAndAdvanceDay}
                  disabled={isPhaseControlLocked}
                  className={`min-h-[38px] px-2 py-1 rounded text-[11px] font-bold flex items-center gap-1 ${
                    isPhaseControlLocked
                      ? 'bg-zinc-900 border border-zinc-800 text-zinc-500 cursor-not-allowed opacity-60'
                      : 'bg-rose-900 hover:bg-rose-800 text-white shadow-[0_0_10px_rgba(225,29,72,0.55)] animate-pulse cursor-pointer'
                  }`}
                >
                  <Moon className="w-3.5 h-3.5 shrink-0" />
                  <span>หลับ</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleManualSkipPhase}
                  disabled={isPhaseControlLocked}
                  className={`min-h-[38px] px-2 py-1 border rounded text-[11px] flex items-center gap-1 ${
                    isPhaseControlLocked
                      ? 'bg-zinc-900 border-zinc-800 text-zinc-500 cursor-not-allowed opacity-60'
                      : 'bg-amber-950/70 hover:bg-amber-900 border-amber-800 text-amber-200 cursor-pointer'
                  }`}
                  title={
                    isChoirStandingAtCell
                      ? 'ผู้ส่งสารแห่ง The Choir กำลังยืนเฝ้าหน้าซี่กรง — กรุณาทำรายการให้เสร็จสิ้นก่อน'
                      : isPhaseControlLocked
                      ? 'กรุณาอ่านบทสนทนาปัจจุบันให้จบก่อนเปลี่ยนช่วงเวลา'
                      : 'ข้ามช่วงเวลาถัดไป (ก้าวข้ามตามระดับ AP)'
                  }
                >
                  <Clock className="w-3.5 h-3.5 shrink-0" />
                  <span>ข้ามช่วงเวลา</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  audioManager.playClick();
                  setMobileMenuOpen((prev) => !prev);
                }}
                aria-label={mobileMenuOpen ? 'ปิดเมนูหลัก' : 'เปิดเมนูคำสั่ง'}
                aria-expanded={mobileMenuOpen}
                className={`min-h-[40px] min-w-[40px] flex items-center justify-center rounded border transition cursor-pointer ${
                  mobileMenuOpen
                    ? 'bg-rose-950/90 border-rose-500 text-rose-100'
                    : 'bg-zinc-900 border-zinc-700 text-zinc-200 hover:border-rose-600'
                }`}
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Mobile Hamburger Drawer Overlay */}
          {mobileMenuOpen && (
            <>
              <div
                onClick={() => setMobileMenuOpen(false)}
                className="fixed inset-0 z-20 bg-black/55 backdrop-blur-[1px] md:hidden pointer-events-auto"
              />
              <div className="pointer-events-auto relative z-30 w-full bg-[#0d0d11]/98 border-b border-rose-900/60 px-3 py-3 shadow-2xl md:hidden animate-fadeIn max-h-[72dvh] overflow-y-auto">
                {hunter4thWallLocked ? (
                  <div className="grid grid-cols-1 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        triggerImpactFX('blood_flash', true);
                      }}
                      className="min-h-[44px] px-3 py-2 bg-rose-950 border border-rose-500 text-rose-200 rounded-lg text-xs font-mono flex items-center justify-center gap-2 animate-pulse"
                    >
                      <Lock className="w-4 h-4 shrink-0" />
                      <span>อยู่กับข้าตรงนี้... ตลอดไป</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400 px-1">
                      <span>⏳ ช่วงเวลา: {stats.timePhase} (AP {stats.ap}/10)</span>
                      {stats.playerName && (
                        <span className="text-rose-300 truncate max-w-[45%]">
                          นาม: {stats.playerName}
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        disabled={isChoirStandingAtCell}
                        onClick={() => {
                          setMobileMenuOpen(false);
                          audioManager.playClick();
                          if (isChoirStandingAtCell) {
                            showToast(
                              'ผู้ส่งสารแห่ง The Choir กำลังยืนเฝ้าหน้าซี่กรง — กรุณาทำรายการให้เสร็จสิ้นก่อน',
                              '🔒'
                            );
                            return;
                          }
                          if (!isGardenUnlocked(stats.day)) {
                            showToast(EARLY_GAME_LOCK_MESSAGES.garden, '🔒');
                            return;
                          }
                          setShowGarden(true);
                        }}
                        className={`min-h-[44px] flex items-center gap-2 px-3 py-2 border rounded-lg text-xs font-semibold ${
                          isChoirStandingAtCell
                            ? 'bg-zinc-950 border-zinc-900 text-zinc-600 cursor-not-allowed opacity-60'
                            : isGardenUnlocked(stats.day)
                            ? 'bg-emerald-950/60 hover:bg-emerald-900 border-emerald-800 text-emerald-200 cursor-pointer'
                            : 'bg-zinc-950/80 border-zinc-800 text-zinc-500 cursor-pointer'
                        }`}
                      >
                        {isGardenUnlocked(stats.day) && !isChoirStandingAtCell ? (
                          <Sprout className="w-4 h-4 text-emerald-400 shrink-0" />
                        ) : (
                          <Lock className="w-4 h-4 text-zinc-500 shrink-0" />
                        )}
                        <span>
                          {isGardenUnlocked(stats.day) ? 'แปลงปลูกผัก' : 'สวนสมุนไพร (วันที่ 3)'}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setMobileMenuOpen(false);
                          audioManager.playClick();
                          setShowRelationships(true);
                        }}
                        className="min-h-[44px] flex items-center gap-2 px-3 py-2 bg-rose-950/70 hover:bg-rose-900/80 border border-rose-800/80 rounded-lg text-rose-200 text-xs font-semibold cursor-pointer"
                      >
                        <Heart className="w-4 h-4 text-rose-400 shrink-0" />
                        <span>ความสัมพันธ์</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setMobileMenuOpen(false);
                          audioManager.playClick();
                          setShowFlowchart(true);
                        }}
                        className="min-h-[44px] flex items-center gap-2 px-3 py-2 bg-sky-950/60 hover:bg-sky-900/80 border border-sky-800/80 rounded-lg text-sky-200 text-xs font-semibold cursor-pointer"
                      >
                        <GitBranch className="w-4 h-4 text-sky-300 shrink-0" />
                        <span>ผังเนื้อเรื่อง</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setMobileMenuOpen(false);
                          audioManager.playClick();
                          setShowInventory(true);
                        }}
                        className="min-h-[44px] flex items-center gap-2 px-3 py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 rounded-lg text-zinc-200 text-xs font-semibold cursor-pointer"
                      >
                        <Package className="w-4 h-4 text-amber-500 shrink-0" />
                        <span>คลัง</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setMobileMenuOpen(false);
                          audioManager.playClick();
                          setShowGallery(true);
                        }}
                        className="min-h-[44px] flex items-center gap-2 px-3 py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 rounded-lg text-zinc-200 text-xs font-semibold cursor-pointer"
                      >
                        <ImageIcon className="w-4 h-4 text-rose-400 shrink-0" />
                        <span>แกลเลอรี</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setMobileMenuOpen(false);
                          const nextMuted = audioManager.toggleMute();
                          setIsMuted(nextMuted);
                          if (nextMuted) {
                            triggerRealtimeSensorRef.current('mute_audio');
                          }
                        }}
                        className={`min-h-[44px] flex items-center gap-2 px-3 py-2 border rounded-lg text-xs font-semibold cursor-pointer ${
                          isMuted
                            ? 'bg-zinc-900 border-zinc-700 text-zinc-300'
                            : 'bg-rose-950/70 border-rose-700 text-rose-200'
                        }`}
                      >
                        {isMuted ? (
                          <VolumeX className="w-4 h-4 shrink-0" />
                        ) : (
                          <Volume2 className="w-4 h-4 shrink-0" />
                        )}
                        <span>เสียง: {isMuted ? 'ปิด' : 'เปิด'}</span>
                      </button>

                      <div
                        className={`col-span-2 flex items-center justify-between gap-2.5 px-3 py-2 rounded-lg border bg-[#120b0f]/95 border-amber-800/60 ${
                          isMuted ? 'opacity-60' : 'opacity-100'
                        }`}
                      >
                        <span className="text-[11px] font-mono text-amber-300 shrink-0">
                          🎵 ระดับเสียง BGM
                        </span>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          step={1}
                          value={bgmVolume}
                          aria-label="ระดับเสียงเพลงประกอบ BGM"
                          onChange={(e) => {
                            const nextVol = audioManager.setBgmVolumePercent(Number(e.target.value));
                            setBgmVolume(nextVol);
                          }}
                          className="flex-1 h-1.5 rounded-lg appearance-none cursor-pointer bg-gradient-to-r from-[#881337] via-rose-800 to-amber-500/80 accent-amber-400"
                        />
                        <span className="text-[11px] font-mono text-amber-200 w-9 text-right tabular-nums shrink-0">
                          {bgmVolume}%
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setMobileMenuOpen(false);
                          audioManager.playClick();
                          const saved = quickSaveGame(stats, endings, currentLocation, activeCompanion);
                          audioManager.playSuccessChime();
                          showToast(
                            `Quick Save เรียบร้อย (วันที่ ${saved.stats.day} · ${saved.stats.timePhase})`,
                            '⚡'
                          );
                        }}
                        className="min-h-[44px] flex items-center gap-2 px-3 py-2 bg-amber-950/60 hover:bg-amber-900/80 border border-amber-700/80 rounded-lg text-amber-200 text-xs font-mono cursor-pointer"
                      >
                        <Zap className="w-4 h-4 text-amber-400 shrink-0" />
                        <span>Quick Save</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setMobileMenuOpen(false);
                          audioManager.playClick();
                          const loaded = quickLoadGame();
                          if (!loaded) {
                            showToast('ยังไม่มีข้อมูล Quick Save ที่บันทึกไว้', '⚠️');
                            return;
                          }
                          markSaveJustLoaded();
                          playerActedAfterLoadRef.current = false;
                          ending30FiredRef.current = false;
                          autoTriggeredChoirDayRef.current = null;
                          prevMaxAwareRef.current = Math.max(
                            loaded.stats.hunterAwareness ?? 0,
                            loaded.stats.crowAwareness ?? 0
                          );
                          prevInsightRef.current = loaded.stats.insight ?? 0;
                          setStats(loaded.stats);
                          setCurrentLocation(loaded.location);
                          setActiveCompanion(loaded.activeCompanion);
                          setCrowPoseOverride(undefined);
                          setIsEscortedOutside(
                            !isHomeBaseLoc(loaded.location) &&
                              loaded.activeCompanion === 'hunter' &&
                              Boolean(loaded.stats.isHunterPresent)
                          );
                          setFourthWallDirectGaze(false);
                          isSceneReadingRef.current = false;
                          viewModeRef.current = 'HUB';
                          hasChoicesRef.current = false;
                          pendingEventQueueRef.current = [];
                          pendingHunterPresenceRollPhaseRef.current = null;
                          setViewMode('HUB');
                          audioManager.playSuccessChime();
                          showToast(
                            `Quick Load สำเร็จ: วันที่ ${loaded.stats.day} (${loaded.stats.timePhase})`,
                            '↺'
                          );
                          window.setTimeout(() => {
                            enqueueOrRunEvent(() =>
                              tryTriggerPostEndingLoadAnomaly(loaded.stats, loaded.activeCompanion)
                            );
                          }, 120);
                        }}
                        className="min-h-[44px] flex items-center gap-2 px-3 py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 rounded-lg text-zinc-200 text-xs font-mono cursor-pointer"
                      >
                        <RotateCcw className="w-4 h-4 text-amber-300 shrink-0" />
                        <span>Quick Load</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setMobileMenuOpen(false);
                          audioManager.playClick();
                          setShowSaveModal(true);
                        }}
                        className="min-h-[44px] flex items-center gap-2 px-3 py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 rounded-lg text-amber-300 text-xs font-semibold cursor-pointer"
                      >
                        <Save className="w-4 h-4 text-amber-400 shrink-0" />
                        <span>เซฟ / โหลด</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setMobileMenuOpen(false);
                          audioManager.playClick();
                          setHideUiMode(true);
                        }}
                        className="min-h-[44px] flex items-center gap-2 px-3 py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 rounded-lg text-sky-200 text-xs font-semibold cursor-pointer"
                      >
                        <EyeOff className="w-4 h-4 text-sky-300 shrink-0" />
                        <span>ซ่อน UI ชมภาพ</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setMobileMenuOpen(false);
                          handleAttemptReturnToTitle();
                        }}
                        className={`col-span-2 min-h-[44px] flex items-center justify-center gap-2 px-3 py-2 bg-zinc-900 hover:bg-rose-950/70 border rounded-lg text-xs font-semibold cursor-pointer ${
                          ((activeCompanion === 'hunter' &&
                            stats.isHunterPresent &&
                            ((stats.hunterAwareness ?? 0) >= 70 || stats.obsession >= 85)) ||
                            (activeCompanion === 'crow' &&
                              ((stats.crowAwareness ?? 0) >= 70 || (stats.crowObsession ?? 0) >= 85)) ||
                            (fourthWallStage >= 2 &&
                              activeCompanion === 'hunter' &&
                              !exitAttemptIntercepted))
                            ? 'text-rose-300 border-rose-700/90 animate-pulse'
                            : 'text-zinc-200 border-zinc-700'
                        }`}
                      >
                        <Home className="w-4 h-4 text-rose-400 shrink-0" />
                        <span>กลับหน้าหลัก (Title Screen)</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}

          {/* Desktop Full Top HUD Bar (> 768px) */}
          <div
            className={`pointer-events-auto relative z-20 w-full border-b px-4 py-2 hidden md:flex flex-wrap items-center justify-between gap-2 text-xs font-semibold shadow-lg shrink-0 ${
              hunter4thWallLocked
                ? 'bg-rose-950/95 border-rose-600'
                : 'bg-[#0e0e11]/95 border-zinc-800'
            }`}
          >
            {/* Date & Blood Moon Badge */}
            <div className="flex items-center flex-wrap gap-2">
              <div className="px-2.5 py-1 bg-zinc-900 border border-zinc-800 rounded font-mono text-rose-400 text-xs">
                {hunter4thWallLocked ? '🔒 อยู่กับข้าตรงนี้... ตลอดไป' : `📅 วันที่ ${stats.day}/${stats.maxDays}`}
              </div>
              {stats.isBloodMoon && !hunter4thWallLocked && (
                <span className="px-2 py-1 bg-rose-950 text-rose-300 border border-rose-800 rounded text-xs animate-pulse font-mono">
                  🩸 จันทร์เลือด
                </span>
              )}
            </div>

            {/* Player Vitals Only: Large Red HP Bar + Sanity Bar + Time/AP */}
            <div className="flex items-center flex-wrap gap-3 text-xs tabular-nums">
              {/* Large Clear Red HP Bar */}
              <div className="flex items-center space-x-2 px-2.5 py-1 bg-zinc-950/90 border border-rose-800/90 rounded-md shadow-[0_0_12px_rgba(225,29,72,0.18)]">
                <span className="text-rose-400 font-bold tracking-wide text-xs">HP</span>
                <div className="w-32 bg-zinc-900 h-3 rounded-full overflow-hidden border border-rose-950">
                  <div
                    className="bg-gradient-to-r from-red-700 via-rose-600 to-rose-400 h-full transition-all duration-300"
                    style={{
                      width: `${Math.max(
                        0,
                        Math.min(100, ((stats.hp ?? 100) / (stats.maxHp ?? 100)) * 100)
                      )}%`,
                    }}
                  />
                </div>
                <span className="font-mono text-sm font-bold text-rose-100 tabular-nums">
                  {stats.hp ?? 100}/{stats.maxHp ?? 100}
                </span>
              </div>

              {/* Player Sanity paired with Cosmic Insight & Time/AP */}
              <div className="flex items-center flex-wrap gap-2 px-2.5 py-1 bg-zinc-950/90 border border-zinc-800 rounded-md">
                <div className="flex items-center space-x-1.5">
                  <span className="text-sky-300 font-semibold">สติ</span>
                  <div className="w-16 bg-zinc-900 h-2.5 rounded-full overflow-hidden border border-zinc-700">
                    <div
                      className="bg-gradient-to-r from-sky-600 to-sky-400 h-full transition-all duration-300"
                      style={{ width: `${stats.sanity}%` }}
                    />
                  </div>
                  <span className="font-mono font-bold text-sky-200">{stats.sanity}</span>
                </div>

                <span className="text-zinc-700">|</span>

                <div
                  className="flex items-center space-x-1.5"
                  title={`Insight (การหยั่งรู้) ${insightVal}/100${insightVal >= 60 ? ' · เกิดภาพหลอนและเสียงกระซิบ!' : ''}${greatOneClueCount > 0 ? ` · เบาะแส Great Ones ${greatOneClueCount}/${GREAT_ONE_CLUES.length}` : ''}`}
                >
                  <Eye
                    className={`w-3.5 h-3.5 shrink-0 ${
                      insightVal >= 60
                        ? 'text-purple-300 animate-pulse drop-shadow-[0_0_6px_rgba(192,132,252,0.8)]'
                        : 'text-purple-400/80'
                    }`}
                  />
                  <span
                    className={`font-semibold ${
                      insightVal >= 60 ? 'text-purple-200 fx-hallucination-text' : 'text-purple-300'
                    }`}
                  >
                    Insight
                  </span>
                  <div
                    className={`w-16 bg-zinc-900 h-2.5 rounded-full overflow-hidden border ${
                      insightVal >= 60 ? 'border-purple-500/90 shadow-[0_0_8px_rgba(168,85,247,0.45)]' : 'border-purple-950'
                    }`}
                  >
                    <div
                      className={`h-full transition-all duration-300 ${
                        insightVal >= 80
                          ? 'bg-gradient-to-r from-fuchsia-600 via-purple-400 to-indigo-300'
                          : insightVal >= 60
                          ? 'bg-gradient-to-r from-purple-600 to-fuchsia-400'
                          : 'bg-gradient-to-r from-purple-900 to-purple-500'
                      }`}
                      style={{ width: `${insightVal}%` }}
                    />
                  </div>
                  <span className="font-mono font-bold text-purple-200">{insightVal}</span>
                  {greatOneClueCount > 0 && (
                    <span className="text-[10px] font-mono text-purple-300/90">
                      ({greatOneClueCount}/{GREAT_ONE_CLUES.length})
                    </span>
                  )}
                </div>

                {isChoirRouteUnlocked(stats) && (() => {
                  const choirSummary = getChoirStatusSummary(stats);
                  return (
                    <>
                      <span className="text-zinc-700">|</span>
                      <div
                        className={`flex items-center space-x-1 text-[11px] font-serif ${
                          choirSummary.isNearControl
                            ? 'text-rose-300 font-semibold'
                            : 'text-slate-300'
                        }`}
                      >
                        <Eye className="w-3 h-3 shrink-0 opacity-80" />
                        <span>
                          Choir: ระยะ{choirSummary.stageName} · {choirSummary.tendencyLabel}
                        </span>
                      </div>
                    </>
                  );
                })()}

                {!hunter4thWallLocked && (
                  <>
                    <span className="text-zinc-700">|</span>
                    <div className="flex items-center space-x-1.5 font-mono text-amber-300 tabular-nums">
                      <span>⏳ {stats.timePhase}</span>
                      <span className="px-1.5 py-0.5 bg-amber-950/70 border border-amber-800/80 rounded text-[11px] font-bold text-amber-200">
                        AP {stats.ap}/10
                      </span>
                      <span className="text-zinc-700">·</span>
                      <span
                        className="text-rose-200 font-semibold flex items-center gap-1"
                        title="Blood Echoes (สกุลเงินสำหรับแลกเปลี่ยนเวชภัณฑ์ที่โบสถ์โอเดียนและคลินิกไอโอเซฟกา)"
                      >
                        <Coins className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                        <span>{stats.bloodEchoes ?? 0}</span>
                      </span>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Action Controls (Hijacked to "อยู่กับข้าตรงนี้... ตลอดไป" during Ending #21 Lock) */}
            {hunter4thWallLocked ? (
              <div className="flex items-center flex-wrap gap-1.5">
                {['อยู่กับข้าตรงนี้... ตลอดไป', 'อยู่กับข้าตรงนี้... ตลอดไป', 'อยู่กับข้าตรงนี้... ตลอดไป'].map(
                  (lbl, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        triggerImpactFX('blood_flash', true);
                      }}
                      className="min-h-[32px] px-2.5 py-1 bg-rose-950 border border-rose-500 text-rose-200 rounded text-[11px] font-mono animate-pulse cursor-not-allowed flex items-center space-x-1"
                    >
                      <Lock className="w-3 h-3 shrink-0" />
                      <span>{lbl}</span>
                    </button>
                  )
                )}
              </div>
            ) : (
              <div className="flex items-center flex-wrap gap-1.5">
                {stats.ap === 0 ? (
                  <button
                    onClick={handleSleepAndAdvanceDay}
                    disabled={isPhaseControlLocked}
                    className={`min-h-[36px] flex items-center space-x-1 px-3 py-1 rounded text-xs font-bold transition ${
                      isPhaseControlLocked
                        ? 'bg-zinc-900 border border-zinc-800 text-zinc-500 cursor-not-allowed opacity-60'
                        : 'bg-rose-900 hover:bg-rose-800 text-white shadow-[0_0_12px_rgba(225,29,72,0.6)] animate-pulse cursor-pointer'
                    }`}
                  >
                    <Moon className="w-3.5 h-3.5" />
                    <span>หลับตาพักผ่อนข้ามคืน</span>
                  </button>
                ) : (
                  <button
                    onClick={handleManualSkipPhase}
                    disabled={isPhaseControlLocked}
                    className={`min-h-[36px] flex items-center space-x-1 px-2.5 py-1 border rounded text-xs transition ${
                      isPhaseControlLocked
                        ? 'bg-zinc-900 border-zinc-800 text-zinc-500 cursor-not-allowed opacity-60'
                        : 'bg-amber-950/60 hover:bg-amber-900 border-amber-800 text-amber-200 cursor-pointer'
                    }`}
                    title={
                      isChoirStandingAtCell
                        ? 'ผู้ส่งสารแห่ง The Choir กำลังยืนเฝ้าหน้าซี่กรง — กรุณาทำรายการให้เสร็จสิ้นก่อน'
                        : isPhaseControlLocked
                        ? 'กรุณาอ่านบทสนทนาปัจจุบันให้จบก่อนเปลี่ยนช่วงเวลา'
                        : 'ข้ามช่วงเวลาถัดไป (ก้าวข้ามตามระดับ AP)'
                    }
                  >
                    <Clock className="w-3.5 h-3.5" />
                    <span>ข้ามช่วงเวลา</span>
                  </button>
                )}

                <button
                  onClick={() => {
                    audioManager.playClick();
                    const saved = quickSaveGame(stats, endings, currentLocation, activeCompanion);
                    audioManager.playSuccessChime();
                    showToast(
                      `Quick Save เรียบร้อย (วันที่ ${saved.stats.day} · ${saved.stats.timePhase})`,
                      '⚡'
                    );
                  }}
                  className="min-h-[36px] flex items-center space-x-1 px-2 py-1 bg-amber-950/60 hover:bg-amber-900/80 border border-amber-700/80 rounded text-amber-200 text-xs font-mono transition cursor-pointer"
                  title="บันทึกด่วนทันที (Quick Save)"
                >
                  <Zap className="w-3.5 h-3.5 text-amber-400" />
                  <span>Quick Save</span>
                </button>

                <button
                  onClick={() => {
                    audioManager.playClick();
                    const loaded = quickLoadGame();
                    if (!loaded) {
                      showToast('ยังไม่มีข้อมูล Quick Save ที่บันทึกไว้', '⚠️');
                      return;
                    }
                    markSaveJustLoaded();
                    playerActedAfterLoadRef.current = false;
                    ending30FiredRef.current = false;
                    autoTriggeredChoirDayRef.current = null;
                    prevMaxAwareRef.current = Math.max(
                      loaded.stats.hunterAwareness ?? 0,
                      loaded.stats.crowAwareness ?? 0
                    );
                    prevInsightRef.current = loaded.stats.insight ?? 0;
                    setStats(loaded.stats);
                    setCurrentLocation(loaded.location);
                    setActiveCompanion(loaded.activeCompanion);
                    setCrowPoseOverride(undefined);
                    setIsEscortedOutside(
                      !isHomeBaseLoc(loaded.location) &&
                        loaded.activeCompanion === 'hunter' &&
                        Boolean(loaded.stats.isHunterPresent)
                    );
                    setFourthWallDirectGaze(false);
                    isSceneReadingRef.current = false;
                    viewModeRef.current = 'HUB';
                    hasChoicesRef.current = false;
                    pendingEventQueueRef.current = [];
                    pendingHunterPresenceRollPhaseRef.current = null;
                    setViewMode('HUB');
                    audioManager.playSuccessChime();
                    showToast(
                      `Quick Load สำเร็จ: วันที่ ${loaded.stats.day} (${loaded.stats.timePhase})`,
                      '↺'
                    );
                    window.setTimeout(() => {
                      enqueueOrRunEvent(() =>
                        tryTriggerPostEndingLoadAnomaly(loaded.stats, loaded.activeCompanion)
                      );
                    }, 120);
                  }}
                  className="min-h-[36px] flex items-center space-x-1 px-2 py-1 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 hover:border-amber-600 rounded text-zinc-200 text-xs font-mono transition cursor-pointer"
                  title="โหลดจุดที่บันทึกด่วนล่าสุด (Quick Load)"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-amber-300" />
                  <span>Quick Load</span>
                </button>

                <button
                  onClick={() => {
                    audioManager.playClick();
                    setShowSaveModal(true);
                  }}
                  className="min-h-[36px] flex items-center space-x-1 px-2.5 py-1 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 hover:border-amber-700 rounded text-amber-300 text-xs font-mono transition cursor-pointer"
                  title="บันทึกและโหลดเกม 6 ช่อง (Multi-Slot Save / Load)"
                >
                  <Save className="w-3.5 h-3.5 text-amber-400" />
                  <span>เซฟ / โหลด</span>
                </button>

                <button
                  disabled={isChoirStandingAtCell}
                  onClick={() => {
                    audioManager.playClick();
                    if (isChoirStandingAtCell) {
                      showToast(
                        'ผู้ส่งสารแห่ง The Choir กำลังยืนเฝ้าหน้าซี่กรง — กรุณาทำรายการให้เสร็จสิ้นก่อน',
                        '🔒'
                      );
                      return;
                    }
                    if (!isGardenUnlocked(stats.day)) {
                      showToast(EARLY_GAME_LOCK_MESSAGES.garden, '🔒');
                      return;
                    }
                    setShowGarden(true);
                  }}
                  title={
                    isChoirStandingAtCell
                      ? 'ผู้ส่งสารแห่ง The Choir กำลังยืนเฝ้าหน้าซี่กรง — กรุณาทำรายการให้เสร็จสิ้นก่อน'
                      : isGardenUnlocked(stats.day)
                      ? 'แปลงสมุนไพรริมกำแพง'
                      : EARLY_GAME_LOCK_MESSAGES.garden
                  }
                  className={`min-h-[36px] flex items-center space-x-1 px-2.5 py-1 border rounded text-xs transition ${
                    isChoirStandingAtCell
                      ? 'bg-zinc-950 border-zinc-900 text-zinc-600 cursor-not-allowed opacity-60'
                      : isGardenUnlocked(stats.day)
                      ? 'bg-emerald-950/60 hover:bg-emerald-900 border-emerald-800 text-emerald-300 cursor-pointer'
                      : 'bg-zinc-950/80 border-zinc-800 text-zinc-500 hover:border-zinc-700 cursor-pointer'
                  }`}
                >
                  {isGardenUnlocked(stats.day) && !isChoirStandingAtCell ? (
                    <Sprout className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Lock className="w-3.5 h-3.5 text-zinc-500" />
                  )}
                  <span>
                    {isGardenUnlocked(stats.day) ? 'แปลงดอกไม้' : 'สวนสมุนไพร (วันที่ 3)'}
                  </span>
                </button>

                <button
                  onClick={() => {
                    audioManager.playClick();
                    setShowRelationships(true);
                  }}
                  className="min-h-[36px] flex items-center space-x-1 px-2.5 py-1 bg-rose-950/70 hover:bg-rose-900/80 border border-rose-800/80 rounded text-rose-200 text-xs transition cursor-pointer"
                  title="ดูค่าสถานะและความสัมพันธ์ของ Male Hunter & Bloody Crow"
                >
                  <Heart className="w-3.5 h-3.5 text-rose-400" />
                  <span>ความสัมพันธ์ (Status)</span>
                </button>

                <button
                  onClick={() => {
                    audioManager.playClick();
                    setShowFlowchart(true);
                  }}
                  className="min-h-[36px] flex items-center space-x-1 px-2.5 py-1 bg-sky-950/60 hover:bg-sky-900/80 border border-sky-800/80 rounded text-sky-200 text-xs transition cursor-pointer"
                  title="ผังเนื้อเรื่อง 30 วัน & เส้นทางสู่ฉากจบทั้ง 30 แบบ"
                >
                  <GitBranch className="w-3.5 h-3.5 text-sky-300" />
                  <span>ผังเนื้อเรื่อง</span>
                </button>

                <button
                  onClick={() => {
                    audioManager.playClick();
                    setShowInventory(true);
                  }}
                  className="min-h-[36px] flex items-center space-x-1 px-2.5 py-1 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded text-zinc-200 text-xs transition cursor-pointer"
                >
                  <Package className="w-3.5 h-3.5 text-amber-500" />
                  <span>คลัง</span>
                </button>

                <button
                  onClick={() => {
                    audioManager.playClick();
                    setShowGallery(true);
                  }}
                  className="min-h-[36px] p-1.5 text-zinc-300 hover:text-white bg-zinc-900 border border-zinc-800 rounded transition cursor-pointer"
                  title="หอศิลป์ CG"
                >
                  <ImageIcon className="w-4 h-4" />
                </button>

                <button
                  onClick={() => {
                    audioManager.playClick();
                    setHideUiMode(true);
                  }}
                  className="min-h-[36px] flex items-center space-x-1 px-2 py-1 text-zinc-200 hover:text-white bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 rounded text-xs transition cursor-pointer"
                  title="ซ่อนหน้าต่างทั้งหมดเพื่อชมภาพตัวละครและฉาก 16-bit เต็มจอ"
                >
                  <EyeOff className="w-3.5 h-3.5 text-sky-300" />
                  <span className="hidden lg:inline">ซ่อน UI</span>
                </button>

                <div className="flex items-center gap-1.5">
                  <div
                    className={`flex items-center gap-1.5 px-2 py-1 rounded border bg-[#120b0f]/95 border-amber-800/60 shadow-inner transition ${
                      isMuted ? 'opacity-55' : 'opacity-100'
                    }`}
                    title={`ระดับเสียงเพลงประกอบ (BGM): ${bgmVolume}%`}
                  >
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={1}
                      value={bgmVolume}
                      aria-label="ระดับเสียงเพลงประกอบ BGM"
                      onChange={(e) => {
                        const nextVol = audioManager.setBgmVolumePercent(Number(e.target.value));
                        setBgmVolume(nextVol);
                      }}
                      className="w-16 lg:w-20 h-1.5 rounded-lg appearance-none cursor-pointer bg-gradient-to-r from-[#881337] via-rose-800 to-amber-500/80 accent-amber-400"
                    />
                    <span className="text-[10px] font-mono text-amber-300 w-7 text-right tabular-nums">
                      {bgmVolume}%
                    </span>
                  </div>

                  <button
                    onClick={() => {
                      const nextMuted = audioManager.toggleMute();
                      setIsMuted(nextMuted);
                      if (nextMuted) {
                        triggerRealtimeSensorRef.current('mute_audio');
                      }
                    }}
                    className={`min-h-[36px] flex items-center space-x-1 px-2 py-1 border rounded text-xs font-mono transition cursor-pointer ${
                      isMuted
                        ? 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                        : 'bg-rose-950/70 border-rose-700 text-rose-200 hover:bg-rose-900/80'
                    }`}
                    title="เปิด / ปิดเสียงเพลงธีม Dark Gothic Waltz & Dark Yandere Obsession และเอฟเฟกต์"
                  >
                    {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                    <span className="hidden xl:inline">{isMuted ? 'ปิดเสียง' : 'เปิดเสียง'}</span>
                  </button>
                </div>

                <button
                  onClick={handleAttemptReturnToTitle}
                  className={`min-h-[36px] p-1.5 bg-zinc-900 border rounded transition cursor-pointer ${
                    ((activeCompanion === 'hunter' &&
                      stats.isHunterPresent &&
                      ((stats.hunterAwareness ?? 0) >= 70 || stats.obsession >= 85)) ||
                      (activeCompanion === 'crow' &&
                        ((stats.crowAwareness ?? 0) >= 70 || (stats.crowObsession ?? 0) >= 85)) ||
                      (fourthWallStage >= 2 &&
                        activeCompanion === 'hunter' &&
                        !exitAttemptIntercepted))
                      ? 'text-rose-400 border-rose-700/90 hover:border-rose-500 animate-pulse'
                      : 'text-zinc-300 hover:text-rose-400 border-zinc-800'
                  }`}
                  title="กลับหน้าหลัก"
                >
                  <Home className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </>
      )}

      {/* Nearby Presence & Rescue Chance HUD Strip — Locked neatly beneath Top HUD Bar so it NEVER clips or overlaps */}
      {!hideUiMode &&
        !isSleeping &&
        !hunter4thWallLocked &&
        !activeEpilogue &&
        !isHomeBaseLoc(currentLocation) && (() => {
          const patrols = getLocationNearbyPresence(currentLocation, stats);
          if (patrols.length === 0) return null;
          return (
            <div className="relative z-[19] w-full flex justify-end px-2.5 sm:px-5 pt-2 sm:pt-2.5 pointer-events-none shrink-0">
              <div className="max-w-[94vw] sm:max-w-lg bg-[#09090d]/92 backdrop-blur-md border border-zinc-700/90 rounded-lg px-3.5 py-2 sm:px-4 sm:py-2 text-xs font-mono text-zinc-200 shadow-[0_8px_24px_rgba(0,0,0,0.85)]">
                <div className="flex items-center gap-1.5 text-amber-300 font-semibold text-[11px] sm:text-xs">
                  <Eye className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span>ร่องรอยผู้ที่อยู่ใกล้เคียง · {LOCATION_LABELS[currentLocation]}</span>
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 leading-snug tabular-nums text-[11px] sm:text-xs">
                  {patrols.map((p, idx) => (
                    <React.Fragment key={p.id}>
                      {idx > 0 && <span className="text-zinc-500">·</span>}
                      <span
                        className={
                          p.status === 'hostile'
                            ? 'text-rose-300 font-bold'
                            : p.status === 'suspicious'
                            ? 'text-amber-300 font-semibold'
                            : p.rescueChance > 0
                            ? 'text-emerald-300 font-semibold'
                            : 'text-zinc-300'
                        }
                      >
                        {p.name}: {p.note}
                      </span>
                    </React.Fragment>
                  ))}
                </div>
              </div>
            </div>
          );
        })()}
      </div>

      {/* Character Stage Area: Proportional Flex Stage on Mobile, Full-Bleed Towering VN Stage on Desktop */}
      <div className="relative flex-1 min-h-[20dvh] w-full md:min-h-0 md:flex-none md:absolute md:inset-x-0 md:top-10 md:bottom-0 z-10 flex items-end justify-center pointer-events-none overflow-hidden">
        {(() => {
          const activeGreatOne =
            viewMode === 'RESULT_READING' &&
            !isHomeBaseLoc(currentLocation)
              ? detectGreatOneFromSpeakerOrText(
                  readingContent.speaker,
                  readingContent.text
                )
              : null;
          if (!activeGreatOne) return null;
          const asset = GREAT_ONE_ASSETS[activeGreatOne];
          return (
            <div className="absolute inset-0 z-20 flex items-start justify-center pt-2 md:pt-14 pb-2 md:pb-52 pointer-events-none select-none animate-fadeIn">
              <div className="relative flex items-center justify-center w-full h-full max-w-2xl px-4">
                <div
                  className={`absolute w-[62vw] max-w-[420px] h-[62vw] max-h-[420px] rounded-full blur-3xl opacity-55 ${asset.auraBg}`}
                />
                <img
                  src={asset.src}
                  alt={asset.name}
                  className="relative z-10 w-auto max-w-[86vw] max-h-[92%] md:max-h-[64dvh] object-contain object-top crisp-pixel drop-shadow-[0_0_32px_rgba(0,0,0,0.95)]"
                />
              </div>
            </div>
          );
        })()}
        <PixelSpriteStage
          companion={viewMode === 'HUB' && isChoirStandingAtCell ? 'choir' : activeCompanion}
          hunterPose={currentPose}
          crowPoseOverride={crowPoseOverride}
          eileenPoseOverride={eileenPoseOverride}
          alfredPoseOverride={alfredPoseOverride}
          valtrPoseOverride={valtrPoseOverride}
          annalisePoseOverride={annalisePoseOverride}
          mariaPoseOverride={mariaPoseOverride}
          dwellerPoseOverride={dwellerPoseOverride}
          ariannaPoseOverride={ariannaPoseOverride}
          adellaPoseOverride={adellaPoseOverride}
          iosefkaPoseOverride={iosefkaPoseOverride}
          choirPoseOverride={
            choirPoseOverride ?? (isChoirStandingAtCell ? resolveChoirPose(stats, 'stand') : undefined)
          }
          crowAffinity={stats.crowAffinity}
          crowGuardedness={stats.crowGuardedness}
          hunterObsession={stats.obsession}
          isHunterPresent={(stats.isHunterPresent || isActiveHunterScene) && !isChoirStandingAtCell}
          hideCharacter={
            Boolean(activeSceneCgSrc) ||
            Boolean(activeMonster && activeMonster.pose !== 'fall') ||
            isSleeping ||
            (activeCompanion === 'dweller' && Boolean(stats.dwellerDeceased)) ||
            (viewMode === 'RESULT_READING' &&
              ((!isHomeBaseLoc(currentLocation) &&
                Boolean(
                  detectGreatOneFromSpeakerOrText(
                    readingContent.speaker,
                    readingContent.text
                  )
                )) ||
                readingContent.speaker.includes('เศษกระดาษ') ||
                readingContent.speaker.includes('สาส์นลับ') ||
                readingContent.speaker.includes('บันทึก') ||
                Boolean(readingContent.eventTag?.includes('เศษกระดาษ')) ||
                Boolean(readingContent.eventTag?.includes('สาส์นลับ')) ||
                (readingContent.speaker === 'เสียงกระซิบหลอนในห้วงความคิด' &&
                  activeCompanion === 'hunter'))) ||
            (!isHomeBaseLoc(currentLocation) &&
              currentLocation !== 'oedon_chapel' &&
              activeCompanion === 'hunter' &&
              !isEscortedOutside &&
              !isActiveHunterScene)
          }
          fourthWallStage={fourthWallStage}
          fourthWallDirectGaze={fourthWallDirectGaze}
          speakPulseKey={speakPulseKey}
          slashFx={slashFx}
          location={currentLocation}
          isBloodMoon={stats.isBloodMoon}
          oedonRefugees={
            currentLocation === 'oedon_chapel' &&
            !fourthWallDirectGaze &&
            !hunter4thWallLocked &&
            (activeCompanion === 'dweller' ||
              activeCompanion === 'arianna' ||
              activeCompanion === 'adella' ||
              (activeCompanion === 'hunter' &&
                (!isEscortedOutside ||
                  viewMode === 'HUB' ||
                  readingContent.speaker === 'ผู้บรรยาย · โถงพักใจโบสถ์โอเดียน')))
              ? {
                  showEnsemble: true,
                  dwellerAlive: !stats.dwellerDeceased,
                  adellaPresent:
                    !stats.storyFlags?.adella_eliminated &&
                    !stats.storyFlags?.adella_driven_out,
                  focused:
                    activeCompanion === 'dweller' ||
                    activeCompanion === 'arianna' ||
                    activeCompanion === 'adella'
                      ? activeCompanion
                      : null,
                }
              : undefined
          }
        />
      </div>

      {/* Face Hover / Touch-Hold Sensor Hitbox (>3s poke reaction on Desktop & Mobile/iPad) */}
      {!hideUiMode &&
        !isChoirStandingAtCell &&
        (activeCompanion === 'crow' ||
          (activeCompanion === 'hunter' &&
            stats.isHunterPresent &&
            (isHomeBaseLoc(currentLocation) || isEscortedOutside))) &&
        !(viewMode === 'RESULT_READING' && readingContent.choices && readingContent.choices.length > 0) && (
          <div
            onMouseEnter={() => handleFaceZoneStart(false)}
            onMouseLeave={handleFaceZoneEnd}
            onTouchStart={() => handleFaceZoneStart(true)}
            onTouchEnd={handleFaceZoneEnd}
            onTouchCancel={handleFaceZoneEnd}
            className="fixed top-[10dvh] sm:top-[12dvh] left-1/2 -translate-x-1/2 w-36 sm:w-44 h-36 sm:h-48 z-[15] pointer-events-auto cursor-default select-none"
            aria-hidden="true"
          />
        )}

      {/* Floating Center Dialogue Choices Overlay (Desktop > 768px only; Mobile stacks inline below dialogue) */}
      {hasActiveChoices && (
        <div className="hidden md:flex fixed inset-0 z-30 flex-col items-center justify-center px-4 pb-36 pt-16 pointer-events-none overflow-hidden">
          {renderChoiceButtonList(false)}
        </div>
      )}

      {/* Bottom Interface: Persona 5 Portrait Overlay + Compact Translucent VN Dialogue Box (+ Mobile Stacked Choices) */}
      {!hideUiMode && (() => {
        const portraitSpeaker =
          liveChatCompanion === 'crow'
            ? 'อีกาโลหิตแห่งเคนเฮิร์สต์'
            : liveChatCompanion === 'hunter'
            ? 'นักล่าปริศนา'
            : readingContent.speaker;
        const portraitText =
          liveChatCompanion !== null
            ? [...liveChatMessages].reverse().find((m) => m.role === 'model')?.text || ''
            : readingContent.text;
        const portraitCompanion = liveChatCompanion ?? activeCompanion;
        const portraitStats = isActiveHunterScene
          ? { ...stats, isHunterPresent: true }
          : stats;
        const portraitHidden =
          !(viewMode === 'RESULT_READING' || liveChatCompanion !== null) ||
          Boolean(activeSceneCgSrc) ||
          Boolean(activeMonster && activeMonster.pose !== 'fall') ||
          isSleeping ||
          (activeCompanion === 'dweller' && Boolean(stats.dwellerDeceased)) ||
          (liveChatCompanion === null &&
            !isHomeBaseLoc(currentLocation) &&
            activeCompanion === 'hunter' &&
            !isEscortedOutside &&
            !isActiveHunterScene) ||
          (viewMode === 'RESULT_READING' &&
            readingContent.speaker === 'ผู้บรรยาย · โถงพักใจโบสถ์โอเดียน');

        const portraitMode = getDialoguePortraitLayoutMode({
          speaker: portraitSpeaker,
          text: portraitText,
          companion: portraitCompanion,
          stats: portraitStats,
          hide: portraitHidden,
        });

        return (
        <div className="relative z-20 mt-0 md:mt-auto w-full max-w-5xl mx-auto px-2 sm:px-4 pb-2 sm:pb-3 shrink-0 flex flex-col gap-2 md:block">
          <div className="relative w-full">
            {(viewMode === 'RESULT_READING' || liveChatCompanion !== null) && portraitMode !== 'none' && (
              <div className="pointer-events-none select-none z-30 absolute left-1 sm:left-2 md:left-3 bottom-[calc(100%-3px)]">
                <DialoguePortraitBox
                  speaker={portraitSpeaker}
                  text={portraitText}
                  companion={portraitCompanion}
                  hunterPose={currentPose}
                  crowPoseOverride={crowPoseOverride}
                  eileenPoseOverride={eileenPoseOverride}
                  alfredPoseOverride={alfredPoseOverride}
                  valtrPoseOverride={valtrPoseOverride}
                  annalisePoseOverride={annalisePoseOverride}
                  mariaPoseOverride={mariaPoseOverride}
                  dwellerPoseOverride={dwellerPoseOverride}
                  ariannaPoseOverride={ariannaPoseOverride}
                  adellaPoseOverride={adellaPoseOverride}
                  iosefkaPoseOverride={iosefkaPoseOverride}
                  choirPoseOverride={choirPoseOverride}
                  stats={portraitStats}
                  fourthWallDirectGaze={fourthWallDirectGaze}
                  speakPulseKey={speakPulseKey}
                  hunterEmotionOverride={
                    liveChatCompanion === 'hunter'
                      ? aiHunterEmotionOverride
                      : sceneHunterEmotionOverride
                  }
                  crowEmotionOverride={
                    liveChatCompanion === 'crow'
                      ? aiCrowEmotionOverride
                      : sceneCrowEmotionOverride
                  }
                  alfredEmotionOverride={alfredEmotionOverride}
                  annaliseEmotionOverride={annaliseEmotionOverride}
                  mariaEmotionOverride={mariaEmotionOverride}
                  dwellerEmotionOverride={dwellerEmotionOverride}
                  ariannaEmotionOverride={ariannaEmotionOverride}
                  adellaEmotionOverride={adellaEmotionOverride}
                  iosefkaEmotionOverride={iosefkaEmotionOverride}
                  choirEmotionOverride={choirEmotionOverride}
                  hide={portraitHidden}
                />
              </div>
            )}

            <div
              className={`relative z-20 w-full bg-[#0e0e11]/92 border rounded-lg p-3 md:p-4 shadow-2xl backdrop-blur-md flex flex-col space-y-2 ${
                hasActiveChoices ? 'max-h-[30dvh] md:max-h-[41dvh]' : 'max-h-[38dvh] md:max-h-[41dvh]'
              } landscape:max-h-[48dvh] overflow-y-auto overflow-x-hidden ${
                fourthWallDirectGaze || fourthWallStage >= 3 || liveChatCompanion !== null
                  ? 'border-rose-800/80 md:border-2 shadow-[0_0_28px_rgba(159,18,57,0.35)]'
                  : 'border-zinc-800 md:border-2'
              }`}
            >
              {liveChatCompanion !== null ? (
                /* 0. REAL-TIME AI 4TH WALL LIVE CHAT VIEW */
                <div className="space-y-2.5 animate-fadeIn flex flex-col">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-violet-900/60 pb-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Eye className="w-4 h-4 text-rose-400 animate-pulse shrink-0" />
                    <span className="text-xs uppercase font-mono tracking-wider text-rose-400 font-bold">
                      {liveChatCompanion === 'hunter'
                        ? 'นักล่าปริศนา — เสียงกระซิบในความมืด'
                        : 'อีกาโลหิตแห่งเคนเฮิร์สต์ — เสียงกระซิบในความมืด'}
                    </span>
                    <span className="text-[10px] font-mono text-rose-300/80">
                      (Offline 4th Wall Response · ไม่ใช้โควตา API)
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        audioManager.playClick();
                        setHideUiMode(true);
                      }}
                      className="inline-flex items-center gap-1 px-2 py-1 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 rounded text-[10px] sm:text-[11px] font-mono text-sky-300 transition cursor-pointer"
                      title="ซ่อนหน้าต่าง (Hide UI)"
                    >
                      <EyeOff className="w-3 h-3" />
                      <span className="hidden sm:inline">ซ่อน UI</span>
                    </button>
                    <button
                      type="button"
                      onClick={closeLiveFourthWallChat}
                      className="inline-flex items-center gap-1 px-2.5 py-1 bg-zinc-900 hover:bg-rose-950 border border-zinc-700 hover:border-rose-600 rounded text-[10px] sm:text-[11px] font-mono text-zinc-200 transition cursor-pointer"
                    >
                      <ArrowLeft className="w-3 h-3 text-rose-400" />
                      <span>จบการสนทนา</span>
                    </button>
                  </div>
                </div>

                {/* Live Chat Conversation Stream */}
                <div
                  ref={liveChatScrollRef}
                  className="max-h-[135px] sm:max-h-[160px] overflow-y-auto space-y-2 pr-1"
                >
                  {liveChatMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`rounded-lg px-3 py-2 text-xs sm:text-sm font-serif leading-relaxed ${
                        msg.role === 'user'
                          ? 'ml-auto max-w-[85%] bg-violet-950/60 border border-violet-700/60 text-violet-100'
                          : 'mr-auto max-w-[95%] bg-zinc-950/85 border border-rose-900/50 text-zinc-100'
                      }`}
                    >
                      <span
                        className={`block text-[10px] font-mono mb-0.5 ${
                          msg.role === 'user' ? 'text-violet-300' : 'text-rose-400'
                        }`}
                      >
                        {msg.role === 'user'
                          ? 'คุณ'
                          : liveChatCompanion === 'hunter'
                          ? 'นักล่าปริศนา'
                          : 'อีกาโลหิตแห่งเคนเฮิร์สต์'}
                      </span>
                      <p className="whitespace-pre-line">{msg.text}</p>
                    </div>
                  ))}
                  {liveChatLoading && (
                    <div className="mr-auto max-w-[85%] rounded-lg px-3 py-2 bg-zinc-950/80 border border-rose-900/40 text-xs font-mono text-rose-300/90 animate-pulse">
                      {liveChatCompanion === 'hunter'
                        ? '...เขากำลังเพ่งมองความมืดและเอ่ยคำตอบกลับมา...'
                        : '...อีกาโลหิตกำลังพิเคราะห์กลิ่นอายของถ้อยคำจากความว่างเปล่า...'}
                    </div>
                  )}
                </div>

                {liveChatError && (
                  <div className="px-3 py-1.5 rounded bg-red-950/85 border border-red-600/80 text-xs text-red-200 font-sans">
                    ⚠️ {liveChatError}
                  </div>
                )}

                {/* Live Chat Input Form */}
                <form
                  onSubmit={handleSendLiveFourthWallChat}
                  className="flex items-center gap-2 pt-1 border-t border-zinc-800/80"
                >
                  <input
                    type="text"
                    value={liveChatInput}
                    onChange={(e) => setLiveChatInput(e.target.value)}
                    disabled={liveChatLoading}
                    maxLength={500}
                    placeholder={
                      liveChatCompanion === 'hunter'
                        ? 'พิมพ์คำถามหรือคำพูดถึงนักล่า...'
                        : 'พิมพ์คำพูดคุยกับอีกาโลหิตแห่งเคนเฮิร์สต์...'
                    }
                    className="flex-1 min-h-[40px] px-3 py-2 bg-zinc-950/90 border border-zinc-700 focus:border-rose-500 rounded-lg text-xs sm:text-sm text-zinc-100 placeholder:text-zinc-500 font-sans outline-none transition disabled:opacity-60"
                  />
                  <button
                    type="submit"
                    disabled={liveChatLoading || !liveChatInput.trim()}
                    className="min-h-[40px] px-4 py-2 bg-[#881337] hover:bg-rose-700 disabled:bg-zinc-900 disabled:text-zinc-600 border border-rose-600/70 disabled:border-zinc-800 rounded-lg text-xs sm:text-sm font-semibold text-rose-50 transition flex items-center gap-1.5 cursor-pointer disabled:cursor-not-allowed shrink-0"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>ส่งข้อความ</span>
                  </button>
                </form>
              </div>
            ) : viewMode === 'RESULT_READING' ? (
              /* 1. HARD LOCK RESULT READING VIEW */
              <div className="space-y-3 animate-fadeIn">
                {/* Prominent Event Header Tag Banner */}
                {readingContent.eventTag && (
                  <div className="px-3 py-1.5 bg-gradient-to-r from-rose-950/80 via-purple-950/60 to-zinc-900 border border-rose-800/60 rounded text-rose-300 font-serif text-xs sm:text-sm font-semibold tracking-wide flex items-center space-x-2 shadow-inner">
                    <span>{readingContent.eventTag}</span>
                  </div>
                )}

                <div className="flex items-center justify-between gap-2 border-b border-zinc-800/80 pb-1.5">
                  <span className="text-xs uppercase font-mono tracking-widest text-rose-500 font-bold">
                    {readingContent.speaker}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        audioManager.playClick();
                        setHideUiMode(true);
                      }}
                      className="inline-flex items-center gap-1 px-2 py-0.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 rounded text-[10px] sm:text-[11px] font-mono text-sky-300 transition cursor-pointer"
                      title="ซ่อนหน้าต่าง (Hide UI)"
                    >
                      <EyeOff className="w-3 h-3" />
                      <span className="hidden sm:inline">ซ่อน UI</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        audioManager.playClick();
                        setShowDialogueLog(true);
                      }}
                      className="inline-flex items-center gap-1 px-2 py-0.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 rounded text-[10px] sm:text-[11px] font-mono text-amber-300 transition cursor-pointer"
                      title="ย้อนอ่านบทสนทนาทั้งหมดในวันนี้"
                    >
                      <ScrollText className="w-3 h-3" />
                      <span>ประวัติคำพูด</span>
                    </button>
                  </div>
                </div>

                <p
                  className={`text-sm md:text-base font-serif leading-relaxed min-h-[48px] whitespace-pre-line ${
                    readingContent.isCrimsonText
                      ? 'text-rose-400 font-semibold drop-shadow-[0_0_12px_rgba(225,29,72,0.55)]'
                      : 'text-zinc-200'
                  }`}
                >
                  {readingContent.text}
                </p>

              {/* Stat Change Badges */}
              {readingContent.badges && readingContent.badges.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 pt-1 border-t border-zinc-800/60 tabular-nums">
                  <span className="text-[10px] sm:text-xs font-mono uppercase text-zinc-400">ผลกระทบ:</span>
                  {readingContent.badges.map((b, idx) => {
                    const isGuardedKey = b.key === 'guardedness' || b.key === 'crowGuardedness';
                    const badgeClass = b.isSecret
                      ? 'bg-purple-950/80 text-purple-300 border-purple-800 animate-pulse'
                      : b.delta > 0
                      ? isGuardedKey
                        ? 'bg-rose-950/80 text-rose-300 border-rose-800'
                        : 'bg-emerald-950/80 text-emerald-300 border-emerald-800'
                      : isGuardedKey
                      ? 'bg-cyan-950/80 text-cyan-300 border-cyan-800'
                      : 'bg-rose-950/80 text-rose-300 border-rose-800';
                    return (
                      <span
                        key={idx}
                        className={`inline-flex items-center space-x-1 px-2 py-0.5 rounded text-[10px] sm:text-xs font-mono font-bold border shadow-sm ${badgeClass}`}
                      >
                        {b.isSecret && <span>⚠️</span>}
                        <span>{b.label}</span>
                        <span>{b.delta > 0 ? `+${b.delta}` : `${b.delta}`}</span>
                      </span>
                    );
                  })}
                </div>
              )}

              {/* Bottom Action Footer: Desktop Floating Hint or Continue Button */}
              <div
                className={`${
                  hasActiveChoices ? 'hidden md:flex' : 'flex'
                } pt-2 border-t border-zinc-900 flex-col space-y-2`}
              >
                {readingContent.choices && readingContent.choices.length > 0 ? (
                  <p className="text-center text-[11px] sm:text-xs font-mono tracking-wide text-zinc-400/90 py-1 animate-pulse">
                    — เลือกการตัดสินใจที่กลางหน้าจอ —
                  </p>
                ) : (
                  <button
                    onClick={closeResultReading}
                    className="self-end min-h-[44px] px-5 sm:px-6 py-2 sm:py-2.5 bg-[#881337] hover:bg-rose-800 text-zinc-100 text-xs sm:text-sm font-semibold uppercase tracking-wider rounded transition shadow-md cursor-pointer flex items-center space-x-1"
                  >
                    <span>อ่านจบแล้ว / กลับสู่หน้าหลัก (Continue)</span>
                    <span>▶</span>
                  </button>
                )}
              </div>
            </div>
          ) : activeCompanion === 'crow' ? (
            /* 2A. DEDICATED BLOODY CROW OF CAINHURST HUB MENU */
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800/80 pb-1.5">
                <span className="text-xs uppercase font-mono tracking-widest text-rose-400 font-bold">
                  {isHomeBaseLoc(currentLocation)
                    ? currentLocation === 'hunter_safehouse'
                      ? 'อีกาโลหิตมาหาถึงโรงฝึกนักล่าร้าง (Bloody Crow Stalker)'
                      : 'อีกาโลหิตมาหาถึงห้องขัง (Bloody Crow Stalker)'
                    : `${LOCATION_LABELS[currentLocation]} · อีกาโลหิต`}
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {!isHomeBaseLoc(currentLocation) && (
                    <>
                      <button
                        type="button"
                        onClick={openExplorationHere}
                        className="flex items-center space-x-1 px-2.5 py-1 bg-rose-950/60 hover:bg-rose-900/75 border border-rose-700/70 rounded text-[11px] sm:text-xs font-mono text-rose-100 transition cursor-pointer"
                      >
                        <Compass className="w-3.5 h-3.5 text-rose-300" />
                        <span>ทำกิจกรรมต่อที่นี่</span>
                      </button>
                      <button
                        type="button"
                        onClick={openExplorationPicker}
                        className="flex items-center space-x-1 px-2.5 py-1 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 rounded text-[11px] sm:text-xs font-mono text-amber-200 transition cursor-pointer"
                      >
                        <Compass className="w-3.5 h-3.5 text-amber-400" />
                        <span>เดินทางไปสถานที่อื่น (0 AP)</span>
                      </button>
                    </>
                  )}
                  <button
                    onClick={() => {
                      if (isHomeBaseLoc(currentLocation)) {
                        pendingCrowHomeRetreatReasonRef.current = null;
                        setActiveCompanion('hunter');
                        setCrowPoseOverride(undefined);
                      } else {
                        handleReturnToCell();
                      }
                    }}
                    className="flex items-center space-x-1 px-2.5 py-1 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 rounded text-[11px] sm:text-xs font-mono text-zinc-300 transition cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5 text-rose-400" />
                    <span>
                      {isHomeBaseLoc(currentLocation)
                        ? currentLocation === 'hunter_safehouse'
                          ? 'สลับกลับมุมมองโรงฝึกนักล่าร้าง'
                          : 'สลับกลับมุมมองห้องขัง'
                        : stats.hunterBetrayedChurch
                        ? 'กลับสู่โรงฝึกนักล่าร้าง'
                        : 'กลับสู่ห้องขังใต้ดิน'}
                    </span>
                  </button>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed line-clamp-3 sm:line-clamp-none">
                {stats.ap === 0
                  ? 'แต้มการกระทำ (AP) หมดลงแล้ว โปรดกลับสู่ห้องขังหรือกดปุ่ม "หลับตาพักผ่อนข้ามคืน" ด้านบน'
                  : isSecretDuelWoundedReady(stats, 'crow')
                  ? 'อีกาโลหิตยืนตัวตรงนิ่งขรึมกว่าปกติ... แต่กลิ่นเลือดสดและเขม่าดินปืนกลับลอยซึมออกมาจากใต้ผ้าคลุมขนนกสีดำ'
                  : stats.crowAffinity > 75 && stats.crowGuardedness < 25
                  ? 'อีกาโลหิตถอดหมวกเกราะเหล็กออก เผยเรือนผมสีเงินและนัยน์ตาสีเลือดที่จ้องมองคุณอย่างลุ่มหลงเหนือราวระเบียงหิน...'
                  : 'อีกาโลหิตแห่งเคนเฮิร์สต์ยืนกุมดาบชิคาเงะเปื้อนเลือดอยู่เบื้องหน้าคุณ ท่ามกลางสายลมหนาวของยาร์แธม'}
              </p>

              {/* 4 Dedicated Bloody Crow Actions */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-2.5 pt-1">
                <button
                  onClick={handleCrowMatchPride}
                  disabled={stats.ap < 1}
                  className={`text-left min-h-[44px] px-3 sm:px-4 py-2 sm:py-2.5 rounded text-xs sm:text-sm font-serif border transition flex items-center justify-between group ${
                    stats.ap < 1
                      ? 'bg-zinc-950 border-zinc-900 text-zinc-600 cursor-not-allowed'
                      : 'bg-zinc-900/90 hover:bg-[#881337]/30 border-zinc-800 hover:border-rose-900/60 text-zinc-200 cursor-pointer'
                  }`}
                >
                  <div className="flex items-center space-x-2">
                    <Shield className="w-4 h-4 text-slate-300 shrink-0" />
                    <span className="truncate">โต้คารมอย่างทระนง (-1 AP)</span>
                  </div>
                  <span className="text-rose-500 opacity-0 group-hover:opacity-100 transition shrink-0">▶</span>
                </button>

                {(() => {
                  const treatedCrowToday = stats.lastTreatDayCrow === stats.day;
                  const hasMedSupply = hasWoundCareSupply(stats.inventory);
                  const crowTreatDisabled = treatedCrowToday || !hasMedSupply || stats.ap < 1;
                  return (
                    <button
                      onClick={handleCrowTendChikage}
                      disabled={crowTreatDisabled}
                      title={
                        treatedCrowToday
                          ? 'ทำแผลจากคำสาปดาบชิคาเงะแล้ววันนี้ (1 ครั้ง/วัน)'
                          : !hasMedSupply
                          ? 'ไม่มีผ้าพันแผล/สมุนไพรในคลัง — ดาบชิคาเงะสูบเลือดผู้ใช้จึงต้องใช้เสบียงแพทย์ห้ามเลือด'
                          : stats.ap < 1
                          ? 'ต้องใช้พละกำลัง -1 AP'
                          : 'ดาบชิคาเงะเป็นดาบต้องสาปที่สูบเลือดผู้ใช้เอง จึงต้องใช้ผ้าพันแผล/สมุนไพรช่วยห้ามเลือด (-1 AP · 1/วัน)'
                      }
                      className={`text-left min-h-[44px] px-3 sm:px-4 py-2 sm:py-2.5 rounded text-xs sm:text-sm font-serif border transition flex items-center justify-between group ${
                        crowTreatDisabled
                          ? 'bg-zinc-950 border-zinc-900 text-zinc-600 cursor-not-allowed opacity-70'
                          : 'bg-zinc-900/90 hover:bg-[#881337]/30 border-zinc-800 hover:border-rose-900/60 text-zinc-200 cursor-pointer'
                      }`}
                    >
                      <div className="flex items-center space-x-2 min-w-0">
                        <Heart
                          className={`w-4 h-4 shrink-0 ${
                            crowTreatDisabled ? 'text-zinc-600' : 'text-rose-500'
                          }`}
                        />
                        <span className="truncate">
                          {treatedCrowToday
                            ? 'ทำแผลดาบชิคาเงะแล้ววันนี้ (1/1)'
                            : !hasMedSupply
                            ? 'ไม่มีผ้าพันแผล/สมุนไพรในคลัง'
                            : 'ทำแผลจากคำสาปดาบชิคาเงะ (-1 AP · 1/วัน)'}
                        </span>
                      </div>
                      {!crowTreatDisabled && (
                        <span className="text-rose-500 opacity-0 group-hover:opacity-100 transition shrink-0">
                          ▶
                        </span>
                      )}
                    </button>
                  );
                })()}

                {(() => {
                  const offeredElixirToday = stats.lastOfferElixirDayCrow === stats.day;
                  const elixirCount = stats.inventory.bloodElixir || 0;
                  const offerDisabled = offeredElixirToday || elixirCount <= 0;
                  return (
                    <button
                      onClick={handleCrowOfferElixir}
                      disabled={offerDisabled}
                      title={
                        offeredElixirToday
                          ? 'ถวายยาโลหิตปรุงพิเศษแล้ววันนี้ (1 ครั้ง/วัน)'
                          : elixirCount <= 0
                          ? 'ไม่มียาโลหิตปรุงพิเศษในคลัง'
                          : 'ถวายยาโลหิตปรุงพิเศษ (0 AP · 1 ครั้ง/วัน · เพิ่มความสัมพันธ์เล็กน้อย)'
                      }
                      className={`text-left min-h-[44px] px-3 sm:px-4 py-2 sm:py-2.5 rounded text-xs sm:text-sm font-serif border transition flex items-center justify-between group ${
                        offerDisabled
                          ? 'bg-zinc-950 border-zinc-900 text-zinc-600 cursor-not-allowed opacity-60'
                          : 'bg-zinc-900/90 hover:bg-[#881337]/30 border-zinc-800 hover:border-rose-900/60 text-zinc-200 cursor-pointer'
                      }`}
                    >
                      <div className="flex items-center space-x-2 min-w-0">
                        <Wine
                          className={`w-4 h-4 shrink-0 ${
                            offerDisabled ? 'text-zinc-600' : 'text-amber-400'
                          }`}
                        />
                        <span className="truncate">
                          {offeredElixirToday
                            ? 'ถวายยาโลหิตแล้ววันนี้ (1/1)'
                            : `ถวายยาโลหิตปรุงพิเศษ (0 AP · 1/วัน) (${elixirCount})`}
                        </span>
                      </div>
                      {!offerDisabled && (
                        <span className="text-rose-500 opacity-0 group-hover:opacity-100 transition shrink-0">
                          ▶
                        </span>
                      )}
                    </button>
                  );
                })()}

                <button
                  onClick={handleCrowAskCainhurst}
                  disabled={stats.ap < 2}
                  className={`text-left min-h-[44px] px-3 sm:px-4 py-2 sm:py-2.5 rounded text-xs sm:text-sm font-serif border transition flex items-center justify-between group ${
                    stats.ap < 2
                      ? 'bg-zinc-950 border-zinc-900 text-zinc-600 cursor-not-allowed'
                      : 'bg-zinc-900/90 hover:bg-[#881337]/30 border-zinc-800 hover:border-rose-900/60 text-zinc-200 cursor-pointer'
                  }`}
                >
                  <div className="flex items-center space-x-2">
                    <Castle className="w-4 h-4 text-sky-300 shrink-0" />
                    <span className="truncate">ถามถึงปราสาทหิมะเคนเฮิร์สต์ (-2 AP)</span>
                  </div>
                  <span className="text-rose-500 opacity-0 group-hover:opacity-100 transition shrink-0">▶</span>
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={handleCrowOfferFreshBlood}
                  disabled={stats.ap < 1}
                  className={`min-h-[40px] px-3 py-2 rounded text-xs sm:text-sm font-serif border transition flex items-center justify-center gap-2 ${
                    stats.ap < 1
                      ? 'bg-zinc-950 border-zinc-900 text-zinc-600 cursor-not-allowed'
                      : 'border-rose-600/80 bg-[#5c0d24]/80 hover:bg-[#881337]/85 text-rose-100 cursor-pointer shadow-[0_0_14px_rgba(190,18,60,0.25)]'
                  }`}
                >
                  <Droplet className="w-4 h-4 text-rose-300 shrink-0" />
                  <span className="truncate">มอบเลือดสดให้ดื่มโดยตรง (-1 AP)</span>
                </button>
                <button
                  onClick={() => setShowBloodRitual(true)}
                  disabled={stats.ap < 2}
                  className={`min-h-[40px] px-3 py-2 rounded text-xs sm:text-sm font-serif border transition flex items-center justify-center gap-2 ${
                    stats.ap < 2
                      ? 'bg-zinc-950 border-zinc-900 text-zinc-600 cursor-not-allowed'
                      : 'border-rose-800/80 bg-zinc-900/90 hover:bg-[#881337]/40 text-rose-100 cursor-pointer'
                  }`}
                >
                  <Droplet className="w-4 h-4 text-rose-400 shrink-0" />
                  <span className="truncate">พิธีถ่ายเลือด / ปรุงยา (-2 AP)</span>
                </button>
                <button
                  onClick={() => setShowGiftModal(true)}
                  className="min-h-[40px] px-3 py-2 rounded text-xs sm:text-sm font-serif border border-rose-700/70 bg-rose-950/50 hover:bg-rose-900/60 text-rose-100 transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Gift className="w-4 h-4 text-rose-300 shrink-0" />
                  <span className="truncate">มอบของขวัญให้อีกาโลหิต</span>
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleOpenErrandRequest('crow')}
                  disabled={stats.lastErrandRequestDayCrow === stats.day}
                  className={`flex-1 min-h-[38px] px-3 py-1.5 rounded text-xs font-serif border transition flex items-center justify-center gap-2 ${
                    stats.lastErrandRequestDayCrow === stats.day
                      ? 'bg-zinc-950 border-zinc-800 text-zinc-500 cursor-not-allowed'
                      : 'border-sky-700/70 bg-sky-950/40 hover:bg-sky-900/55 text-sky-100 cursor-pointer'
                  }`}
                >
                  <Package className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                  <span>
                    {stats.lastErrandRequestDayCrow === stats.day
                      ? 'ฝากหาของจากข้างนอก (ฝากแล้ววันนี้)'
                      : 'ฝากหาของจากข้างนอก (1 ครั้ง/วัน)'}
                  </span>
                </button>
                {stats.oathAccepted === 'crow' ? (
                  <div className="min-h-[38px] px-3 py-1.5 rounded text-xs font-serif border border-rose-500/80 bg-rose-950/60 text-rose-200 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-rose-300 shrink-0" />
                    <span>แหวนหมั้นโลหิต · ล็อกเส้นทาง crowConsort</span>
                  </div>
                ) : (
                  !stats.oathAccepted &&
                  (stats.crowIntimacy ?? 5) >= 85 &&
                  stats.crowAffinity >= 80 && (
                    <button
                      type="button"
                      onClick={() => triggerOathProposal('crow')}
                      className="min-h-[38px] px-3 py-1.5 rounded text-xs font-serif border border-rose-500/90 bg-gradient-to-r from-rose-950/90 to-red-900/80 hover:from-rose-900 hover:to-red-800 text-rose-100 flex items-center gap-1.5 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-rose-300 animate-pulse shrink-0" />
                      <span>ตอบรับคำสาบานโลหิต (Ring of Betrothal)</span>
                    </button>
                  )
                )}
              </div>
              {isHomeBaseLoc(currentLocation) && (
                <button
                  type="button"
                  onClick={() => {
                    audioManager.playClick();
                    handleSleepAndAdvanceDay();
                  }}
                  className="w-full min-h-[40px] px-4 py-2 rounded text-xs sm:text-sm font-serif border border-indigo-700/70 bg-indigo-950/45 hover:bg-indigo-900/60 text-indigo-100 transition flex items-center justify-between gap-2 cursor-pointer"
                >
                  <div className="flex items-center space-x-2 min-w-0">
                    <BedDouble className="w-4 h-4 text-indigo-300 shrink-0" />
                    <span className="truncate font-semibold">
                      {currentLocation === 'hunter_safehouse'
                        ? 'พักผ่อนข้างเตาผิงบนเตียงไม้ (Sleep & Rest)'
                        : 'พักผ่อน / นอนหลับบนเตียงฟาง (Sleep & Rest)'}
                    </span>
                  </div>
                  <span className="text-[11px] font-mono text-indigo-200/85 shrink-0">
                    ข้ามถึงเช้า · HP +20
                  </span>
                </button>
              )}
              {isCrowLiveChatUnlocked && (
                <button
                  type="button"
                  onClick={() => openLiveFourthWallChat('crow')}
                  className="w-full min-h-[42px] px-4 py-2 rounded text-xs sm:text-sm font-serif border border-rose-600/85 bg-gradient-to-r from-[#1a0514] via-[#2b0922] to-[#0b090e] hover:from-[#29081e] hover:to-[#180c1c] text-violet-100 shadow-[0_0_20px_rgba(168,85,247,0.4)] transition flex items-center justify-between gap-2 cursor-pointer group"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Eye className="w-4 h-4 text-rose-400 animate-pulse shrink-0" />
                    <span className="truncate font-semibold tracking-wide">
                      ✨ แผ่วเสียงกระซิบในความมืด (พิมพ์ข้อความเอง)
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-rose-300/90 shrink-0">
                    ??? {Math.round(stats.crowAwareness ?? 0)}
                  </span>
                </button>
              )}
            </div>
          ) : !isHomeBaseLoc(currentLocation) ? (
            /* 2B. OUTSIDE EXPLORATION HUB (Stay at current location with clear travel controls) */
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800/80 pb-1.5">
                <span className="text-xs uppercase font-mono tracking-widest text-amber-400 font-bold flex items-center space-x-1.5">
                  <Compass className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span>{LOCATION_LABELS[currentLocation]}</span>
                </span>
                <span className="text-[10px] sm:text-[11px] font-mono text-zinc-400 tabular-nums">
                  {activeCompanion !== 'hunter' &&
                  outsideNpcLockRef.current?.parentLoc === getParentExplorationId(currentLocation)
                    ? `กำลังอยู่กับ ${outsideNpcLockRef.current.label}`
                    : isEscortedOutside && stats.isHunterPresent
                    ? 'นักล่าติดตามคุ้มกันอยู่ข้างกาย'
                    : 'กำลังลอบสำรวจเพียงลำพัง'}{' '}
                  · AP คงเหลือ {stats.ap}
                </span>
              </div>

              <p className="text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed">
                {stats.ap <= 0
                  ? 'พละกำลัง (AP) หมดลงแล้ว — ยังสามารถเดินทางไปสถานที่อื่น (0 AP) พูดคุยกับ NPC ในพื้นที่ ใช้เสบียงในกระเป๋า หรือกลับสู่ห้องขังใต้ดินได้'
                  : stats.ap <= 3
                  ? 'ลมหายใจของเจ้าเริ่มหอบถี่จากการสำรวจข้างนอก... สามารถย้ายไปสถานที่อื่น (0 AP) ใช้ขนมปัง (+3 AP) หรือเดินทางกลับห้องขังใต้ดินได้'
                  : `คุณยังคงอยู่ที่ "${LOCATION_LABELS[currentLocation]}" — เลือกทำกิจกรรมต่อที่นี่ ย้ายไปยังสถานที่อื่น (0 AP) หรือย่องกลับห้องขังใต้ดิน`}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={openExplorationHere}
                  className="text-left min-h-[44px] px-3 sm:px-4 py-2 sm:py-2.5 rounded text-xs sm:text-sm font-serif border border-rose-700/80 bg-rose-950/55 hover:bg-rose-900/70 text-rose-100 transition flex items-center justify-between gap-2 cursor-pointer group"
                >
                  <div className="flex items-center space-x-2 min-w-0">
                    <Compass className="w-4 h-4 text-rose-300 shrink-0" />
                    <span className="truncate font-semibold">ทำกิจกรรมต่อที่นี่</span>
                  </div>
                  <span className="text-rose-300 opacity-0 group-hover:opacity-100 transition shrink-0">▶</span>
                </button>

                <button
                  type="button"
                  onClick={openExplorationPicker}
                  className="text-left min-h-[44px] px-3 sm:px-4 py-2 sm:py-2.5 rounded text-xs sm:text-sm font-serif border border-amber-700/70 bg-amber-950/45 hover:bg-amber-900/60 text-amber-100 transition flex items-center justify-between gap-2 cursor-pointer group"
                >
                  <div className="flex items-center space-x-2 min-w-0">
                    <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
                    <span className="truncate font-semibold">เดินทางไปสถานที่อื่น (0 AP)</span>
                  </div>
                  <span className="text-amber-300 opacity-0 group-hover:opacity-100 transition shrink-0">▶</span>
                </button>

                <button
                  type="button"
                  onClick={handleReturnToCell}
                  className="text-left min-h-[44px] px-3 sm:px-4 py-2 sm:py-2.5 rounded text-xs sm:text-sm font-serif border border-zinc-700 bg-zinc-900/90 hover:bg-zinc-800 text-zinc-200 transition flex items-center justify-between gap-2 cursor-pointer group"
                >
                  <div className="flex items-center space-x-2 min-w-0">
                    <ArrowLeft className="w-4 h-4 text-sky-400 shrink-0" />
                    <span className="truncate font-semibold">
                      {stats.isFugitiveMode
                        ? 'กลับสู่ที่ซ่อน (โบสถ์โอเดียน)'
                        : 'กลับสู่ห้องขังใต้ดิน'}
                    </span>
                  </div>
                  <span className="text-sky-400 opacity-0 group-hover:opacity-100 transition shrink-0">▶</span>
                </button>
              </div>

              {currentLocation === 'oedon_chapel' && (
                <div className="space-y-1.5 pt-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    {!stats.dwellerDeceased && (
                      <button
                        type="button"
                        onClick={() => {
                          audioManager.playClick();
                          handleExecuteSubAction(
                            'oedon_chapel',
                            'oedon_talk_dweller',
                            isEscortedOutside
                          );
                        }}
                        className="min-h-[38px] px-3 py-1.5 rounded text-xs font-serif border border-amber-600/80 bg-amber-950/50 hover:bg-amber-900/65 text-amber-100 transition cursor-pointer flex items-center gap-1.5"
                      >
                        <span>🕯️</span>
                        <span>
                          พูดคุยกับผู้ดูแลโบสถ์
                          {stats.lastChapelChatDayDweller === stats.day ? ' (✓ 1/1)' : ' (0 AP)'}
                        </span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        audioManager.playClick();
                        handleExecuteSubAction(
                          'oedon_chapel',
                          'oedon_talk_arianna',
                          isEscortedOutside
                        );
                      }}
                      className="min-h-[38px] px-3 py-1.5 rounded text-xs font-serif border border-rose-600/75 bg-rose-950/45 hover:bg-rose-900/60 text-rose-100 transition cursor-pointer flex items-center gap-1.5"
                    >
                      <span>🍷</span>
                      <span>
                        พูดคุยกับ Arianna
                        {stats.lastChapelChatDayArianna === stats.day ? ' (✓ 1/1)' : ' (0 AP)'}
                      </span>
                    </button>
                    {!stats.storyFlags?.adella_eliminated &&
                      !stats.storyFlags?.adella_driven_out && (
                        <button
                          type="button"
                          onClick={() => {
                            audioManager.playClick();
                            handleExecuteSubAction(
                              'oedon_chapel',
                              'oedon_talk_adella',
                              isEscortedOutside
                            );
                          }}
                          className="min-h-[38px] px-3 py-1.5 rounded text-xs font-serif border border-slate-500/75 bg-slate-900/65 hover:bg-slate-800/80 text-slate-100 transition cursor-pointer flex items-center gap-1.5"
                        >
                          <span>⛪</span>
                          <span>
                            พูดคุยกับ Sister Adella
                            {stats.lastChapelChatDayAdella === stats.day ? ' (✓ 1/1)' : ' (0 AP)'}
                          </span>
                        </button>
                      )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="px-2.5 py-1.5 rounded border border-amber-700/60 bg-amber-950/35 text-[11px] font-mono text-amber-200 flex items-center gap-2 tabular-nums">
                      <span>🕯️ Chapel Trust</span>
                      <span className="w-16 h-1.5 rounded-full bg-zinc-900 overflow-hidden inline-block">
                        <span
                          className="block h-full bg-gradient-to-r from-amber-600 to-emerald-400 transition-all"
                          style={{ width: `${Math.min(100, stats.chapelTrust ?? 0)}%` }}
                        />
                      </span>
                      <span className="font-bold">{stats.chapelTrust ?? 0}/100</span>
                      {stats.isFugitiveMode && (
                        <span className="ml-1 px-1.5 py-0.5 rounded bg-rose-950 border border-rose-500 text-rose-200 text-[10px] font-bold">
                          FUGITIVE
                        </span>
                      )}
                    </div>
                    {!stats.dwellerDeceased && (
                      <button
                        type="button"
                        disabled={stats.lastDwellerGiftDay === stats.day}
                        onClick={() => {
                          audioManager.playClick();
                          openDwellerGiftMenu();
                        }}
                        className={`min-h-[36px] px-3 py-1 rounded text-xs font-serif border transition ${
                          stats.lastDwellerGiftDay === stats.day
                            ? 'border-zinc-800 bg-zinc-950 text-zinc-600 cursor-not-allowed opacity-70'
                            : 'border-emerald-700/75 bg-emerald-950/40 hover:bg-emerald-900/60 text-emerald-100 cursor-pointer'
                        }`}
                      >
                        {stats.lastDwellerGiftDay === stats.day
                          ? '🎁 มอบของฝากแล้ววันนี้ (1/1)'
                          : '🎁 มอบของฝากให้ผู้ดูแลโบสถ์ (0 AP · 1/วัน)'}
                      </button>
                    )}
                    {!stats.dwellerDeceased && (stats.chapelTrust ?? 0) >= 60 && !stats.isFugitiveMode && (
                      <button
                        type="button"
                        onClick={() => {
                          audioManager.playClick();
                          handleEnterFugitiveMode();
                        }}
                        className="min-h-[36px] px-3 py-1 rounded text-xs font-serif border border-rose-600/85 bg-rose-950/60 hover:bg-rose-900/75 text-rose-100 transition cursor-pointer"
                      >
                        🏃 ขอแอบซ่อนตัวในโบสถ์โอเดียน ไม่กลับห้องขัง
                      </button>
                    )}
                    {stats.isFugitiveMode && (
                      <button
                        type="button"
                        onClick={() => {
                          audioManager.playClick();
                          handleSurrenderToCell();
                        }}
                        className="min-h-[36px] px-3 py-1 rounded text-xs font-serif border border-zinc-600 bg-zinc-900/90 hover:bg-zinc-800 text-zinc-200 transition cursor-pointer"
                      >
                        🔒 ยอมมอบตัวกลับห้องขัง
                      </button>
                    )}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2 pt-0.5">
                {(currentLocation === 'oedon_chapel' || currentLocation === 'iosefkas_clinic') && (
                  <button
                    type="button"
                    onClick={() => {
                      audioManager.playClick();
                      setShowApothecaryLocation(
                        currentLocation === 'iosefkas_clinic' ? 'iosefkas_clinic' : 'oedon_chapel'
                      );
                    }}
                    className="min-h-[38px] px-3 py-1.5 rounded text-xs font-serif border border-amber-600/80 bg-amber-950/45 hover:bg-amber-900/60 text-amber-100 transition flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <ShoppingBag className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                    <span>โต๊ะแลกเปลี่ยนและปรุงยา (Apothecary - 0 AP)</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    audioManager.playClick();
                    setShowInventory(true);
                  }}
                  className="flex-1 min-h-[38px] px-3 py-1.5 rounded text-xs font-serif border border-emerald-700/70 bg-emerald-950/35 hover:bg-emerald-900/50 text-emerald-100 transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Package className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                  <span>เปิดกระเป๋าใช้เสบียง (ขนมปัง: {stats.inventory.bread || 0})</span>
                </button>
                {isEscortedOutside && stats.isHunterPresent && activeCompanion === 'hunter' && (
                  <>
                    <button
                      type="button"
                      onClick={handleTalkToHunter}
                      disabled={stats.ap < 1}
                      className="min-h-[38px] px-3 py-1.5 rounded text-xs font-serif border border-zinc-700 bg-zinc-900/90 hover:bg-[#881337]/30 disabled:opacity-40 text-zinc-200 transition flex items-center gap-1.5 cursor-pointer"
                    >
                      <MessageSquare className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                      <span>คุยกับนักล่า (-1 AP)</span>
                    </button>
                    {(() => {
                      const treatedToday = stats.lastTreatDayHunter === stats.day;
                      const hasMed = hasWoundCareSupply(stats.inventory);
                      const disabled = treatedToday || !hasMed || stats.ap < 1;
                      return (
                        <button
                          type="button"
                          onClick={handleTreatHunter}
                          disabled={disabled}
                          title={
                            treatedToday
                              ? 'ทำแผลให้นักล่าแล้ววันนี้ (1 ครั้ง/วัน)'
                              : !hasMed
                              ? 'ไม่มีผ้าพันแผล/สมุนไพรในคลัง'
                              : stats.ap < 1
                              ? 'ต้องใช้พละกำลัง -1 AP'
                              : 'ใช้ผ้าพันแผลหรือสมุนไพรในคลังทำแผลให้นักล่า (-1 AP · 1/วัน)'
                          }
                          className={`min-h-[38px] px-3 py-1.5 rounded text-xs font-serif border transition flex items-center gap-1.5 ${
                            disabled
                              ? 'border-zinc-800 bg-zinc-950 text-zinc-600 cursor-not-allowed opacity-70'
                              : 'border-zinc-700 bg-zinc-900/90 hover:bg-[#881337]/30 text-zinc-200 cursor-pointer'
                          }`}
                        >
                          <Heart
                            className={`w-3.5 h-3.5 shrink-0 ${
                              disabled ? 'text-zinc-600' : 'text-emerald-400'
                            }`}
                          />
                          <span>
                            {treatedToday
                              ? 'ทำแผลแล้ววันนี้ (1/1)'
                              : !hasMed
                              ? 'ไม่มีผ้าพันแผล/สมุนไพรในคลัง'
                              : 'ทำแผล (-1 AP · 1/วัน)'}
                          </span>
                        </button>
                      );
                    })()}
                  </>
                )}
              </div>
            </div>
          ) : (
            /* 2C. MAIN MALE HUNTER HUB INTERACTION MENU (Subterranean Cell or Abandoned Hunter's Safehouse) */
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800/80 pb-1.5">
                <span className="text-xs uppercase font-mono tracking-widest text-rose-500 font-bold flex items-center space-x-1.5">
                  {fourthWallStage >= 2 && <Eye className="w-3.5 h-3.5 text-rose-400 animate-pulse" />}
                  <span>
                    {currentLocation === 'hunter_safehouse'
                      ? fourthWallStage >= 2
                        ? `โรงฝึกนักล่าร้าง (กำลังจ้องมองเวลา ${realClock} น.)`
                        : "โรงฝึกนักล่าร้าง (Abandoned Hunter's Safehouse)"
                      : fourthWallStage >= 2
                      ? `ห้องขังใต้ดิน (กำลังจ้องมองเวลา ${realClock} น.)`
                      : 'ห้องขังใต้ดิน (เมนูหลักประจำวัน)'}
                  </span>
                </span>
                <span className="text-[10px] sm:text-[11px] font-mono text-zinc-400">
                  {currentLocation === 'hunter_safehouse'
                    ? `🔥 การไล่ล่าของศาสนจักร ${stats.churchSuspicion}/100 · ยกเลิกการเจาะเลือดหอวิจัย`
                    : isChoirStandingAtCell
                    ? '👁️ ผู้ส่งสารแห่ง The Choir ยืนเฝ้าหน้าซี่กรง (นักล่าหลีกทางออกไปชั่วคราว)'
                    : stats.isHunterPresent
                    ? fourthWallStage >= 2
                      ? 'สายตาของเขามองทะลุเงา... ราวกับเห็นสิ่งใดซ่อนอยู่หลังนัยน์ตาคุณ'
                      : stats.yandereActive
                      ? 'นักล่าเฝ้าอยู่ข้างกายไม่ยอมละสายตา'
                      : 'นักล่าพิงกำแพงอยู่ในเงามืด'
                    : 'ห้องขังเงียบสงัด (นักล่าออกไปล่าอสูร)'}
                </span>
              </div>

              <p className="text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed line-clamp-2 sm:line-clamp-none">
                {stats.ap === 0
                  ? 'แต้มการกระทำ (AP) ในช่วงเวลานี้หมดลงแล้ว โปรดกดปุ่ม "หลับตาพักผ่อน" ด้านล่างเพื่อก้าวข้ามคืนสู่วันใหม่'
                  : isChoirStandingAtCell
                  ? 'ผู้ส่งสารแห่ง The Choir ในชุดคลุมขาวเดินลงมายืนเฝ้าหน้าซี่กรงด้วยท่าทีสุภาพแต่เข้มงวด นักล่าถอยหลีกทางออกจากห้องขังชั่วคราว... คุณไม่สามารถทำกิจกรรมอิสระใดๆ ได้จนกว่าจะทำรายการกับผู้ส่งสารให้เสร็จสิ้น'
                  : currentLocation === 'hunter_safehouse'
                  ? stats.isHunterPresent
                    ? fourthWallStage >= 2
                      ? `แสงไฟจากเตาผิงสะท้อนดวงตาสีแดงฉานของเขาที่จ้องมองคุณไม่กะพริบ (${realClock} น.)`
                      : 'แสงไฟจากเตาผิงส่องสว่างอบอุ่นกลางโรงฝึกนักล่าร้าง ไร้ซี่กรงเหล็ก มีเพียงโต๊ะปรุงยา เตียงไม้ และ Male Hunter ที่คอยเฝ้าประตูคุ้มกันคุณจากการไล่ล่าของศาสนจักร'
                    : 'เตาผิงยังคงอุ่นกรุ่น... คุณสามารถปรุงยาที่โต๊ะเสบียง พักผ่อนข้างกองไฟ หรือลอบออกไปสำรวจด้านนอกได้'
                  : stats.isHunterPresent
                  ? isSecretDuelWoundedReady(stats, 'hunter')
                    ? 'เขายืนนิ่งขรึมปิดบังสีข้างใต้เสื้อคลุมสีดำ... แต่สายตาของหมอกลับสังเกตเห็นคราบเลือดสดซึมผ่านเนื้อผ้าเป็นรอยยาวเรียบกริบ'
                    : fourthWallStage >= 2
                    ? `นัยน์ตาสีแดงฉานใต้ปีกหมวกจ้องมองตรงมาที่คุณท่ามกลางความเงียบงัน (${realClock} น.)`
                    : stats.yandereActive
                    ? 'ดวงตาสีแดงฉานใต้หมวกปีกกว้างจ้องมองคุณไม่กะพริบ เขาไม่ยอมให้คุณอยู่ห่างสายตาแม้แต่วินาทีเดียว...'
                    : 'ซี่กรงเหล็กเย็นเยียบ เงาทะมึนของนักล่าในชุดคลุมสีเข้มยืนคุมเชิงอยู่ในมุมมืด คอยระแวงระวังภัยจากภายนอก'
                  : isGardenUnlocked(stats.day)
                  ? 'ห้องขังเงียบสงัด... นักล่าในชุดโค้ทสีดำยังไม่กลับเข้ามา คุณสามารถรดน้ำดอกไม้ ทำพิธีถ่ายเลือด หรือแอบลอบออกไปข้างนอกได้'
                  : 'ห้องขังเงียบสงัด... นักล่ายังไม่อยู่ในห้องขัง คุณสามารถนั่งรอในความเงียบ สำรวจห้องขัง อ่านบันทึกเก่า หรือกรีดเก็บเลือดลงขวดสำรองไว้ได้'}
              </p>

              {/* 4 Core Activity Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-2.5 pt-1">
                <button
                  onClick={handleTalkToHunter}
                  disabled={stats.ap < 1 || !stats.isHunterPresent || isChoirStandingAtCell}
                  title={
                    isChoirStandingAtCell
                      ? 'ผู้ส่งสารแห่ง The Choir กำลังยืนเฝ้าหน้าซี่กรง (นักล่าหลีกทางชั่วคราว)'
                      : undefined
                  }
                  className={`text-left min-h-[44px] px-3 sm:px-4 py-2 sm:py-2.5 rounded text-xs sm:text-sm font-serif border transition flex items-center justify-between group ${
                    stats.ap < 1 || !stats.isHunterPresent || isChoirStandingAtCell
                      ? 'bg-zinc-950 border-zinc-900 text-zinc-600 cursor-not-allowed'
                      : fourthWallStage >= 2
                      ? 'bg-rose-950/40 hover:bg-[#881337]/50 border-rose-800/80 hover:border-rose-500 text-rose-100 cursor-pointer'
                      : 'bg-zinc-900/90 hover:bg-[#881337]/30 border-zinc-800 hover:border-rose-900/60 text-zinc-200 cursor-pointer'
                  }`}
                >
                  <div className="flex items-center space-x-2">
                    <MessageSquare className="w-4 h-4 text-rose-500 shrink-0" />
                    <span className="truncate">
                      {currentLocation === 'hunter_safehouse'
                        ? 'พูดคุยและวางแผนหลบซ่อนกับนักล่า (-1 AP)'
                        : fourthWallStage >= 2
                        ? 'สบตาเอ่ยถามท่ามกลางความมืด (-1 AP)'
                        : 'พูดคุยกับนักล่า (-1 AP)'}{' '}
                      {isChoirStandingAtCell
                        ? '(นักล่าหลีกทางให้ผู้ส่งสาร)'
                        : !stats.isHunterPresent && '(นักล่าไม่อยู่ในห้องขัง)'}
                    </span>
                  </div>
                  <span className="text-rose-500 opacity-0 group-hover:opacity-100 transition shrink-0">▶</span>
                </button>

                {(() => {
                  const treatedToday = stats.lastTreatDayHunter === stats.day;
                  const hasMed = hasWoundCareSupply(stats.inventory);
                  const hunterTreatDisabled =
                    isChoirStandingAtCell || !stats.isHunterPresent || treatedToday || !hasMed || stats.ap < 1;
                  return (
                    <button
                      onClick={handleTreatHunter}
                      disabled={hunterTreatDisabled}
                      title={
                        isChoirStandingAtCell
                          ? 'ผู้ส่งสารแห่ง The Choir กำลังยืนเฝ้าหน้าซี่กรง (นักล่าหลีกทางชั่วคราว)'
                          : !stats.isHunterPresent
                          ? 'นักล่าไม่อยู่ในห้องขัง'
                          : treatedToday
                          ? 'ทำแผลให้นักล่าแล้ววันนี้ (1 ครั้ง/วัน)'
                          : !hasMed
                          ? 'ยังไม่พบวัตถุดิบที่จำเป็น'
                          : stats.ap < 1
                          ? 'ต้องใช้พละกำลัง -1 AP'
                          : 'ใช้ผ้าพันแผลหรือสมุนไพรในคลังทำแผลให้นักล่า (-1 AP · 1/วัน)'
                      }
                      className={`text-left min-h-[44px] px-3 sm:px-4 py-2 sm:py-2.5 rounded text-xs sm:text-sm font-serif border transition flex items-center justify-between group ${
                        hunterTreatDisabled
                          ? 'bg-zinc-950 border-zinc-900 text-zinc-600 cursor-not-allowed opacity-70'
                          : 'bg-zinc-900/90 hover:bg-[#881337]/30 border-zinc-800 hover:border-rose-900/60 text-zinc-200 cursor-pointer'
                      }`}
                    >
                      <div className="flex items-center space-x-2 min-w-0">
                        <Heart
                          className={`w-4 h-4 shrink-0 ${
                            hunterTreatDisabled ? 'text-zinc-600' : 'text-emerald-500'
                          }`}
                        />
                        <span className="truncate">
                          {isChoirStandingAtCell
                            ? 'ทำแผลดูแลอาการบาดเจ็บ (นักล่าหลีกทางให้ผู้ส่งสาร)'
                            : !stats.isHunterPresent
                            ? 'ทำแผลดูแลอาการบาดเจ็บ (นักล่าไม่อยู่ในห้องขัง)'
                            : treatedToday
                            ? 'ทำแผลให้นักล่าแล้ววันนี้ (1/1)'
                            : !hasMed
                            ? 'ทำแผล (ยังไม่พบวัตถุดิบที่จำเป็น)'
                            : 'ทำแผลดูแลอาการบาดเจ็บ (-1 AP · 1/วัน)'}
                        </span>
                      </div>
                      {!hunterTreatDisabled && (
                        <span className="text-rose-500 opacity-0 group-hover:opacity-100 transition shrink-0">
                          ▶
                        </span>
                      )}
                    </button>
                  );
                })()}

                <button
                  onClick={() => {
                    audioManager.playClick();
                    if (isChoirStandingAtCell) return;
                    setShowBloodRitual(true);
                  }}
                  disabled={
                    isChoirStandingAtCell ||
                    stats.ap < (currentLocation === 'hunter_safehouse' ? 1 : 2)
                  }
                  title={
                    isChoirStandingAtCell
                      ? 'ผู้ส่งสารแห่ง The Choir กำลังยืนเฝ้าหน้าซี่กรง — กรุณาทำรายการให้เสร็จสิ้นก่อน'
                      : undefined
                  }
                  className={`text-left min-h-[44px] px-3 sm:px-4 py-2 sm:py-2.5 rounded text-xs sm:text-sm font-serif border transition flex items-center justify-between group ${
                    isChoirStandingAtCell ||
                    stats.ap < (currentLocation === 'hunter_safehouse' ? 1 : 2)
                      ? 'bg-zinc-950 border-zinc-900 text-zinc-600 cursor-not-allowed opacity-60'
                      : 'bg-zinc-900/90 hover:bg-[#881337]/30 border-zinc-800 hover:border-rose-900/60 text-zinc-200 cursor-pointer'
                  }`}
                >
                  <div className="flex items-center space-x-2">
                    <Droplet className="w-4 h-4 text-rose-400 shrink-0" />
                    <span className="truncate">
                      {currentLocation === 'hunter_safehouse'
                        ? 'ปรุงยาและกลั่นโลหิตบนโต๊ะทำงานในโรงฝึก (-1 AP)'
                        : isCraftingUnlocked(stats.day)
                        ? 'พิธีถ่ายเลือด / ปรุงยาโลหิต (-2 AP)'
                        : stats.isHunterPresent
                        ? 'พิธีถ่ายเลือด / เก็บเลือดลงขวด (-2 AP)'
                        : 'ถ่ายเลือดลงขวดเก็บไว้ (-2 AP)'}
                    </span>
                  </div>
                  {!isChoirStandingAtCell && (
                    <span className="text-rose-500 opacity-0 group-hover:opacity-100 transition shrink-0">▶</span>
                  )}
                </button>

                <button
                  onClick={() => {
                    audioManager.playClick();
                    handleTryOpenExploration();
                  }}
                  disabled={
                    isChoirStandingAtCell ||
                    (isExplorationUnlocked(stats.day) &&
                      stats.ap < (currentLocation === 'hunter_safehouse' ? 2 : 3))
                  }
                  title={
                    isChoirStandingAtCell
                      ? 'ผู้ส่งสารแห่ง The Choir กำลังยืนเฝ้าหน้าซี่กรง — กรุณาทำรายการให้เสร็จสิ้นก่อน'
                      : isExplorationUnlocked(stats.day)
                      ? undefined
                      : EARLY_GAME_LOCK_MESSAGES.exploration
                  }
                  className={`text-left min-h-[44px] px-3 sm:px-4 py-2 sm:py-2.5 rounded text-xs sm:text-sm font-serif border transition flex items-center justify-between group ${
                    isChoirStandingAtCell
                      ? 'bg-zinc-950 border-zinc-900 text-zinc-600 cursor-not-allowed opacity-60'
                      : !isExplorationUnlocked(stats.day)
                      ? 'bg-zinc-950/90 border-zinc-800/80 text-zinc-500 hover:border-zinc-700 cursor-pointer'
                      : stats.ap < (currentLocation === 'hunter_safehouse' ? 2 : 3)
                      ? 'bg-zinc-950 border-zinc-900 text-zinc-600 cursor-not-allowed'
                      : 'bg-zinc-900/90 hover:bg-[#881337]/30 border-zinc-800 hover:border-rose-900/60 text-zinc-200 cursor-pointer'
                  }`}
                >
                  <div className="flex items-center space-x-2">
                    {isExplorationUnlocked(stats.day) && !isChoirStandingAtCell ? (
                      <Compass className="w-4 h-4 text-amber-500 shrink-0" />
                    ) : (
                      <Lock className="w-4 h-4 text-zinc-500 shrink-0" />
                    )}
                    <span className="truncate">
                      {!isExplorationUnlocked(stats.day)
                        ? 'ลอบออกไปภายนอก (ยังไม่ปลดล็อคจนถึงวันที่ 3)'
                        : currentLocation === 'hunter_safehouse'
                        ? 'ลอบออกไปสำรวจเมืองยาร์นัม (เสี่ยงถูกศาสนจักรไล่ล่า) (-2 AP)'
                        : 'แอบลอบออกไปข้างนอก (4 สถานที่) (-3 AP)'}
                    </span>
                  </div>
                  {isExplorationUnlocked(stats.day) && !isChoirStandingAtCell && (
                    <span className="text-rose-500 opacity-0 group-hover:opacity-100 transition shrink-0">▶</span>
                  )}
                </button>
              </div>

              {currentLocation === 'cell' && (
                <div className="space-y-2">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={handleWaitInSilence}
                      disabled={stats.ap < 1 || isChoirStandingAtCell}
                      title={
                        isChoirStandingAtCell
                          ? 'ผู้ส่งสารแห่ง The Choir กำลังยืนเฝ้าหน้าซี่กรง — กรุณาทำรายการให้เสร็จสิ้นก่อน'
                          : undefined
                      }
                      className={`text-left min-h-[42px] px-3 py-2 rounded text-xs font-serif border transition flex items-center gap-2 ${
                        stats.ap < 1 || isChoirStandingAtCell
                          ? 'bg-zinc-950 border-zinc-900 text-zinc-600 cursor-not-allowed opacity-60'
                          : 'bg-zinc-900/85 hover:bg-zinc-800/90 border-zinc-700/80 hover:border-zinc-500 text-zinc-200 cursor-pointer'
                      }`}
                    >
                      <Moon className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                      <span className="truncate">นั่งรอในความเงียบ (-1 AP)</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleInspectCell}
                      disabled={stats.ap < 1 || isChoirStandingAtCell}
                      title={
                        isChoirStandingAtCell
                          ? 'ผู้ส่งสารแห่ง The Choir กำลังยืนเฝ้าหน้าซี่กรง — กรุณาทำรายการให้เสร็จสิ้นก่อน'
                          : undefined
                      }
                      className={`text-left min-h-[42px] px-3 py-2 rounded text-xs font-serif border transition flex items-center gap-2 ${
                        stats.ap < 1 || isChoirStandingAtCell
                          ? 'bg-zinc-950 border-zinc-900 text-zinc-600 cursor-not-allowed opacity-60'
                          : 'bg-zinc-900/85 hover:bg-zinc-800/90 border-zinc-700/80 hover:border-amber-700/60 text-zinc-200 cursor-pointer'
                      }`}
                    >
                      <Search className="w-3.5 h-3.5 text-amber-400/90 shrink-0" />
                      <span className="truncate">สำรวจห้องขัง (-1 AP)</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleReadCellNotes}
                      disabled={stats.ap < 1 || isChoirStandingAtCell}
                      title={
                        isChoirStandingAtCell
                          ? 'ผู้ส่งสารแห่ง The Choir กำลังยืนเฝ้าหน้าซี่กรง — กรุณาทำรายการให้เสร็จสิ้นก่อน'
                          : undefined
                      }
                      className={`text-left min-h-[42px] px-3 py-2 rounded text-xs font-serif border transition flex items-center gap-2 ${
                        stats.ap < 1 || isChoirStandingAtCell
                          ? 'bg-zinc-950 border-zinc-900 text-zinc-600 cursor-not-allowed opacity-60'
                          : 'bg-zinc-900/85 hover:bg-zinc-800/90 border-zinc-700/80 hover:border-indigo-700/60 text-zinc-200 cursor-pointer'
                      }`}
                    >
                      <BookOpen className="w-3.5 h-3.5 text-indigo-300 shrink-0" />
                      <span className="truncate">
                        อ่านบันทึกเก่า ({getAvailableCellNotes(stats).length}) (-1 AP)
                      </span>
                    </button>
                  </div>
                  {isChoirStandingAtCell && (
                    <button
                      type="button"
                      onClick={handleChoirCellVisit}
                      className="w-full text-left min-h-[42px] px-3.5 py-2 rounded text-xs font-serif border border-indigo-500/80 bg-indigo-950/60 hover:bg-indigo-900/70 text-indigo-100 shadow-[0_0_16px_rgba(99,102,241,0.3)] transition flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <Eye className="w-4 h-4 text-indigo-300 animate-pulse shrink-0" />
                        <span className="truncate font-semibold">
                          สนทนา / ทำรายการกับผู้ส่งสารแห่ง The Choir (กำลังยืนรอหน้าซี่กรง)
                        </span>
                      </div>
                      <span className="text-[11px] font-mono text-indigo-200 shrink-0">
                        ระยะ {getChoirStage(stats)} · {getChoirStageName(getChoirStage(stats))}
                      </span>
                    </button>
                  )}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => {
                    audioManager.playClick();
                    setShowGiftModal(true);
                  }}
                  disabled={!stats.isHunterPresent || isChoirStandingAtCell}
                  className={`flex-1 min-h-[40px] px-4 py-2 rounded text-xs sm:text-sm font-serif border transition flex items-center justify-center gap-2 ${
                    !stats.isHunterPresent || isChoirStandingAtCell
                      ? 'bg-zinc-950 border-zinc-900 text-zinc-600 cursor-not-allowed'
                      : 'border-amber-700/70 bg-amber-950/40 hover:bg-amber-900/50 text-amber-100 cursor-pointer'
                  }`}
                >
                  <Gift className="w-4 h-4 text-amber-300 shrink-0" />
                  <span>
                    มอบของขวัญให้นักล่า{' '}
                    {isChoirStandingAtCell
                      ? '(นักล่าหลีกทางให้ผู้ส่งสาร)'
                      : !stats.isHunterPresent
                      ? '(ต้องมีนักล่าอยู่ในห้องก่อน)'
                      : '(ดอกไม้ / โอสถ / ของกำนัล)'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => handleOpenErrandRequest('hunter')}
                  disabled={
                    isChoirStandingAtCell ||
                    !stats.isHunterPresent ||
                    stats.lastErrandRequestDayHunter === stats.day
                  }
                  className={`min-h-[40px] px-3.5 py-2 rounded text-xs sm:text-sm font-serif border transition flex items-center justify-center gap-1.5 ${
                    isChoirStandingAtCell ||
                    !stats.isHunterPresent ||
                    stats.lastErrandRequestDayHunter === stats.day
                      ? 'bg-zinc-950 border-zinc-800 text-zinc-500 cursor-not-allowed'
                      : 'border-sky-700/70 bg-sky-950/40 hover:bg-sky-900/55 text-sky-100 cursor-pointer'
                  }`}
                >
                  <Package className="w-4 h-4 text-sky-300 shrink-0" />
                  <span>
                    {isChoirStandingAtCell
                      ? 'ฝากหาของ (นักล่าหลีกทางให้ผู้ส่งสาร)'
                      : !stats.isHunterPresent
                      ? 'ฝากหาของ (นักล่าไม่อยู่ในห้องขัง)'
                      : stats.lastErrandRequestDayHunter === stats.day
                      ? 'ฝากหาของแล้ววันนี้'
                      : 'ฝากหาของจากข้างนอก'}
                  </span>
                </button>
                {stats.oathAccepted === 'hunter' ? (
                  <div className="min-h-[40px] px-3 py-2 rounded text-xs font-serif border border-amber-500/80 bg-amber-950/50 text-amber-200 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                    <span>เครื่องรางคำสาบาน · ล็อกเส้นทางหลัก</span>
                  </div>
                ) : (
                  !stats.oathAccepted &&
                  !isChoirStandingAtCell &&
                  stats.isHunterPresent &&
                  stats.intimacy >= 85 &&
                  stats.obsession >= 80 && (
                    <button
                      type="button"
                      onClick={() => triggerOathProposal('hunter')}
                      className="min-h-[40px] px-3.5 py-2 rounded text-xs font-serif border border-amber-500/90 bg-gradient-to-r from-amber-950/90 to-rose-950/80 hover:from-amber-900 hover:to-rose-900 text-amber-100 flex items-center gap-1.5 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse shrink-0" />
                      <span>เปิดรับคำสาบานนักล่า</span>
                    </button>
                  )
                )}
                {!isChoirStandingAtCell && canCrowAppearAtHomeBase(stats) && (
                  <button
                    onClick={() => {
                      if (!canCrowAppearAtHomeBase(statsRef.current)) return;
                      markVisitedCrowToday();
                      setActiveCompanion('crow');
                      setCrowPoseOverride('unmasked');
                      if (isSecretDuelWoundedReady(statsRef.current, 'crow')) {
                        triggerSecretDuelFollowUpScene('crow');
                      } else if (statsRef.current.storyFlags?.choir_visited_pending_crow_jealousy) {
                        triggerCrowChoirJealousyScene();
                      } else if (statsRef.current.storyFlags?.scholar_pending_crow_reaction) {
                        triggerCrowScholarReactionScene();
                      }
                    }}
                    className="min-h-[40px] px-3.5 py-2 rounded text-xs sm:text-sm font-serif border border-rose-700/80 bg-rose-950/60 hover:bg-rose-900/70 text-rose-100 transition flex items-center justify-center gap-1.5 cursor-pointer"
                    title={
                      currentLocation === 'hunter_safehouse'
                        ? 'อีกาโลหิตแอบตามกลิ่นมาที่หน้าโรงฝึกนักล่าร้าง (เฉพาะตอนที่นักล่าไม่อยู่และมี AP >= 1)'
                        : 'อีกาโลหิตแอบมาหาที่ลูกกรงห้องขังเฉพาะตอนที่นักล่าออกไปลาดตระเวนและมี AP >= 1'
                    }
                  >
                    <Castle className="w-4 h-4 text-rose-300 shrink-0" />
                    <span>
                      {currentLocation === 'hunter_safehouse'
                        ? 'คุยกับอีกาโลหิตหน้าประตูโรงฝึก'
                        : 'คุยกับอีกาโลหิตที่ซี่กรง'}
                    </span>
                  </button>
                )}
              </div>
              {currentLocation === 'hunter_safehouse' && (
                <button
                  type="button"
                  onClick={() => {
                    audioManager.playClick();
                    setShowMedicalCrafting(true);
                  }}
                  className="w-full min-h-[40px] px-4 py-2 rounded text-xs sm:text-sm font-serif border border-emerald-700/70 bg-emerald-950/40 hover:bg-emerald-900/55 text-emerald-100 transition flex items-center justify-between gap-2 cursor-pointer"
                >
                  <div className="flex items-center space-x-2 min-w-0">
                    <FlaskConical className="w-4 h-4 text-emerald-300 shrink-0" />
                    <span className="truncate font-semibold">
                      โต๊ะปรุงยาและเตรียมเสบียง (Workbench &amp; Apothecary)
                    </span>
                  </div>
                  <span className="text-[11px] font-mono text-emerald-200/85 shrink-0">
                    0 AP
                  </span>
                </button>
              )}
              <button
                type="button"
                disabled={isChoirStandingAtCell}
                onClick={() => {
                  audioManager.playClick();
                  if (isChoirStandingAtCell) return;
                  handleSleepAndAdvanceDay();
                }}
                title={
                  isChoirStandingAtCell
                    ? 'ผู้ส่งสารแห่ง The Choir กำลังยืนเฝ้าหน้าซี่กรง — กรุณาทำรายการให้เสร็จสิ้นก่อน'
                    : undefined
                }
                className={`w-full min-h-[42px] px-4 py-2 rounded text-xs sm:text-sm font-serif border transition flex items-center justify-between gap-2 group ${
                  isChoirStandingAtCell
                    ? 'bg-zinc-950 border-zinc-900 text-zinc-600 cursor-not-allowed opacity-60'
                    : 'border-indigo-700/70 bg-indigo-950/45 hover:bg-indigo-900/60 text-indigo-100 cursor-pointer'
                }`}
              >
                <div className="flex items-center space-x-2 min-w-0">
                  <BedDouble className="w-4 h-4 text-indigo-300 shrink-0" />
                  <span className="truncate font-semibold">
                    {currentLocation === 'hunter_safehouse'
                      ? 'พักผ่อนข้างเตาผิงบนเตียงไม้ (Sleep & Rest)'
                      : 'พักผ่อน / นอนหลับบนเตียงฟาง (Sleep & Rest)'}
                  </span>
                </div>
                <span className="text-[11px] font-mono text-indigo-200/85 shrink-0">
                  ข้ามถึงเช้า · HP +20
                </span>
              </button>
              {isHunterLiveChatUnlocked && stats.isHunterPresent && !isChoirStandingAtCell && (
                <button
                  type="button"
                  onClick={() => openLiveFourthWallChat('hunter')}
                  className="w-full min-h-[42px] px-4 py-2 rounded text-xs sm:text-sm font-serif border border-rose-600/85 bg-gradient-to-r from-[#240610] via-[#1c081b] to-[#0b090e] hover:from-[#360918] hover:to-[#240c24] text-rose-100 shadow-[0_0_20px_rgba(225,29,72,0.45)] transition flex items-center justify-between gap-2 cursor-pointer group"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Eye className="w-4 h-4 text-rose-400 animate-pulse shrink-0" />
                    <span className="truncate font-semibold tracking-wide">
                      ✨ แผ่วเสียงกระซิบในความมืด (พิมพ์ข้อความเอง)
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-rose-300/90 shrink-0">
                    ??? {Math.round(stats.hunterAwareness ?? 0)}
                  </span>
                </button>
              )}
            </div>
          )}
          </div>
          </div>

          {/* Mobile Stacked Choices (normal flex flow directly below dialogue box, zero overlap) */}
          {hasActiveChoices && (
            <div className="md:hidden shrink-0 w-full max-h-[34dvh] overflow-y-auto overflow-x-hidden pr-0.5">
              {renderChoiceButtonList(true)}
            </div>
          )}
        </div>
        );
      })()}

      {/* Modals: Standardized max-h-[85dvh] on mobile, sticky top-0 z-50 header, backdrop dismiss */}
      {showInventory && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              audioManager.playClick();
              setShowInventory(false);
            }
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-2 sm:p-4 font-serif"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#121214] border border-zinc-800 w-[95vw] max-w-2xl max-h-[85dvh] sm:max-h-[88dvh] rounded-lg shadow-2xl flex flex-col text-zinc-200 overflow-hidden"
          >
            <div className="sticky top-0 z-50 bg-[#121214]/95 backdrop-blur-md flex justify-between items-center border-b border-zinc-800 px-4 py-3 sm:px-6 sm:py-4 shrink-0 gap-2">
              <div className="flex items-center gap-3 min-w-0">
                <h2 className="text-sm sm:text-lg font-bold text-rose-500 flex items-center space-x-2 min-w-0">
                  <Package className="w-5 h-5 text-amber-500 shrink-0" />
                  <span className="truncate">คลังเสบียงใต้พื้นหิน</span>
                </h2>
                <span className="text-xs font-mono text-amber-300 tabular-nums shrink-0">
                  · 🩸 {stats.bloodEchoes ?? 0} Echoes
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={isChoirStandingAtCell}
                  onClick={() => {
                    audioManager.playClick();
                    if (isChoirStandingAtCell) {
                      showToast(
                        'ผู้ส่งสารแห่ง The Choir กำลังยืนเฝ้าหน้าซี่กรง — กรุณาทำรายการให้เสร็จสิ้นก่อน',
                        '🔒'
                      );
                      return;
                    }
                    if (!isCraftingUnlocked(stats.day)) {
                      showToast(EARLY_GAME_LOCK_MESSAGES.crafting, '🔒');
                      return;
                    }
                    setShowInventory(false);
                    setShowMedicalCrafting(true);
                  }}
                  className={`min-h-[38px] px-3 py-1.5 border rounded-lg text-[11px] sm:text-xs font-semibold flex items-center gap-1.5 transition shrink-0 ${
                    isChoirStandingAtCell
                      ? 'bg-zinc-950 border-zinc-900 text-zinc-600 cursor-not-allowed opacity-60'
                      : isCraftingUnlocked(stats.day)
                      ? 'bg-emerald-950/75 hover:bg-emerald-900/80 border-emerald-600/70 text-emerald-200 cursor-pointer'
                      : 'bg-zinc-950 border-zinc-800 text-zinc-500 hover:border-zinc-700 cursor-pointer'
                  }`}
                >
                  {isCraftingUnlocked(stats.day) && !isChoirStandingAtCell ? (
                    <FlaskConical className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                  ) : (
                    <Lock className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                  )}
                  <span>
                    {isCraftingUnlocked(stats.day) ? 'โต๊ะคราฟต์โอสถ' : 'โต๊ะปรุงยา (วันที่ 3)'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    audioManager.playClick();
                    setShowInventory(false);
                  }}
                  aria-label="ปิดคลังเสบียง"
                  className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800/70 transition cursor-pointer shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 overflow-y-auto flex-1 min-h-0 p-4 sm:p-6">
              {(() => {
                const ownedKeys = Object.keys(stats.inventory).filter(
                  (k) =>
                    Boolean(IT_DATA[k as keyof typeof IT_DATA]) &&
                    (stats.inventory[k as keyof typeof stats.inventory] || 0) > 0
                );
                if (ownedKeys.length === 0) {
                  return (
                    <div className="col-span-full py-10 text-center text-sm text-zinc-400 bg-zinc-950/60 border border-zinc-800 rounded">
                      ไม่มีเสบียงหรือไอเทมเหลืออยู่ในห้องขัง... ลองแอบออกไปสำรวจ ปลูกพืช หรือปรุงยาเพื่อค้นหาเพิ่มเติม
                    </div>
                  );
                }
                return ownedKeys.map((k) => {
                  const item = IT_DATA[k as keyof typeof IT_DATA];
                  const count = stats.inventory[k as keyof typeof stats.inventory] || 0;
                  const isSaline = k === 'salineTincture';
                  const salineCharges = isSaline ? getSalineCharges(stats) : 0;
                  const salineTone = isSaline ? getSalineStatusTone(salineCharges) : 'full';
                  return (
                    <div
                      key={k}
                      className={`bg-zinc-900 border rounded p-3 flex flex-col justify-between ${
                        isSaline && salineTone === 'low'
                          ? 'border-rose-700/80'
                          : isSaline && salineTone === 'partial'
                          ? 'border-amber-700/60'
                          : 'border-zinc-800'
                      }`}
                    >
                      <div>
                        <div className="flex justify-between items-center mb-1.5">
                          <div className="w-9 h-9 bg-zinc-950 border border-zinc-800 rounded flex items-center justify-center">
                            <PixelItemIcon itemKey={k} size={28} />
                          </div>
                          <span className="text-xs font-mono bg-zinc-800 px-2 py-0.5 rounded text-zinc-300 tabular-nums">
                            {isSaline ? `${count} ขวด (${salineCharges} ครั้ง)` : `x${count}`}
                          </span>
                        </div>
                        <h3 className="font-semibold text-sm text-zinc-100">{item.name}</h3>
                        {isSaline ? (
                          <div className="space-y-1 mt-0.5">
                            <p
                              className={`text-xs font-sans font-semibold ${
                                salineTone === 'low' || salineTone === 'empty'
                                  ? 'text-rose-300'
                                  : salineTone === 'partial'
                                  ? 'text-amber-300'
                                  : 'text-sky-300'
                              }`}
                            >
                              {getSalineStatusLabel(salineCharges)}
                            </p>
                            <p className="text-[11px] text-zinc-400 font-sans">{item.desc}</p>
                          </div>
                        ) : (
                          <p className="text-xs text-zinc-400 font-sans">{item.desc}</p>
                        )}
                      </div>
                      {item.effect && Object.keys(item.effect).length > 0 && (
                        <button
                          onClick={() => {
                            if (count <= 0) return;
                            let nextCords = stats.cordsConsumed || 0;
                            if (k === 'umbilicalCord') {
                              nextCords += 1;
                            }
                            const apGain = 'ap' in item.effect ? Number(item.effect.ap || 0) : 0;
                            const hpGain = 'hp' in item.effect ? Number(item.effect.hp || 0) : 0;
                            const healedAdellaWound = Boolean(stats.adellaAbdomenWound && hpGain > 0);
                            setStats((prev) => ({
                              ...prev,
                              ap: apGain > 0 ? Math.min(15, prev.ap + apGain) : prev.ap,
                              cordsConsumed: nextCords,
                              ...(healedAdellaWound ? { adellaAbdomenWound: false } : {}),
                              inventory: {
                                ...prev.inventory,
                                [k]: Math.max(0, (prev.inventory[k as keyof typeof prev.inventory] || 0) - 1),
                              },
                            }));
                            ch(item.effect);
                            const badges = computeStatBadges(item.effect);
                            if (apGain > 0 && hpGain > 0) {
                              triggerFeedbackFX('affection');
                              showToast(`ฟื้นฟู +${apGain} AP และ +${hpGain} HP จาก ${item.name}`, '🍞', k);
                            } else if (apGain > 0) {
                              triggerFeedbackFX('affection');
                              showToast(`ฟื้นฟู +${apGain} AP จาก ${item.name}`, '✨', k);
                            } else if (hpGain > 0) {
                              showToast(
                                healedAdellaWound
                                  ? `ทำแผลที่หน้าท้องสำเร็จและฟื้นฟู +${hpGain} HP จาก ${item.name}`
                                  : `ฟื้นฟู +${hpGain} HP จาก ${item.name}`,
                                '❤️',
                                k
                              );
                            } else {
                              showToast(`ใช้งาน: ${item.name}`, '✦', k);
                            }
                            if (badges.length > 0) {
                              const woundClearedSuffix = healedAdellaWound
                                ? '\n\n🩹 คุณใช้เวชภัณฑ์ล้างและพันปิดบาดแผลหน้าท้องที่ถูก Sister Adella แทงจนเลือดหยุดไหลเรียบร้อยแล้ว'
                                : '';
                              const customNoteText =
                                (k === 'dreamNote'
                                  ? 'คุณคลี่กระดาษยับยู่ยี่ที่เขียนด้วยลายมือของตัวเองจากรอบก่อน... บรรทัดสุดท้ายเปื้อนรอยหมึกสีม่วงคล้ำเขียนซ้ำๆ ว่า "เขาไม่เคยลืมเลยแม้แต่ครั้งเดียว" ภาพความทรงจำที่หลุดลอยค่อยๆ ย้อนกลับเข้าสู่ดวงตาของคุณ'
                                  : k === 'bloodPetal'
                                  ? 'คุณบี้กลีบดอกไม้สีเลือดแห้งกรอบจนแตกเป็นผงละเอียด กลิ่นสนิมเหล็กและเดจาวูฉุนกึกลอยขึ้นมาแตะจมูก ราวกับทั้งห้องขังและตัวเขาเคยเห็นดอกไม้นี้บานท่ามกลางกองเลือดมาก่อนแล้ว'
                                  : apGain > 0 && hpGain > 0
                                  ? `คุณรับประทาน "${item.name}"... ความหิวโหยและอ่อนล้าค่อยๆ บรรเทาลง เรี่ยวแรงกลับมาพร้อมสำรวจต่อ (+${apGain} AP, +${hpGain} HP)`
                                  : apGain > 0
                                  ? `คุณดื่ม "${item.name}"... ความอ่อนล้าค่อยๆ สลายหายไป เรี่ยวแรงและสมาธิกลับคืนมา (+${apGain} AP)`
                                  : hpGain > 0
                                  ? `คุณใช้ "${item.name}"... บาดแผลเริ่มสมานและพลังชีวิตค่อยๆ ฟื้นฟูขึ้น (+${hpGain} HP)`
                                  : `คุณตัดสินใจใช้งาน "${item.name}"... กลิ่นอายลึกลับแผ่ซ่านเข้าสู่ร่างกายของคุณ`) +
                                woundClearedSuffix;
                              openResultReading(
                                'ผู้บรรยาย',
                                customNoteText,
                                undefined,
                                `✦ ใช้งานไอเทม: ${item.name}`,
                                badges
                              );
                            }
                            if (k === 'umbilicalCord' && nextCords >= 3) {
                              setTimeout(() => {
                                enqueueOrRunEvent(() => {
                                  const climax = checkClimaxThresholds({ ...statsRef.current, cordsConsumed: nextCords });
                                  if (climax) triggerClimaxPrompt(climax);
                                });
                              }, 400);
                            }
                          }}
                          disabled={count <= 0}
                          className="mt-3 w-full min-h-[38px] py-1.5 bg-[#881337]/40 hover:bg-[#881337] disabled:opacity-40 text-xs font-semibold uppercase tracking-wider rounded border border-rose-900/50 transition cursor-pointer"
                        >
                          ใช้งาน
                        </button>
                      )}
                      {(k === 'hunterOathCharm' || k === 'ringOfBetrothal') && (
                        <div className="mt-3 w-full py-1.5 px-2.5 text-center text-[11px] font-serif text-amber-200 bg-amber-950/40 border border-amber-700/60 rounded">
                          ✦ ของแทนใจแห่งคำสาบาน · ผูกพันเส้นทางหลักถาวร
                        </div>
                      )}
                      {(k === 'silverWhistle' || k === 'sinisterBell') && (
                        <button
                          onClick={() => {
                            if (count <= 0) return;
                            audioManager.playClick();
                            setShowInventory(false);
                            handleReturnBondItem(k === 'silverWhistle' ? 'hunter' : 'crow');
                          }}
                          disabled={count <= 0}
                          className="mt-3 w-full min-h-[38px] py-1.5 px-2.5 bg-zinc-950 hover:bg-rose-950/70 disabled:opacity-40 text-xs font-serif font-semibold text-rose-200 rounded border border-rose-800/70 transition cursor-pointer"
                        >
                          ยื่นคืนให้เจ้าของ
                        </button>
                      )}
                    </div>
                  );
                });
              })()}
            </div>
          </div>
        </div>
      )}

      {showBloodRitual && (
        <BloodRitualModal
          stats={stats}
          activeCompanion={activeCompanion}
          isHunterPresentHere={
            (isHomeBaseLoc(currentLocation) && stats.isHunterPresent) ||
            (isEscortedOutside && activeCompanion === 'hunter' && stats.isHunterPresent)
          }
          onExecute={handleBloodRitualExecute}
          onOpenCrafting={() => {
            audioManager.playClick();
            if (isChoirStandingAtCell) {
              showToast(
                'ผู้ส่งสารแห่ง The Choir กำลังยืนเฝ้าหน้าซี่กรง — กรุณาทำรายการให้เสร็จสิ้นก่อน',
                '🔒'
              );
              return;
            }
            if (!isCraftingUnlocked(stats.day)) {
              showToast(EARLY_GAME_LOCK_MESSAGES.crafting, '🔒');
              return;
            }
            setShowBloodRitual(false);
            setShowMedicalCrafting(true);
          }}
          onClose={() => setShowBloodRitual(false)}
        />
      )}

      {showMedicalCrafting && (
        <MedicalCraftingModal
          stats={stats}
          onCraft={handleCraftMedicalItem}
          onClose={() => setShowMedicalCrafting(false)}
        />
      )}

      {showApothecaryLocation && (
        <ApothecaryTradeModal
          stats={stats}
          locationId={showApothecaryLocation}
          onBuyItem={(itemKey: InventoryItemKey, price: number) => {
            if ((statsRef.current.bloodEchoes ?? 0) < price) return;
            playerActedAfterLoadRef.current = true;
            setStats((prev) => {
              const paid = {
                ...prev,
                bloodEchoes: Math.max(0, (prev.bloodEchoes ?? 0) - price),
              };
              if (itemKey === 'salineTincture') {
                return addSalineBottles(paid, 1);
              }
              return {
                ...paid,
                inventory: {
                  ...paid.inventory,
                  [itemKey]: (paid.inventory[itemKey] || 0) + 1,
                },
              };
            });
            audioManager.playSuccessChime();
            const itemName = IT_DATA[itemKey as keyof typeof IT_DATA]?.name || itemKey;
            showToast(
              itemKey === 'salineTincture'
                ? `ซื้อ ${itemName} +4 ครั้งใช้งาน (-${price} Echoes)`
                : `ซื้อ ${itemName} (-${price} Echoes)`,
              '🧪',
              itemKey
            );
          }}
          onSellItem={(itemKey: InventoryItemKey, price: number) => {
            if ((statsRef.current.inventory[itemKey] || 0) <= 0) return;
            playerActedAfterLoadRef.current = true;
            setStats((prev) => {
              if (itemKey === 'salineTincture') {
                const curCharges = getSalineCharges(prev);
                const nextCharges = Math.max(0, curCharges - SALINE_CHARGES_PER_BOTTLE);
                return {
                  ...prev,
                  bloodEchoes: (prev.bloodEchoes ?? 0) + price,
                  salineCharges: nextCharges,
                  inventory: {
                    ...prev.inventory,
                    salineTincture: getSalineBottleCount(nextCharges),
                  },
                };
              }
              return {
                ...prev,
                bloodEchoes: (prev.bloodEchoes ?? 0) + price,
                inventory: {
                  ...prev.inventory,
                  [itemKey]: Math.max(0, (prev.inventory[itemKey] || 0) - 1),
                },
              };
            });
            audioManager.playSuccessChime();
            const itemName = IT_DATA[itemKey as keyof typeof IT_DATA]?.name || itemKey;
            showToast(`ขาย ${itemName} (+${price} Echoes)`, '🪙', itemKey);
          }}
          onCraft={handleCraftMedicalItem}
          onClose={() => setShowApothecaryLocation(null)}
        />
      )}

      {showExploration && (
        <ExplorationSubMenuModal
          stats={stats}
          guardedness={stats.guardedness}
          isHunterPresent={stats.isHunterPresent}
          isBloodMoon={stats.isBloodMoon}
          initialLocationId={exploreInitialLocation}
          travelMode={exploreTravelMode}
          lockedOutsideNpcLabel={
            exploreInitialLocation &&
            outsideNpcLockRef.current?.parentLoc === exploreInitialLocation
              ? outsideNpcLockRef.current.label
              : null
          }
          onTravelOnly={handleTravelOnlyOutside}
          onExecuteSubAction={handleExecuteSubAction}
          onOpenGarden={() => {
            setShowExploration(false);
            setExploreInitialLocation(null);
            setShowGarden(true);
          }}
          onClose={() => {
            setShowExploration(false);
            setExploreInitialLocation(null);
          }}
        />
      )}

      {/* Low AP Outside Warning Modal (AP <= 3) */}
      {lowApWarningOpen && !isHomeBaseLoc(currentLocation) && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              audioManager.playClick();
              lowApDismissedForRunRef.current = true;
              setLowApWarningOpen(false);
            }
          }}
          className="fixed inset-0 z-[55] flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 sm:p-4 font-serif animate-fadeIn"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-[95vw] max-w-md max-h-[85dvh] bg-[#121216] border border-amber-700/75 rounded-lg shadow-[0_0_40px_rgba(0,0,0,0.9)] flex flex-col overflow-hidden text-zinc-100"
          >
            <div className="sticky top-0 z-50 bg-[#121216]/95 backdrop-blur-md flex items-center justify-between gap-2 px-4 py-3 border-b border-amber-900/50 shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
                <h3 className="text-sm sm:text-base font-bold text-amber-300 truncate">
                  พละกำลัง (AP) ใกล้หมดแล้ว ({stats.ap}/10)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  audioManager.playClick();
                  lowApDismissedForRunRef.current = true;
                  setLowApWarningOpen(false);
                }}
                aria-label="ปิดคำเตือน"
                className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800/70 transition cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-y-auto flex-1 min-h-0 p-4 sm:p-5 space-y-4">
              <p className="text-xs sm:text-sm text-zinc-300 font-sans leading-relaxed">
                พละกำลัง (AP) ของเจ้าใกล้หมดแล้ว ต้องการกลับห้องขังเลยหรือไม่?
              </p>

              <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  audioManager.playClick();
                  setLowApWarningOpen(false);
                  handleReturnToCell();
                }}
                className="w-full min-h-[42px] px-4 py-2 rounded border border-sky-700/80 bg-sky-950/55 hover:bg-sky-900/70 text-sky-100 text-xs sm:text-sm font-semibold transition flex items-center justify-between cursor-pointer"
              >
                <span>กลับสู่ห้องขังใต้ดินทันที</span>
                <span>◀</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  audioManager.playClick();
                  setLowApWarningOpen(false);
                  lowApDismissedForRunRef.current = true;
                  setShowInventory(true);
                }}
                className="w-full min-h-[42px] px-4 py-2 rounded border border-emerald-700/80 bg-emerald-950/55 hover:bg-emerald-900/70 text-emerald-100 text-xs sm:text-sm font-semibold transition flex items-center justify-between cursor-pointer"
              >
                <span>เปิดกระเป๋าใช้ไอเทมฟื้นฟู AP (เช่น ขนมปัง / ชาสมุนไพร)</span>
                <Package className="w-4 h-4 text-emerald-300 shrink-0" />
              </button>

              <button
                type="button"
                onClick={() => {
                  audioManager.playClick();
                  lowApDismissedForRunRef.current = true;
                  setLowApWarningOpen(false);
                }}
                className="w-full min-h-[42px] px-4 py-2 rounded border border-zinc-700 bg-zinc-900/90 hover:bg-zinc-800 text-zinc-200 text-xs sm:text-sm font-semibold transition flex items-center justify-between cursor-pointer"
              >
                <span>ฝืนอยู่ต่ออีกสักพัก</span>
                <span>▶</span>
              </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showGarden && (
        <GardenPlotModal
          plots={stats.gardenPlots}
          currentDay={stats.day}
          ap={stats.ap}
          seeds={{
            lumenSeed: stats.inventory.lumenSeed || 0,
            bloodRoseSeed: stats.inventory.bloodRoseSeed || 0,
            moonFlowerSeed: stats.inventory.moonFlowerSeed || 0,
            bloodHerbSeed: stats.inventory.bloodHerbSeed || 0,
            subterraneanFruitSeed: stats.inventory.subterraneanFruitSeed || 0,
          }}
          boneMeal={stats.inventory.boneMeal || 0}
          onTill={handleTillPlot}
          onPlant={handlePlantSeed}
          onWater={handleWaterPlot}
          onFertilize={handleFertilizePlot}
          onHarvest={handleHarvestPlot}
          onForageGarden={handleForageGarden}
          onClose={() => setShowGarden(false)}
        />
      )}

      {showGallery && (
        <CutsceneGalleryModal
          cgs={cgs}
          endings={endings}
          onClose={() => setShowGallery(false)}
          onSelectCG={() => {}}
          onReplayCG={handleReplayCG}
          onReplayEnding={handleReplayEnding}
        />
      )}

      {showFlowchart && (
        <StoryFlowchartModal
          stats={stats}
          endings={endings}
          onRewindToCheckpoint={handleRewindToCheckpoint}
          onClose={() => setShowFlowchart(false)}
        />
      )}

      {showDialogueLog && (
        <DialogueLogModal
          day={stats.day}
          entries={dialogueLog}
          onClose={() => setShowDialogueLog(false)}
        />
      )}

      {showEnding30Glitch && (
        <Ending30FoundYouOverlay
          onComplete={() => {
            setShowEnding30Glitch(false);
            const end30 = ENDINGS_DATA.find((e) => e.id === 30);
            if (end30) {
              setActiveEpilogue(end30);
            }
          }}
        />
      )}

      {activeEpilogue && (
        <EpilogueModal
          ending={activeEpilogue}
          totalEndings={endings.length}
          onClose={() => setActiveEpilogue(null)}
          onReturnToTitle={onReturnToTitle}
        />
      )}

      {showSaveModal && (
        <SaveLoadModal
          stats={stats}
          endings={endings}
          currentLocation={currentLocation}
          activeCompanion={activeCompanion}
          onClose={() => setShowSaveModal(false)}
          onSaveLocal={(label) => {
            audioManager.playSuccessChime();
            showToast(`บันทึกสำเร็จ: ${label}`, '💾');
          }}
          onLoadDecoded={(loadedStats, unlockedEndingIds, code, loadedLocation, loadedCompanion) => {
            // Hard-guard: NEVER allow any ending to auto-trigger immediately upon loading a save
            markSaveJustLoaded();
            playerActedAfterLoadRef.current = false;
            ending30FiredRef.current = false;
            autoTriggeredChoirDayRef.current = null;
            prevMaxAwareRef.current = Math.max(
              loadedStats.hunterAwareness ?? 0,
              loadedStats.crowAwareness ?? 0
            );
            prevInsightRef.current = loadedStats.insight ?? 0;
            setShowEnding30Glitch(false);
            setActiveEpilogue(null);
            setActiveSceneCgSrc(null);
            setLowApWarningOpen(false);
            lowApDismissedForRunRef.current = false;
            hunterEscortActiveRef.current = false;
            resetOutsideTracking();
            setStats(loadedStats);
            if (loadedLocation) {
              setCurrentLocation(loadedLocation);
            }
            if (loadedCompanion) {
              setActiveCompanion(loadedCompanion);
            }
            setCrowPoseOverride(undefined);
            setMariaPoseOverride(undefined);
            setMariaEmotionOverride(undefined);
            setDwellerPoseOverride(undefined);
            setDwellerEmotionOverride(undefined);
            setAriannaPoseOverride(undefined);
            setAriannaEmotionOverride(undefined);
            setAdellaPoseOverride(undefined);
            setAdellaEmotionOverride(undefined);
            setIosefkaPoseOverride(undefined);
            setIosefkaEmotionOverride(undefined);
            setChoirPoseOverride(undefined);
            setChoirEmotionOverride(undefined);
            setIsEscortedOutside(
              Boolean(
                loadedLocation &&
                  !isHomeBaseLoc(loadedLocation) &&
                  (loadedCompanion || activeCompanion) === 'hunter' &&
                  loadedStats.isHunterPresent
              )
            );
            setFourthWallDirectGaze(false);
            isSceneReadingRef.current = false;
            viewModeRef.current = 'HUB';
            hasChoicesRef.current = false;
            pendingEventQueueRef.current = [];
            pendingHunterPresenceRollPhaseRef.current = null;
            setViewMode('HUB');
            if (unlockedEndingIds.length > 0) {
              unlockedEndingIds.forEach((id) => onUnlockEnding(id));
            }
            setShowSaveModal(false);
            audioManager.playSuccessChime();
            showToast(`โหลดเซฟ ${code} เรียบร้อยแล้ว!`, '✨');
            if (!tryTriggerPostEndingLoadAnomaly(loadedStats, loadedCompanion)) {
              openResultReading(
                'ผู้บรรยาย',
                `ย้อนคืนสู่ความทรงจำเดิมเรียบร้อยแล้ว: วันที่ ${loadedStats.day} (${loadedStats.timePhase}) แสงจันทร์ยังคงสะท้อนเงาของนักล่าในห้องขัง...`
              );
            }
          }}
        />
      )}
      {activeInlineChapelQTE && (
        <InlineChapelQTE
          title={activeInlineChapelQTE.title}
          warningSpeaker={activeInlineChapelQTE.warningSpeaker}
          warningLine={activeInlineChapelQTE.warningLine}
          actionLabel={activeInlineChapelQTE.actionLabel}
          durationMs={activeInlineChapelQTE.durationMs}
          onResolve={activeInlineChapelQTE.onResolve}
        />
      )}
      {activeQTE && (
        <SurvivalQTEModal
          challenge={activeQTE.challenge}
          summons={
            activeQTE.challenge.locationId === 'cainhurst_throne'
              ? undefined
              : {
                  canShowWhistle: (stats.inventory.silverWhistle || 0) > 0,
                  whistleUsedToday: stats.lastWhistleSummonDay === stats.day,
                  canAffordWhistle: stats.ap >= 1,
                  canShowBell: (stats.inventory.sinisterBell || 0) > 0,
                  bellUsedToday: stats.lastBellSummonDay === stats.day,
                  canAffordBell: stats.hp > 15,
                  sameDayClashWarningForWhistle: stats.lastBellSummonDay === stats.day,
                  sameDayClashWarningForBell: stats.lastWhistleSummonDay === stats.day,
                  onSummonHunter: () => {
                    const current = activeQTE;
                    const snap = statsRef.current;
                    if (snap.lastWhistleSummonDay === snap.day || snap.ap < 1) return;
                    setActiveQTE(null);
                    consumeAp(1);
                    const crowHeard = Math.random() < 0.3;
                    const calledBothToday = snap.lastBellSummonDay === snap.day;
                    const summonDelta: Partial<GameStats> = {
                      intimacy: 2,
                      ...(crowHeard ? { crowObsession: 4, crowGuardedness: 2 } : {}),
                    };
                    setStats((prev) => ({
                      ...prev,
                      lastWhistleSummonDay: prev.day,
                      ...(crowHeard ? { crowHeardWhistleDay: prev.day } : {}),
                    }));
                    ch(summonDelta);
                    setActiveCompanion('hunter');
                    hunterEscortActiveRef.current = true;
                    setIsEscortedOutside(true);
                    setCurrentLocation(current.challenge.locationId);
                    setCurrentPose('combat');
                    triggerFeedbackFX('affection');
                    triggerImpactFX('clash', true, 'sawCleaver', current.challenge.enemyWeapon || 'sawCleaver');

                    const heardNote = crowHeard
                      ? '\n\n🦅 เสียงนกหวีดเงินกังวานสะท้อนไปถึงเงาหลังคาวิหาร — อีกาโลหิตได้ยินเสียงเรียกนั้นเข้าแล้ว!'
                      : '';
                    const rescueIntro =
                      `ฟิ้ววว!! เสียงนกหวีดเงินดังแหลมแหวกหมอกยาร์แธม! ชั่วพริบตานั้น Male Hunter พุ่งทะลุเงามืดเข้าฟันศัตรูด้วย Saw Cleaver ปกป้องคุณไว้ได้ทันท่วงที (-1 AP, ไม่เสีย HP)\n\n"...เป่านกหวีดเรียกจริงเสียด้วยนะ หมอ... ยืนอยู่ข้างหลังข้าไว้!"${heardNote}`;
                    const badges = [
                      { key: 'ap', label: 'AP', delta: -1 },
                      ...computeStatBadges(summonDelta),
                    ];
                    showToast(
                      crowHeard
                        ? 'เป่านกหวีดเรียก Male Hunter! (-1 AP · อีกาโลหิตได้ยินเสียง)'
                        : 'เป่านกหวีดเรียก Male Hunter สำเร็จ! (-1 AP)',
                      '🎶',
                      'silverWhistle'
                    );
                    if (calledBothToday && currentLocation === 'garden') {
                      triggerThreeWayClash(rescueIntro, badges);
                      return;
                    }
                    current.onSuccess(`${rescueIntro}\n\n`, badges);
                  },
                  onSummonCrow: () => {
                    const current = activeQTE;
                    const snap = statsRef.current;
                    if (snap.lastBellSummonDay === snap.day || snap.hp <= 15) return;
                    setActiveQTE(null);
                    const hunterSmellsOnReturn = Math.random() < 0.4;
                    const calledBothToday = snap.lastWhistleSummonDay === snap.day;
                    const summonDelta: Partial<GameStats> = {
                      hp: -15,
                      crowAffinity: 2,
                      crowIntimacy: 2,
                    };
                    setStats((prev) => ({
                      ...prev,
                      lastBellSummonDay: prev.day,
                      hunterSmellBellCainhurstPending:
                        prev.hunterSmellBellCainhurstPending || hunterSmellsOnReturn,
                    }));
                    ch(summonDelta);
                    markVisitedCrowToday();
                    setActiveCompanion('crow');
                    setCurrentLocation(current.challenge.locationId);
                    setCrowPoseOverride('dash');
                    triggerFeedbackFX('obsession');
                    triggerImpactFX('clash', true, 'chikage', current.challenge.enemyWeapon || 'sawCleaver');

                    const rescueIntro =
                      'กริ๊ง...! เสียงกระดิ่งอาฆาตสั่นก้องท่ามกลางหมอกเย็นพร้อมหยดเลือดของคุณ! ร่างในผ้าคลุมขนอีกาสีดำพุ่งวาบดุจสายฟ้า ตวัดดาบ Chikage สีชาดฟาดฟันศัตรูจนกระเด็น (-15 HP)\n\n"เรียกหาข้าด้วยเลือดของเจ้าเองเลยงั้นรึ หมอน้อย... ถอยไปเสีย เดี๋ยวคมดาบนี้จะกวาดล้างพวกมันให้สิ้น!"';
                    const badges = computeStatBadges(summonDelta);
                    showToast('สั่นกระดิ่งอาฆาตเรียก Bloody Crow! (-15 HP)', '🔔', 'sinisterBell');
                    if (calledBothToday && currentLocation === 'garden') {
                      triggerThreeWayClash(rescueIntro, badges);
                      return;
                    }
                    current.onSuccess(`${rescueIntro}\n\n`, badges);
                  },
                }
          }
          onResolve={(tier: QTEResultTier) => {
            const current = activeQTE;
            setActiveQTE(null);

            const rollOutdoorDropNote = (survivedFast: boolean): string => {
              if (current.challenge.isAlfredArdeoDuel) return '';
              const loc = current.challenge.locationId;
              const isCainhurstZone =
                loc === 'cainhurst_entrance' ||
                loc === 'cainhurst_hallway' ||
                loc === 'cainhurst';
              const dregsChance = isCainhurstZone
                ? survivedFast
                  ? 0.9
                  : 0.55
                : loc === 'tomb_of_oedon'
                ? survivedFast
                  ? 0.45
                  : 0.25
                : 0;
              if (dregsChance > 0 && Math.random() < dregsChance) {
                setStats((prev) => ({
                  ...prev,
                  inventory: {
                    ...prev.inventory,
                    bloodDregs: (prev.inventory.bloodDregs || 0) + 1,
                  },
                }));
                showToast(
                  'ได้รับ: หยาดโลหิตต้องสาป (Blood Dregs) x1! (นำไปถวายแด่ราชินี Annalise)',
                  '🩸',
                  'bloodDregs'
                );
                return '🩸 คุณเก็บ "หยาดโลหิตต้องสาป (Blood Dregs) x1" จากร่างศัตรูที่ล้มลง (สามารถนำไปถวายแด่ราชินี Annalise เพื่อรับพรโลหิตได้)\n\n';
              }

              const dropChance =
                loc === 'forbidden_woods'
                  ? survivedFast
                    ? 1.0
                    : 0.7
                  : survivedFast
                  ? 0.75
                  : 0.45;
              if (Math.random() >= dropChance) return '';
              setStats((prev) => ({
                ...prev,
                inventory: {
                  ...prev.inventory,
                  vermin: (prev.inventory.vermin || 0) + 1,
                },
              }));
              showToast(
                'ได้รับ: หนอนปรสิต Vermin x1 จากซากอสูร! (นำไปเหยียบต่อหน้า Valtr)',
                '🐛',
                'vermin'
              );
              return '🐛 คุณพบ "หนอนปรสิต Vermin x1" กลิ้งหลุดออกมาจากร่างอสูรที่พ่ายแพ้ (สามารถนำไปเหยียบทำลายต่อหน้า Valtr แห่งสมาพันธ์ได้)\n\n';
            };

            if (tier === 'fast') {
              triggerFeedbackFX('affection');
              audioManager.playSuccessChime();
              triggerImpactFX('blood_flash', true);
              ch({ bloodEchoes: 35 });
              const dropNote = rollOutdoorDropNote(true);
              if (!dropNote) {
                showToast('หลบหลีกไวมาก! รอดพ้นโดยไม่เสีย HP (+35 Echoes)', '✦');
              }
              current.onSuccess(
                `${current.challenge.successText} (+35 Blood Echoes)\n\n${dropNote}`
              );
              return;
            }
            if (tier === 'close') {
              if (tryDynamicRescue(current.challenge.locationId, false, current.challenge.enemyWeapon)) {
                return;
              }
              const grazeLoss = current.challenge.grazeHpLoss;
              const grazeSuspicion = 5;
              const grazeDelta = {
                hp: -grazeLoss,
                bloodEchoes: 20,
                churchSuspicion: grazeSuspicion,
              };
              ch(grazeDelta);
              const dropNote = rollOutdoorDropNote(false);
              if (!dropNote) {
                showToast(
                  `หลบได้เฉียดฉิว! ทิ้งรอยเลือดไว้ข้างนอก (HP -${grazeLoss}, ระแวง +${grazeSuspicion}, +20 Echoes)`,
                  '⚠️'
                );
              }
              current.onSuccess(
                `${current.challenge.closeCallText} (โดนเฉี่ยว HP -${grazeLoss}, ทิ้งรอยเลือด ระแวงศาสนจักร +${grazeSuspicion}, +20 Echoes)\n\n${dropNote}`,
                computeStatBadges(grazeDelta)
              );
              return;
            }
            if (current.onFail) {
              current.onFail(tier);
              return;
            }
            // 'timeout' or 'wrong' -> roll automatic Ally Rescue according to displayed <= 45% Nearby Chance!
            applyPlayerDamage(
              current.challenge.hpLoss,
              current.challenge.sanityLoss,
              current.challenge.failText,
              current.challenge.locationId,
              tier === 'timeout'
                ? '⚠️ หมดเวลา QTE! ถูกโจมตีเต็มแรง (บาดเจ็บหนัก)'
                : '⚠️ กดผิดจังหวะ! ถูกโจมตีเต็มแรง (บาดเจ็บหนัก)',
              current.challenge.enemyWeapon || 'sawCleaver'
            );
          }}
        />
      )}

      {showGiftModal && (
        <GiftModal
          recipient={activeCompanion === 'crow' ? 'crow' : 'hunter'}
          inventory={stats.inventory}
          onGiveGift={handleGiveGift}
          onClose={() => setShowGiftModal(false)}
        />
      )}

      {showRelationships && (
        <RelationshipsModal
          stats={stats}
          initialTab={
            isChoirStandingAtCell || activeCompanion === 'choir'
              ? 'choir'
              : activeCompanion === 'crow'
              ? 'crow'
              : 'hunter'
          }
          presentCompanion={
            isChoirStandingAtCell || activeCompanion === 'choir'
              ? 'choir'
              : activeCompanion === 'crow'
              ? 'crow'
              : activeCompanion === 'hunter' &&
                  stats.isHunterPresent &&
                  (isHomeBaseLoc(currentLocation) || isEscortedOutside)
                ? 'hunter'
                : null
          }
          onClose={() => setShowRelationships(false)}
        />
      )}

      {namingPromptTarget && (
        <PlayerNamingModal
          askedBy={namingPromptTarget}
          onCancel={() => setNamingPromptTarget(null)}
          onConfirmName={(chosenName) => {
            const askedBy = namingPromptTarget;
            const prevMetaName = loadCrossRunMemory().lastPlayerName;
            const cycleNow = getCurrentCycle();
            recordCrossRunPlayerName(chosenName);

            playerActedAfterLoadRef.current = true;
            setNamingPromptTarget(null);
            setStats((prev) => ({
              ...prev,
              playerName: chosenName,
              nameAskedBy: askedBy,
              nameAcknowledgedByOther: false,
            }));
            showToast(`บันทึกนามของคุณแล้ว: ${chosenName}`, '🕯️');

            const easterEgg = detectCanonNameEasterEgg(chosenName, askedBy);
            const crossEval = evaluateCrossRunPlayerName(
              chosenName,
              cycleNow,
              prevMetaName,
              askedBy
            );

            if (easterEgg && crossEval) {
              setFourthWallDirectGaze(true);
              triggerImpactFX('crimson', true);
              audioManager.playHeartbeat();
              ch(easterEgg.statDelta);
              openResultReading(
                easterEgg.speaker,
                easterEgg.reactionText,
                [
                  {
                    text: 'สบตาอีกฝ่ายต่อ...',
                    action: () => {
                      setFourthWallDirectGaze(true);
                      triggerImpactFX('crimson', true);
                      audioManager.playHeartbeat();
                      ch(crossEval.statDelta);
                      openResultReading(
                        crossEval.speaker,
                        crossEval.reactionText,
                        undefined,
                        crossEval.kind === 'same_name'
                          ? '👁️ ความทรงจำข้ามวัฏจักร'
                          : '👁️ พิรุธการเปลี่ยนนาม',
                        computeStatBadges(crossEval.statDelta),
                        true
                      );
                    },
                  },
                ],
                `🗝️ นามต้องห้าม (${easterEgg.matchedLabel})`,
                computeStatBadges(easterEgg.statDelta),
                true
              );
              return;
            }

            if (easterEgg) {
              setFourthWallDirectGaze(true);
              triggerImpactFX('crimson', true);
              audioManager.playHeartbeat();
              ch(easterEgg.statDelta);
              openResultReading(
                easterEgg.speaker,
                easterEgg.reactionText,
                undefined,
                `🗝️ นามต้องห้าม (${easterEgg.matchedLabel})`,
                computeStatBadges(easterEgg.statDelta),
                true
              );
              return;
            }

            if (crossEval) {
              setFourthWallDirectGaze(true);
              triggerImpactFX('crimson', true);
              audioManager.playHeartbeat();
              ch(crossEval.statDelta);
              openResultReading(
                crossEval.speaker,
                crossEval.reactionText,
                undefined,
                crossEval.kind === 'same_name'
                  ? '👁️ ความทรงจำข้ามวัฏจักร'
                  : '👁️ พิรุธการเปลี่ยนนาม',
                computeStatBadges(crossEval.statDelta),
                true
              );
              return;
            }

            const warmDelta: Partial<GameStats> =
              askedBy === 'crow'
                ? { crowAffinity: 3, crowIntimacy: 3 }
                : { intimacy: 3, familiarity: 3 };
            audioManager.playSuccessChime();
            triggerFeedbackFX('affection');
            ch(warmDelta);
            openResultReading(
              askedBy === 'crow' ? 'อีกาโลหิตแห่งเคนเฮิร์สต์' : 'นักล่าปริศนา',
              askedBy === 'crow'
                ? `อีกาโลหิตทวนนามนั้นในลำคออย่างเชื่องช้าราวกับกำลังลิ้มรสไวน์โลหิตชั้นดี\n\n"'${chosenName}'... ช่างเป็นนามที่ติดอยู่ในปลายลิ้นของข้าเสียจริง ต่อไปนี้เมื่อราตรีโรยตัว ข้าจะกระซิบเรียกชื่อ '${chosenName}' ให้ก้องไปทั่วสายลมแห่งยาร์นัม"`
                : `นักล่าทอดสายตาลงเล็กน้อย ก่อนพึมพำนามของคุณซ้ำเบาๆ ราวกับกลัวว่าเสียงลมหายใจจะพัดพามันเลือนหายไป\n\n"'${chosenName}'... ข้าจะจำชื่อนี้ไว้ให้ขึ้นใจ ขอบคุณที่บอกข้า... '${chosenName}'"` ,
              undefined,
              askedBy === 'crow' ? '🩸 จารึกนามแห่งโลหิต' : '🕯️ นามที่ถูกจดจำ',
              computeStatBadges(warmDelta)
            );
          }}
        />
      )}

      {confirmEnding28Open && (
        <div className="fixed inset-0 z-[75] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-[#0d0d11] border border-rose-800/70 rounded-xl p-5 sm:p-6 shadow-[0_0_40px_rgba(136,19,55,0.45)] space-y-5 text-center">
            <p className="text-sm sm:text-base font-serif text-zinc-100 leading-relaxed">
              นี่คือตอนจบ เกมจะจบทันที ยืนยันหรือไม่
            </p>
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  audioManager.playChoiceSelect();
                  setConfirmEnding28Open(false);
                  triggerEnding(28);
                }}
                className="min-h-[42px] px-5 py-2 bg-[#881337] hover:bg-rose-700 text-zinc-100 text-xs sm:text-sm font-semibold rounded-lg border border-rose-500/70 transition cursor-pointer"
              >
                ยืนยัน
              </button>
              <button
                type="button"
                onClick={() => {
                  audioManager.playClick();
                  setMariaPoseOverride('standing');
                  setMariaEmotionOverride('calm');
                  setConfirmEnding28Open(false);
                }}
                className="min-h-[42px] px-5 py-2 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 text-xs sm:text-sm font-semibold rounded-lg border border-zinc-700 transition cursor-pointer"
              >
                ยกเลิก
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
