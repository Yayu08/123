import { GameStats, EndingInfo, TimePhase, LocationType, CompanionId } from '../types/game';

const AUTOSAVE_KEY = 'blood_lumenflower_autosave_v1';
const META_KEY = 'blood_lumenflower_meta_v1';
const SLOTS_KEY = 'blood_lumenflower_slots_v1';
const QUICKSAVE_KEY = 'blood_lumenflower_quicksave_v1';

const TIME_PHASES: TimePhase[] = ['รุ่งสาง', 'เช้า', 'บ่าย', 'พลบค่ำ', 'รัตติกาล'];

const EIGHT_BUCKETS = [0, 14, 28, 42, 56, 70, 85, 100];
const FIVE_BUCKETS = [0, 25, 50, 75, 100];
const CROW_FOUR_BUCKETS = [10, 40, 75, 95];
// 10 signature endings encoded in the compact 6-char cross-device code;
// localStorage META_KEY tracks all 30 ending IDs individually.
const CODE_ENDING_IDS = [1, 5, 9, 10, 11, 12, 19, 20, 21, 22];
const HUNTER_ENDING_IDS = [1, 4, 5, 6, 7, 8, 9, 10, 21, 22];
const CROW_ENDING_IDS = [11, 12, 13, 14, 15, 16, 17, 18, 19, 20];
export const FOURTH_WALL_ENDING_IDS = [19, 20, 21, 22, 29, 30];
const CHOICE_MEMORY_KEY = 'blood_lumenflower_choice_mem_v1';
const FOURTH_WALL_HISTORY_KEY = 'blood_lumenflower_fw_history_v1';
const CORRUPTED_REALITY_KEY = 'blood_lumenflower_corrupted_v1';

export type CorruptionReason = 'save_bounds' | 'save_checksum';

