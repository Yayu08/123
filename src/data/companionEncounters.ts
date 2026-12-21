import {
  AlfredPose,
  AlfredPortraitEmotion,
  AnnalisePose,
  CompanionId,
  CrowPose,
  EileenPose,
  GameStats,
  HunterPose,
  LocationType,
  ValtrPose,
  WeaponId,
} from '../types/game';

export interface CompanionChoiceOption {
  text: string;
  outcomeSpeaker: string;
  outcomeText: string;
  eventTag: string;
  statChanges: Partial<GameStats> & { [key: string]: number | boolean | undefined };
  consumeItem?: {
    key: keyof GameStats['inventory'];
    amount: number;
    label: string;
  };
  itemReward?: {
    key: keyof GameStats['inventory'];
    amount: number;
    label: string;
  };
  nextEileenPose?: EileenPose;
  nextAlfredPose?: AlfredPose;
  nextValtrPose?: ValtrPose;
  nextHunterPose?: HunterPose;
  nextCrowPose?: CrowPose;
  nextActiveCompanion?: CompanionId;
  triggerAlfredDuelsQTE?: boolean;
  triggerClashOnPick?: boolean;
  clashWeaponRight?: WeaponId;
  clashWeaponLeft?: WeaponId;
}

export interface SupportingCompanionEncounter {
  companion: 'eileen' | 'alfred' | 'valtr';
  speaker: string;
  eventTag: string;
  narrative: string;
  quote: string;
  eileenPose?: EileenPose;
  alfredPose?: AlfredPose;
  valtrPose?: ValtrPose;
  isAlfredGoldArdeo?: boolean;
  autoClashWeapons?: {
    left: WeaponId;
    right: WeaponId;
  };
  choices: CompanionChoiceOption[];
}

export type AlfredSuspicionTier = 'ally' | 'suspicious' | 'gold_ardeo';
export type CompanionTrustStage = 'stranger' | 'comrade' | 'confidant';

export function getCompanionTrustStage(trust: number): CompanionTrustStage {
  if (trust >= 70) return 'confidant';
  if (trust >= 30) return 'comrade';
  return 'stranger';
}

export function shouldAlfredGoGoldArdeo(stats: GameStats): boolean {
  return Boolean(
    stats.alfredGoldArdeoActive ||
      stats.crowAffinity >= 45 ||
      (stats.crowIntimacy ?? 5) >= 45 ||
      stats.storyFlags?.sworn_vileblood_consort ||
      stats.storyFlags?.chose_crow_over_hunter ||
      (stats.day >= 14 && stats.crowAffinity >= 25)
  );
}

export function getAlfredSuspicionTier(stats: GameStats): AlfredSuspicionTier {
  if (shouldAlfredGoGoldArdeo(stats)) {
    return 'gold_ardeo';
  }
  if (
    stats.crowAffinity >= 25 ||
    (stats.crowIntimacy ?? 5) >= 28 ||
    (stats.crowCurse ?? 15) >= 40
  ) {
    return 'suspicious';
  }
  return 'ally';
}

/**
 * Requires Faction Trust >= 30 before ally rescue activates.
 * Rescue chance starts at 25% at Trust 30 and scales up to a strict 45% maximum.
 */
export function calculateAllyRescueChance(trust: number): number {
  if (trust < 30) return 0;
  return Math.min(45, 25 + Math.floor((trust - 30) * 0.35));
}

export interface NearbyPresenceEntry {
  id: 'eileen' | 'valtr' | 'alfred' | 'crow' | 'hunter';
  name: string;
  faction: string;
  trust: number;
  rescueChance: number;
  status: 'ready' | 'locked_trust' | 'suspicious' | 'hostile' | 'watching';
  note: string;
}

export function getLocationNearbyPresence(
  locationId: LocationType | string,
  stats: GameStats
): NearbyPresenceEntry[] {
  const eileenTrust = stats.eileenTrust ?? 0;
  const valtrTrust = stats.valtrTrust ?? 0;
  const alfredTrust = stats.alfredTrust ?? 0;
  const alfredTier = getAlfredSuspicionTier(stats);
  const phase = stats.timePhase;

  if (locationId === 'tomb_of_oedon') {
    const eileenChance = calculateAllyRescueChance(eileenTrust);
    const primeTime = phase === 'พลบค่ำ' || phase === 'รัตติกาล';
    return [
      {
        id: 'eileen',
        name: 'ไอลีน (Eileen)',
        faction: 'Hunter of Hunters',
        trust: eileenTrust,
        rescueChance: eileenChance,
        status: eileenChance > 0 ? 'ready' : 'locked_trust',
        note:
          eileenChance > 0
            ? `เฝ้าสุสาน (${primeTime ? 'พบบ่อยช่วงนี้' : 'ลาดตระเวน'}) · ช่วย QTE ${eileenChance}%`
            : `เฝ้าสุสาน · ความเชื่อใจ ${eileenTrust}/30`,
      },
    ];
  }

  if (locationId === 'forbidden_woods' || locationId === 'woods_windmill_interior') {
    const valtrChance = calculateAllyRescueChance(valtrTrust);
    const primeTime = phase === 'บ่าย' || phase === 'พลบค่ำ';
    return [
      {
        id: 'valtr',
        name: 'วอลเตอร์ (Valtr)',
        faction: 'The League',
        trust: valtrTrust,
        rescueChance: valtrChance,
        status: valtrChance > 0 ? 'ready' : 'locked_trust',
        note:
          valtrChance > 0
            ? `ประจำกังหันลมป่าต้องห้าม (${primeTime ? 'พบบ่อยช่วงนี้' : 'ในห้องเฟืองไม้'}) · ช่วย QTE ${valtrChance}%`
            : `ประจำกังหันลมป่าต้องห้าม · ความเชื่อใจ ${valtrTrust}/30`,
      },
    ];
  }

  if (
    locationId === 'grand_cathedral' ||
    locationId === 'cathedral_lady_altar' ||
    locationId === 'cathedral_logarius_altar'
  ) {
    const primeTime = phase === 'เช้า' || phase === 'บ่าย';
    if (alfredTier === 'gold_ardeo') {
      return [
        {
          id: 'alfred',
          name: 'อัลเฟรด (Gold Ardeo)',
          faction: 'Executioners',
          trust: 0,
          rescueChance: 0,
          status: 'hostile',
          note: 'คลั่งหน้าแท่นบูชาเขตวิหาร · สวมหมวก Gold Ardeo ล่าผู้ทรยศ (0%)',
        },
      ];
    }
    const alfredChance = calculateAllyRescueChance(alfredTrust);
    return [
      {
        id: 'alfred',
        name: 'อัลเฟรด (Alfred)',
        faction: 'Executioners',
        trust: alfredTrust,
        rescueChance: alfredChance,
        status:
          alfredTier === 'suspicious'
            ? 'suspicious'
            : alfredChance > 0
            ? 'ready'
            : 'locked_trust',
        note:
          alfredTier === 'suspicious'
            ? alfredChance > 0
              ? `สวดภาวนาอย่างเย็นชา · ช่วย QTE ${alfredChance}%`
              : `เริ่มสงสัยกลิ่นเลือดเคนเฮิร์สต์ (${alfredTrust}/30)`
            : alfredChance > 0
            ? `เฝ้าแท่นบูชา Logarius & ระเบียงวิหาร (${primeTime ? 'พบบ่อยช่วงนี้' : 'ประจำเขตวิหาร'}) · ช่วย QTE ${alfredChance}%`
            : `เฝ้าแท่นบูชาลับเขตวิหาร · ความเชื่อใจ ${alfredTrust}/30`,
      },
    ];
  }

  if (locationId === 'alleys') {
    return [
      {
        id: 'hunter',
        name: 'ทหารยามและอสูรเร่ร่อน',
        faction: 'Yharnam Patrol',
        trust: 0,
        rescueChance: 0,
        status: 'watching',
        note: 'ลาดตระเวนทั่วไป · แหล่งหาเสบียงและสมุนไพร (ไม่มีตัวละครสมทบ)',
      },
    ];
  }

  if (locationId === 'cainhurst') {
    return [
      {
        id: 'alfred',
        name: 'เวรยามศาสนจักร',
        faction: 'Healing Church',
        trust: 0,
        rescueChance: 0,
        status: 'watching',
        note: 'ลาดตระเวนระเบียงบน · อีกาโลหิตย้ายไปสวนร้างหลังโบสถ์แล้ว',
      },
    ];
  }

  if (locationId === 'church_altar') {
    return [
      {
        id: 'hunter',
        name: 'นักบวชและทหารยามหอวิจัย',
        faction: 'Healing Church',
        trust: 0,
        rescueChance: 0,
        status: 'watching',
        note: 'ลาดตระเวนทั่วไป · แหล่งกลั่นโอสถและสมุนไพร (ระวังความสงสัย)',
      },
    ];
  }

  if (locationId === 'garden') {
    const crowReady =
      stats.crowGuardedness <= 25 &&
      ((stats.crowIntimacy ?? 5) >= 50 || stats.crowAffinity >= 50);
    return [
      {
        id: 'crow',
        name: 'อีกาโลหิต (Bloody Crow)',
        faction: 'Cainhurst',
        trust: stats.crowAffinity,
        rescueChance: crowReady ? 40 : 0,
        status: crowReady ? 'ready' : 'watching',
        note: crowReady
          ? 'ซ่อนตัวในสวนร้างหลบอัลเฟรด · พร้อมช่วยคุ้มกัน (40%)'
          : 'จุดนัดพบลับในสวนร้างหลังโบสถ์ (ปลอดสายตาอัลเฟรดและไอลีน)',
      },
    ];
  }

  if (
    locationId === 'cainhurst_entrance' ||
    locationId === 'cainhurst_hallway' ||
    locationId === 'cainhurst_throne'
  ) {
    const frenzy = calculateAlfredFrenzy(stats);
    const climaxDone = Boolean(stats.storyFlags?.alfred_throne_climax_resolved);
    const list: NearbyPresenceEntry[] = [
      {
        id: 'crow',
        name: 'ราชินี Annalise & อีกาโลหิต',
        faction: 'Vilebloods · Cainhurst',
        trust: stats.crowAffinity,
        rescueChance: stats.crowAffinity >= 45 ? 45 : 0,
        status: 'ready',
        note: stats.storyFlags?.vileblood_covenant_joined
          ? 'ภาคี Vilebloods · ประทับบัลลังก์คู่ฝั่งขวา (ช่วยคุ้มกัน 45%)'
          : 'ประทับนิ่งบนบัลลังก์คู่ฝั่งขวา · ปลดล็อกเมื่อ Affinity อีกาโลหิต ≥ 45',
      },
    ];
    if (!climaxDone && frenzy >= 60) {
      list.push({
        id: 'alfred',
        name: 'อัลเฟรด (Gold Ardeo)',
        faction: 'Executioners',
        trust: 0,
        rescueChance: 0,
        status: 'hostile',
        note:
          frenzy >= 100
            ? '⚠️ ความคลั่งถึงขีดสุด (100%) — กำลังบุกห้องบัลลังก์!'
            : `ความคลั่งสะสม ${frenzy}/100 — ใกล้บุกโจมตีปราสาทเคนเฮิร์สต์`,
      });
    }
    return list;
  }

  if (locationId === 'oedon_chapel') {
    return [
      {
        id: 'hunter',
        name: 'Chapel Dweller · Arianna · Adella',
        faction: 'Oedon Chapel Sanctuary',
        trust: 0,
        rescueChance: 0,
        status: 'ready',
        note: 'สถานที่ปลอดภัย · ระวังแรงหึงหวงหากรับขวดเลือดจาก Arianna หรือ Adella',
      },
    ];
  }

  if (locationId === 'iosefkas_clinic') {
    const isImposter =
      stats.day >= 11 || stats.isBloodMoon || stats.churchSuspicion >= 45;
    return [
      {
        id: 'alfred',
        name: isImposter ? 'Iosefka (The Choir)' : 'Iosefka (ตัวจริง)',
        faction: isImposter ? 'The Choir' : 'Clinic Doctor',
        trust: 0,
        rescueChance: 0,
        status: isImposter ? 'suspicious' : 'ready',
        note: isImposter
          ? 'แอบทดลองเปลี่ยนคนเป็นเอเลี่ยนสีฟ้าและตามล่าเลือดต้านความคลั่ง'
          : 'ยังคงช่วยเหลือคนไข้อย่างสุภาพหลังบานประตูไม้',
      },
    ];
  }

  if (locationId === 'astral_clocktower') {
    return [
      {
        id: 'crow',
        name: 'Saint Adeline · Lady Maria',
        faction: 'Astral Clocktower · Cainhurst',
        trust: stats.crowAffinity,
        rescueChance: 0,
        status: 'watching',
        note: 'เควสต์ Brain Fluid & คำเตือนเรื่องคำสาปโลหิตแห่งเคนเฮิร์สต์',
      },
    ];
  }

  if (locationId === 'altar_of_despair') {
    return [
      {
        id: 'eileen',
        name: 'Ebrietas, Daughter of the Cosmos',
        faction: 'Great One',
        trust: 0,
        rescueChance: 0,
        status: 'watching',
        note:
          stats.churchSuspicion >= 60
            ? 'เสียงสวดคำรามของ Vicar Amelia ดังสะท้อนจากมหาวิหารใหญ่!'
            : 'ธิดาแห่งจักรวาลหลับใหลอยู่กลางวงน้ำใต้แสงดาว',
      },
    ];
  }

  // Subterranean Cell: Alfred conducts Healing Church prison patrol rounds
  const hunterHidingInShadows =
    (stats.intimacy >= 45 ||
      stats.obsession >= 40 ||
      stats.yandereActive ||
      stats.guardedness <= 45) &&
    stats.isHunterPresent;

  if (alfredTier === 'gold_ardeo') {
    return [
      {
        id: 'alfred',
        name: 'อัลเฟรด (Gold Ardeo)',
        faction: 'Executioners',
        trust: 0,
        rescueChance: 0,
        status: 'hostile',
        note: 'เดินตรวจคุกใต้ดินด้วยกงล้อคลั่ง — เสี่ยงปะทะทุกย่างก้าว!',
      },
    ];
  }
  return [
    {
      id: 'alfred',
      name: 'อัลเฟรด (Alfred · ตรวจตราคุก)',
      faction: 'Executioners',
      trust: alfredTrust,
      rescueChance: calculateAllyRescueChance(alfredTrust),
      status: alfredTier === 'suspicious' ? 'suspicious' : alfredTrust >= 30 ? 'ready' : 'watching',
      note: hunterHidingInShadows
        ? 'เดินตรวจคุกใต้ดิน (Male Hunter ต้องซ่อนตัวในเงามืดไม่ให้ถูกจับได้!)'
        : stats.isHunterPresent
        ? 'เดินตรวจคุกใต้ดิน (Male Hunter อ้างสิทธิ์คุมขังเพื่อเลี่ยงปะทะ)'
        : `เดินตรวจตราหน้าห้องขัง · ความเชื่อใจ ${alfredTrust}/30`,
    },
  ];
}

