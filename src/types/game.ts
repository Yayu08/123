export type LocationType =
  | 'cell'
  | 'garden'
  | 'alleys'
  | 'forbidden_woods'
  | 'woods_windmill_interior'
  | 'tomb_of_oedon'
  | 'grand_cathedral'
  | 'cathedral_lady_altar'
  | 'cathedral_logarius_altar'
  | 'cainhurst'
  | 'cainhurst_castle'
  | 'cainhurst_entrance'
  | 'cainhurst_hallway'
  | 'cainhurst_throne'
  | 'church_altar'
  | 'cathedral_hall'
  | 'oedon_chapel'
  | 'iosefkas_clinic'
  | 'astral_clocktower'
  | 'altar_of_despair'
  | 'hypogean_gaol'
  | 'hunter_safehouse';

export type MonsterId = 'snatcher' | 'huntsman' | 'snake_huntsman' | 'scourge_beast';
export type MonsterPose = 'stand' | 'attack' | 'fall';

export type TimePhase =
  | 'รุ่งสาง'
  | 'กลางวัน'
  | 'ยามเย็น'
  | 'รัตติกาล'
  | 'เช้า'
  | 'บ่าย'
  | 'พลบค่ำ';

export type ViewMode = 'HUB' | 'RESULT_READING';

export type CompanionId =
  | 'hunter'
  | 'crow'
  | 'clash'
  | 'eileen'
  | 'alfred'
  | 'valtr'
  | 'annalise'
  | 'crow_vs_alfred'
  | 'maria'
  | 'dweller'
  | 'arianna'
  | 'adella'
  | 'iosefka'
  | 'choir';

export type HunterPose = 'guard' | 'conflict' | 'soft' | 'beast' | 'fog' | 'yandere' | 'combat';

export type CrowPose = 'arrogant' | 'chikage' | 'dash' | 'unmasked';

export type EileenPose = 'crossed' | 'warn' | 'attack' | 'wounded';

export type AlfredPose = 'polite' | 'gesture' | 'ardeo_ready' | 'ardeo_blood';

export type ValtrPose = 'cane' | 'salute' | 'whirligig' | 'blunderbuss';

export type AnnalisePose = 'seated' | 'beckon' | 'chalice' | 'wounded';

export type MariaPose = 'seated' | 'standing' | 'rakuyo';

export type DwellerPose = 'kneel' | 'cower';

export type AriannaPose = 'sit' | 'stand';

export type AdellaPose = 'stand' | 'knife';

export type IosefkaPose = 'real' | 'imposter';

export type ChoirPose = 'stand' | 'cane' | 'rosmarinus' | 'dual' | 'whip';

export type HunterPortraitEmotion =
  | 'cold'
  | 'tired'
  | 'blush'
  | 'sigh'
  | 'suspicious'
  | 'shocked'
  | 'furious'
  | 'jealous'
  | 'yandere'
  | 'wounded'
  | 'gentle'
  | 'serious';

export type CrowPortraitEmotion =
  | 'normal'
  | 'amused'
  | 'haughty'
  | 'invite'
  | 'disdain'
  | 'guarded'
  | 'bloodlust'
  | 'jealous'
  | 'yandere'
  | 'wounded'
  | 'mocking'
  | 'noble';

export type EileenPortraitEmotion = 'calm' | 'heart' | 'advise' | 'pained';

export type AlfredPortraitEmotion =
  | 'polite'
  | 'cheerful'
  | 'shocked'
  | 'stern'
  | 'ardeo_calm'
  | 'ardeo_salute'
  | 'ardeo_wheel'
  | 'ardeo_manic';

export type ValtrPortraitEmotion = 'calm' | 'oath' | 'rally' | 'grip';

export type AnnalisePortraitEmotion = 'regal' | 'amused' | 'solemn' | 'wounded';

export type MariaPortraitEmotion = 'calm' | 'sorrow';

export type DwellerPortraitEmotion = 'smile' | 'cry' | 'happy' | 'worried';

export type AriannaPortraitEmotion = 'smile' | 'softsmile' | 'sad' | 'pain';

export type AdellaPortraitEmotion = 'normal' | 'not_ok' | 'shy' | 'yandere' | 'yandere_knife';

export type IosefkaPortraitEmotion = 'normal' | 'beg' | 'cold' | 'obsession';

export type ChoirPortraitEmotion = 'calm' | 'blush' | 'syringe' | 'smirk';

export function getCrowTrust(crowGuardedness = 100): number {
  return Math.max(0, Math.min(100, 100 - crowGuardedness));
}

export type WeaponId =
  | 'sawCleaver'
  | 'hunterPistol'
  | 'chikage'
  | 'repeatingPistol'
  | 'whirligigSaw'
  | 'blunderbuss'
  | 'bladesOfMercy'
  | 'kirkhammerSword'
  | 'logariusWheel';

