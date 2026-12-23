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
  | 'altar_of_despair';

export type TimePhase = 'รุ่งสาง' | 'เช้า' | 'บ่าย' | 'พลบค่ำ' | 'รัตติกาล';

export type ViewMode = 'HUB' | 'RESULT_READING';

export type CompanionId =
  | 'hunter'
  | 'crow'
  | 'clash'
  | 'eileen'
  | 'alfred'
  | 'valtr'
  | 'annalise'
  | 'crow_vs_alfred';

export type HunterPose = 'guard' | 'conflict' | 'soft' | 'beast' | 'fog' | 'yandere' | 'combat';

export type CrowPose = 'arrogant' | 'chikage' | 'dash' | 'unmasked';

export type EileenPose = 'crossed' | 'warn' | 'attack' | 'wounded';

export type AlfredPose = 'polite' | 'gesture' | 'ardeo_ready' | 'ardeo_blood';

export type ValtrPose = 'cane' | 'salute' | 'whirligig' | 'blunderbuss';

export type AnnalisePose = 'seated' | 'beckon' | 'chalice' | 'wounded';

export type HunterPortraitEmotion = 'cold' | 'gentle' | 'yandere' | 'furious' | 'serious';

export type CrowPortraitEmotion = 'normal' | 'mocking' | 'noble' | 'invite';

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
  crowGuardedness: number; // 100 -> 0 (ความหยิ่งผยองอีกา)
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
  oathAccepted?: 'hunter' | 'crow' | null;
  cycleNumber?: number;
  playerName?: string;
  nameAskedBy?: 'hunter' | 'crow';
  nameAcknowledgedByOther?: boolean;
  pillowRelicKey?: 'dreamNote' | 'bloodPetal';
  lastBetrayalTrace?: CrossCycleBetrayalTrace;
  branchCheckpoints?: BranchCheckpoint[];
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