export interface QTERescueCutIn {
  companion: 'alfred' | 'eileen' | 'valtr';
  speaker: string;
  eventTag: string;
  narrative: string;
  quote: string;
  weapon: WeaponId;
  enemyWeapon: WeaponId;
  pose: {
    alfred?: AlfredPose;
    eileen?: EileenPose;
    valtr?: ValtrPose;
  };
  alfredEmotion?: AlfredPortraitEmotion;
  statDelta: Partial<GameStats>;
  isSuspiciousWarning?: boolean;
}

export function getAllyQTERescueCutIn(
  companion: 'alfred' | 'eileen' | 'valtr',
  stats: GameStats,
  enemyWeapon: WeaponId = 'sawCleaver'
): QTERescueCutIn {
  if (companion === 'alfred') {
    const tier = getAlfredSuspicionTier(stats);
    const suspicious = tier === 'suspicious';
    return {
      companion: 'alfred',
      speaker: suspicious
        ? 'อัลเฟรด (Alfred · สายตาเย็นชา)'
        : 'อัลเฟรด (Alfred of the Healing Church)',
      eventTag: suspicious
        ? '🔨 คัตอินช่วยเหลือ: อัลเฟรดฟาด Kirkhammer พร้อมคำเตือนเยือกเย็น (0 ดาเมจ)'
        : '🔨 คัตอินช่วยเหลือ: อัลเฟรดฟาดค้อน Kirkhammer ปัดป้อง! (0 ดาเมจ)',
      narrative: suspicious
        ? 'เสียงค้อนศิลา Kirkhammer กระแทกพื้นหินสนั่น! อัลเฟรดก้าวเข้ามาปัดป้องอสูรให้คุณพ้นอันตรายโดยไร้รอยขีดข่วน แต่เมื่อเขาหันมา... รอยยิ้มบนใบหน้านั้นกลับเย็นเยียบและแข็งกร้าวผิดปกติ'
        : 'ตึง!! เสียงค้อนศิลาขนาดมหึมา Kirkhammer ฟาดอสูรร้ายกระเด็นหายไปในเสี้ยววินาที! อัลเฟรดก้าวเข้ามาบังหน้าคุณไว้ทันท่วงทีโดยที่คุณไม่เสียพลังชีวิตแม้แต่หยดเดียว ก่อนจะหันมายิ้มกว้างอย่างสุภาพอ่อนโยน',
      quote: suspicious
        ? '"ปลอดภัยนะครับคุณหมอ... ข้ามาช่วยทันเวลาพอดี แต่กลิ่นเลือดต้องสาปของพวกเคนเฮิร์สต์บนตัวท่านนี่มันชวนให้ใจคอไม่ดีเลยนะครับ หวังว่าท่านคงไม่ได้ไปยุ่งเกี่ยวกับพวกไวล์บลัด... ก่อนที่ค้อนและกงล้อของข้าจะไม่ปรานีใครอีก"'
        : '"ปลอดภัยดีนะครับคุณหมอ! ในนามแห่งศาสนจักร ข้าไม่มีวันปล่อยให้ผู้ทรงคุณค่าอย่างท่านต้องเป็นอันตรายต่อหน้าต่อตาเด็ดขาด!"',
      weapon: 'kirkhammerSword',
      enemyWeapon,
      pose: { alfred: suspicious ? 'polite' : 'gesture' },
      alfredEmotion: suspicious ? 'stern' : 'cheerful',
      statDelta: suspicious ? { alfredTrust: -2, sanity: -2 } : { alfredTrust: 2, sanity: 4 },
      isSuspiciousWarning: suspicious,
    };
  }

  if (companion === 'eileen') {
    return {
      companion: 'eileen',
      speaker: 'ไอลีน อีกาเฒ่า (Eileen the Crow)',
      eventTag: '🦅 คัตอินช่วยเหลือ: ไอลีนตวัด Blades of Mercy ปัดป้อง! (0 ดาเมจ)',
      narrative:
        'เสียงกระดิ่งเงินดังกริ๊งกลางเงามืด! ไอลีนพุ่งตัวโฉบลงมาจากหลังคาหิน ตวัดมีดคู่ Blades of Mercy เฉือนอสูรจนกระเด็นถอยกลับไปโดยที่คุณไม่บาดเจ็บหรือเสียขวัญแม้แต่น้อย ก่อนเธอจะประคองไหล่คุณไว้อย่างผู้ใหญ่ใจดี',
      quote: '"ระวังตัวหน่อยสิเจ้าหนู! ถ้ามัวแต่ประมาทแบบนี้ ชีวิตจะสั้นเอาเสียก่อนนะ"',
      weapon: 'bladesOfMercy',
      enemyWeapon,
      pose: { eileen: 'attack' },
      statDelta: { eileenTrust: 2, sanity: 5, toxic: -4 },
    };
  }

  return {
    companion: 'valtr',
    speaker: 'วอลเตอร์ จ้าวแห่งสมาพันธ์ (Valtr, Master of the League)',
    eventTag: '⚙️ คัตอินช่วยเหลือ: วอลเตอร์ควง Whirligig Saw บดขยี้! (0 ดาเมจ)',
    narrative:
      'ครืน!! เสียงเฟืองเหล็กและเลื่อยวงเดือนยักษ์ Whirligig Saw หมุนคำรามก้องแหวกความมืด! วอลเตอร์ก้าวขึ้นมาข้างหน้าคุณแล้วบดขยี้อสูรจนถอยหนีไปโดยที่คุณไม่บาดเจ็บเลยสักนิด เสียงทุ้มหนักแน่นดังขึ้นภายใต้หมวกถังเหล็ก',
    quote: '"เจ้าพวกหนอนแมลง Vermin น่ารังเกียจ! ยืนหลบอยู่ข้างหลังข้าไว้ สหายแห่งสมาพันธ์!"',
    weapon: 'whirligigSaw',
    enemyWeapon,
    pose: { valtr: 'whirligig' },
    statDelta: { valtrTrust: 2, sanity: 4 },
  };
}

/**
 * Eileen the Crow (165 cm) — Hunter of Hunters.
 * Trust pacing: +5 free dialogue/checkup, +8 using inventory herbs/tea/bandage.
 * Mini-Quest tiers: 0-29 cautious distance -> 30-69 Hunter of Hunters comrade -> 70+ Hunter's Dream secret.
 */