export function computeSaveIntegrityHash(stats: Partial<GameStats>): string {
  const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? Math.round(v) : 0);
  const payload = [
    num(stats.day),
    num(stats.hp),
    num(stats.sanity),
    num(stats.insight),
    num(stats.intimacy),
    num(stats.obsession),
    num(stats.guardedness),
    num(stats.familiarity),
    num(stats.crowAffinity),
    num(stats.crowIntimacy),
    num(stats.crowObsession),
    num(stats.crowGuardedness),
    num(stats.bloodEchoes),
  ].join('|');
  // Salted FNV-1a 32-bit checksum for save integrity detection
  let hash = 0x811c9dc5;
  const salted = `BLF:${payload}:OEDON`;
  for (let i = 0; i < salted.length; i++) {
    hash ^= salted.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

export function readCorruptedRealityFlag(): CorruptionReason | null {
  try {
    const raw = localStorage.getItem(CORRUPTED_REALITY_KEY);
    if (raw === 'save_bounds' || raw === 'save_checksum') {
      return raw;
    }
    if (raw === '1' || raw === 'true') return 'save_checksum';
    return null;
  } catch {
    return null;
  }
}

export function markRealityCorrupted(reason: CorruptionReason): void {
  try {
    localStorage.setItem(CORRUPTED_REALITY_KEY, reason);
  } catch {
    // Ignore storage errors silently
  }
}

export function clearCorruptedRealityFlag(): void {
  try {
    localStorage.removeItem(CORRUPTED_REALITY_KEY);
  } catch {
    // Ignore storage errors silently
  }
}

function checkStatsBoundsAndHash(
  rawStats: unknown,
  storedHash?: unknown
): CorruptionReason | null {
  if (!rawStats || typeof rawStats !== 'object') return 'save_checksum';
  const s = rawStats as Record<string, unknown>;

  // Respect legitimate maxHp increases from in-game items/relics (avoid false positives when maxHp > 100)
  let effectiveMaxHp = 100;
  if ('maxHp' in s && s.maxHp !== undefined && s.maxHp !== null) {
    const rawMaxHp = s.maxHp;
    if (typeof rawMaxHp !== 'number' || !Number.isFinite(rawMaxHp) || rawMaxHp <= 0 || rawMaxHp > 999) {
      return 'save_bounds';
    }
    effectiveMaxHp = Math.max(100, rawMaxHp);
  }

  if ('hp' in s && s.hp !== undefined && s.hp !== null) {
    const hpVal = s.hp;
    if (typeof hpVal !== 'number' || !Number.isFinite(hpVal) || hpVal < 0 || hpVal > effectiveMaxHp) {
      return 'save_bounds';
    }
  }

  const boundedKeys = ['intimacy', 'obsession', 'crowAffinity', 'insight'];
  for (const key of boundedKeys) {
    if (key in s && s[key] !== undefined && s[key] !== null) {
      const val = s[key];
      if (typeof val !== 'number' || !Number.isFinite(val) || val > 100 || val < 0) {
        return 'save_bounds';
      }
    }
  }
  if (typeof storedHash === 'string' && storedHash.length > 0) {
    const expected = computeSaveIntegrityHash(s as Partial<GameStats>);
    if (storedHash !== expected) {
      return 'save_checksum';
    }
  }
  return null;
}

export function inspectRawLocalStorageTamper(): {
  corrupted: boolean;
  reason?: CorruptionReason;
} {
  try {
    // 1. Check persisted flag first
    const existing = readCorruptedRealityFlag();
    if (existing) {
      return { corrupted: true, reason: existing };
    }

    // 2. Check AutoSave raw bundle before normalization/clamping
    const autoRaw = localStorage.getItem(AUTOSAVE_KEY);
    if (autoRaw) {
      const parsed = JSON.parse(autoRaw) as { stats?: unknown; integrityHash?: unknown };
      const reason = checkStatsBoundsAndHash(parsed?.stats, parsed?.integrityHash);
      if (reason) return { corrupted: true, reason };
    }

    // 3. Check QuickSave raw entry before normalization/clamping
    const quickRaw = localStorage.getItem(QUICKSAVE_KEY);
    if (quickRaw) {
      const parsed = JSON.parse(quickRaw) as { stats?: unknown; integrityHash?: unknown };
      const reason = checkStatsBoundsAndHash(parsed?.stats, parsed?.integrityHash);
      if (reason) return { corrupted: true, reason };
    }

    // 4. Check manual save slots before normalization/clamping
    const slotsRaw = localStorage.getItem(SLOTS_KEY);
    if (slotsRaw) {
      const parsed = JSON.parse(slotsRaw) as Record<
        string,
        { stats?: unknown; integrityHash?: unknown }
      >;
      if (parsed && typeof parsed === 'object') {
        for (const key of Object.keys(parsed)) {
          const slot = parsed[key];
          if (!slot) continue;
          const reason = checkStatsBoundsAndHash(slot.stats, slot.integrityHash);
          if (reason) return { corrupted: true, reason };
        }
      }
    }

    return { corrupted: false };
  } catch {
    // Unparseable JSON in save keys signals manual tampering
    return { corrupted: true, reason: 'save_checksum' };
  }
}

function quantize(val: number, buckets: number[]): number {
  let bestIdx = 0;
  let bestDiff = Math.abs(val - buckets[0]);
  for (let i = 1; i < buckets.length; i++) {
    const diff = Math.abs(val - buckets[i]);
    if (diff < bestDiff) {
      bestDiff = diff;
      bestIdx = i;
    }
  }
  return bestIdx;
}

export const INITIAL_GAME_STATS: GameStats = {
  day: 1,
  maxDays: 30,
  timePhase: 'รุ่งสาง',
  ap: 10,
  maxAp: 10,
  guardedness: 100,
  familiarity: 0,
  intimacy: 5,
  hp: 100,
  maxHp: 100,
  sanity: 100,
  insight: 2,
  bloodEchoes: 120,
  churchSuspicion: 15,
  obsession: 0,
  toxic: 0,
  yandereActive: false,
  crowGuardedness: 100,
  crowAffinity: 10,
  crowIntimacy: 5,
  crowObsession: 0,
  crowCurse: 15,
  hunterAwareness: 0,
  crowAwareness: 0,
  eileenTrust: 0,
  alfredTrust: 0,
  valtrTrust: 0,
  verminCrushed: 0,
  alfredGoldArdeoActive: false,
  alfredFrenzy: 0,
  crowClashesTriggered: 0,
  jealousyClashResolved: false,
  bloodRitualCount: 0,
  isBloodMoon: false,
  isHunterPresent: true,
  cordsConsumed: 0,
  climaxDeclined: {},
  inventory: {
    bread: 1,
    herb: 2,
    bloodVial: 1,
    lumen: 0,
    locket: 0,
    umbilicalCord: 0,
    lumenSeed: 0,
    bloodRoseSeed: 0,
    moonFlowerSeed: 0,
    bloodHerbSeed: 0,
    subterraneanFruitSeed: 0,
    boneMeal: 0,
    bloodRose: 0,
    moonFlower: 0,
    subterraneanFruit: 0,
    bloodElixir: 0,
    bloodSedative: 0,
    lumenNectar: 0,
    whetstone: 0,
    doctorBloodVial: 0,
    lumenBandage: 0,
    warmHerbTea: 0,
    royalBloodElixir: 0,
    cainhurstCrest: 0,
    moonPerfume: 0,
    vermin: 0,
    bloodDregs: 0,
    dreamNote: 0,
    bloodPetal: 0,
    silverWhistle: 0,
    sinisterBell: 0,
    basicBandage: 0,
    coldbloodFlowerbud: 0,
    tearStone: 0,
    frozenBloodDreg: 0,
    cainhurstSnowRosePetal: 0,
    hunterOathCharm: 0,
    ringOfBetrothal: 0,
    thickBeastBlood: 0,
    salineTincture: 1,
    usedGlassVial: 0,
    boneMarrowAsh: 0,
    nightbloomPetals: 0,
    craftedSedative: 0,
    potentBloodVial: 0,
    antidoteTonic: 0,
    frenzySuppressant: 0,
    iosefkaBloodVial: 0,
  },
  readLetterIds: [],
  storyFlags: {},
  triggeredSecretEvents: [],
  triggeredInsightWhispers: [],
  lastJealousyDayHunter: -99,
  lastJealousyDayCrow: -99,
  lastWhistleSummonDay: -99,
  lastBellSummonDay: -99,
  crowHeardWhistleDay: -99,
  hunterSmellBellCainhurstPending: false,
  secretDuelWounded: false,
  secretDuelWoundedDay: 0,
  pendingErrandRequest: null,
  lastErrandRequestDayHunter: -99,
  lastErrandRequestDayCrow: -99,
  lastHuntGiftDayHunter: -99,
  lastHuntGiftDayCrow: -99,
  lastVisitedCrowDay: -99,
  choirAffinity: 0,
  choirControl: 0,
  choirInsightDependence: 0,
  lastChoirVisitDay: -99,
  oathAccepted: null,
  salineCharges: 4,
  chapelTrust: 0,
  isFugitiveMode: false,
  dwellerDeceased: false,
  ariannaFriendship: 0,
  hunterBetrayedChurch: false,
  adellaAbdomenWound: false,
  playerAngryAtHunter: false,
  playerAngryAtCrow: false,
  hunterHoldingReturnedWhistle: false,
  crowHoldingReturnedBell: false,
  branchCheckpoints: [],
  gardenPlots: [
    {
      id: 1,
      isTilled: true,
      seedType: 'lumenSeed',
      plantedDay: 1,
      stage: 'seed',
      wateredDay: 1,
      growthProgress: 0.5,
      fertilized: false,
    },
    {
      id: 2,
      isTilled: false,
      seedType: null,
      plantedDay: 0,
      stage: 'empty',
      wateredDay: 0,
      growthProgress: 0,
      fertilized: false,
    },
    {
      id: 3,
      isTilled: false,
      seedType: null,
      plantedDay: 0,
      stage: 'empty',
      wateredDay: 0,
      growthProgress: 0,
      fertilized: false,
    },
  ],
};

export function normalizeLoadedStats(rawStats: Partial<GameStats>): GameStats {
  const normalizedPlots = Array.isArray(rawStats.gardenPlots)
    ? rawStats.gardenPlots.map((p, idx) => ({
        id: p.id ?? idx + 1,
        isTilled: typeof p.isTilled === 'boolean' ? p.isTilled : Boolean(p.seedType),
        seedType: p.seedType ?? null,
        plantedDay: p.plantedDay ?? 0,
        stage: p.stage ?? 'empty',
        wateredDay: p.wateredDay ?? 0,
        growthProgress:
          typeof p.growthProgress === 'number'
            ? p.growthProgress
            : p.stage === 'blooming'
            ? 3
            : p.stage === 'growing'
            ? 1.5
            : p.stage === 'seed'
            ? 0.5
            : 0,
        fertilized: Boolean(p.fertilized),
      }))
    : INITIAL_GAME_STATS.gardenPlots.map((p) => ({ ...p }));

  return {
    ...INITIAL_GAME_STATS,
    ...rawStats,
    maxHp: typeof rawStats.maxHp === 'number' ? rawStats.maxHp : 100,
    hp:
      typeof rawStats.hp === 'number'
        ? Math.max(0, Math.min(typeof rawStats.maxHp === 'number' ? rawStats.maxHp : 100, rawStats.hp))
        : 100,
    insight: typeof rawStats.insight === 'number' ? Math.max(0, Math.min(100, rawStats.insight)) : 2,
    hunterBetrayedChurch: Boolean(rawStats.hunterBetrayedChurch),
    adellaAbdomenWound: Boolean(rawStats.adellaAbdomenWound),
    playerAngryAtHunter: Boolean(rawStats.playerAngryAtHunter),
    playerAngryAtCrow: Boolean(rawStats.playerAngryAtCrow),
    hunterHoldingReturnedWhistle: Boolean(rawStats.hunterHoldingReturnedWhistle),
    crowHoldingReturnedBell: Boolean(rawStats.crowHoldingReturnedBell),
    hunterAngerDay: typeof rawStats.hunterAngerDay === 'number' ? rawStats.hunterAngerDay : undefined,
    hunterAngerPhase: rawStats.hunterAngerPhase,
    crowAngerDay: typeof rawStats.crowAngerDay === 'number' ? rawStats.crowAngerDay : undefined,
    crowAngerPhase: rawStats.crowAngerPhase,
    lastHunterApologyDay:
      typeof rawStats.lastHunterApologyDay === 'number' ? rawStats.lastHunterApologyDay : undefined,
    lastHunterApologyPhase: rawStats.lastHunterApologyPhase,
    lastCrowApologyDay:
      typeof rawStats.lastCrowApologyDay === 'number' ? rawStats.lastCrowApologyDay : undefined,
    lastCrowApologyPhase: rawStats.lastCrowApologyPhase,
    bloodEchoes:
      typeof rawStats.bloodEchoes === 'number' && Number.isFinite(rawStats.bloodEchoes)
        ? Math.max(0, Math.round(rawStats.bloodEchoes))
        : 120,
    crowIntimacy: typeof rawStats.crowIntimacy === 'number' ? rawStats.crowIntimacy : 5,
    crowObsession: typeof rawStats.crowObsession === 'number' ? rawStats.crowObsession : 0,
    crowCurse: typeof rawStats.crowCurse === 'number' ? rawStats.crowCurse : 15,
    hunterAwareness:
      typeof rawStats.hunterAwareness === 'number' ? rawStats.hunterAwareness : 0,
    crowAwareness: typeof rawStats.crowAwareness === 'number' ? rawStats.crowAwareness : 0,
    eileenTrust: typeof rawStats.eileenTrust === 'number' ? rawStats.eileenTrust : 0,
    alfredTrust: typeof rawStats.alfredTrust === 'number' ? rawStats.alfredTrust : 0,
    valtrTrust: typeof rawStats.valtrTrust === 'number' ? rawStats.valtrTrust : 0,
    verminCrushed: typeof rawStats.verminCrushed === 'number' ? rawStats.verminCrushed : 0,
    alfredGoldArdeoActive: Boolean(rawStats.alfredGoldArdeoActive),
    jealousyClashResolved: Boolean(
      rawStats.jealousyClashResolved ||
        rawStats.storyFlags?.jealousyClashResolved ||
        (rawStats.crowClashesTriggered ?? 0) >= 1
    ),
    climaxDeclined: {
      ...INITIAL_GAME_STATS.climaxDeclined,
      ...(rawStats.climaxDeclined || {}),
    },
    inventory: {
      ...INITIAL_GAME_STATS.inventory,
      ...(rawStats.inventory || {}),
    },
    readLetterIds: Array.isArray(rawStats.readLetterIds) ? rawStats.readLetterIds : [],
    storyFlags:
      rawStats.storyFlags && typeof rawStats.storyFlags === 'object' ? rawStats.storyFlags : {},
    triggeredSecretEvents: Array.isArray(rawStats.triggeredSecretEvents)
      ? rawStats.triggeredSecretEvents
      : [],
    triggeredInsightWhispers: Array.isArray(rawStats.triggeredInsightWhispers)
      ? rawStats.triggeredInsightWhispers.filter((n): n is number => typeof n === 'number')
      : [],
    lastJealousyDayHunter:
      typeof rawStats.lastJealousyDayHunter === 'number' ? rawStats.lastJealousyDayHunter : -99,
    lastJealousyDayCrow:
      typeof rawStats.lastJealousyDayCrow === 'number' ? rawStats.lastJealousyDayCrow : -99,
    lastWhistleSummonDay:
      typeof rawStats.lastWhistleSummonDay === 'number' ? rawStats.lastWhistleSummonDay : -99,
    lastBellSummonDay:
      typeof rawStats.lastBellSummonDay === 'number' ? rawStats.lastBellSummonDay : -99,
    crowHeardWhistleDay:
      typeof rawStats.crowHeardWhistleDay === 'number' ? rawStats.crowHeardWhistleDay : -99,
    hunterSmellBellCainhurstPending: Boolean(rawStats.hunterSmellBellCainhurstPending),
    secretDuelWounded: Boolean(rawStats.secretDuelWounded),
    secretDuelWoundedDay:
      typeof rawStats.secretDuelWoundedDay === 'number' ? rawStats.secretDuelWoundedDay : 0,
    pendingErrandRequest:
      rawStats.pendingErrandRequest &&
      typeof rawStats.pendingErrandRequest === 'object' &&
      (rawStats.pendingErrandRequest.from === 'hunter' ||
        rawStats.pendingErrandRequest.from === 'crow') &&
      typeof rawStats.pendingErrandRequest.requestedDay === 'number'
        ? rawStats.pendingErrandRequest
        : null,
    lastErrandRequestDayHunter:
      typeof rawStats.lastErrandRequestDayHunter === 'number'
        ? rawStats.lastErrandRequestDayHunter
        : -99,
    lastErrandRequestDayCrow:
      typeof rawStats.lastErrandRequestDayCrow === 'number'
        ? rawStats.lastErrandRequestDayCrow
        : -99,
    lastHuntGiftDayHunter:
      typeof rawStats.lastHuntGiftDayHunter === 'number' ? rawStats.lastHuntGiftDayHunter : -99,
    lastHuntGiftDayCrow:
      typeof rawStats.lastHuntGiftDayCrow === 'number' ? rawStats.lastHuntGiftDayCrow : -99,
    lastVisitedCrowDay:
      typeof rawStats.lastVisitedCrowDay === 'number' ? rawStats.lastVisitedCrowDay : -99,
    choirAffinity:
      typeof rawStats.choirAffinity === 'number' && Number.isFinite(rawStats.choirAffinity)
        ? Math.max(0, Math.min(100, Math.round(rawStats.choirAffinity)))
        : 0,
    choirControl:
      typeof rawStats.choirControl === 'number' && Number.isFinite(rawStats.choirControl)
        ? Math.max(0, Math.min(100, Math.round(rawStats.choirControl)))
        : 0,
    choirInsightDependence:
      typeof rawStats.choirInsightDependence === 'number' &&
      Number.isFinite(rawStats.choirInsightDependence)
        ? Math.max(0, Math.min(100, Math.round(rawStats.choirInsightDependence)))
        : 0,
    lastChoirVisitDay:
      typeof rawStats.lastChoirVisitDay === 'number' ? rawStats.lastChoirVisitDay : -99,
    oathAccepted:
      rawStats.oathAccepted === 'hunter' || rawStats.oathAccepted === 'crow'
        ? rawStats.oathAccepted
        : null,
    cycleNumber: typeof rawStats.cycleNumber === 'number' ? rawStats.cycleNumber : 1,
    playerName:
      typeof rawStats.playerName === 'string' && rawStats.playerName.trim().length > 0
        ? rawStats.playerName.trim()
        : undefined,
    nameAskedBy:
      rawStats.nameAskedBy === 'hunter' || rawStats.nameAskedBy === 'crow'
        ? rawStats.nameAskedBy
        : undefined,
    nameAcknowledgedByOther: Boolean(rawStats.nameAcknowledgedByOther),
    pillowRelicKey: rawStats.pillowRelicKey,
    lastBetrayalTrace:
      rawStats.lastBetrayalTrace && typeof rawStats.lastBetrayalTrace === 'object'
        ? rawStats.lastBetrayalTrace
        : undefined,
    branchCheckpoints: Array.isArray(rawStats.branchCheckpoints)
      ? rawStats.branchCheckpoints
      : [],
    salineCharges:
      typeof rawStats.salineCharges === 'number' && Number.isFinite(rawStats.salineCharges)
        ? Math.max(0, Math.floor(rawStats.salineCharges))
        : Math.max(0, Math.floor((rawStats.inventory?.salineTincture ?? 1) * 4)),
    chapelTrust:
      typeof rawStats.chapelTrust === 'number' && Number.isFinite(rawStats.chapelTrust)
        ? Math.max(0, Math.min(100, Math.round(rawStats.chapelTrust)))
        : 0,
    isFugitiveMode: Boolean(rawStats.isFugitiveMode),
    dwellerDeceased: Boolean(rawStats.dwellerDeceased),
    ariannaFriendship:
      typeof rawStats.ariannaFriendship === 'number' && Number.isFinite(rawStats.ariannaFriendship)
        ? Math.max(0, Math.min(100, Math.round(rawStats.ariannaFriendship)))
        : 0,
    gardenPlots: normalizedPlots,
  };
}

// Mixed-radix limits: 30 * 5 * 8 * 8 * 5 * 5 * 4 * 2 * 1024 = 1,966,080,000 < 36^6 (2,176,782,336)
const MAX_PACKED_SPACE = 1966080000;

export function encodeSaveCode(stats: GameStats, endings: EndingInfo[]): string {
  const d = Math.max(0, Math.min(29, stats.day - 1));
  const t = Math.max(0, TIME_PHASES.indexOf(stats.timePhase));
  const g = quantize(stats.guardedness, EIGHT_BUCKETS);
  const i = quantize(stats.intimacy, EIGHT_BUCKETS);
  const f = quantize(stats.familiarity, FIVE_BUCKETS);
  const s = quantize(stats.sanity, FIVE_BUCKETS);
  const c = quantize(stats.crowAffinity ?? 10, CROW_FOUR_BUCKETS);
  const sealed = stats.yandereActive || stats.obsession >= 50 || stats.toxic >= 50 ? 1 : 0;

  let endingsMask = 0;
  for (let idx = 0; idx < CODE_ENDING_IDS.length; idx++) {
    const targetId = CODE_ENDING_IDS[idx];
    const found = endings.find((e) => e.id === targetId && e.unlocked);
    if (found) {
      endingsMask |= 1 << idx;
    }
  }

  let packed = d;
  packed = packed * 5 + t;
  packed = packed * 8 + g;
  packed = packed * 8 + i;
  packed = packed * 5 + f;
  packed = packed * 5 + s;
  packed = packed * 4 + c;
  packed = packed * 2 + sealed;
  packed = packed * 1024 + endingsMask;

  const base36 = packed.toString(36).toUpperCase().padStart(6, '0');
  return `${base36.slice(0, 3)}-${base36.slice(3, 6)}`;
}

export interface DecodedSavePayload {
  stats: GameStats;
  unlockedEndingIds: number[];
}

export function decodeSaveCode(rawCode: string): DecodedSavePayload | null {
  const cleaned = rawCode.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  if (cleaned.length !== 6) return null;

  const parsed = parseInt(cleaned, 36);
  if (isNaN(parsed) || parsed < 0 || parsed >= MAX_PACKED_SPACE) {
    return null;
  }

  let rem = parsed;

  const endingsMask = rem % 1024;
  rem = Math.floor(rem / 1024);

  const sealed = rem % 2;
  rem = Math.floor(rem / 2);

  const cIdx = rem % 4;
  rem = Math.floor(rem / 4);

  const sIdx = rem % 5;
  rem = Math.floor(rem / 5);

  const fIdx = rem % 5;
  rem = Math.floor(rem / 5);

  const iIdx = rem % 8;
  rem = Math.floor(rem / 8);

  const gIdx = rem % 8;
  rem = Math.floor(rem / 8);

  const tIdx = rem % 5;
  rem = Math.floor(rem / 5);

  const dIdx = rem % 30;

  const unlockedEndingIds: number[] = [];
  for (let bit = 0; bit < CODE_ENDING_IDS.length; bit++) {
    if ((endingsMask & (1 << bit)) !== 0) {
      unlockedEndingIds.push(CODE_ENDING_IDS[bit]);
    }
  }

  const day = dIdx + 1;
  const timePhase = TIME_PHASES[tIdx] || 'รุ่งสาง';
  const guardedness = EIGHT_BUCKETS[gIdx] ?? 100;
  const intimacy = EIGHT_BUCKETS[iIdx] ?? 5;
  const familiarity = FIVE_BUCKETS[fIdx] ?? 0;
  const sanity = FIVE_BUCKETS[sIdx] ?? 100;
  const crowAffinity = CROW_FOUR_BUCKETS[cIdx] ?? 10;
  const crowGuardedness = Math.max(10, 95 - crowAffinity);
  const yandereActive = sealed === 1 || intimacy > 60;

  const stats: GameStats = {
    ...INITIAL_GAME_STATS,
    day,
    timePhase,
    ap: 10,
    guardedness,
    familiarity,
    intimacy,
    sanity,
    crowAffinity,
    crowGuardedness,
    crowIntimacy: Math.min(100, Math.max(5, Math.floor(crowAffinity * 0.85))),
    crowObsession: crowAffinity >= 65 ? 45 : 0,
    crowCurse: 15,
    hunterAwareness: 0,
    crowAwareness: 0,
    yandereActive,
    obsession: yandereActive ? 65 : 0,
    toxic: yandereActive ? 45 : 0,
    isBloodMoon: day >= 8 && day % 5 === 0,
    inventory: { ...INITIAL_GAME_STATS.inventory },
    gardenPlots: INITIAL_GAME_STATS.gardenPlots.map((p) => ({ ...p })),
  };

  return { stats, unlockedEndingIds };
}

export interface AutoSaveBundle {
  stats: GameStats;
  savedAt: string;
  saveCode: string;
  location?: LocationType;
  activeCompanion?: CompanionId;
  reasonLabel?: string;
  integrityHash?: string;
}

export interface SaveSlotEntry {
  slotId: number;
  stats: GameStats;
  location: LocationType;
  activeCompanion: CompanionId;
  savedAt: string;
  saveCode: string;
  unlockedEndingIds: number[];
  note?: string;
  integrityHash?: string;
}

interface MetaSavePayload {
  unlockedEndings?: number[];
  unlockedCGs?: string[];
  newGameCount?: number;
  completedRuns?: number;
  romancedHunter?: boolean;
  romancedCrow?: boolean;
  unlockedFourthWallEnding?: boolean;
  lastGiftedItemName?: string;
  lastGiftedTo?: 'hunter' | 'crow';
  lastRoute?: 'hunter' | 'crow';
  lastEndingTitle?: string;
  lastEndingId?: number;
  lastCompletedRealTime?: string;
  lastPlayerName?: string;
}

export interface GlobalCrossRunMemory {
  unlockedEndings: number[];
  unlockedCGs: string[];
  newGameCount: number;
  completedRuns: number;
  romancedHunter: boolean;
  romancedCrow: boolean;
  unlockedFourthWallEnding: boolean;
  lastGiftedItemName?: string;
  lastGiftedTo?: 'hunter' | 'crow';
  lastRoute?: 'hunter' | 'crow';
  lastEndingTitle?: string;
  lastEndingId?: number;
  lastCompletedRealTime?: string;
  lastPlayerName?: string;
}

function readMetaPayload(): MetaSavePayload {
  try {
    const raw = localStorage.getItem(META_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as MetaSavePayload;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeMetaPayload(payload: MetaSavePayload): void {
  try {
    localStorage.setItem(META_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors silently
  }
}

function detectRomanceFromStats(stats: GameStats): {
  hunter: boolean;
  crow: boolean;
} {
  return {
    hunter:
      stats.intimacy >= 35 ||
      stats.obsession >= 40 ||
      stats.yandereActive ||
      (stats.hunterAwareness ?? 0) >= 45,
    crow:
      stats.crowAffinity >= 35 ||
      (stats.crowIntimacy ?? 5) >= 35 ||
      (stats.crowObsession ?? 0) >= 40 ||
      (stats.crowAwareness ?? 0) >= 45,
  };
}

function persistUnlockedEndings(endings: EndingInfo[]): number[] {
  const meta = readMetaPayload();
  const existing = Array.isArray(meta.unlockedEndings) ? meta.unlockedEndings : [];
  const merged = Array.from(
    new Set([
      ...existing,
      ...endings.filter((e) => e.unlocked && e.id >= 1 && e.id <= 32).map((e) => e.id),
    ])
  );
  const hasHunter = Boolean(meta.romancedHunter) || merged.some((id) => HUNTER_ENDING_IDS.includes(id));
  const hasCrow = Boolean(meta.romancedCrow) || merged.some((id) => CROW_ENDING_IDS.includes(id));
  const hasFourthWall =
    Boolean(meta.unlockedFourthWallEnding) ||
    merged.some((id) => FOURTH_WALL_ENDING_IDS.includes(id));
  writeMetaPayload({
    ...meta,
    unlockedEndings: merged,
    romancedHunter: hasHunter,
    romancedCrow: hasCrow,
    unlockedFourthWallEnding: hasFourthWall,
  });
  return merged;
}

export function loadCrossRunMemory(): GlobalCrossRunMemory {
  const meta = readMetaPayload();
  const unlockedEndings = Array.isArray(meta.unlockedEndings) ? meta.unlockedEndings : [];
  const unlockedCGs = Array.isArray(meta.unlockedCGs) ? meta.unlockedCGs : [];
  return {
    unlockedEndings,
    unlockedCGs,
    newGameCount:
      typeof meta.completedRuns === 'number'
        ? meta.completedRuns + 1
        : typeof meta.newGameCount === 'number'
        ? meta.newGameCount
        : 0,
    completedRuns:
      typeof meta.completedRuns === 'number'
        ? meta.completedRuns
        : typeof meta.newGameCount === 'number'
        ? Math.max(0, meta.newGameCount - 1)
        : 0,
    romancedHunter:
      Boolean(meta.romancedHunter) ||
      unlockedEndings.some((id) => HUNTER_ENDING_IDS.includes(id)),
    romancedCrow:
      Boolean(meta.romancedCrow) ||
      unlockedEndings.some((id) => CROW_ENDING_IDS.includes(id)),
    unlockedFourthWallEnding:
      Boolean(meta.unlockedFourthWallEnding) ||
      unlockedEndings.some((id) => FOURTH_WALL_ENDING_IDS.includes(id)),
    lastGiftedItemName:
      typeof meta.lastGiftedItemName === 'string' && meta.lastGiftedItemName.trim().length > 0
        ? meta.lastGiftedItemName
        : undefined,
    lastGiftedTo:
      meta.lastGiftedTo === 'hunter' || meta.lastGiftedTo === 'crow'
        ? meta.lastGiftedTo
        : undefined,
    lastRoute:
      meta.lastRoute === 'hunter' || meta.lastRoute === 'crow' ? meta.lastRoute : undefined,
    lastEndingTitle:
      typeof meta.lastEndingTitle === 'string' && meta.lastEndingTitle.trim().length > 0
        ? meta.lastEndingTitle
        : undefined,
    lastEndingId: typeof meta.lastEndingId === 'number' ? meta.lastEndingId : undefined,
    lastCompletedRealTime:
      typeof meta.lastCompletedRealTime === 'string' &&
      meta.lastCompletedRealTime.trim().length > 0
        ? meta.lastCompletedRealTime
        : undefined,
    lastPlayerName:
      typeof meta.lastPlayerName === 'string' && meta.lastPlayerName.trim().length > 0
        ? meta.lastPlayerName.trim()
        : undefined,
  };
}

/**
 * Deprecated: Kept for backward compatibility.
 * Cycle progression now increments strictly inside recordCrossRunEndingDetails()
 * when the player actually reaches an Ending, not on clicking New Game.
 */
export function incrementNewGameRunCount(): GlobalCrossRunMemory {
  return loadCrossRunMemory();
}

export function recordCrossRunPlayerName(playerName: string): void {
  const cleaned = playerName.trim();
  if (!cleaned) return;
  const meta = readMetaPayload();
  writeMetaPayload({
    ...meta,
    lastPlayerName: cleaned,
  });
}

export function recordCrossRunRomance(who: 'hunter' | 'crow'): void {
  const meta = readMetaPayload();
  if (who === 'hunter' && !meta.romancedHunter) {
    writeMetaPayload({ ...meta, romancedHunter: true });
  } else if (who === 'crow' && !meta.romancedCrow) {
    writeMetaPayload({ ...meta, romancedCrow: true });
  }
}

export function recordCrossRunGift(who: 'hunter' | 'crow', itemName: string): void {
  if (!itemName || !itemName.trim()) return;
  const meta = readMetaPayload();
  writeMetaPayload({
    ...meta,
    lastGiftedItemName: itemName.trim(),
    lastGiftedTo: who,
    lastRoute: who,
  });
}

export function recordCrossRunEndingDetails(details: {
  endingId: number;
  endingTitle: string;
  route: 'hunter' | 'crow';
  realTime: string;
}): void {
  const meta = readMetaPayload();
  const prevCompleted =
    typeof meta.completedRuns === 'number'
      ? meta.completedRuns
      : typeof meta.newGameCount === 'number'
      ? Math.max(0, meta.newGameCount - 1)
      : 0;
  const nextCompleted = prevCompleted + 1;
  const nextCycle = nextCompleted + 1;
  const existingEndings = Array.isArray(meta.unlockedEndings) ? meta.unlockedEndings : [];
  const nextEndings = existingEndings.includes(details.endingId)
    ? existingEndings
    : [...existingEndings, details.endingId];
  writeMetaPayload({
    ...meta,
    unlockedEndings: nextEndings,
    unlockedFourthWallEnding:
      Boolean(meta.unlockedFourthWallEnding) ||
      FOURTH_WALL_ENDING_IDS.includes(details.endingId),
    completedRuns: nextCompleted,
    newGameCount: nextCycle,
    lastEndingId: details.endingId,
    lastEndingTitle: details.endingTitle,
    lastRoute: details.route,
    lastCompletedRealTime: details.realTime,
  });
}

export function createNewGameStatsWithCrossRunMemory(): GameStats {
  const mem = loadCrossRunMemory();
  const base = normalizeLoadedStats(INITIAL_GAME_STATS);
  const cycle = Math.max(1, mem.newGameCount || 1);
  base.cycleNumber = cycle;

  const isLastCrow = mem.lastRoute === 'crow' || (mem.romancedCrow && !mem.romancedHunter);
  const isLastHunter = mem.lastRoute === 'hunter' || mem.romancedHunter;

  if (mem.unlockedFourthWallEnding) {
    base.hunterAwareness = Math.max(base.hunterAwareness, 25);
    base.crowAwareness = Math.max(base.crowAwareness, 25);
  }

  if (cycle >= 2) {
    // Spawn random mystery pillow relic on Day 1
    const relicKey: 'dreamNote' | 'bloodPetal' = Math.random() < 0.5 ? 'dreamNote' : 'bloodPetal';
    base.pillowRelicKey = relicKey;
    base.inventory[relicKey] = 1;
  }

  if (cycle === 2) {
    base.insight = Math.max(base.insight, 2 + 8); // +8 Insight (10)
    if (mem.lastRoute === 'crow') {
      base.crowObsession = Math.min(100, base.crowObsession + 20);
      if (mem.romancedHunter) base.obsession = Math.min(100, base.obsession + 15);
    } else if (mem.lastRoute === 'hunter') {
      base.obsession = Math.min(100, base.obsession + 20);
      if (mem.romancedCrow) base.crowObsession = Math.min(100, base.crowObsession + 15);
    } else {
      if (mem.romancedHunter) base.obsession = Math.min(100, base.obsession + 15);
      if (mem.romancedCrow) base.crowObsession = Math.min(100, base.crowObsession + 15);
    }
    if (isLastHunter) base.hunterAwareness = Math.max(base.hunterAwareness, 12);
    if (isLastCrow) base.crowAwareness = Math.max(base.crowAwareness, 12);
  } else if (cycle === 3) {
    base.insight = Math.max(base.insight, 35); // Immediate tentacles & peeking eyes on Day 1
    if (mem.lastRoute === 'crow') {
      base.crowObsession = Math.min(100, Math.max(base.crowObsession, 40));
      base.obsession = Math.min(100, Math.max(base.obsession, mem.romancedHunter ? 20 : 15));
      base.crowAwareness = Math.max(base.crowAwareness, 30);
    } else {
      base.obsession = Math.min(100, Math.max(base.obsession, 40));
      base.crowObsession = Math.min(100, Math.max(base.crowObsession, mem.romancedCrow ? 20 : 15));
      base.hunterAwareness = Math.max(base.hunterAwareness, 30);
    }
  } else if (cycle >= 4) {
    // Extreme possessive Yandere lockdown mode from Day 1
    const extra = cycle - 4;
    base.insight = Math.min(75, 47 + extra * 10);
    base.yandereActive = true;
    const primaryObs = Math.min(88, 65 + extra * 6);
    const secondaryObs = Math.min(60, 40 + extra * 5);
    const primaryAware = Math.min(85, 62 + extra * 6);
    if (mem.lastRoute === 'crow') {
      base.crowObsession = Math.max(base.crowObsession, primaryObs);
      base.obsession = Math.max(base.obsession, secondaryObs);
      base.crowAwareness = Math.max(base.crowAwareness, primaryAware);
      base.hunterAwareness = Math.max(base.hunterAwareness, 35);
    } else {
      base.obsession = Math.max(base.obsession, primaryObs);
      base.crowObsession = Math.max(base.crowObsession, secondaryObs);
      base.hunterAwareness = Math.max(base.hunterAwareness, primaryAware);
      base.crowAwareness = Math.max(base.crowAwareness, 35);
    }
  }

  return base;
}

export function clearAutoSaveFromLocalStorage(): void {
  try {
    localStorage.removeItem(AUTOSAVE_KEY);
  } catch {
    // Ignore storage removal errors silently
  }
}

export function resetCurrentRunKeepMeta(): void {
  try {
    localStorage.removeItem(AUTOSAVE_KEY);
    localStorage.removeItem(SLOTS_KEY);
    localStorage.removeItem(QUICKSAVE_KEY);
    localStorage.removeItem(CHOICE_MEMORY_KEY);
    localStorage.removeItem(FOURTH_WALL_HISTORY_KEY);
    localStorage.removeItem(CORRUPTED_REALITY_KEY);
  } catch {
    // Ignore storage removal errors silently
  }
}

export function resetAllGameMemory(): void {
  try {
    localStorage.removeItem(META_KEY);
    localStorage.removeItem(AUTOSAVE_KEY);
    localStorage.removeItem(SLOTS_KEY);
    localStorage.removeItem(QUICKSAVE_KEY);
    localStorage.removeItem(CHOICE_MEMORY_KEY);
    localStorage.removeItem(FOURTH_WALL_HISTORY_KEY);
    localStorage.removeItem(CORRUPTED_REALITY_KEY);
  } catch {
    // Ignore storage removal errors silently
  }
}

export interface LastChoiceMemoryEntry {
  eventSignature: string;
  choiceIndex: number;
  choiceText: string;
  day: number;
  timePhase: string;
  speaker: string;
  companion: CompanionId;
  timestamp: number;
}

interface ChoiceMemoryStore {
  wasSaveLoadedRecently: boolean;
  history: LastChoiceMemoryEntry[];
}

function readChoiceMemoryStore(): ChoiceMemoryStore {
  try {
    const raw = localStorage.getItem(CHOICE_MEMORY_KEY);
    if (!raw) return { wasSaveLoadedRecently: false, history: [] };
    const parsed = JSON.parse(raw) as Partial<ChoiceMemoryStore>;
    return {
      wasSaveLoadedRecently: Boolean(parsed.wasSaveLoadedRecently),
      history: Array.isArray(parsed.history) ? parsed.history : [],
    };
  } catch {
    return { wasSaveLoadedRecently: false, history: [] };
  }
}

function writeChoiceMemoryStore(store: ChoiceMemoryStore): void {
  try {
    localStorage.setItem(CHOICE_MEMORY_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage quota errors silently
  }
}

export function buildChoiceEventSignature(
  day: number,
  timePhase: string,
  speaker: string,
  eventTag: string | undefined,
  sceneText: string
): string {
  const stripRealTime = (str: string) =>
    str.replace(/\b\d{1,2}[:.]\d{2}\b/g, '').replace(/\s+/g, ' ').trim();
  const cleanTag = stripRealTime(eventTag || '');
  const snippet = stripRealTime(sceneText || '').slice(0, 48);
  return `${day}|${timePhase}|${speaker.trim()}|${cleanTag}|${snippet}`;
}

export function markSaveJustLoaded(): void {
  const store = readChoiceMemoryStore();
  writeChoiceMemoryStore({ ...store, wasSaveLoadedRecently: true });
}

export function clearSaveLoadedFlag(): void {
  const store = readChoiceMemoryStore();
  writeChoiceMemoryStore({ ...store, wasSaveLoadedRecently: false });
}

export function recordPlayerChoiceAndDetectSaveScum(
  entry: Omit<LastChoiceMemoryEntry, 'timestamp'>
): LastChoiceMemoryEntry | null {
  const store = readChoiceMemoryStore();
  const prevMatch = store.history.find((item) => item.eventSignature === entry.eventSignature);
  const detectedScum =
    store.wasSaveLoadedRecently &&
    prevMatch &&
    (prevMatch.choiceIndex !== entry.choiceIndex ||
      prevMatch.choiceText.trim() !== entry.choiceText.trim())
      ? prevMatch
      : null;

  const nextEntry: LastChoiceMemoryEntry = {
    ...entry,
    timestamp: Date.now(),
  };

  const filtered = store.history.filter((item) => item.eventSignature !== entry.eventSignature);
  const nextHistory = [nextEntry, ...filtered].slice(0, 20);
  // Consume wasSaveLoadedRecently as a strict one-shot flag so continuous play after a load never triggers false save-scum confrontations
  writeChoiceMemoryStore({
    wasSaveLoadedRecently: false,
    history: nextHistory,
  });

  return detectedScum;
}

export function saveGameToLocalStorage(
  stats: GameStats,
  endings: EndingInfo[],
  location: LocationType = 'cell',
  activeCompanion: CompanionId = 'hunter',
  reasonLabel?: string
): string {
  const code = encodeSaveCode(stats, endings);
  try {
    const bundle: AutoSaveBundle = {
      stats,
      savedAt: new Date().toISOString(),
      saveCode: code,
      location,
      activeCompanion,
      reasonLabel,
      integrityHash: computeSaveIntegrityHash(stats),
    };
    localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(bundle));
    persistUnlockedEndings(endings);
    const detected = detectRomanceFromStats(stats);
    if (detected.hunter) recordCrossRunRomance('hunter');
    if (detected.crow) recordCrossRunRomance('crow');
  } catch {
    // Ignore storage quota errors silently
  }
  return code;
}

export function saveUnlockedEndingToMeta(endingId: number): void {
  const meta = readMetaPayload();
  const existing = Array.isArray(meta.unlockedEndings) ? meta.unlockedEndings : [];
  const nextEndings = existing.includes(endingId) ? existing : [...existing, endingId];
  writeMetaPayload({
    ...meta,
    unlockedEndings: nextEndings,
    romancedHunter: Boolean(meta.romancedHunter) || HUNTER_ENDING_IDS.includes(endingId),
    romancedCrow: Boolean(meta.romancedCrow) || CROW_ENDING_IDS.includes(endingId),
    unlockedFourthWallEnding:
      Boolean(meta.unlockedFourthWallEnding) || FOURTH_WALL_ENDING_IDS.includes(endingId),
  });
}

export function loadUnlockedCGsMeta(): string[] {
  const meta = readMetaPayload();
  return Array.isArray(meta.unlockedCGs) ? meta.unlockedCGs : [];
}

export function saveUnlockedCGToMeta(cgId: string): void {
  if (!cgId) return;
  const meta = readMetaPayload();
  const existing = Array.isArray(meta.unlockedCGs) ? meta.unlockedCGs : [];
  if (!existing.includes(cgId)) {
    writeMetaPayload({ ...meta, unlockedCGs: [...existing, cgId] });
  }
}

export function loadAutoSaveFromLocalStorage(): AutoSaveBundle | null {
  try {
    const raw = localStorage.getItem(AUTOSAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AutoSaveBundle;
    if (!parsed || !parsed.stats || typeof parsed.stats.day !== 'number') return null;
    return {
      ...parsed,
      location: parsed.location || 'cell',
      activeCompanion: parsed.activeCompanion || 'hunter',
      stats: normalizeLoadedStats(parsed.stats),
    };
  } catch {
    return null;
  }
}

export function getAllSaveSlots(): Record<number, SaveSlotEntry> {
  try {
    const raw = localStorage.getItem(SLOTS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, SaveSlotEntry>;
    const result: Record<number, SaveSlotEntry> = {};
    for (let slot = 1; slot <= 6; slot++) {
      const item = parsed[String(slot)];
      if (item && item.stats && typeof item.stats.day === 'number') {
        result[slot] = {
          ...item,
          slotId: slot,
          location: item.location || 'cell',
          activeCompanion: item.activeCompanion || 'hunter',
          stats: normalizeLoadedStats(item.stats),
          unlockedEndingIds: Array.isArray(item.unlockedEndingIds) ? item.unlockedEndingIds : [],
        };
      }
    }
    return result;
  } catch {
    return {};
  }
}

export function saveToSlot(
  slotId: number,
  stats: GameStats,
  endings: EndingInfo[],
  location: LocationType,
  activeCompanion: CompanionId,
  note?: string
): SaveSlotEntry {
  const code = encodeSaveCode(stats, endings);
  const unlockedEndingIds = persistUnlockedEndings(endings);
  const normalized = normalizeLoadedStats(stats);
  const entry: SaveSlotEntry = {
    slotId,
    stats: normalized,
    location,
    activeCompanion,
    savedAt: new Date().toISOString(),
    saveCode: code,
    unlockedEndingIds,
    note,
    integrityHash: computeSaveIntegrityHash(normalized),
  };
  try {
    const existing = getAllSaveSlots();
    existing[slotId] = entry;
    localStorage.setItem(SLOTS_KEY, JSON.stringify(existing));
  } catch {
    // Ignore storage quota errors
  }
  return entry;
}

export function deleteSaveSlot(slotId: number): void {
  try {
    const existing = getAllSaveSlots();
    delete existing[slotId];
    localStorage.setItem(SLOTS_KEY, JSON.stringify(existing));
  } catch {
    // Ignore storage errors
  }
}

export function quickSaveGame(
  stats: GameStats,
  endings: EndingInfo[],
  location: LocationType,
  activeCompanion: CompanionId
): SaveSlotEntry {
  const code = encodeSaveCode(stats, endings);
  const unlockedEndingIds = persistUnlockedEndings(endings);
  const normalized = normalizeLoadedStats(stats);
  const entry: SaveSlotEntry = {
    slotId: 0,
    stats: normalized,
    location,
    activeCompanion,
    savedAt: new Date().toISOString(),
    saveCode: code,
    unlockedEndingIds,
    note: 'Quick Save',
    integrityHash: computeSaveIntegrityHash(normalized),
  };
  try {
    localStorage.setItem(QUICKSAVE_KEY, JSON.stringify(entry));
  } catch {
    // Ignore storage errors
  }
  return entry;
}

export function quickLoadGame(): SaveSlotEntry | null {
  try {
    const raw = localStorage.getItem(QUICKSAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SaveSlotEntry;
    if (!parsed || !parsed.stats || typeof parsed.stats.day !== 'number') return null;
    return {
      ...parsed,
      location: parsed.location || 'cell',
      activeCompanion: parsed.activeCompanion || 'hunter',
      stats: normalizeLoadedStats(parsed.stats),
      unlockedEndingIds: Array.isArray(parsed.unlockedEndingIds) ? parsed.unlockedEndingIds : [],
    };
  } catch {
    return null;
  }
}

export function clearQuickSaveFromLocalStorage(): void {
  try {
    localStorage.removeItem(QUICKSAVE_KEY);
  } catch {
    // Ignore storage removal errors silently
  }
}

export interface UnifiedSaveRecord {
  id: string;
  kind: 'auto' | 'quick' | 'slot';
  slotId?: number;
  label: string;
  stats: GameStats;
  location: LocationType;
  activeCompanion: CompanionId;
  savedAt: string;
  savedAtMs: number;
  saveCode: string;
  unlockedEndingIds: number[];
  detailLabel?: string;
}

function parseSavedAtMs(iso?: string): number {
  if (!iso) return 0;
  const ms = Date.parse(iso);
  return Number.isFinite(ms) ? ms : 0;
}

export function getAllExistingSaves(): UnifiedSaveRecord[] {
  const list: UnifiedSaveRecord[] = [];

  const auto = loadAutoSaveFromLocalStorage();
  if (auto) {
    list.push({
      id: 'auto',
      kind: 'auto',
      label: 'Auto-Save',
      stats: auto.stats,
      location: auto.location || 'cell',
      activeCompanion: auto.activeCompanion || 'hunter',
      savedAt: auto.savedAt || '',
      savedAtMs: parseSavedAtMs(auto.savedAt),
      saveCode: auto.saveCode || '',
      unlockedEndingIds: [],
      detailLabel: auto.reasonLabel || 'บันทึกอัตโนมัติ',
    });
  }

  const quick = quickLoadGame();
  if (quick) {
    list.push({
      id: 'quick',
      kind: 'quick',
      label: 'Quick Save',
      stats: quick.stats,
      location: quick.location || 'cell',
      activeCompanion: quick.activeCompanion || 'hunter',
      savedAt: quick.savedAt || '',
      savedAtMs: parseSavedAtMs(quick.savedAt),
      saveCode: quick.saveCode || '',
      unlockedEndingIds: quick.unlockedEndingIds || [],
      detailLabel: quick.note || 'บันทึกด่วน',
    });
  }

  const slots = getAllSaveSlots();
  for (let slotId = 1; slotId <= 6; slotId++) {
    const entry = slots[slotId];
    if (!entry) continue;
    list.push({
      id: `slot-${slotId}`,
      kind: 'slot',
      slotId,
      label: `SLOT #${slotId}`,
      stats: entry.stats,
      location: entry.location || 'cell',
      activeCompanion: entry.activeCompanion || 'hunter',
      savedAt: entry.savedAt || '',
      savedAtMs: parseSavedAtMs(entry.savedAt),
      saveCode: entry.saveCode || '',
      unlockedEndingIds: entry.unlockedEndingIds || [],
      detailLabel: entry.note,
    });
  }

  return list.sort((a, b) => b.savedAtMs - a.savedAtMs);
}

export function getLatestSave(): UnifiedSaveRecord | null {
  const all = getAllExistingSaves();
  return all.length > 0 ? all[0] : null;
}

export function loadUnlockedEndingsMeta(): number[] {
  const meta = readMetaPayload();
  return Array.isArray(meta.unlockedEndings) ? meta.unlockedEndings : [];
}