export type GardenSeedType =
  | 'lumenSeed'
  | 'bloodRoseSeed'
  | 'moonFlowerSeed'
  | 'bloodHerbSeed'
  | 'subterraneanFruitSeed';

export interface GardenPlot {
  id: number;
  isTilled: boolean; // ต้องใช้จอบพรวนดินก่อนปลูก
  seedType: GardenSeedType | null;
  plantedDay: number;
  stage: 'seed' | 'growing' | 'blooming' | 'empty';
  wateredDay: number; // Day last watered
  growthProgress: number; // 0 -> 3.0 days worth of growth
  fertilized: boolean; // Bone Meal applied
}

export interface GameStats {
  day: number; // 1 to 30
  maxDays: number;
  timePhase: TimePhase;
  ap: number; // 10 Action Points per time slot
  maxAp: number;
  guardedness: number;    // 100 -> 0
  familiarity: number;    // 0 -> 100
  intimacy: number;       // 0 -> 100
  hp: number;             // 0 -> 100 (Player vitality)
  maxHp: number;
  sanity: number;         // 0 -> 100
  insight: number;        // 0 -> 100 (ดวงตาภายใน Cosmic Insight)
  bloodEchoes?: number;   // สกุลเงิน Blood Echoes สำหรับซื้อขายเวชภัณฑ์
  churchSuspicion: number;// 0 -> 100
  obsession: number;      // 0 -> 100 (Sealed until intimacy > 60)
  toxic: number;          // 0 -> 100 (Sealed until intimacy > 60)
  yandereActive: boolean;
  crowGuardedness: number; // 100 -> 0 (เกราะป้องกันใจ -> ความไว้ใจอีกา Crow Trust = 100 - crowGuardedness)
  crowAffinity: number;    // 0 -> 100 (ความลุ่มหลงโลหิต)
  crowIntimacy: number;    // 0 -> 100 (ความผูกพัน)
  crowObsession: number;   // 0 -> 100 (ความหมกมุ่น)
  crowCurse: number;       // 0 -> 100 (คำสาปโลหิตต้องสาป Vileblood Curse)
  hunterAwareness: number; // 0 -> 100 (ค่าสถานะปริศนา ??? -> การมองเห็นผู้เล่นนอกจอ)
  crowAwareness: number;   // 0 -> 100 (ค่าสถานะปริศนา ??? -> การมองเห็นผู้เล่นนอกจอ)
  eileenTrust: number;     // 0 -> 100 (ความเชื่อใจภาคี Hunter of Hunters)
  alfredTrust: number;     // 0 -> 100 (ความเชื่อใจภาคี Executioners)
  valtrTrust: number;      // 0 -> 100 (ความเชื่อใจภาคี The League)
  verminCrushed: number;   // จำนวน Vermin ที่บดขยี้ร่วมกับ Valtr
  alfredGoldArdeoActive?: boolean; // สถานะ Alfred สวมหมวก Gold Ardeo คลั่งล่าเคนเฮิร์สต์
  alfredFrenzy?: number;   // 0 -> 100 ค่าความคลั่งของ Alfred ก่อนบุกห้องบัลลังก์
  crowClashesTriggered: number;
  jealousyClashResolved?: boolean;
  bloodRitualCount: number;
  isBloodMoon: boolean;
  isHunterPresent: boolean;
  cordsConsumed: number;
  climaxDeclined?: {
    bond?: boolean;
    cosmic?: boolean;
    yandere?: boolean;
    dawn?: boolean;
    beast?: boolean;
    church?: boolean;
    sanity?: boolean;
    crowConsort?: boolean;
    crowVileblood?: boolean;
    crow4thWall?: boolean;
    hunter4thWall?: boolean;
    hunterNightmare?: boolean;
  };
  inventory: {
    bread: number;
    herb: number;
    lumen: number;
    locket: number;
    umbilicalCord: number;
    lumenSeed: number;
    bloodRoseSeed: number;
    moonFlowerSeed: number;
    bloodHerbSeed: number;
    subterraneanFruitSeed: number;
    boneMeal: number;
    bloodRose: number;
    moonFlower: number;
    subterraneanFruit: number;
    bloodElixir: number;
    bloodVial: number;
    bloodSedative: number;
    lumenNectar: number;
    whetstone: number;
    doctorBloodVial: number;
    lumenBandage: number;
    warmHerbTea: number;
    royalBloodElixir: number;
    cainhurstCrest: number;
    moonPerfume: number;
    vermin: number;
    bloodDregs: number;
    dreamNote?: number;
    bloodPetal?: number;
    ariannaBlood?: number;
    adellaBlood?: number;
    iosefkaBloodVial?: number;
    brainFluid?: number;
    silverWhistle?: number;
    sinisterBell?: number;
    basicBandage?: number;
    coldbloodFlowerbud?: number;
    tearStone?: number;
    frozenBloodDreg?: number;
    cainhurstSnowRosePetal?: number;
    hunterOathCharm?: number;
    ringOfBetrothal?: number;
    thickBeastBlood?: number;
    salineTincture?: number;
    usedGlassVial?: number;
    boneMarrowAsh?: number;
    nightbloomPetals?: number;
    craftedSedative?: number;
    potentBloodVial?: number;
    antidoteTonic?: number;
    frenzySuppressant?: number;
  };
  readLetterIds?: string[];
  storyFlags?: Record<string, boolean>;
  triggeredSecretEvents?: string[];
  triggeredInsightWhispers?: number[];
  lastJealousyDayHunter?: number;
  lastJealousyDayCrow?: number;
  lastWhistleSummonDay?: number;
  lastBellSummonDay?: number;
  crowHeardWhistleDay?: number;
  hunterSmellBellCainhurstPending?: boolean;
  secretDuelWounded?: boolean;
  secretDuelWoundedDay?: number;
  lastResearchHallDay?: number;
  choirExtractionCount?: number;
  choirAffinity?: number;
  choirControl?: number;
  choirInsightDependence?: number;
  lastChoirVisitDay?: number;
  pendingErrandRequest?: {
    from: 'hunter' | 'crow';
    itemKey:
      | 'bread'
      | 'herb'
      | 'lumenSeed'
      | 'bloodSedative'
      | 'thickBeastBlood'
      | 'salineTincture'
      | 'boneMarrowAsh'
      | 'nightbloomPetals';
    requestedDay: number;
    trustLevel: 'high' | 'mid' | 'low';
  } | null;
  lastErrandRequestDayHunter?: number;
  lastErrandRequestDayCrow?: number;
  lastHuntGiftDayHunter?: number;
  lastHuntGiftDayCrow?: number;
  lastTreatDayHunter?: number;
  lastTreatDayCrow?: number;
  lastOfferElixirDayCrow?: number;
  lastVisitedCrowDay?: number;
  lastDwellerGiftDay?: number;
  lastChapelChatDayDweller?: number;
  lastChapelChatDayArianna?: number;
  lastChapelChatDayAdella?: number;
  oathAccepted?: 'hunter' | 'crow' | null;
  cycleNumber?: number;
  playerName?: string;
  nameAskedBy?: 'hunter' | 'crow';
  nameAcknowledgedByOther?: boolean;
  pillowRelicKey?: 'dreamNote' | 'bloodPetal';
  lastBetrayalTrace?: CrossCycleBetrayalTrace;
  branchCheckpoints?: BranchCheckpoint[];
  salineCharges?: number;
  chapelTrust?: number;
  isFugitiveMode?: boolean;
  dwellerDeceased?: boolean;
  ariannaFriendship?: number;
  hunterBetrayedChurch?: boolean;
  adellaAbdomenWound?: boolean;
  playerAngryAtHunter?: boolean;
  playerAngryAtCrow?: boolean;
  hunterHoldingReturnedWhistle?: boolean;
  crowHoldingReturnedBell?: boolean;
  hunterAngerDay?: number;
  hunterAngerPhase?: TimePhase;
  crowAngerDay?: number;
  crowAngerPhase?: TimePhase;
  lastHunterApologyDay?: number;
  lastHunterApologyPhase?: TimePhase;
  lastCrowApologyDay?: number;
  lastCrowApologyPhase?: TimePhase;
  gardenPlots: GardenPlot[];
}

export interface CrossCycleBetrayalTrace {
  target: 'crow' | 'hunter' | 'annalise' | 'valtr' | 'eileen' | 'alfred' | 'arianna' | 'adella';
  targetLabel: string;
  actionType: 'blood' | 'gift';
  itemName?: string;
  day: number;
  seenByHunter?: boolean;
  seenByCrow?: boolean;
}

export interface BranchCheckpoint {
  id: string;
  label: string;
  day: number;
  timePhase: TimePhase;
  routeHint: 'hunter' | 'crow' | 'split';
  snapshot: Omit<GameStats, 'branchCheckpoints'>;
}

export interface StatDeltaBadge {
  key: string;
  label: string;
  delta: number;
  isSecret?: boolean;
}

export interface EndingInfo {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  epilogue: string;
  unlocked: boolean;
}

export interface CGItem {
  id: string; // guard, conflict, soft, fog, yandere, beast
  title: string;
  description: string;
  unlocked: boolean;
  imagePath: string;
  type: 'event' | 'ending';
}