export function rollEileenEncounter(
  stats: GameStats,
  location: 'alleys' | 'cainhurst' | 'tomb_of_oedon'
): SupportingCompanionEncounter {
  const trust = stats.eileenTrust ?? 0;
  const stage = getCompanionTrustStage(trust);
  const highHunterCurse = stats.yandereActive || stats.obsession >= 50 || stats.toxic >= 35;
  const highCrowDanger = stats.crowAffinity >= 40 || (stats.crowCurse ?? 0) >= 35;
  const inv = stats.inventory;

  const hasLumenBandage = (inv.lumenBandage || 0) > 0;
  const hasWarmTea = (inv.warmHerbTea || 0) > 0;
  const hasHerb = (inv.herb || 0) > 0;

  const choices: CompanionChoiceOption[] = [];

  if (hasLumenBandage || hasWarmTea || hasHerb) {
    const useKey: keyof GameStats['inventory'] = hasLumenBandage
      ? 'lumenBandage'
      : hasWarmTea
      ? 'warmHerbTea'
      : 'herb';
    const itemLabel = hasLumenBandage
      ? 'ผ้าพันแผลชุบสมุนไพรลูเมน x1'
      : hasWarmTea
      ? 'ชาสมุนไพรอุ่นๆ x1'
      : 'สมุนไพรห้ามเลือด x1';

    choices.push({
      text: `🌿 ช่วยทำแผลและมอบ [${itemLabel}] ให้ไอลีน (+8 ความเชื่อใจภาคี)`,
      consumeItem: { key: useKey, amount: 1, label: itemLabel },
      outcomeSpeaker: 'ไอลีน อีกาเฒ่า (Eileen the Crow)',
      outcomeText:
        stage === 'confidant'
          ? 'ไอลีนรับสมุนไพรและผ้าพันแผลจากมือคุณอย่างคุ้นเคย เธอถอดถุงมือหนังที่เปื้อนเขม่าดินปืนออกช้าๆ แล้วยอมเล่าเศษเสี้ยวอดีตที่เก็บงำไว้มานาน\n\n"ขอบใจนะเจ้าหนู... ครั้งหนึ่งข้าก็เคยเดินเข้าออกความฝันของนักล่า (Hunter’s Dream) เหมือนคนอื่นๆ แต่ตอนนี้ข้าไม่มีความฝันให้กลับไปอีกแล้ว มีเพียงชีวิตเดียวและคมมีดนี้เพื่อปลดปล่อยสหายที่คลั่งโลหิต... แปลกดีนะ ที่ได้เจอกับหมออย่างเจ้าก่อนจะสายเกินไป"'
          : stage === 'comrade'
          ? 'ไอลีนรับสมุนไพรอุ่นๆ ไปพันแผลอย่างยินดี รอยยิ้มอ่อนโยนแฝงความไว้วางใจผุดขึ้นใต้จะงอยหน้ากากอีกา\n\n"ขอบใจมาก สหาย... เจ้าเป็นหนึ่งในไม่กี่คนที่ข้าวางใจได้ในยาร์นัม ระวังเจ้านักล่าในห้องขังกับอีกาเคนเฮิร์สต์ไว้ด้วยล่ะ หากพลาดท่าข้างนอก มีดคู่ของข้าจะลงมาช่วยทันท่วงทีแน่นอน"'
          : 'ไอลีนรับสมุนไพรจากมือคุณมาตรวจสอบกลิ่นก่อนจะค่อยๆ พันแผลใต้เสื้อคลุมขนนก น้ำเสียงยังเจือความระแวดระวังอยู่บ้าง\n\n"ขอบใจ... สำหรับหมออย่างเจ้าถือว่ามีน้ำใจไม่เลว แต่อย่าเพิ่งคาดหวังว่าข้าจะไว้ใจใครง่ายๆ นักล่ะ ค่อยๆ พิสูจน์ตัวเองไปก่อนเถิด"',
      eventTag:
        stage === 'confidant'
          ? '🦅 ความลับในอดีตของอีกาเฒ่า (ความเชื่อใจ 70+)'
          : stage === 'comrade'
          ? '🦅 Hunter of Hunters: สหายร่วมสมุนไพร'
          : '🦅 Hunter of Hunters: เริ่มผูกไมตรี (+8 ความเชื่อใจ)',
      statChanges: {
        eileenTrust: 8,
        sanity: 8,
        toxic: -8,
        hp: 5,
      },
      nextEileenPose: 'crossed',
    });
  }

  // Always available free option (+5 or +6 Trust)
  const freeGain = location === 'tomb_of_oedon' ? 6 : 5;
  choices.push({
    text:
      stage === 'confidant'
        ? `🕯️ นั่งเฝ้าสุสานเป็นเพื่อนและรับฟังความในใจของไอลีน (+${freeGain} ความเชื่อใจ)`
        : location === 'tomb_of_oedon'
        ? `🩺 สอบถามเบาะแสนักล่าคลั่งเลือดและสาบานจะไม่ดื่มเลือดพร่ำเพรื่อ (+${freeGain} ความเชื่อใจ)`
        : `🌿 ช่วยเช็ดคราบเลือดและแลกเปลี่ยนวิธีปฐมพยาบาลกับไอลีน (+${freeGain} ความเชื่อใจ)`,
    outcomeSpeaker: 'ไอลีน อีกาเฒ่า (Eileen the Crow)',
    outcomeText:
      stage === 'confidant'
        ? 'ไอลีนยืนทอดสายตามองป้ายหินในสุสานโอเดียนอย่างเงียบงันก่อนเอ่ยเสียงแผ่ว\n\n"สักวันหนึ่ง หากข้าเกิดพลาดพลั้งหรือแก่เฒ่าเกินกว่าจะถือ Blades of Mercy... ข้าหวังว่าผู้ที่จะก้าวต่อแทนจะยังรักษาหัวใจของมนุษย์ไว้ได้เหมือนเจ้า จำคำข้าไว้นะ"'
        : stage === 'comrade'
        ? 'ไอลีนพยักหน้ารับอย่างวางใจ กลิ่นสะอาดของสมุนไพรช่วยให้สายลมในค่ำคืนดูสงบลงเล็กน้อย\n\n"ดีแล้ว สหายของข้า... อย่าปล่อยให้ความกระหายเลือดครอบงำสติแบบนักล่าคลั่งเหล่านั้นเด็ดขาด มีดของข้าพร้อมหนุนหลังเจ้าเสมอ"'
        : 'ไอลีนยืนกอดอกพิงป้ายหิน มองคุณตั้งแต่หัวจรดเท้าด้วยสายตาประเมินท่าทีอย่างสุขุม\n\n"อย่างน้อยเจ้าก็ยังไม่ดื่มเลือดเหมือนพวกอสูรเสียสติ... แต่อยู่ในยาร์นัมนานไป ทุกคนล้วนเปลี่ยนไปทั้งนั้น จงพิสูจน์ตัวเองให้ข้าเห็นต่อไปเถอะ"',
    eventTag:
      stage === 'confidant'
        ? '🦅 คำฝากฝังของอดีต Hunter of Hunters'
        : stage === 'comrade'
        ? '🦅 Hunter of Hunters: พันธมิตรแห่งสติ'
        : '🦅 Hunter of Hunters: ก้าวแรกแห่งการพิสูจน์ใจ',
    statChanges: {
      eileenTrust: freeGain,
      sanity: 6,
      toxic: -5,
      crowCurse: location === 'cainhurst' ? -5 : 0,
    },
    nextEileenPose: 'crossed',
    itemReward:
      hasHerb || Math.random() > 0.45
        ? undefined
        : {
            key: 'herb',
            amount: 1,
            label: 'สมุนไพรห้ามเลือด x1',
          },
  });

  const locTag =
    location === 'tomb_of_oedon'
      ? '🦅 สุสานโอเดียน: ไอลีน (Hunter of Hunters · 165 ซม.)'
      : location === 'cainhurst'
      ? '🦅 ระเบียงหิน: ไอลีน (Hunter of Hunters · 165 ซม.)'
      : '🦅 ตรอกมืดยาร์นัม: ไอลีน (Hunter of Hunters · 165 ซม.)';

  const narrative =
    location === 'tomb_of_oedon'
      ? stage === 'confidant'
        ? 'ท่ามกลางหมอกเงินเหนือหลุมศพหินแห่งสุสานโอเดียน ไอลีนยืนรออยู่ข้างป้ายสุสานเก่าด้วยท่าทีผ่อนคลายลงกว่าแต่ก่อนมาก เธอส่งสัญญาณมือเรียกคุณเข้ามาใกล้'
        : 'แสงตะเกียงเหล็กส่องกระทบเงาสุสานโอเดียน ร่างกะทัดรัดในเสื้อคลุมขนนกอีกายืนคอยจับตาดูความเคลื่อนไหวของนักล่าคลั่งเลือดอยู่บนขั้นบันไดหิน'
      : location === 'cainhurst'
      ? 'ร่างเพรียวกะทัดรัดในเสื้อคลุมขนนกอีกาสีดำสนิทก้าวออกมาจากเงาหลังคาหินอย่างเงียบเชียบ เธอสังเกตเห็นบาดแผลเล็กๆ บนไหล่ของคุณภายใต้แสงจันทร์'
      : 'ท่ามกลางหมอกหนาทึบในตรอกหินเปียกชื้นของยาร์นัม ร่างในเสื้อคลุมขนนกอีกายืนพิงเสาโคมไฟอยู่ เธอกุมแขนที่เพิ่งปะทะกับอสูรคลั่งเบาๆ';

  const quote =
    stage === 'confidant'
      ? '"มาก็ดีแล้วเจ้าหนู... คืนนี้หมอกลงหนาจนชวนให้นึกถึงวันวานเก่าๆ หากมีสมุนไพรหรือเวลาว่างสักครู่ มาคุยกับคนแก่คนนี้หน่อยสิ"'
      : stage === 'comrade'
      ? highCrowDanger || highHunterCurse
        ? '"สหายเอ๋ย... ข้าได้กลิ่นโลหิตอสูรกับไอคำสาปเคนเฮิร์สต์ติดตัวเจ้าแรงขึ้นเรื่อยๆ นะ รีบพักปฐมพยาบาลด้วยสมุนไพรเถอะ อย่าให้สติหลุดลอยไป"'
        : '"ค่ำคืนนี้เจ้ายังประคองสติได้ดีมาก หากมีสมุนไพรหรือผ้าพันแผลติดตัวก็มาดูแลแผลด้วยกันตรงนี้ก่อนออกเดินต่อเถอะ"'
      : '"หยุดตรงนั้นแหละหมอ... เจ้าออกมาเดินเพ่นพ่านยามนี้ไม่กลัวจะติดคำสาปเลือดหรือไง? ถ้าไม่มีเรื่องต้องซ่อน ก็แสดงเจตนาให้ข้าเห็นหน่อยสิ"';

  return {
    companion: 'eileen',
    speaker: 'ไอลีน อีกาเฒ่า (Eileen the Crow)',
    eventTag: locTag,
    eileenPose: 'crossed',
    narrative,
    quote,
    choices,
  };
}

/**
 * Dedicated story event: Eileen just clashed with Bloody Crow of Cainhurst
 * and sits critically wounded on the steps of Tomb of Oedon (ONLY place pose 'wounded' is shown).
 */
export function createEileenCrowClashWoundedEncounter(
  stats: GameStats
): SupportingCompanionEncounter {
  const inv = stats.inventory;
  const hasLumenBandage = (inv.lumenBandage || 0) > 0;
  const hasHerb = (inv.herb || 0) > 0;
  const hasDoctorVial = (inv.doctorBloodVial || 0) > 0;

  const choices: CompanionChoiceOption[] = [];

  if (hasLumenBandage || hasDoctorVial || hasHerb) {
    const useKey: keyof GameStats['inventory'] = hasLumenBandage
      ? 'lumenBandage'
      : hasDoctorVial
      ? 'doctorBloodVial'
      : 'herb';
    const itemLabel = hasLumenBandage
      ? 'ผ้าพันแผลชุบสมุนไพรลูเมน x1'
      : hasDoctorVial
      ? 'ขวดเลือดหมอปรุงพิเศษ x1'
      : 'สมุนไพรห้ามเลือด x1';
    choices.push({
      text: `🩺 รีบเย็บแผลและใช้ [${itemLabel}] ช่วยชีวิตไอลีนไว้! (+15 ความเชื่อใจ)`,
      consumeItem: { key: useKey, amount: 1, label: itemLabel },
      outcomeSpeaker: 'ไอลีน อีกาเฒ่า (Eileen the Crow)',
      outcomeText:
        'มือของหมอทำงานอย่างแม่นยำท่ามกลางกลิ่นคาวเลือดบนขั้นบันไดสุสานโอเดียน คุณกดห้ามเลือดและพันบาดแผลฉกรรจ์ที่เกิดจากคมดาบ Chikage จนลมหายใจของไอลีนค่อยๆ กลับมาสม่ำเสมอ เธอยันกายลุกขึ้นยืนอย่างมั่นคงอีกครั้ง\n\n"...ไอ้อีกาเคนเฮิร์สต์นั่น... ฝีมือมันเร็วจนน่าตกใจจริงๆ ขอบใจมากนะเจ้าหนู ถ้าไม่ได้เจ้าลงมาช่วยห้ามเลือดไว้ ข้าคงจบชีวิตลงตรงขั้นบันไดนี้ไปแล้ว สัญลักษณ์ Hunter of Hunters คงต้องฝากความหวังไว้กับหมออย่างเจ้าเสียแล้วล่ะ"',
      eventTag: '🦅 ช่วยชีวิตไอลีนจากการปะทะอีกาเคนเฮิร์สต์! (+15 ความเชื่อใจ)',
      statChanges: {
        eileenTrust: 15,
        sanity: 8,
        insight: 4,
      },
      nextEileenPose: 'crossed',
    });
  }

  choices.push({
    text: '🩹 ฉีกชายเสื้อคลุมมัดห้ามเลือดฉุกเฉินและช่วยพยุงไอลีนขึ้น (+10 ความเชื่อใจ)',
    outcomeSpeaker: 'ไอลีน อีกาเฒ่า (Eileen the Crow)',
    outcomeText:
      'คุณไม่ลังเลที่จะฉีกผ้าคลุมสะอาดมัดรัดเหนือบาดแผลลึกจากคมดาบคาตานะเลือด แล้วกดจุดห้ามเลือดตามหลักแพทย์อย่างคล่องแคล่ว ไม่นานไอลีนก็กัดฟันพยุงร่างกลับมายืนตรงได้อีกครั้ง\n\n"ฝีมือไม่เบาเลยนี่... เจ้าเด็กน้อย อย่าไปสบตาเจ้าอีกาเคนเฮิร์สต์นั่นตามลำพังเด็ดขาด ดาบของมันอาบคำสาปโลหิต... ขอบใจที่ยังไม่ปล่อยให้คนแก่ตายอย่างโดดเดี่ยวบนสุสานนี้"',
    eventTag: '🦅 ปฐมพยาบาลฉุกเฉินให้ไอลีน (+10 ความเชื่อใจ)',
    statChanges: {
      eileenTrust: 10,
      sanity: 5,
      hp: -5,
    },
    nextEileenPose: 'crossed',
  });

  return {
    companion: 'eileen',
    speaker: 'ไอลีน อีกาเฒ่า (Eileen the Crow)',
    eventTag: '⚠️ อีเวนต์สำคัญ: ไอลีนบาดเจ็บสาหัสจากการปะทะ Bloody Crow!',
    eileenPose: 'wounded',
    narrative:
      'กองเลือดสีชาดเจิ่งนองอยู่บนขั้นบันไดหินหน้าสุสานโอเดียน! ไอลีนทรุดกายพิงกำแพงหินในสภาพเสื้อคลุมขนนกฉีกขาดและบาดแผลลึกจากคมดาบ Chikage — เธอเพิ่งปะทะอย่างดุเดือดกับ Bloody Crow of Cainhurst จนบาดเจ็บสาหัส!',
    quote:
      '"อึก... เจ้านั่นมันเร็วเกินไป... อีกาเคนเฮิร์สต์... เจ้าหนู อย่ายืนแข็งทื่ออยู่ตรงนั้น... ช่วย... ห้ามเลือดที..."',
    choices,
  };
}

/**
 * Alfred (185 cm) — Executioners ally who collapses completely into
 * blood-soaked Gold Ardeo enemy if Bloody Crow closeness is too high.
 * Trust pacing: +4/+5 free dialogue, +8 item-assisted (+4 if suspicious).
 * Mini-Quest tiers: 0-29 polite formal distance -> 30-69 sworn brother -> 70+ Master Logarius secret.
 */
export function rollAlfredEncounter(
  stats: GameStats,
  location: 'cell' | 'church_altar' | 'grand_cathedral',
  activeCompanion: CompanionId = 'hunter'
): SupportingCompanionEncounter {
  const tier = getAlfredSuspicionTier(stats);
  const trust = stats.alfredTrust ?? 0;
  const stage = getCompanionTrustStage(trust);

  // Special Healing Church Prison Patrol Logic inside Underground Cell
  if (location === 'cell') {
    const isCrowInCell =
      activeCompanion === 'crow' ||
      (stats.crowAffinity >= 90 &&
        stats.crowGuardedness <= 15 &&
        !(stats.intimacy >= 90 && stats.guardedness <= 15));

    // 1. Alfred walks in on Bloody Crow inside the underground prison -> IMMEDIATE CLASH!
    if (isCrowInCell) {
      const rightWep: WeaponId = tier === 'gold_ardeo' ? 'logariusWheel' : 'kirkhammerSword';
      return {
        companion: 'alfred',
        speaker:
          tier === 'gold_ardeo'
            ? 'อัลเฟรด (Gold Ardeo) VS อีกาโลหิต!'
            : 'อัลเฟรด (Executioner) VS อีกาโลหิต!',
        eventTag: '⚔️ ปะทะกลางคุกใต้ดิน! Alfred ตรวจพบ Bloody Crow หน้าห้องขัง!',
        alfredPose: tier === 'gold_ardeo' ? 'ardeo_blood' : 'ardeo_ready',
        isAlfredGoldArdeo: tier === 'gold_ardeo',
        autoClashWeapons: { left: 'chikage', right: rightWep },
        narrative:
          'ระหว่างรอบเดินตรวจตราคุกใต้ดินของศาสนจักร เสียงรองเท้าบูทของอัลเฟรดหยุดกึกตรงบันไดหิน! แสงตะเกียงสาดต้องผ้าคลุมขนนกอีกาและดาบชิคาเงะของ "อีกาโลหิตแห่งเคนเฮิร์สต์" ที่แอบเข้ามาหาคุณถึงหน้าลูกกรงเหล็กพอดี — ประกายไฟจากการปะทะระเบิดขึ้นกลางทางเดินคุกใต้ดินในเสี้ยววินาที!',
        quote:
          '"อสูรไวล์บลัดแห่งเคนเฮิร์สต์?! เจ้ากล้าดียังไงถึงลอบบุกเข้ามาถึงคุกใต้ดินของ Healing Church?! วันนี้แหละข้าจะชำระแค้นให้อาจารย์โลการิอุสตรงนี้เลย!!"',
        choices: [
          {
            text: '🩸 ช่วยสาดน้ำยาบังตาอัลเฟรดเพื่อเปิดจังหวะให้อีกาโลหิตฟาดดาบชิคาเงะโต้กลับ!',
            outcomeSpeaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
            outcomeText:
              'คุณขว้างขวดน้ำยาแพทย์แตกใส่พื้นหินจนควันคลุ้ง อีกาโลหิตอาศัยจังหวะตวัดดาบชิคาเงะอาบเลือดปะทะกงล้อของอัลเฟรดจนเสียงสนั่นคุก ก่อนคว้ามือคุณจูบหลังมืออย่างท้าทายแล้วหายวับไปในหมอกควัน\n\n"เก่งมาก หมอน้อย... ดูเหมือนเพชฌฆาตของศาสนจักรจะเริ่มน่ารำคาญเกินไปแล้ว คราวหน้าเจอกันในสวนร้างหลังโบสถ์ก็แล้วกัน!"',
            eventTag: '⚔️ ชิคาเงะปะทะ Executioner กลางคุกใต้ดิน (+ความสัมพันธ์ Crow)',
            statChanges: {
              crowAffinity: 5,
              crowIntimacy: 4,
              crowObsession: 4,
              alfredTrust: -25,
              alfredGoldArdeoActive: true,
              churchSuspicion: 12,
            },
            nextActiveCompanion: 'crow',
            nextCrowPose: 'dash',
            triggerClashOnPick: true,
            clashWeaponLeft: 'chikage',
            clashWeaponRight: rightWep,
          },
          {
            text: '🛡️ รีบถอยเข้ามุมเตียงฟางแกล้งทำเป็นไม่รู้เห็น ปล่อยให้อีกาโลหิตปัดอาวุธแล้วหลบหนีไป',
            outcomeSpeaker: 'อัลเฟรด (Alfred of the Healing Church)',
            outcomeText:
              'อีกาโลหิตแค่นหัวเราะเยือกเย็นก่อนตวัดดาบรับการโจมตีและดีดตัวหายขึ้นไปทางปล่องระบายอากาศด้านบน อัลเฟรดหอบหายใจหนักพลางหันมามองคุณผ่านกรงขังด้วยแววตาไม่ไว้วางใจ\n\n"ทำไมปีศาจเคนเฮิร์สต์ถึงเจาะจงมาที่ห้องขังของคุณ... ผมจะเพิ่มเวรยามตรวจตราคุกใต้ดินให้ถี่กว่าเดิมแน่นอนครับ คุณหมอ"',
            eventTag: '⚔️ อีกาโลหิตถอยหนีจากคุกใต้ดิน · Alfred เพิ่มความระแวง',
            statChanges: {
              crowAffinity: 2,
              alfredTrust: -10,
              churchSuspicion: 7,
              sanity: -4,
            },
            nextAlfredPose: tier === 'gold_ardeo' ? 'ardeo_ready' : 'gesture',
            triggerClashOnPick: true,
            clashWeaponLeft: 'chikage',
            clashWeaponRight: rightWep,
          },
        ],
      };
    }

    // 2. Male Hunter has begun falling for / secretly helping the player -> MUST HIDE IN SHADOWS!
    const hunterSecretlyHelping =
      (stats.intimacy >= 45 ||
        stats.obsession >= 40 ||
        stats.yandereActive ||
        stats.guardedness <= 45) &&
      stats.isHunterPresent;

    if (hunterSecretlyHelping) {
      const rightWep: WeaponId = tier === 'gold_ardeo' ? 'logariusWheel' : 'kirkhammerSword';
      const caughtInShadows =
        tier === 'gold_ardeo' ||
        stats.churchSuspicion >= 65 ||
        (stats.churchSuspicion >= 38 && Math.random() < 0.45);

      return {
        companion: 'alfred',
        speaker: 'อัลเฟรด (ตรวจตราคุกใต้ดิน Healing Church)',
        eventTag: '🕶️ รอบตรวจตราคุกใต้ดิน! Male Hunter แอบซ่อนตัวในเงามืด',
        alfredPose: tier === 'gold_ardeo' ? 'ardeo_ready' : 'polite',
        isAlfredGoldArdeo: tier === 'gold_ardeo',
        narrative:
          'เสียงฝีเท้าสม่ำเสมอของอัลเฟรดดังก้องลงบันไดหินคุกใต้ดิน! ทันทีที่ได้ยินเสียงตะเกียงเข้ามาใกล้ "นักล่าปริศนา" ที่เพิ่งลอบนำสมุนไพรและอาหารมาช่วยคุณก็รีบดับคบเพลิงแล้วถอยไปซ่อนตัวในเงามืดหลังเสาหินอย่างรวดเร็ว',
        quote:
          '"อย่าส่งเสียง... ทำตัวเหมือนนักโทษปกติไว้ ถ้าไอ้ Executioner นั่นจับได้ว่าข้าแอบช่วยเจ้า พวกเราได้สู้กันเลือดสาดแน่"\n\n...เสียงฝีเท้าของอัลเฟรดหยุดลงตรงหน้าลูกกรงเหล็ก\n"สวัสดีครับคุณหมอ ดึกป่านนี้แล้วผู้คุมของคุณไม่อยู่แถวนี้หรือครับ?"',
        choices: [
          caughtInShadows
            ? {
                text: '🕯️ พยายามเบี่ยงความสนใจให้ Alfred เดินผ่านไปโดยไม่หันมองเสาหินในเงามืด',
                outcomeSpeaker: 'นักล่าปริศนา VS อัลเฟรด!',
                outcomeText:
                  'จังหวะที่คุณพยายามยืนบังสายตา ตะเกียงในมืออัลเฟรดกลับส่องไปกระทบคมซอว์คลีฟเวอร์และรองเท้าบูทเปื้อนเลือดในเงามืดเข้าพอดี! อัลเฟรดชักอาวุธพุ่งเข้าใส่ทันที ทว่านักล่ากระโจนพรวดออกมาจากเงามืดตวัดซอว์คลีฟเวอร์ปัดค้อนศิลาของอัลเฟรดจนประกายไฟแตกกระจาย!\n\n"ถอยไปซะ อัลเฟรด! นักโทษคนนี้อยู่ในมือข้า... ต่อให้เป็นศาสนจักรก็ห้ามแตะต้อง!!"',
                eventTag: '⚔️ ถูกจับได้! Male Hunter ปะทะ Alfred กลางคุกใต้ดินเพื่อปกป้องคุณ',
                statChanges: {
                  intimacy: 5,
                  obsession: 6,
                  guardedness: -4,
                  alfredTrust: -18,
                  churchSuspicion: 10,
                },
                nextActiveCompanion: 'hunter',
                nextHunterPose: 'combat',
                triggerClashOnPick: true,
                clashWeaponLeft: 'sawCleaver',
                clashWeaponRight: rightWep,
              }
            : {
                text: '🕯️ พยายามทำตัวนิ่งสงบเป็นนักโทษปกติ และตอบคำถาม Alfred เพื่อช่วยปกปิดเงามืด',
                outcomeSpeaker: 'นักล่าปริศนา (ในเงามืด)',
                outcomeText:
                  'คุณแกล้งทำเป็นไอเบาๆ และขยับผ้าห่มบนเตียงฟางจนอัลเฟรดหันความสนใจมาที่คุณทั้งหมด เมื่อไม่พบสิ่งผิดปกติในแสงตะเกียง เขาจึงโค้งศีรษะอย่างสุภาพแล้วเดินขึ้นบันไดกลับไป... ทันทีที่เสียงฝีเท้าจางลง นักล่าก็ก้าวออกมาจากเงามืดพร้อมวางมืออุ่นลงบนบ่าคุณ\n\n"...เอาตัวรอดเก่งดีนี่ เจ้าหมอ ขอบใจที่ช่วยปิดบังให้ แต่คราวหน้าถ้ามันมาตรวจอีก ข้าก็ไม่รับปากว่าจะทนยืนดูเฉยๆ ได้ไหม"',
                eventTag: '🕶️ ซ่อนตัวรอดพ้นเวรยามของ Alfred สำเร็จ! (+ความผูกพัน Hunter)',
                statChanges: {
                  intimacy: 3,
                  familiarity: 3,
                  guardedness: -2,
                  churchSuspicion: -4,
                  alfredTrust: 4,
                },
                nextActiveCompanion: 'hunter',
                nextHunterPose: 'soft',
              },
          {
            text: '⚔️ สบจังหวะเปิดเผยตัว / ยอมให้ Male Hunter พุ่งออกมาขวางหน้าลูกกรงปะทะกับ Alfred!',
            outcomeSpeaker: 'นักล่าปริศนา VS อัลเฟรด!',
            outcomeText:
              'เงาร่างสีดำทะมึนพุ่งพรวดออกจากเงาเสาหินทันที! เสียงซอว์คลีฟเวอร์กางคมเหล็กปะทะเข้ากับอาวุธของอัลเฟรดดังก้องสะท้านไปทั่วคุกใต้ดิน Healing Church จนอัลเฟรดต้องกระโดดถอยหลังไปตั้งหลักบนบันไดหิน\n\n"แกคิดจะทรยศกฎของศาสนจักรเพื่อช่วยนักโทษคนเดียวหรือไง?!"\n"หุบปากแล้วไสหัวขึ้นไปซะ อัลเฟรด — กฎของข้าในคุกนี้คือห้ามใครเข้าใกล้หมอของข้าทั้งนั้น!"',
            eventTag: '⚔️ เกิดการปะทะ! Male Hunter ขวางหน้าปกป้องคุณจากเวรยาม Alfred',
            statChanges: {
              intimacy: 5,
              obsession: 7,
              guardedness: -5,
              alfredTrust: -22,
              churchSuspicion: 12,
            },
            nextActiveCompanion: 'hunter',
            nextHunterPose: 'combat',
            triggerClashOnPick: true,
            clashWeaponLeft: 'sawCleaver',
            clashWeaponRight: rightWep,
          },
        ],
      };
    }

    // 3. Early Phase in Cell: Male Hunter calmly claims warden jurisdiction to avoid any clash
    if (tier !== 'gold_ardeo' && stats.isHunterPresent) {
      return {
        companion: 'alfred',
        speaker: 'อัลเฟรด & นักล่าปริศนา (เวรยามคุกใต้ดิน)',
        eventTag: '🛡️ ตรวจตราคุกใต้ดิน: Male Hunter อ้างสิทธิ์คุมขังเพื่อเลี่ยงปะทะ',
        alfredPose: 'polite',
        isAlfredGoldArdeo: false,
        narrative:
          'อัลเฟรดเดินถือตะเกียงลงมาตรวจตราตามระเบียบของคุกใต้ดิน Healing Church ทว่ายังไม่ทันที่เขาจะไขกุญแจเข้ามาใกล้ "นักล่าปริศนา" ก็ก้าวออกมายืนขวางหน้ากรงเหล็กด้วยท่าทีเย็นชา มือแตะด้ามซอว์คลีฟเวอร์อย่างเป็นทางการเพื่อกันไม่ให้เพชฌฆาตศาสนจักรเข้ามายุ่งกับนักโทษในความดูแล',
        quote:
          '"เชลยคนนี้เป็นตัวอย่างทดลองในความดูแลของข้า อย่ามาวุ่นวายในเวรของข้าเลย อัลเฟรด"\n\nอัลเฟรดโค้งศีรษะอย่างนอบน้อมก่อนหันมายิ้มสุภาพ\n"เข้าใจแล้วครับคุณนักล่า ถ้ามีท่านคอยเฝ้าอย่างเข้มงวด ผมก็วางใจ ขอความสงบสุขจงมีแด่ทั้งสองท่านนะครับ"',
        choices: [
          {
            text: '📖 พยักหน้าทักทาย Alfred อย่างสุภาพจากหลังลูกกรงเพื่อรักษามารยาท (+5 ความเชื่อใจ)',
            outcomeSpeaker: 'อัลเฟรด (Alfred of the Healing Church)',
            outcomeText:
              'อัลเฟรดยิ้มอย่างสุภาพและโค้งคำนับก่อนเดินถอยขึ้นบันไดหินไป ทำให้บรรยากาศระหว่างผู้คุมทั้งสองสงบลงโดยไม่มีการปะทะ\n\n"ขอบคุณในความร่วมมือครับคุณหมอ ไว้หากเจอกันหน้าแท่นบูชาวิหารใหญ่ เราค่อยสนทนาคัมภีร์กันใหม่นะครับ"',
            eventTag: '⛪ เวรยามคุกใต้ดินผ่านไปอย่างสงบ (+ความเชื่อใจ Alfred)',
            statChanges: {
              alfredTrust: 5,
              churchSuspicion: -4,
              familiarity: 2,
            },
            nextAlfredPose: 'gesture',
          },
          {
            text: '🕯️ นิ่งเงียบปล่อยให้ Male Hunter อ้างสิทธิ์คุมขังไล่ Alfred กลับขึ้นไปด้านบน',
            outcomeSpeaker: 'นักล่าปริศนา',
            outcomeText:
              'อัลเฟรดมองอย่างเกรงใจแล้วถอยกลับขึ้นไปชั้นบน เมื่อเสียงฝีเท้าหายไป นักล่าก็ถอนหายใจสั้นๆ แล้วหันมามองคุณผ่านซี่เหล็ก\n\n"ดีแล้วที่อยู่เฉยๆ... พวก Executioners ยุ่งยากจะตายไป ข้าไม่อยากให้ใครมายุ่งวุ่นวายในเขตห้องขังนี้"',
            eventTag: '🛡️ Male Hunter กันอัลเฟรดออกไปจากห้องขัง',
            statChanges: {
              familiarity: 3,
              guardedness: -2,
              churchSuspicion: -2,
            },
            nextActiveCompanion: 'hunter',
            nextHunterPose: 'guard',
          },
        ],
      };
    }
  }

  if (tier === 'gold_ardeo') {
    return {
      companion: 'alfred',
      speaker: 'อัลเฟรด (Gold Ardeo Executioner)',
      eventTag: '⚠️ ภาคีล่มสลาย! Alfred สวมหมวก Gold Ardeo คลั่งล่าเคนเฮิร์สต์',
      alfredPose: 'ardeo_blood',
      isAlfredGoldArdeo: true,
      narrative:
        location === 'grand_cathedral'
          ? 'บนระเบียงหินเขตวิหารและเบื้องหน้าแท่นบูชาอาจารย์โลการิอุส กลิ่นคาวเลือดสดกลับคละคลุ้งแทนที่ควันกำยาน! อัลเฟรด—ชายที่เคยสวดภาวนาอย่างสุภาพ—สวมหมวกกรวยทองคำ Gold Ardeo ชุ่มเลือดและเงื้อ Logarius’ Wheel เข้าหาคุณ!'
          : 'เสียงกงล้อเหล็กขนาดยักษ์บดขยี้พื้นหินดังครืนเข้ามาในความมืด! อัลเฟรด—ชายที่เคยยิ้มสุภาพให้คุณ—สวมหมวกกรวยทองคำ Gold Ardeo ชุ่มเลือดสดและกวัดแกว่ง Logarius’ Wheel ด้วยความคลั่งศรัทธา!',
      quote:
        '"ฮ่าๆๆๆ! ความเชื่อใจที่ข้าเคยให้เจ้า... มันพังทลายหมดแล้ว! กลิ่นโลหิตต้องสาปแห่งไอ้อีกาเคนเฮิร์สต์คละคลุ้งติดตัวเจ้าขนาดนี้... อาจารย์โลการิอุส! ข้าจะบดขยี้ผู้สมคบคิดไวล์บลัดให้แหลกคากงล้อเดี๋ยวนี้!!"',
      choices: [
        {
          text: '⚔️ เตรียมหลบหลีกกงล้อ Logarius’ Wheel ด้วยไหวพริบแพทย์! (เข้าสู่ฉาก QTE เอาชีวิตรอด)',
          outcomeSpeaker: 'อัลเฟรด (Gold Ardeo Executioner)',
          outcomeText:
            'อัลเฟรดคำรามลั่นแล้วเหวี่ยงกงล้อ Logarius’ Wheel หมุนติ้วพุ่งเข้าใส่คุณเต็มแรง!',
          eventTag: '🎡 ดวลเพชฌฆาต Gold Ardeo!',
          statChanges: {
            alfredGoldArdeoActive: true,
            alfredTrust: -100,
            churchSuspicion: 10,
          },
          nextAlfredPose: 'ardeo_blood',
          triggerAlfredDuelsQTE: true,
          clashWeaponRight: 'logariusWheel',
        },
        {
          text: '🛡️ รีบถอยฉากปฏิเสธความสัมพันธ์กับเคนเฮิร์สต์เพื่อถ่วงเวลา (-ความสัมพันธ์ Crow)',
          outcomeSpeaker: 'อัลเฟรด (Gold Ardeo Executioner)',
          outcomeText:
            'อัลเฟรดชะงักกงล้อเหล็กที่หมุนเกรี้ยวกราดลงห่างจากลำคอคุณเพียงคืบเดียว เสียงหายใจหอบหนักดังก้องใต้หมวกกรวยทองคำ\n\n"...งั้นรึ? แต่ความไว้วางใจของ Executioners ไม่มีวันหวนคืนอีกแล้ว หากข้าพบหลักฐานว่าเจ้าเข้าใกล้ไอ้ปีศาจเคนเฮิร์สต์อีก... กงล้อของข้าจะบดขยี้เจ้าไม่เหลือซาก!"',
          eventTag: '⚠️ ภาคี Executioners ล่มสลาย · Gold Ardeo ถอยไปชั่วคราว',
          statChanges: {
            alfredGoldArdeoActive: true,
            alfredTrust: -100,
            crowAffinity: -5,
            sanity: -10,
            churchSuspicion: 8,
          },
          nextAlfredPose: 'ardeo_ready',
        },
      ],
    };
  }

  const inv = stats.inventory;
  const hasBloodVial = (inv.bloodVial || 0) > 0;
  const hasHerb = (inv.herb || 0) > 0;
  const isSuspicious = tier === 'suspicious';

  const choices: CompanionChoiceOption[] = [];

  if (hasBloodVial || hasHerb) {
    const useKey: keyof GameStats['inventory'] = hasBloodVial ? 'bloodVial' : 'herb';
    const itemLabel = hasBloodVial ? 'ขวดเลือดศักดิ์สิทธิ์ x1' : 'สมุนไพรห้ามเลือด x1';
    const itemGain = isSuspicious ? 4 : 8;
    choices.push({
      text: `⛪ ช่วยทำแผลด้วย [${itemLabel}] และร่วมสวดภาวนา (+${itemGain} ความเชื่อใจ)`,
      consumeItem: { key: useKey, amount: 1, label: itemLabel },
      outcomeSpeaker: 'อัลเฟรด (Alfred of the Healing Church)',
      outcomeText: isSuspicious
        ? 'อัลเฟรดรับยาไปทำแผลเงียบๆ รอยยิ้มสุภาพยังคงประดับบนใบหน้าทว่านัยน์ตากลับเย็นเฉียบลงเมื่อได้กลิ่นอายแปลกปลอม\n\n"ขอบคุณครับคุณหมอ... แต่ช่วงนี้ผมได้กลิ่นโลหิตแปลกๆ จากฝั่งเคนเฮิร์สต์ติดเสื้อคุณมาด้วย หวังว่าคุณคงไม่ได้เข้าใกล้พวกไวล์บลัดต้องสาปนั่นหรอกนะครับ?"'
        : stage === 'confidant'
        ? 'อัลเฟรดประคองมือกุมข้อมือคุณไว้แน่นข้างแท่นเทียน ก่อนลดเสียงลงราวกับกลัวรูปปั้นหินจะได้ยิน\n\n"ขอบคุณมากครับ สหายรักของผม... ความจริงแล้ว อาจารย์โลการิอุสผู้ก่อตั้ง Executioners ยอมสละตนเองสวมมงกุฎลวงตาเฝ้าบัลลังก์ราชินีไวล์บลัดอยู่ที่เคนเฮิร์สต์ตลอดกาล ความปรารถนาสูงสุดของผม... คือการได้ไปปลดปล่อยวิญญาณของท่านสักวันหนึ่งครับ"'
        : stage === 'comrade'
        ? 'อัลเฟรดโค้งศีรษะอย่างอบอุ่นขณะคุณช่วยทำแผลให้ ภายใต้แสงเทียนรอยยิ้มของเขาดูจริงใจยิ่งกว่าทุกครั้ง\n\n"ขอบคุณมากครับคุณหมอ! ตอนนี้ผมถือว่าคุณเป็นสหายร่วมอุดมการณ์แล้ว หากคุณพลาดท่าในวิหารหรือหอวิจัย ค้อน Kirkhammer ของผมจะคอยปกป้องคุณเอง"'
        : 'อัลเฟรดรับยาไปทำแผลอย่างนอบน้อมและสุภาพ แต่ยังคงรักษาระยะห่างตามมารยาทของนักบวชศาสนจักร\n\n"ขอบคุณในความเมตตาครับคุณหมอ หากเรายังร่วมภาวนาและช่วยเหลือกันไปเช่นนี้ สักวันผมคงจะวางใจดูแลความปลอดภัยให้คุณได้เต็มที่ครับ"',
      eventTag: isSuspicious
        ? '⚠️ Executioners: รักษาแผลท่ามกลางความเคลือบแคลง'
        : stage === 'confidant'
        ? '⛪ ความลับของอาจารย์โลการิอุส (ความเชื่อใจ 70+)'
        : '⛪ Executioners: รักษาแผลและร่วมสวดภาวนา (+8 ความเชื่อใจ)',
      statChanges: isSuspicious
        ? { alfredTrust: 4, churchSuspicion: -4, sanity: 2 }
        : { alfredTrust: 8, churchSuspicion: -8, sanity: 5 },
      nextAlfredPose: 'polite',
    });
  }

  const freeGain = isSuspicious ? 4 : location === 'grand_cathedral' ? 6 : 5;
  choices.push({
    text:
      stage === 'confidant' && !isSuspicious
        ? `🕯️ คุกเข่าสวดภาวนาเคียงข้างอัลเฟรดและรับฟังคำสาบานในอดีต (+${freeGain} ความเชื่อใจ)`
        : `📖 สนทนาคัมภีร์ศาสนจักรและช่วยตรวจอาการบาดเจ็บเบื้องต้น (+${freeGain} ความเชื่อใจ)`,
    outcomeSpeaker: 'อัลเฟรด (Alfred of the Healing Church)',
    outcomeText: isSuspicious
      ? 'อัลเฟรดพยักหน้ารับฟังด้วยสีหน้าเรียบนิ่ง ยิ้มเย็นๆ พูดเตือนเบาๆ\n\n"จำไว้นะครับคุณหมอ... สายเลือดของตระกูลเคนเฮิร์สต์คือปีศาจที่อาจารย์โลการิอุสสละชีวิตกวาดล้าง อย่าได้หลงคารมอีกาโลหิตเป็นอันขาด"'
      : stage === 'confidant'
      ? 'อัลเฟรดกุมด้ามค้อน Kirkhammer แนบอกพลางมองขึ้นไปยังกระจกสีของมหาวิหารด้วยแววตาเศร้าสร้อยทว่ามุ่งมั่น\n\n"ไม่ว่าใครจะมองว่าพวก Executioners บ้าคลั่งเพียงใด... ขอแค่ยังมีคุณที่เข้าใจภารกิจของอาจารย์โลการิอุส ผมก็พร้อมพลีชีพเพื่อให้คำสาบานนี้สำเร็จลุล่วงครับ"'
      : stage === 'comrade'
      ? 'อัลเฟรดยิ้มอบอุ่นและช่วยพูดแก้ต่างเรื่องของคุณให้เหล่านักบวชศาสนจักรคลายความสงสัย\n\n"ในนามแห่ง Executioners ผมจะคอยหนุนหลังคุณในวิหารแห่งนี้เองครับ สหายผู้ศรัทธา!"'
      : 'อัลเฟรดประสานมืออย่างสุภาพและเอ่ยขอบคุณตามแบบแผนของศาสนจักร\n\n"เป็นเกียรติที่ได้สนทนาครับคุณหมอ หวังว่าศรัทธาของเราจะค่อยๆ นำพาความไว้ใจมาสู่กันมากขึ้นในวันข้างหน้า"',
    eventTag: isSuspicious
      ? '⚠️ Executioners: คำเตือนเรื่องสายเลือดเคนเฮิร์สต์'
      : stage === 'confidant'
      ? '⛪ คำสาบานนิรันดร์แห่ง Executioners'
      : '⛪ Executioners: สนทนาคัมภีร์ศาสนจักร',
    statChanges: isSuspicious
      ? { alfredTrust: 4, churchSuspicion: -3, sanity: 1 }
      : { alfredTrust: freeGain, churchSuspicion: -5, sanity: 3 },
    nextAlfredPose: 'gesture',
    itemReward:
      hasBloodVial || Math.random() > 0.45
        ? undefined
        : { key: 'bread', amount: 1, label: 'ขนมปังแข็งครึ่งก้อน x1' },
  });

  const locTag =
    location === 'grand_cathedral'
      ? '⛪ แท่นบูชาอาจารย์ Logarius & ระเบียงวิหาร: อัลเฟรด (Executioners · 185 ซม.)'
      : location === 'church_altar'
      ? '⛪ หอวิจัยศาสนจักร: อัลเฟรด (Executioners · 185 ซม.)'
      : '⛪ ตรวจตราคุกใต้ดิน: อัลเฟรด (Executioners · 185 ซม.)';

  const narrative =
    location === 'grand_cathedral'
      ? 'เบื้องหน้าแท่นบูชาหินของอาจารย์โลการิอุสในเขตวิหารที่มีแสงเทียนวอมแวมและลมเย็นพัดผ่านระเบียงหิน อัลเฟรดกำลังกุมมือสวดภาวนาเงียบๆ ก่อนจะลุกขึ้นโค้งทักทายคุณอย่างสุภาพ'
      : location === 'church_altar'
      ? 'ชายหนุ่มผมทองร่างสูงโปร่ง 185 ซม. ในชุดคลุมสีครีมแห่งศาสนจักรยืนถือค้อนศิลา Kirkhammer อยู่ข้างแท่นเอกสาร บนแขนเสื้อมีรอยข่วนจากอสูรที่เพิ่งต่อสู้มา'
      : 'เสียงฝีเท้าสุภาพสม่ำเสมอของอัลเฟรดเดินตรวจตราลงมาถึงหน้าห้องขังใต้ดิน ชายหนุ่มผมทองร่างสูง 185 ซม. ในชุดนักบวชเพชฌฆาตประสานมือทักทายคุณอย่างนอบน้อม';

  const quote = isSuspicious
    ? '"สวัสดีครับคุณหมอ... ว่าแต่ช่วงนี้บนเสื้อคลุมของท่านมีกลิ่นหิมะกับโลหิตเคนเฮิร์สต์ติดอยู่หรือเปล่าครับ?"'
    : stage === 'confidant'
    ? '"สหายรักของผม! พอดีผมกำลังสวดอุทิศแด่อาจารย์โลการิอุสอยู่พอดี... มีเรื่องสำคัญจากอดีตที่ผมอยากเล่าให้คุณฟังเป็นการส่วนตัวครับ"'
    : stage === 'comrade'
    ? '"อรุณสวัสดิ์ครับคุณหมอ! ดีใจที่ได้พบกันอีก หากมีเวลาช่วยดูแผลและสวดภาวนาด้วยกันสักครู่ ผมจะช่วยปัดเป่าความสงสัยของนักบวชให้เองครับ"'
    : '"ขอความสงบสุขจงมีแด่ท่านครับคุณหมอ ผมอัลเฟรดแห่งภาคี Executioners หากท่านไม่รังเกียจ เรามาแลกเปลี่ยนหลักคำสอนเพื่อสร้างความคุ้นเคยกันดีไหมครับ?"';

  return {
    companion: 'alfred',
    speaker: 'อัลเฟรด (Alfred of the Healing Church)',
    eventTag: locTag,
    alfredPose: location === 'church_altar' || location === 'grand_cathedral' ? 'gesture' : 'polite',
    isAlfredGoldArdeo: false,
    narrative,
    quote,
    choices,
  };
}

/**
 * Valtr, Master of the League (188 cm) — The League.
 * Trust pacing: +5/+6 free, +8 item-assisted (Doctor's Blood OR crushing dropped Vermin).
 * Mini-Quest tiers: 0-29 gruff sizing-up -> 30-69 League sworn brother -> 70+ secret behind bucket helm.
 * NOTE: Never grants free verminCrushed without actually consuming a dropped Vermin item!
 */
export function rollValtrEncounter(
  stats: GameStats,
  location: 'alleys' | 'forbidden_woods' = 'alleys'
): SupportingCompanionEncounter {
  const trust = stats.valtrTrust ?? 0;
  const stage = getCompanionTrustStage(trust);
  const hasDoctorBlood = (stats.inventory.doctorBloodVial || 0) > 0;
  const verminCount = stats.inventory.vermin || 0;

  const choices: CompanionChoiceOption[] = [];

  if (verminCount > 0) {
    choices.push({
      text: `🐛 นำ [หนอนปรสิต Vermin x1] มาเหยียบทำลายต่อหน้า Valtr ถวายแด่สมาพันธ์ (+8 ความเชื่อใจ & +3 AP)`,
      consumeItem: {
        key: 'vermin',
        amount: 1,
        label: 'หนอนปรสิต Vermin x1',
      },
      outcomeSpeaker: 'วอลเตอร์ จ้าวแห่งสมาพันธ์ (Valtr)',
      outcomeText:
        stage === 'confidant'
          ? 'กร๊อบ!! คุณวางหนอน Vermin ที่ล่าได้ลงกับพื้นไม้ผุพังแล้วเหยียบขยี้จนสิ้นซากต่อหน้าวอลเตอร์ เขาคำรามหัวเราะก้องก่อนยกมือแตะหมวกถังเหล็กอย่างแผ่วเบา\n\n"ยอดเยี่ยมที่สุด สหายร่วมตาย! รู้ไหม... เมื่อก่อนข้าเคยเป็นนายตำรวจจากต่างแดนที่ถูกอสูรกลืนกินลูกน้องจนหมด เหลือรอดมาได้เพราะกลืนกินเนื้ออสูรด้วยความคลั่ง... หมวกถังเหล็กนี้ซ่อนความอัปยศนั้นไว้ จนกระทั่งข้ามองเห็นหนอน Vermin พวกนี้ จึงได้รู้ว่าเรายังสู้เพื่อล้างมลทินให้โลกนี้ได้!"'
          : 'กร๊อบ!! วอลเตอร์จ้องมองซากหนอน Vermin ที่ถูกขยี้ใต้ฝ่าเท้าของคุณอย่างพึงพอใจถึงขีดสุด ก่อนทุบกำปั้นแนบหน้าอกคำนับอย่างสมเกียรติ!\n\n"ฮ่าๆ!! นั่นแหละคือเจตนารมณ์ที่แท้จริงของ The League! บดขยี้ปรสิตต้องสาปให้สิ้นซาก! ความเชื่อใจของสมาพันธ์เพิ่มขึ้นมาก เจ้าคือสหายที่ข้าจะไม่วันทอดทิ้งกลางสนามล่า!"',
      eventTag:
        stage === 'confidant'
          ? '⚙️ ความลับใต้หมวกถังเหล็กของ Valtr (ความเชื่อใจ 70+)'
          : '⚙️ The League: เหยียบทำลาย Vermin ถวายสมาพันธ์ (+8 ความเชื่อใจ)',
      statChanges: {
        valtrTrust: 8,
        verminCrushed: 1,
        ap: 3,
        sanity: 5,
      },
      nextValtrPose: 'whirligig',
    });
  }

  if (hasDoctorBlood) {
    choices.push({
      text: '🩸 แบ่ง [ขวดเลือดหมอปรุงพิเศษ x1] ให้ Valtr ระงับพิษคลั่ง (+8 ความเชื่อใจ & +3 AP)',
      consumeItem: {
        key: 'doctorBloodVial',
        amount: 1,
        label: 'ขวดเลือดหมอปรุงพิเศษ x1',
      },
      outcomeSpeaker: 'วอลเตอร์ จ้าวแห่งสมาพันธ์ (Valtr)',
      outcomeText:
        stage === 'confidant'
          ? 'วอลเตอร์รับขวดเลือดหมอปรุงพิเศษไปดื่มอย่างสงบ ลมหายใจที่เต็มไปด้วยไอพิษค่อยๆ ทุเลาลง ก่อนเขาจะเปิดใจเล่าความหลังใต้ความมืดของกระท่อมไม้\n\n"ขอบใจมาก สหาย... เลือดของเจ้าช่วยย้ำเตือนไม่ให้ข้ากลายเป็นอสูรกินคนเหมือนในอดีต ตราบใดที่ข้ายังสวมหมวกถังเหล็กใบนี้ วิญญาณของลูกน้องข้าและตัวเจ้าจะได้รับการปกป้องด้วย Whirligig Saw เสมอ"'
          : 'วอลเตอร์รับขวดเลือดหมอปรุงพิเศษไปดื่มเพื่อระงับพิษคลั่งในกาย ก่อนทุบหน้าอกคำรามลั่นและเหวี่ยง Whirligig Saw โชว์เสียงเฟืองเหล็ก!\n\n"ฮ่าๆ! โลหิตปรุงพิเศษของเจ้าช่วยระงับพิษคลั่งได้ยอดเยี่ยมมาก! หากเจ้าออกไปปราบอสูรข้างนอกแล้วได้หนอน Vermin มา เอามาเหยียบโชว์ต่อหน้าข้าได้เลย!"',
      eventTag: '⚙️ The League: แบ่งเลือดหมอระงับพิษคลั่ง (+8 ความเชื่อใจ)',
      statChanges: {
        valtrTrust: 8,
        ap: 3,
        sanity: 6,
      },
      nextValtrPose: 'salute',
    });
  }

  const freeGain = location === 'forbidden_woods' ? 6 : 5;
  choices.push({
    text:
      stage === 'confidant'
        ? `⚙️ ร่วมยืนเฝ้ากระท่อมและรับฟังเรื่องเล่าในอดีตของสมาพันธ์ (+${freeGain} ความเชื่อใจ)`
        : `⚙️ ทำความเคารพแบบ The League และรับน้ำอมฤตฟื้นกำลัง (+${freeGain} ความเชื่อใจ & +2 AP)`,
    outcomeSpeaker: 'วอลเตอร์ จ้าวแห่งสมาพันธ์ (Valtr)',
    outcomeText:
      stage === 'confidant'
        ? 'วอลเตอร์นั่งพิงเสากระท่อมไม้ มองออกไปในหมอกของป่าต้องห้ามพลางเอ่ยเสียงทุ้มต่ำ\n\n"ผู้คนเรียกข้าว่า Beast Eater แต่วันนี้เจ้าพิสูจน์แล้วว่ามนุษย์กับนักล่าสามารถประคับประคองกันได้โดยไม่ยอมแพ้แก่คำสาป รักษาชีวิตไว้ให้ดีล่ะ สหาย"'
        : stage === 'comrade'
        ? 'วอลเตอร์ทุบหมัดเข้าที่หน้าอกตอบรับคำทักทายของสหายร่วมภาคี พร้อมโยนยาชูกำลังโบราณให้คุณ\n\n"ดีมาก สหายแห่งสมาพันธ์! ออกไปรอดชีวิตจากอสูรแล้วเก็บหนอน Vermin กลับมาบดขยี้ให้โลกสะอาดขึ้นด้วยกันเถอะ!"'
        : 'วอลเตอร์ก้มมองหมอตัวจ้อยผ่านช่องตาเดียวของหมวกถังเหล็กก่อนโยนขวดยาชูกำลังให้หนึ่งขวดอย่างห้วนๆ\n\n"อย่าดีแต่พูดล่ะ หมอน้อย... ถ้าอยากให้ข้ายอมรับเป็นสหาย จงออกไปเอาชีวิตรอดจากอสูรข้างนอกและหาหนอน Vermin มาบดขยี้ต่อหน้าข้าให้ได้ก่อน!"',
    eventTag:
      stage === 'confidant'
        ? '⚙️ ความไว้วางใจสูงสุดของ The League'
        : '⚙️ The League: คำสาบานร่วมอุดมการณ์',
    statChanges: {
      valtrTrust: freeGain,
      ap: 2,
      sanity: 3,
    },
    nextValtrPose: 'salute',
    itemReward:
      Math.random() > 0.45
        ? {
            key: 'bloodSedative',
            amount: 1,
            label: 'ยาชูกำลังโบราณ (+3 AP) x1',
          }
        : undefined,
  });

  const locTag =
    location === 'forbidden_woods'
      ? '⚙️ ห้องเฟืองไม้กังหันลมป่าต้องห้าม: วอลเตอร์ (The League · 188 ซม.)'
      : '⚙️ ตรอกมืดยาร์นัม: วอลเตอร์ (The League · 188 ซม.)';

  const narrative =
    location === 'forbidden_woods'
      ? 'ด้านในกังหันลมไม้เก่าแก่ริมป่าต้องห้าม เต็มไปด้วยฟันเฟืองไม้ยักษ์และตะเกียงน้ำมันที่ส่องแสงอบอุ่นท่ามกลางใยแมงมุม วอลเตอร์—จ้าวแห่งสมาพันธ์ในชุดนายตำรวจและหมวกถังเหล็ก 188 ซม.—ยืนตระหง่านรอต้อนรับสหายร่วมล่าอยู่หน้ากลไกเฟืองไม้'
      : 'เงาร่างสูงตระหง่านถึง 188 ซม. ในชุดเครื่องแบบนายตำรวจโบราณและหมวกถังเหล็กที่มีช่องตาเดียว ยืนพิงไม้เท้าเหล็กตระหง่านกลางตรอกหินเปียกชื้น';

  const quote =
    stage === 'confidant'
      ? '"สหายร่วมตายของข้า... ป่าต้องห้ามคืนนี้เงียบสงัดดีเหลือเกิน หากเจ้าเก็บหนอน Vermin มาได้ หรืออยากนั่งพักรับยาชูกำลังตรงกระท่อมนี้ก็ตามสบายเลย"'
      : stage === 'comrade'
      ? '"สหายร่วมสาบานแห่งสมาพันธ์! พิษอสูรข้างนอกแรงนัก ถ้าเจ้าล่าหนอน Vermin จากการปะทะกับอสูรข้างนอกมาได้ หรือมีเลือดหมอช่วยระงับพิษคลั่ง ก็เอามาเหยียบให้ข้าดูหน่อยสิ!"'
      : '"โฮ่... หมอตัวจ้อยที่กล้าเดินเข้ามาถึงถิ่นนี้เชียวรึ? ข้าคือวอลเตอร์ จ้าวแห่งสมาพันธ์! หากอยากพิสูจน์ตัวก็หาทางรอดจากอสูรข้างนอกแล้วนำซาก Vermin มามอบให้ข้าดูสิ"';

  return {
    companion: 'valtr',
    speaker: 'วอลเตอร์ จ้าวแห่งสมาพันธ์ (Valtr, Master of the League)',
    eventTag: locTag,
    valtrPose: stage !== 'stranger' ? 'salute' : 'cane',
    narrative,
    quote,
    choices,
  };
}

export function calculateAlfredFrenzy(stats: GameStats): number {
  let score = stats.alfredFrenzy ?? 0;
  if (stats.alfredGoldArdeoActive) score = Math.max(score, 55);
  if (stats.crowAffinity >= 45) score = Math.max(score, 40);
  if (stats.crowAffinity >= 65) score += 20;
  if (stats.storyFlags?.vileblood_covenant_joined) score += 25;
  if (stats.storyFlags?.received_annalise_blessing) score += 15;
  if (stats.storyFlags?.sworn_vileblood_consort) score += 15;
  return Math.max(0, Math.min(100, score));
}

export function shouldTriggerAlfredThroneClimax(stats: GameStats): boolean {
  if (stats.storyFlags?.alfred_throne_climax_resolved) return false;
  return calculateAlfredFrenzy(stats) >= 100;
}

export interface AnnaliseChoiceOption {
  id: string;
  text: string;
  outcomeSpeaker: string;
  outcomeText: string;
  eventTag: string;
  nextPose: AnnalisePose;
  statChanges: Partial<GameStats> & { [key: string]: number | boolean | undefined };
  flagsToSet?: string[];
  consumeItem?: {
    key: keyof GameStats['inventory'];
    amount: number;
    label: string;
  };
  itemReward?: {
    key: keyof GameStats['inventory'];
    amount: number;
    label: string;
  };
}

export interface AnnaliseAudienceScene {
  pose: AnnalisePose;
  speaker: string;
  eventTag: string;
  narrative: string;
  quote: string;
  choices: AnnaliseChoiceOption[];
}

export function rollAnnaliseThroneAudience(stats: GameStats): AnnaliseAudienceScene {
  const joined = Boolean(stats.storyFlags?.vileblood_covenant_joined);
  const climaxSurvived = Boolean(stats.storyFlags?.alfred_throne_climax_resolved);
  const dregsCount = stats.inventory.bloodDregs || 0;
  const doctorBloodCount = stats.inventory.doctorBloodVial || 0;

  const choices: AnnaliseChoiceOption[] = [];

  if (dregsCount > 0 || doctorBloodCount > 0) {
    const useDregs = dregsCount > 0;
    const consumeKey: keyof GameStats['inventory'] = useDregs ? 'bloodDregs' : 'doctorBloodVial';
    const itemLabel = useDregs ? 'Blood Dregs x1' : 'ขวดเลือดหมอปรุงพิเศษ x1';
    choices.push({
      id: 'offer_vileblood_sacrament',
      text: joined
        ? `🩸 ถวาย [${itemLabel}] แด่พระนางแอนนาลีสเพื่อรับ "พรโลหิต" (ฟื้น HP/AP · อีกาโลหิตภาคภูมิและหึงหวง!)`
        : `🩸 คุกเข่าถวาย [${itemLabel}] ขอเข้าเป็น "ภาคี Vilebloods" และรับพรโลหิต!`,
      consumeItem: { key: consumeKey, amount: 1, label: itemLabel },
      outcomeSpeaker: 'ราชินี Annalise, Queen of the Vilebloods',
      outcomeText: joined
        ? `พระนางแอนนาลีสทรงยกจอกทองคำรับ "${itemLabel}" ก่อนประทานหยาดโลหิตอันเย็นเยียบแตะริมฝีปากของคุณ พลังชีวิตและสติสัมปชัญญะพลันหลั่งไหลเต็มเปี่ยม!\n\nด้านข้างแท่นบัลลังก์ อีกาโลหิตยืนกอดอกจ้องมองด้วยแววตาที่เปี่ยมทั้งความภูมิใจและความหึงหวงเร่าร้อน...\n"ดีมาก หมอน้อย... บัดนี้ในกายเจ้ามีทั้งสายเลือดไวล์บลัดและกลิ่นไอของข้า อย่าได้บังอาจให้สุนัขรับใช้ศาสนจักรหน้าไหนมาแตะต้องตัวเจ้าเด็ดขาด!"`
        : `คุณคุกเข่าลงเบื้องหน้าบัลลังก์คู่ฝั่งขวาแล้วถวาย "${itemLabel}" แด่ราชินีอมตะ พระนางทรงยื่นพระหัตถ์ที่ถูกโซ่เงินพันธนาการมาประทับตราโลหิตลงบนหลังมือของคุณ...\n\n"จงลุกขึ้นเถิด อัศวินโลหิตคนใหม่แห่งปราสาทเคนเฮิร์สต์..."\n\nอีกาโลหิตที่ยืนเฝ้าอยู่ข้างเสาหินเผยรอยยิ้มภาคภูมิใจปนหึงหวงอย่างรุนแรงใต้หน้ากากเหล็ก — ทว่าในเงามืดเบื้องนอก กระดิ่งทองคำแห่งเพชฌฆาต Alfred กำลังสั่นสะท้านด้วยความคลั่ง!`,
      eventTag: joined
        ? '👑 พรโลหิตแห่งราชินี Annalise (อีกาโลหิตภาคภูมิ & หึงหวง +8)'
        : '👑 เข้าร่วมภาคี Vilebloods · ได้รับตราสัญลักษณ์เคนเฮิร์สต์!',
      nextPose: 'chalice',
      flagsToSet: [
        'met_queen_annalise',
        'vileblood_covenant_joined',
        'received_annalise_blessing',
        'sworn_annalise_ritual',
      ],
      statChanges: {
        hp: 25,
        ap: 3,
        crowAffinity: 7,
        crowIntimacy: 6,
        crowObsession: 8,
        crowCurse: 6,
        crowGuardedness: -5,
        obsession: 4,
        insight: 14,
        alfredGoldArdeoActive: true,
        alfredFrenzy: 35,
      },
      itemReward: !joined
        ? {
            key: 'cainhurstCrest',
            amount: 1,
            label: 'ตราสัญลักษณ์เงินเคนเฮิร์สต์โบราณ x1',
          }
        : undefined,
    });
  } else {
    choices.push({
      id: 'swear_vileblood_free',
      text: joined
        ? '🩸 กรีดปลายนิ้วถวายโลหิตตนเองรับพรจากราชินี (ทางเลือกฟรี · อีกาโลหิตหึงหวง)'
        : '🩸 คุกเข่าสาบานโลหิตขอเข้าร่วม "ภาคี Vilebloods" (ทางเลือกฟรี · ปลุกความคลั่ง Alfred)',
      outcomeSpeaker: 'ราชินี Annalise, Queen of the Vilebloods',
      outcomeText: joined
        ? 'แม้ไร้ Blood Dregs หรือขวดเลือดหมอ พระนางแอนนาลีสก็ทรงแย้มพระสรวลเยือกเย็นและประทานพรโลหิตบางส่วนแก่ผู้ภักดี ขณะอีกาโลหิตก้าวเข้ามาประชิดด้วยสายตาทั้งหวงแหนและภาคภูมิใจที่เห็นคุณยอมภักดีต่อราชบัลลังก์แห่งเคนเฮิร์สต์'
        : 'คุณคุกเข่าลงหน้าบัลลังก์คู่ฝั่งขวา ก้มศีรษะสาบานตนเป็นสหายโลหิตแห่งภาคี Vilebloods! พระนางแอนนาลีสทรงประทานหยาดโลหิตแห่งราชวงศ์แตะหน้าผากของคุณ ทำให้อีกาโลหิตเผยความภูมิใจอย่างลึกล้ำ—พร้อมกับเสียงคำรามกงล้อโลการิอุสที่เริ่มใกล้เข้ามาจากห่างไกล!',
      eventTag: joined
        ? '👑 พรโลหิตแห่งราชินี Annalise'
        : '👑 สาบานตนเข้าภาคี Vilebloods!',
      nextPose: 'chalice',
      flagsToSet: [
        'met_queen_annalise',
        'vileblood_covenant_joined',
        'received_annalise_blessing',
        'sworn_annalise_ritual',
      ],
      statChanges: {
        hp: 10,
        ap: 2,
        crowAffinity: 5,
        crowIntimacy: 4,
        crowObsession: 6,
        crowCurse: 5,
        crowGuardedness: -3,
        insight: 10,
        alfredGoldArdeoActive: true,
        alfredFrenzy: 30,
      },
    });
  }

  choices.push({
    id: 'ask_forbidden_lore',
    text: '📜 สนทนาแลกเปลี่ยน "ความรู้ต้องห้าม" เกี่ยวกับสายเลือดเคนเฮิร์สต์และคำสาป',
    outcomeSpeaker: 'ราชินี Annalise, Queen of the Vilebloods',
    outcomeText:
      'พระนางแอนนาลีสทอดพระเนตรผ่านหน้ากากเงินด้วยน้ำเสียงเยือกเย็นดุจหิมะพันปี...\n\n"เจ้าหมอเอ๋ย โลหิตที่พวกนักบวชศาสนจักรเทิดทูนนักหนา แท้จริงล้วนถูกขโมยมาจากซากโบราณแล้วนำมาสกปรกในนามแห่งการรักษา แต่สายเลือดต้องสาปของเคนเฮิร์สต์จะคงอยู่เหนือความตาย แม้โลการิอุสจะยอมสวมมงกุฎภาพลวงตาเฝ้าประตูหิมะนี้ไว้ชั่วนิรันดร์ก็ตาม"',
    eventTag: '📜 ความรู้ต้องห้ามแห่งปราสาทเคนเฮิร์สต์',
    nextPose: 'beckon',
    flagsToSet: ['met_queen_annalise'],
    statChanges: {
      sanity: 8,
      insight: 12,
      crowAffinity: 4,
      crowIntimacy: 3,
      alfredFrenzy: 15,
    },
  });

  choices.push({
    id: 'inquire_bloody_crow',
    text: '🦅 เอ่ยถามถึง "อีกาโลหิต" และบัลลังก์คู่อีกฝั่งที่ว่างเปล่า',
    outcomeSpeaker: 'ราชินี Annalise, Queen of the Vilebloods',
    outcomeText:
      'พระนางแอนนาลีสปรายพระเนตรไปยังบัลลังก์ทองคำฝั่งซ้ายที่ว่างเปล่า ก่อนหัวเราะเบาๆ ในลำคออย่างรู้เท่าทัน\n\n"อัศวินอีกาผู้ทระนงตนไม่เคยยอมคุกเข่าให้ผู้ใดในยาร์แธม... แต่ยามที่เจ้าก้าวเข้ามาในห้องโถงนี้ สายตาใต้หน้ากากเหล็กของเขากลับไม่อาจละจากเจ้าได้เลย ดูท่าบัลลังก์ว่างอีกฝั่งคงมิได้มีไว้เพื่อข้าผู้เดียวเสียแล้วกระมัง?"',
    eventTag: '🦅 ความภูมิใจและความหึงหวงของอีกาโลหิต',
    nextPose: 'beckon',
    flagsToSet: ['met_queen_annalise'],
    statChanges: {
      insight: 8,
      crowAffinity: 4,
      crowObsession: 6,
      crowGuardedness: -4,
      alfredFrenzy: 12,
    },
  });

  return {
    pose: climaxSurvived ? 'seated' : 'seated',
    speaker: 'ราชินี Annalise, Queen of the Vilebloods',
    eventTag: climaxSurvived
      ? '👑 ห้องบัลลังก์คู่เคนเฮิร์สต์ · ราชินีอมตะผู้รอดจากคมกงล้อ'
      : '👑 ห้องบัลลังก์คู่เคนเฮิร์สต์ · ราชินี Annalise',
    narrative: climaxSurvived
      ? 'แม้ร่องรอยการบุกทะลวงของเพชฌฆาต Gold Ardeo ยังทิ้งคราบโลหิตไว้บนพรมแดง แต่ร่างอมตะของราชินีแอนนาลีสยังคงประทับนิ่งอย่างสง่างามบนบัลลังก์ทองคำฝั่งขวา ท่ามกลางแสงเทียนนับร้อยเล่ม'
      : 'เบื้องหลังแสงเทียนระยิบระยับและหน้าต่างกระจกสีสูงจรดเพดาน บนแท่นบัลลังก์ทองคำคู่มีสตรีผู้สวมหน้ากากเงินและชุดราตรีสีชาดประทับนิ่งอยู่บนบัลลังก์ฝั่งขวาตลอดเวลาด้วยพันธนาการคำสาปอมตะ — ราชินี Annalise แห่งตระกูล Vilebloods',
    quote: joined
      ? '"ยินดีต้อนรับกลับมา อัศวินโลหิตของข้า... หากเจ้ามี Blood Dregs หรือโลหิตปรุงพิเศษจากหอวิจัย จงนำมาถวายรับพรแห่งเคนเฮิร์สต์เถิด"'
      : '"เข้ามาใกล้สิ เจ้าหมอที่อีกาของข้าพาตัวมา... จงคุกเข่าลงเบื้องหน้าบัลลังก์นี้ และเลือกเอาว่าเจ้าจะจมอยู่กับกรงขังของศาสนจักร หรือจะรับโลหิตต้องสาปแห่งเคนเฮิร์สต์"',
    choices,
  };
}
