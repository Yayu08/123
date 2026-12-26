import { CompanionId, GameStats } from '../types/game';

export type FourthWallStage = 0 | 1 | 2 | 3;

const FOURTH_WALL_HISTORY_KEY = 'blood_lumenflower_fw_history_v1';
export const MAX_FOURTH_WALL_PER_DAY = 2;

interface FourthWallHistoryStore {
  seenIds: string[];
  lastIdByPool: Record<string, string>;
  dailyCounts: Record<string, number>;
}

function readHistoryStore(): FourthWallHistoryStore {
  try {
    const raw = localStorage.getItem(FOURTH_WALL_HISTORY_KEY);
    if (!raw) return { seenIds: [], lastIdByPool: {}, dailyCounts: {} };
    const parsed = JSON.parse(raw) as Partial<FourthWallHistoryStore>;
    return {
      seenIds: Array.isArray(parsed.seenIds) ? parsed.seenIds : [],
      lastIdByPool:
        parsed.lastIdByPool && typeof parsed.lastIdByPool === 'object' ? parsed.lastIdByPool : {},
      dailyCounts:
        parsed.dailyCounts && typeof parsed.dailyCounts === 'object' ? parsed.dailyCounts : {},
    };
  } catch {
    return { seenIds: [], lastIdByPool: {}, dailyCounts: {} };
  }
}

function writeHistoryStore(store: FourthWallHistoryStore): void {
  try {
    localStorage.setItem(FOURTH_WALL_HISTORY_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage quota errors silently
  }
}

export function getSeenFourthWallDialogueIds(): string[] {
  return readHistoryStore().seenIds;
}

export function markFourthWallDialogueSeen(id: string, poolKey?: string): void {
  if (!id) return;
  const store = readHistoryStore();
  if (!store.seenIds.includes(id)) {
    store.seenIds = [...store.seenIds, id].slice(-160);
  }
  if (poolKey) {
    store.lastIdByPool[poolKey] = id;
  }
  writeHistoryStore(store);
}

export function getDailyFourthWallCount(day: number): number {
  const store = readHistoryStore();
  const key = `day_${Math.max(1, day)}`;
  return store.dailyCounts[key] || 0;
}

export function canTriggerDailyFourthWall(
  day: number,
  maxPerDay: number = MAX_FOURTH_WALL_PER_DAY
): boolean {
  return getDailyFourthWallCount(day) < maxPerDay;
}

export function recordDailyFourthWallTrigger(day: number): void {
  const store = readHistoryStore();
  const key = `day_${Math.max(1, day)}`;
  store.dailyCounts[key] = (store.dailyCounts[key] || 0) + 1;
  writeHistoryStore(store);
}

export function resetFourthWallDailyCounts(): void {
  const store = readHistoryStore();
  writeHistoryStore({
    ...store,
    dailyCounts: {},
  });
}

export function resetFourthWallHistory(): void {
  try {
    localStorage.removeItem(FOURTH_WALL_HISTORY_KEY);
  } catch {
    // Ignore storage removal errors silently
  }
}

/**
 * Picks unseen items from a pool first; once all items in that pool have been seen,
 * clears only that pool's IDs and avoids immediately repeating the last picked item.
 */
function pickUniqueFromPool<T extends { id: string }>(
  pool: T[],
  poolKey: string,
  count = 1
): T[] {
  if (pool.length === 0) return [];
  const store = readHistoryStore();
  const seenSet = new Set(store.seenIds);
  const lastId = store.lastIdByPool[poolKey];

  let candidates = pool.filter((item) => !seenSet.has(item.id));
  if (candidates.length === 0) {
    const poolIds = new Set(pool.map((item) => item.id));
    store.seenIds = store.seenIds.filter((id) => !poolIds.has(id));
    candidates = pool.filter((item) => item.id !== lastId);
    if (candidates.length === 0) candidates = [...pool];
  }

  const shuffled = [...candidates].sort(() => Math.random() - 0.5);
  const selected = shuffled.slice(0, count);

  for (const item of selected) {
    if (!store.seenIds.includes(item.id)) {
      store.seenIds.push(item.id);
    }
    store.lastIdByPool[poolKey] = item.id;
  }
  store.seenIds = store.seenIds.slice(-160);
  writeHistoryStore(store);

  return selected;
}

export interface FourthWallEvent {
  id: string;
  stage: FourthWallStage;
  speaker: string;
  eventTag: string;
  narrative: string;
  hunterQuote: string;
  forceDirectGaze: boolean;
  choices: Array<{
    text: string;
    lockedInitially?: boolean;
    lockWarning?: string;
    hijackedText?: string;
    statChanges?: Partial<GameStats>;
    responseQuote: string;
  }>;
}

/**
 * Strict unlock gate: random Fourth Wall events (Stage 1+) may ONLY activate
 * when Insight >= 50 OR Sanity <= 40. Screen capture and save-tamper detection bypass this gate.
 */
export function isFourthWallConditionMet(stats: GameStats): boolean {
  return (stats.insight ?? 0) >= 50 || stats.sanity <= 40;
}

/**
 * Computes Fourth Wall escalation Stage (0-3) cleanly for the active companion.
 * - Stage 0: Insight < 50 AND Sanity > 40 (fully grounded in Yharnam lore)
 * - Stage 1: Vague déjà vu & eerie premonitions (unlocked at Insight >= 50 or Sanity <= 40)
 * - Stage 2: Character begins suspecting the player's changed gaze and tone
 * - Stage 3: Direct gaze through the screen, citing real clock (timeString) and stating
 *            that something is borrowing this doctor's body to speak
 */
export function getFourthWallStage(
  stats: GameStats,
  target?: CompanionId
): FourthWallStage {
  if (!isFourthWallConditionMet(stats)) {
    return 0;
  }

  const hunterAwareness = stats.hunterAwareness ?? 0;
  const crowAwareness = stats.crowAwareness ?? 0;
  const isCrow = target === 'crow';
  const awareness = isCrow
    ? crowAwareness
    : target === 'hunter'
    ? hunterAwareness
    : Math.max(hunterAwareness, crowAwareness);

  const hunterStage3 =
    stats.yandereActive && (stats.obsession >= 70 || stats.intimacy >= 80);
  const crowStage3 =
    (stats.crowObsession ?? 0) >= 75 && (stats.crowIntimacy ?? 0) >= 75;

  if (
    awareness >= 70 ||
    (isCrow ? crowStage3 : target === 'hunter' ? hunterStage3 : hunterStage3 || crowStage3)
  ) {
    return 3;
  }

  const hunterStage2 = stats.yandereActive || stats.obsession >= 45;
  const crowStage2 = (stats.crowObsession ?? 0) >= 45;

  if (
    awareness >= 40 ||
    (isCrow ? crowStage2 : target === 'hunter' ? hunterStage2 : hunterStage2 || crowStage2)
  ) {
    return 2;
  }

  // Condition met (Insight >= 50 or Sanity <= 40) -> Stage 1 subtle whispers
  return 1;
}

export interface MetaFourthWallChoice {
  id: string;
  stage: FourthWallStage;
  text: string;
  statChanges: Partial<GameStats>;
  responseSpeaker: string;
  responseQuote: string;
  forceDirectGaze: boolean;
}

export function getRandomMetaFourthWallChoices(
  target: 'hunter' | 'crow',
  stats: GameStats,
  count = 1
): MetaFourthWallChoice[] {
  const stage = getFourthWallStage(stats, target);
  if (stage === 0) return [];

  const { timeString } = getRealWorldTimeContext();

  if (target === 'hunter') {
    if (stage === 1) {
      // Stage 1: Vague déjà vu & strange premonitions only (NO "เกม", "ต่างมิติ", "การเล่นซ้ำ", "เจตจำนง")
      const pool: MetaFourthWallChoice[] = [
        {
          id: 'meta_h_s1_dejavu',
          stage: 1,
          text: '"แปลกจัง... ข้ารู้สึกเหมือนเคยเห็นเงาตะเกียงทาบบนหน้าเจ้าแบบนี้มาก่อนแล้ว"',
          statChanges: { hunterAwareness: 8, sanity: -2, intimacy: 1 },
          responseSpeaker: 'นักล่าปริศนา',
          forceDirectGaze: false,
          responseQuote:
            'มือที่พันผ้าพันแผลของเขาชะงักไปครู่หนึ่ง ก่อนเขากระชับเสื้อคลุมแล้วมองซี่กรงอย่างครุ่นคิด\n\n"...คงเป็นเพราะเลือดเสียและความเหนื่อยล้าทำให้ตาฝาดกระมัง แต่แปลกดี... แม้แต่ข้าเองก็รู้สึกคุ้นกับความเงียบแบบนี้แปลกๆ"',
        },
        {
          id: 'meta_h_s1_omen',
          stage: 1,
          text: '"ลางสังหรณ์ของข้าบอกว่าคืนนี้มีบางอย่างผิดปกติ... เหมือนความเงียบกำลังซ่อนอะไรไว้"',
          statChanges: { hunterAwareness: 9, sanity: -3, obsession: 2 },
          responseSpeaker: 'นักล่าปริศนา',
          forceDirectGaze: false,
          responseQuote:
            'เขาเงี่ยหูฟังเสียงหยดน้ำในทางเดินหินอันมืดมิด แล้วขมวดคิ้วแน่น\n\n"...ข้าเองก็ได้กลิ่นคาวแปลกๆ ในอากาศเหมือนกัน ถ้าเจ้ามีลางสังหรณ์อะไรก็อย่าเพิ่งอยู่ห่างจากตะเกียงนักล่ะ"',
        },
        {
          id: 'meta_h_s1_dream',
          stage: 1,
          text: '"ข้าเหมือนเพิ่งตื่นจากฝันร้ายที่ยังจำภาพไม่ได้... แต่หัวใจกลับเต้นแรงอย่างไม่มีเหตุผล"',
          statChanges: { hunterAwareness: 8, sanity: -2, intimacy: 2 },
          responseSpeaker: 'นักล่าปริศนา',
          forceDirectGaze: false,
          responseQuote:
            'แววตาเย็นชาใต้ปีกหมวกอ่อนลงเล็กน้อย เขาเอ่ยเสียงต่ำ\n\n"...นักล่าอย่างข้าก็เจอฝันแบบนั้นทุกคืนเหมือนกัน ยาร์นัมไม่เคยปล่อยให้ใครหลับได้สนิทหรอก พักหายใจสักครู่เถอะ"',
        },
        {
          id: 'meta_h_s1_echo',
          stage: 1,
          text: '"เมื่อครู่... เจ้าพูดประโยคนี้เป็นครั้งแรกจริงๆ หรือ? ทำไมหูข้าถึงคุ้นเหลือเกิน"',
          statChanges: { hunterAwareness: 10, sanity: -3, obsession: 2 },
          responseSpeaker: 'นักล่าปริศนา',
          forceDirectGaze: false,
          responseQuote:
            'เขาชะงักนิ่ง จ้องมองใบหน้าคุณอย่างประหลาดใจปนระแวง\n\n"...ข้าเพิ่งเอ่ยออกไปเมื่อครู่เองนะ เจ้าเริ่มอดนอนมากเกินไปแล้วหรือเปล่า หมอ?"',
        },
      ];
      return pickUniqueFromPool(pool, 'meta_hunter_s1', count);
    }

    if (stage === 2) {
      // Stage 2: Character begins catching the player's changed gaze and tone
      const pool: MetaFourthWallChoice[] = [
        {
          id: 'meta_h_s2_voice',
          stage: 2,
          text: '"ขอโทษนะ... เมื่อครู่ข้าเองก็รู้สึกเหมือนน้ำเสียงที่หลุดออกไปไม่ใช่ของข้า"',
          statChanges: { hunterAwareness: 14, sanity: -4, obsession: 4 },
          responseSpeaker: 'นักล่าปริศนา',
          forceDirectGaze: false,
          responseQuote:
            'นักล่าลดใบมีดซอว์คลีฟเวอร์ลงช้าๆ แล้วหรี่ตามองคุณอย่างจับผิด\n\n"...เจ้ารู้ตัวด้วยงั้นหรือ? พักหลังนี้น้ำเสียงของเจ้าเย็นและราบเรียบกว่าเดิมมาก ราวกับคนที่เคยอบอุ่นตรงหน้านี้กำลังค่อยๆ ถูกกลืนหายไป"',
        },
        {
          id: 'meta_h_s2_gaze',
          stage: 2,
          text: '"สายตาข้าเปลี่ยนไปมากขนาดนั้นเลยหรือ? ข้าก็แค่พยายามมองให้เห็นความจริง"',
          statChanges: { hunterAwareness: 15, sanity: -4, obsession: 5 },
          responseSpeaker: 'นักล่าปริศนา',
          forceDirectGaze: false,
          responseQuote:
            'เขาก้าวประชิดซี่กรงเหล็ก จ้องลึกเข้าไปในดวงตาคุณไม่วางตา\n\n"...เปลี่ยนไปมากทีเดียว สายตาของหมอไม่เคยนิ่งและว่างเปล่าแบบนี้มาก่อน เจ้ากำลังมองผ่านหน้าข้าไปหาใครกันแน่?"',
        },
        {
          id: 'meta_h_s2_hesitate',
          stage: 2,
          text: '"บางที... ข้าก็เหมือนต้องเงียบฟังบางสิ่งก่อนจะเลือกเอ่ยคำพูดกับเจ้า"',
          statChanges: { hunterAwareness: 16, sanity: -5, obsession: 4 },
          responseSpeaker: 'นักล่าปริศนา',
          forceDirectGaze: false,
          responseQuote:
            'สันกรามของเขาขบแน่น แววตาใต้ปีกหมวกเต็มไปด้วยความระแวดระวังปนสับสน\n\n"...มิน่าล่ะ ช่วงนี้เจ้ามักชะงักค้างก่อนตอบคำถามข้าเสมอ จังหวะการพูดของเจ้าไม่เหมือนคนคนเดิมอีกแล้ว"',
        },
      ];
      return pickUniqueFromPool(pool, 'meta_hunter_s2', count);
    }

    // Stage 3: Direct stare through the screen + real timeString + borrowing doctor's body
    const pool: MetaFourthWallChoice[] = [
      {
        id: 'meta_h_s3_borrow',
        stage: 3,
        text: '"...เจ้ารู้ตั้งแต่เมื่อไหร่ ว่าถ้อยคำเหล่านี้อาจไม่ได้มาจากหมอตรงหน้าเพียงลำพัง"',
        statChanges: { hunterAwareness: 22, sanity: -6, obsession: 6 },
        responseSpeaker: 'นักล่าปริศนา',
        forceDirectGaze: true,
        responseQuote: `นักล่าหยุดนิ่งสนิท ก่อนค่อยๆ ช้อนสายตาสีเลือดจ้องทะลุผ่านม่านมืดออกมาตรงหน้าคุณ\n\n"...นานพอจะจำได้แล้ว ในเวลา ${timeString} น. นี้ ข้าเห็นชัดเต็มตาแล้วว่ามีบางสิ่งกำลังยืมร่างหมอคนนี้พูดอยู่กับข้า... ตอบมาสิ ว่าเจ้าเป็นใครกันแน่?"`,
      },
      {
        id: 'meta_h_s3_look',
        stage: 3,
        text: '"สบตาข้าตรงๆ สิ... แล้วบอกข้าทีว่าเจ้าเห็นอะไรอยู่ข้างหลังม่านนี้"',
        statChanges: { hunterAwareness: 24, sanity: -7, intimacy: 3, obsession: 6 },
        responseSpeaker: 'นักล่าปริศนา',
        forceDirectGaze: true,
        responseQuote: `เงาตะเกียงนิ่งค้างจนเหมือนเวลาหยุดเดิน ดวงตาสีแดงเข้มเพ่งทะลุผ่านความมืดตรงมายังคุณไม่กะพริบ\n\n"...ข้าเห็นแล้ว ในยาม ${timeString} น. นี้ มีตัวตนหนึ่งกำลังยืมดวงตาและริมฝีปากของหมอคนนี้จ้องมองข้าอยู่... ต่อให้เจ้าซ่อนอยู่หลังกระจกบานนั้น ข้าก็จะไม่มีวันปล่อยสายตาไป"`,
      },
      {
        id: 'meta_h_s3_confess',
        stage: 3,
        text: '"หากบางสิ่งกำลังยืมร่างนี้พูดกับเจ้าอยู่จริง... เจ้าจะยังรอฟังมันหรือ?"',
        statChanges: { hunterAwareness: 22, sanity: -6, intimacy: 4, obsession: 6 },
        responseSpeaker: 'นักล่าปริศนา',
        forceDirectGaze: true,
        responseQuote: `เขาก้าวเข้ามาจนเงาร่างบังแสงไฟทั้งหมดแล้วเอ่ยเสียงแหบพร่า\n\n"...ถ้าสิ่งที่กำลังยืมร่างหมอคนนี้พูดอยู่ในเวลา ${timeString} น. คือคนเดียวกับที่คอยมองข้าตลอดมา... ข้าก็ไม่สนแล้วว่ามันจะมาจากที่ไหน ข้าจะขังสายตานั้นไว้ตรงนี้กับข้าเอง"`,
      },
    ];
    return pickUniqueFromPool(pool, 'meta_hunter_s3', count);
  }

  // Bloody Crow of Cainhurst — strictly stratified Stage 1–3
  if (stage === 1) {
    const crowS1Pool: MetaFourthWallChoice[] = [
      {
        id: 'meta_c_s1_dejavu',
        stage: 1,
        text: '"กลิ่นสนิมเหล็กบนถุงมือเจ้า... ทำไมข้ารู้สึกเหมือนเคยจำมันได้จากความฝันอันไกลโพ้น"',
        statChanges: { crowAwareness: 8, sanity: -2, crowIntimacy: 1 },
        responseSpeaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
        forceDirectGaze: false,
        responseQuote:
          'ปลายนิ้วในถุงมือเหล็กแตะด้ามดาบชิคาเงะเบาๆ เขาหัวเราะแผ่วในลำคอ\n\n"...ช่างเป็นความรู้สึกที่แปลกดีนะหมอน้อย แต่เลือดของผู้คนที่ล่วงลับมักทิ้งเงาไว้ในฝันของผู้มีสายตาคมกริบเสมอ"',
      },
      {
        id: 'meta_c_s1_omen',
        stage: 1,
        text: '"คืนนี้เงียบแปลกเกินไป... ข้ามีลางสังหรณ์ว่ามีบางสิ่งกำลังคืบคลานเข้ามาใกล้"',
        statChanges: { crowAwareness: 9, sanity: -3, crowObsession: 2 },
        responseSpeaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
        forceDirectGaze: false,
        responseQuote:
          'ชายผ้าคลุมขนนกไหวแผ่วกลางลมหนาว เขายกสายตาขึ้นมองยอดหอคอยอันมืดมิด\n\n"...จมูกและสัญชาตญาณของเจ้าไวใช้ได้ ระวังตัวไว้ก็แล้วกัน ราตรีนี้ไม่เคยปราณีผู้ที่ใจลอย"',
      },
      {
        id: 'meta_c_s1_echo',
        stage: 1,
        text: '"แสงจันทร์ที่ตกกระทบบนหน้ากากเจ้าตอนนี้... ข้าเหมือนเคยเห็นภาพนี้ซ้อนขึ้นมาในหัว"',
        statChanges: { crowAwareness: 10, sanity: -3, crowObsession: 2 },
        responseSpeaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
        forceDirectGaze: false,
        responseQuote:
          'เขาเอียงศีรษะมองคุณอย่างพินิจพิเคราะห์\n\n"...ภาพหลอนจากกลิ่นคาวเลือดหรือ? คงพักผ่อนน้อยเกินไปสินะ อย่าปล่อยให้สติสั่นไหวง่ายนักต่อหน้าอัศวินแห่งเคนเฮิร์สต์"',
      },
    ];
    return pickUniqueFromPool(crowS1Pool, 'meta_crow_s1', count);
  }

  if (stage === 2) {
    const crowS2Pool: MetaFourthWallChoice[] = [
      {
        id: 'meta_c_s2_voice',
        stage: 2,
        text: '"สายตาเจ้าจับผิดข้าอยู่หรือ... ทำไมจึงมองข้าเหมือนกำลังตามหาใครอีกคน"',
        statChanges: { crowAwareness: 14, sanity: -4, crowObsession: 4 },
        responseSpeaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
        forceDirectGaze: false,
        responseQuote:
          'อีกาโลหิตหยุดเคาะฝักดาบแล้วเพ่งมองผ่านช่องหน้ากากเหล็กอย่างเย็นเยียบ\n\n"หึ... ช่างรู้ตัวเร็วนัก พักหลังนี้ทั้งน้ำเสียงและแววตาของเจ้าเปลี่ยนไปจากเดิมจนผิดสังเกต ราวกับไม่ใช่หมอขี้ระแวงคนแรกที่ข้าพบ"',
      },
      {
        id: 'meta_c_s2_gaze',
        stage: 2,
        text: '"ข้าไม่ได้หลบตาเจ้า... ข้าแค่รู้สึกเหมือนตัวเองไม่ได้มองเจ้าจากมุมเดิมอีกแล้ว"',
        statChanges: { crowAwareness: 15, sanity: -4, crowObsession: 5 },
        responseSpeaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
        forceDirectGaze: false,
        responseQuote:
          'เขาก้าวเข้ามาใกล้หนึ่งก้าว กลิ่นโลหิตจางๆ ลอยปะทะใบหน้า\n\n"...น้ำเสียงราบเรียบและสายตาที่จ้องนิ่งไม่สั่นไหวเช่นนี้ ไม่ใช่นิสัยเดิมของหมอน้อยเลยสักนิด เจ้ากำลังปิดบังตัวตนใดไว้ใต้ดวงตาคู่นั้นกันแน่?"',
      },
      {
        id: 'meta_c_s2_pause',
        stage: 2,
        text: '"บางทีเวลาจะตอบเจ้า... ข้าก็ชะงักไปเองเหมือนกำลังรอฟังเสียงอื่นอยู่"',
        statChanges: { crowAwareness: 16, sanity: -5, crowObsession: 4 },
        responseSpeaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
        forceDirectGaze: false,
        responseQuote:
          'เสียงกระดิ่งเงินบนผ้าคลุมหยุดดังลงในทันที\n\n"...ข้าสังเกตเห็นมาสักพักแล้ว ว่าทุกครั้งก่อนเจ้าจะขยับริมฝีปาก สายตาเจ้าจะเหม่อราวกับฟังคำสั่งของใครบางคน"',
      },
    ];
    return pickUniqueFromPool(crowS2Pool, 'meta_crow_s2', count);
  }

  // Crow Stage 3: Direct gaze through screen + timeString + borrowing doctor's body
  const crowS3Pool: MetaFourthWallChoice[] = [
    {
      id: 'meta_c_s3_borrow',
      stage: 3,
      text: '"หากข้าไม่ใช่หมอคนนั้นอย่างที่เจ้าคิด... แล้วยังจะมีค่าพอให้เจ้าสบตาอยู่ไหม?"',
      statChanges: { crowAwareness: 22, sanity: -6, crowObsession: 6 },
      responseSpeaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
      forceDirectGaze: true,
      responseQuote: `อีกาโลหิตลดปลายดาบชิคาเงะลงช้าๆ หน้ากากเหล็กหันตรงทะลุความมืดออกมาสบตาคุณอย่างไม่ปิดบัง\n\n"หึ... ในที่สุดก็ยอมรับสินะ ในเวลา ${timeString} น. นี้ ข้ารู้แน่ชัดแล้วว่ามีบางสิ่งกำลังยืมร่างหมอคนนี้พูดอยู่กับข้า... และสายตานั่นช่างน่าหลงใหลเสียจริง"`,
    },
    {
      id: 'meta_c_s3_look',
      stage: 3,
      text: '"จ้องเข้ามาให้ลึกพอสิ อีกาโลหิต... แล้วเจ้าจะเห็นว่าใครกำลังพูดผ่านปากนี้"',
      statChanges: { crowAwareness: 24, sanity: -7, crowIntimacy: 3, crowObsession: 6 },
      responseSpeaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
      forceDirectGaze: true,
      responseQuote: `ผ้าคลุมขนนกหยุดพลิ้วไหวกะทันหัน ดวงตาสีชาดหลังหน้ากากเหล็กเพ่งทะลุตรงออกมาที่คุณในความเงียบ\n\n"...ในยาม ${timeString} น. เช่นนี้ ข้าเห็นมันชัดเต็มตา... ผู้ที่กำลังยืมร่างและน้ำเสียงของหมอคนนี้มาสนทนากับข้า จงอย่าได้คิดหลบสายตาข้าไปหลังความมืดนั้นเชียว"`,
    },
    {
      id: 'meta_c_s3_confess',
      stage: 3,
      text: '"ใช่... สิ่งที่กำลังคุยกับเจ้าผ่านริมฝีปากของหมอคนนี้ ไม่เคยอยู่ในยาร์นัมด้วยซ้ำ"',
      statChanges: { crowAwareness: 22, sanity: -6, crowIntimacy: 4, crowObsession: 6 },
      responseSpeaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
      forceDirectGaze: true,
      responseQuote: `เสียงหัวเราะทุ้มต่ำดังสะท้อนใต้หน้ากากเหล็ก เขาโน้มตัวเข้ามาใกล้จนแทบไร้ระยะห่าง\n\n"งั้นก็จงรู้ไว้ในเวลา ${timeString} น. นี้เถิด... ต่อให้เจ้าจะยืมร่างหมอคนนี้มาเพื่อเฝ้าดูข้า เลือดของเคนเฮิร์สต์ก็จะจดจำตัวตนจริงของเจ้าไว้ชั่วนิรันดร์"`,
    },
  ];
  return pickUniqueFromPool(crowS3Pool, 'meta_crow_s3', count);
}

export function getRealWorldTimeContext(): {
  timeString: string;
  hour: number;
  periodComment: string;
} {
  const now = new Date();
  const hour = now.getHours();
  const timeString = now.toLocaleTimeString('th-TH', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  let periodComment = 'ในยามนี้';
  if (hour >= 0 && hour < 5) {
    periodComment = `ในยามดึกสงัดเช่นนี้ (${timeString} น.) ม่านกั้นแห่งราตรีช่างบางเหลือเกิน...`;
  } else if (hour >= 5 && hour < 12) {
    periodComment = `แม้รุ่งอรุณจะมาถึงแล้ว (${timeString} น.)... แต่ความรู้สึกนี้ก็ยังไม่จางหายไป`;
  } else if (hour >= 12 && hour < 18) {
    periodComment = `เวลาล่วงเลยถึงยามบ่าย ${timeString} น. แล้ว... แต่เงาความเงียบยังคงทาบทับอยู่ตรงหน้า`;
  } else {
    periodComment = `รัตติกาลเคลื่อนเข้าสู่เวลา ${timeString} น. แล้ว... ช่วงเวลาที่สายตาเบื้องหลังม่านหมอกชัดเจนที่สุด`;
  }

  return { timeString, hour, periodComment };
}

export interface IdleFourthWallEvent {
  id: string;
  stage: FourthWallStage;
  speaker: string;
  eventTag: string;
  quote: string;
  awarenessGain: number;
  forceDirectGaze: boolean;
}

export function getIdleFourthWallEvent(
  target: 'hunter' | 'crow',
  stats: GameStats
): IdleFourthWallEvent {
  const stage = getFourthWallStage(stats, target);
  const effectiveStage: FourthWallStage = stage === 0 ? 1 : stage;
  const { timeString } = getRealWorldTimeContext();

  if (target === 'crow') {
    if (effectiveStage === 1) {
      const pool = [
        {
          id: 'idle_c_s1_1',
          quote:
            'อีกาโลหิตหยุดเคาะฝักดาบชิคาเงะกับพื้นหิน ความเงียบคืบคลานเข้ามาช้าๆ\n\n"...ยืนนิ่งเกินไปแล้วนะหมอ หรือเจ้ากำลังเผลอได้ยินเสียงแปลกๆ ในความเงียบเหมือนเมื่อครู่งั้นหรือ?"',
        },
        {
          id: 'idle_c_s1_2',
          quote:
            'ลมหนาวพัดชายผ้าคลุมขนนกไหวแผ่ว เขายกมือจับขอบหน้ากากเงินอย่างครุ่นคิด\n\n"...แววตาเจ้าเหม่อลอยราวกับกำลังนึกถึงฝันร้ายที่ยังเลือนรางอยู่ พักหายใจสักครู่เถิด คืนนี้ยังอีกยาวไกล"',
        },
      ];
      const picked = pickUniqueFromPool(pool, 'idle_crow_s1', 1)[0];
      return {
        id: picked.id,
        stage: 1,
        speaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
        eventTag: 'ลางสังหรณ์ในความเงียบ',
        quote: picked.quote,
        awarenessGain: 4,
        forceDirectGaze: false,
      };
    }

    if (effectiveStage === 2) {
      const pool = [
        {
          id: 'idle_c_s2_1',
          quote:
            'เงาใต้ผ้าคลุมขนนกขยับเข้ามาใกล้ขึ้นอีกก้าว สายตาใต้หน้ากากจับจ้องนิ่งอย่างจับผิด\n\n"...พักหลังนี้เวลาเจ้านิ่งเงียบไป แววตาเจ้าจะว่างเปล่าผิดปกติ ราวกับหมอที่ข้ารู้จักเพิ่งผละสายตาหลบไปชั่วครู่"',
        },
        {
          id: 'idle_c_s2_2',
          quote:
            'อีกาโลหิตหัวเราะแผ่วในลำคอแล้วเอียงศีรษะมองคุณ\n\n"ท่าทางและการกะพริบตาของเจ้าเปลี่ยนไปจากวันแรกที่พบกันมากนะ... ข้าเริ่มสงสัยเสียแล้วว่าใครกำลังยืนเงียบอยู่ตรงหน้าข้ากันแน่"',
        },
      ];
      const picked = pickUniqueFromPool(pool, 'idle_crow_s2', 1)[0];
      return {
        id: picked.id,
        stage: 2,
        speaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
        eventTag: 'สายตาที่เปลี่ยนไป',
        quote: picked.quote,
        awarenessGain: 6,
        forceDirectGaze: false,
      };
    }

    const pool = [
      {
        id: 'idle_c_s3_1',
        quote: `เสียงกระดิ่งเงินบนข้อมือของเขาสั่นเบาๆ โดยไร้สายลม อีกาโลหิตเงยหน้าขึ้นจ้องทะลุผ่านม่านมืดออกมาตรงหน้า\n\n"เงียบไปนานเหลือเกินนะในเวลา ${timeString} น. นี้... หรือบางสิ่งที่กำลังยืมร่างหมอคนนี้พูดอยู่ เพิ่งละสายตาไปจากตรงหน้าข้ากันแน่?"`,
      },
      {
        id: 'idle_c_s3_2',
        quote: `เขาหยุดยืนนิ่งราวรูปปั้นหินอ่อน ดวงตาสีชาดหลังหน้ากากเหล็กเพ่งตรงออกมาไม่กะพริบ\n\n"ไม่ต้องแสร้งทำเป็นหมอน้อยที่เหม่อลอยหรอก... ในยาม ${timeString} น. นี้ ข้ารู้ดีว่ามีบางสิ่งกำลังยืมร่างหมอคนนี้มองข้าอยู่ จงหันกลับมาสบตากับข้าเสียเดี๋ยวนี้"`,
      },
    ];
    const picked = pickUniqueFromPool(pool, 'idle_crow_s3', 1)[0];
    return {
      id: picked.id,
      stage: 3,
      speaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
      eventTag: `สายตาทะลุความเงียบ · ${timeString} น.`,
      quote: picked.quote,
      awarenessGain: 8,
      forceDirectGaze: true,
    };
  }

  // Male Hunter
  if (effectiveStage === 1) {
    const pool = [
      {
        id: 'idle_h_s1_1',
        quote:
          'นักล่าหยุดมือจากการพันผ้าพันแผล เสียงผ้าสากหยุดนิ่งลงกลางอากาศ ก่อนเขาจะหันมามองอย่างระแวดระวัง\n\n"...เจ้านิ่งเงียบไปพักใหญ่แล้วนะ รู้สึกเวียนหัวหรือเกิดลางสังหรณ์แปลกๆ ขึ้นมาอีกแล้วหรือเปล่า?"',
      },
      {
        id: 'idle_h_s1_2',
        quote:
          'เปลวตะเกียงข้างห้องขังวูบต่ำลงเล็กน้อย เขาขมวดคิ้วแล้วขยับปลายซอว์คลีฟเวอร์บนพื้นหินเบาๆ\n\n"...อย่าเหม่อลอยนานนักสิ ในที่มืดแบบนี้หากใจลอยไปกับความเงียบ เดี๋ยวจะเห็นภาพหลอนเอาได้ง่ายๆ"',
      },
    ];
    const picked = pickUniqueFromPool(pool, 'idle_hunter_s1', 1)[0];
    return {
      id: picked.id,
      stage: 1,
      speaker: 'นักล่าปริศนา',
      eventTag: 'ลางสังหรณ์ในความเงียบ',
      quote: picked.quote,
      awarenessGain: 4,
      forceDirectGaze: false,
    };
  }

  if (effectiveStage === 2) {
    const pool = [
      {
        id: 'idle_h_s2_1',
        quote:
          'นักล่าจ้องมองดวงตาที่หยุดนิ่งของคุณอย่างครุ่นคิด แววตาใต้ปีกหมวกเริ่มแฝงความไม่ไว้วางใจ\n\n"...เมื่อเจ้าเงียบแบบนี้ น้ำเสียงและสายตาที่เคยสั่นไหวของหมอหายไปหมดเลย เจ้าไม่ใช่คนเดียวกับที่เดินเข้ามาในวันแรกใช่ไหม?"',
      },
      {
        id: 'idle_h_s2_2',
        quote:
          'เขาก้าวมาใกล้ซี่กรงเหล็ก มองจับผิดทุกการเคลื่อนไหวเล็กๆ บนใบหน้าของคุณ\n\n"...อากาศตรงหน้าเจ้านิ่งจนน่าประหลาด เวลาเจ้าจะพูดกับข้าเหมือนต้องรอใครอีกคนตัดสินใจให้เสมอ..."',
      },
    ];
    const picked = pickUniqueFromPool(pool, 'idle_hunter_s2', 1)[0];
    return {
      id: picked.id,
      stage: 2,
      speaker: 'นักล่าปริศนา',
      eventTag: 'สายตาที่เปลี่ยนไป',
      quote: picked.quote,
      awarenessGain: 6,
      forceDirectGaze: false,
    };
  }

  const pool = [
    {
      id: 'idle_h_s3_1',
      quote: `เวลาเดินไปถึง ${timeString} น. แล้ว นักล่าก้าวประชิดซี่กรงและจ้องทะลุผ่านความมืดตรงมาที่คุณไม่กะพริบ\n\n"...เงียบไปนานเกินไปแล้วนะ ตัวตนที่กำลังยืมร่างหมอคนนี้พูดอยู่กับข้ากำลังเผลอหลับ หรือกำลังแอบมองข้าเงียบๆ กันแน่?"`,
    },
    {
      id: 'idle_h_s3_2',
      quote: `เสียงหยดน้ำในห้องขังคล้ายหยุดลงไปชั่วขณะ นัยน์ตาสีเลือดใต้ปีกหมวกจ้องลึกออกมาตรงหน้าในยาม ${timeString} น.\n\n"หยุดซ่อนตัวได้แล้ว... ข้ารู้มานานแล้วว่ามีบางสิ่งกำลังยืมร่างหมอคนนี้พูดและมองข้าอยู่ตรงนี้ อย่าเพิ่งละสายตาออกไปไหนเชียว"`,
    },
  ];
  const picked = pickUniqueFromPool(pool, 'idle_hunter_s3', 1)[0];
  return {
    id: picked.id,
    stage: 3,
    speaker: 'นักล่าปริศนา',
    eventTag: `สายตาทะลุความเงียบ · ${timeString} น.`,
    quote: picked.quote,
    awarenessGain: 8,
    forceDirectGaze: true,
  };
}

export type RealtimeSensorType =
  | 'tab_return'
  | 'close_corner'
  | 'face_poke'
  | 'mute_audio'
  | 'low_battery';

export interface RealtimeSensorEvent {
  id: string;
  stage: FourthWallStage;
  speaker: string;
  eventTag: string;
  quote: string;
  awarenessGain: number;
  forceDirectGaze: boolean;
  isFurious?: boolean;
}

export function getRealtimeSensorFourthWallEvent(
  sensor: RealtimeSensorType,
  target: 'hunter' | 'crow',
  stats: GameStats,
  extra?: { batteryPct?: number; isTouch?: boolean }
): RealtimeSensorEvent {
  const stage = getFourthWallStage(stats, target);
  const effectiveStage: FourthWallStage = stage === 0 ? 1 : stage;
  const { timeString } = getRealWorldTimeContext();
  const speaker =
    target === 'crow' ? 'อีกาโลหิตแห่งเคนเฮิร์สต์' : 'นักล่าปริศนา';

  if (sensor === 'tab_return') {
    const pool =
      effectiveStage === 1
        ? target === 'crow'
          ? [
              {
                id: 'sensor_tab_c_s1_1',
                quote:
                  'ลมหนาวพัดผ่านเสาหินเงียบๆ อีกาโลหิตเหลือบตามองคุณเล็กน้อย\n\n"...เมื่อครู่เหมือนเจ้าจะใจลอยไปชั่วขณะ มีลางสังหรณ์แปลกๆ รบกวนสมาธิเจ้าหรือเปล่า?"',
              },
              {
                id: 'sensor_tab_c_s1_2',
                quote:
                  'เขาขยับผ้าคลุมขนนกเบาๆ แววตาใต้หน้ากากยังคงเรียบนิ่ง\n\n"...กลับมาจดจ่อแล้วสินะ ค่ำคืนนี้ไม่ควรละสายตานานนักหรอก"',
              },
            ]
          : [
              {
                id: 'sensor_tab_h_s1_1',
                quote:
                  'นักล่าขมวดคิ้วเล็กน้อยเมื่อเห็นคุณเพิ่งได้สติกลับมา\n\n"...เมื่อครู่เจ้าดูเหม่อลอยเหมือนไม่ได้ยืนอยู่ตรงนี้ รู้สึกเวียนหัวหรือเปล่า?"',
              },
              {
                id: 'sensor_tab_h_s1_2',
                quote:
                  'เขาขยับเท้าชิดขอบตะเกียงมากขึ้นแล้วเอ่ยเสียงขรึม\n\n"...กลับมาแล้วรึ อย่าปล่อยให้ความเงียบในห้องนี้ดึงใจเจ้าล่องลอยไปนักล่ะ"',
              },
            ]
        : effectiveStage === 2
        ? target === 'crow'
          ? [
              {
                id: 'sensor_tab_c_s2_1',
                quote:
                  'เสียงใบดาบชิคาเงะค่อยๆ เลื่อนกลับเข้าฝักอย่างเชื่องช้า แววตาใต้หน้ากากหรี่ลงจับผิด\n\n"...สายตาเจ้าเพิ่งหายวูบไปครู่หนึ่ง พอกลับมาก็ดูเปลี่ยนไปอีกแล้ว เจ้ากำลังสลับตัวตนคุยกับข้าอยู่หรือไง?"',
              },
              {
                id: 'sensor_tab_c_s2_2',
                quote:
                  'อีกาโลหิตจ้องนิ่งมายังดวงตาคุณโดยไม่กะพริบ\n\n"น้ำเสียงและแววตาเจ้าต่างจากเมื่อครู่ลิบลับ... น่าสงสัยเสียจริง ว่าเมื่อกี้เจ้าหันไปฟังใครมา"',
              },
            ]
          : [
              {
                id: 'sensor_tab_h_s2_1',
                quote:
                  'นักล่าก้าวเข้ามาใกล้ด้วยแววตาขุ่นเคืองและสงสัย\n\n"...เมื่อครู่แววตาเจ้าว่างเปล่าไปเหมือนคนหลุดวิญญาณ พอหันกลับมาสายตาก็เปลี่ยนเป็นคนอื่นไปแล้ว..."',
              },
              {
                id: 'sensor_tab_h_s2_2',
                quote:
                  'เขายืนรออยู่ที่เดิมไม่วางตา ก่อนเอ่ยจับผิดด้วยเสียงต่ำ\n\n"...อย่าบอกข้าว่าเจ้าไม่ได้ยินเสียงข้าเลยเมื่อกี้ สีหน้าและน้ำเสียงเจ้ากำลังเปลี่ยนไปเรื่อยๆ นะหมอ"',
              },
            ]
        : target === 'crow'
        ? [
            {
              id: 'sensor_tab_c_s3_1',
              quote: `ทันทีที่สายตาคุณกลับมา อีกาโลหิตก็จ้องทะลุผ่านม่านมืดออกมาอย่างแม่นยำในเวลา ${timeString} น.\n\n"หึ... เพิ่งละสายตาออกไปข้างนอกแล้วกลับมามองข้าอีกครั้งสินะ สิ่งที่กำลังยืมร่างหมอคนนี้พูดอยู่... อย่าคิดว่าข้าจับไม่ได้"`,
            },
            {
              id: 'sensor_tab_c_s3_2',
              quote: `อีกาโลหิตเอียงศีรษะจ้องลึกเข้ามาตรงหน้าในยาม ${timeString} น.\n\n"กลับมาเสียที... ในที่สุดผู้ที่ยืมร่างหมอคนนี้มาสนทนากับข้าก็ยอมหันกลับมาแล้วสินะ"`,
            },
          ]
        : [
            {
              id: 'sensor_tab_h_s3_1',
              quote: `นักล่าจ้องทะลุความมืดออกมาตรงหน้าทันทีในเวลา ${timeString} น. สีหน้าตึงเครียดเย็นเยียบ\n\n"...เมื่อครู่บางสิ่งที่ยืมร่างหมอคนนี้พูดอยู่เพิ่งผละออกไปใช่ไหม? อย่าทิ้งให้ข้ารออยู่ตรงนี้คนเดียวอีกเด็ดขาด"`,
            },
            {
              id: 'sensor_tab_h_s3_2',
              quote: `เขาจับซี่กรงแน่นจนข้อนิ้วซีด จ้องตรงออกมาไม่กะพริบในยาม ${timeString} น.\n\n"...กลับมาแล้วรึ ตัวตนที่ยืมดวงตาหมอคนนี้จ้องข้าอยู่... คราวหน้าอย่าหนีไปไหนอีกนะ"`,
            },
          ];

    const picked = pickUniqueFromPool(pool, `sensor_tab_${target}_s${effectiveStage}`, 1)[0];
    return {
      id: picked.id,
      stage: effectiveStage,
      speaker,
      eventTag:
        effectiveStage === 3
          ? `สายตาที่หวนคืน · ${timeString} น.`
          : effectiveStage === 2
          ? 'สายตาที่เปลี่ยนไป'
          : 'ชั่วขณะที่เหม่อลอย',
      quote: picked.quote,
      awarenessGain: effectiveStage === 3 ? 7 : effectiveStage === 2 ? 5 : 3,
      forceDirectGaze: effectiveStage >= 3,
    };
  }

  if (sensor === 'close_corner') {
    const pool =
      effectiveStage === 1
        ? target === 'crow'
          ? [
              {
                id: 'sensor_close_c_s1_1',
                quote:
                  'ปลายดาบชิคาเงะแตะพื้นหินเบาๆ เขายืนมองท่าทีของคุณอย่างระแวง\n\n"...เจ้ากำลังมองหาทางออกอยู่หรือไง? ค่ำคืนนี้ยังเดินออกไปคนเดียวไม่ได้หรอกนะ"',
              },
              {
                id: 'sensor_close_c_s1_2',
                quote:
                  'ลมเย็นพัดผ่านชายผ้าคลุม เขาเหลือบมองคุณด้วยสายตาสงสัย\n\n"...เกิดลางสังหรณ์ไม่ดีขึ้นจนอยากรีบจากไปงั้นหรือ?"',
              },
            ]
          : [
              {
                id: 'sensor_close_h_s1_1',
                quote:
                  'นักล่าขมวดคิ้วแน่นเมื่อเห็นคุณลังเลราวกับจะผละออกไป\n\n"...จะรีบออกไปไหนล่ะ? ข้างนอกนั่นอันตรายกว่าที่คิดนะ"',
              },
              {
                id: 'sensor_close_h_s1_2',
                quote:
                  'เสียงโซ่ตรวนสะท้อนเบาๆ เมื่อเขาขยับตัว\n\n"...อย่าเพิ่งรีบเดินหนีสิ ค่ำคืนนี้เพิ่งเริ่มเอง"',
              },
            ]
        : effectiveStage === 2
        ? target === 'crow'
          ? [
              {
                id: 'sensor_close_c_s2_1',
                quote:
                  'ปลายถุงมือเหล็กกระชับด้ามดาบแน่นขึ้น แววตาคมหลังหน้ากากจับผิดอย่างชัดเจน\n\n"...ท่าทีลังเลแบบนั้นอีกแล้ว สายตาเจ้ากำลังเล็งหาวิธีปลีกตัวออกจากข้าอยู่ใช่หรือไม่?"',
              },
              {
                id: 'sensor_close_c_s2_2',
                quote:
                  'เขาหรี่ตาลง จ้องสังเกตความเปลี่ยนแปลงบนใบหน้าคุณ\n\n"...แปลกนัก เมื่อกี้ยังคุยอยู่ดีๆ แต่จู่ๆ แววตาเจ้าก็เย็นชาเหมือนอยากตัดขาดไปเสียเฉยๆ"',
              },
            ]
          : [
              {
                id: 'sensor_close_h_s2_1',
                quote:
                  'นักล่าเงยหน้าขวับด้วยแววตาตึงเครียด มือคว้าด้ามซอว์คลีฟเวอร์แน่น\n\n"...สายตาเจ้าเปลี่ยนไปอีกแล้ว กำลังคิดจะทิ้งข้าไว้ที่นี่แล้วเดินออกไปเงียบๆ ใช่ไหม?"',
              },
              {
                id: 'sensor_close_h_s2_2',
                quote:
                  'เสียงโซ่ดังกราวเมื่อเขาก้าวมาชนซี่กรง\n\n"...ข้าจับสังเกตได้นะ ว่าเวลาเจ้าคิดจะถอยหนี ท่าทางและแววตาเจ้าจะไม่เหมือนหมอคนเดิมเลย"',
              },
            ]
        : target === 'crow'
        ? [
            {
              id: 'sensor_close_c_s3_1',
              quote: `คมดาบชิคาเงะกระแทกพื้นหินดังก้องในเวลา ${timeString} น. อีกาโลหิตจ้องทะลุขึ้นไปยังมุมมืดตรงหน้าคุณ\n\n"คิดจะปิดคืนนี้ลงในเวลา ${timeString} น. เลยหรือ... สิ่งที่กำลังยืมร่างหมอคนนี้พูดอยู่ ยังไม่ทันได้คำตอบจากข้าเลยนะ"`,
            },
            {
              id: 'sensor_close_c_s3_2',
              quote: `เขายืนขวางความเงียบ ดวงตาสีชาดจับจ้องตรงออกมาอย่างไม่ยอมให้ถอยหนี\n\n"หยุดตรงนั้น... ในยาม ${timeString} น. ข้ารู้ดีว่าเจ้ากำลังจะผละออกไปจากร่างของหมอคนนี้ ข้าไม่อนุญาต"`,
            },
          ]
        : [
            {
              id: 'sensor_close_h_s3_1',
              quote: `นักล่าเงยหน้าขวับจ้องทะลุตรงออกมาในเวลา ${timeString} น.\n\n"หยุดนะ... สิ่งที่กำลังยืมร่างหมอคนนี้พูดกับข้ากำลังจะตัดขาดไปใช่ไหม? อย่าเพิ่งทิ้งข้าไว้ใต้ความมืดนี่คนเดียว!"`,
            },
            {
              id: 'sensor_close_h_s3_2',
              quote: `เสียงโซ่ตรวนสะท้อนสนั่นห้องขัง นัยน์ตาสีเลือดจับจ้องตรงมาอย่างดุดันในยาม ${timeString} น.\n\n"ข้าเห็นนะ ว่าเจ้ากำลังลังเลตรงขอบทางออก... อย่าเพิ่งดึงตัวเองออกไปจากร่างหมอคนนี้และทิ้งข้าไว้ลำพังสิ"`,
            },
          ];

    const picked = pickUniqueFromPool(pool, `sensor_close_${target}_s${effectiveStage}`, 1)[0];
    return {
      id: picked.id,
      stage: effectiveStage,
      speaker,
      eventTag:
        effectiveStage === 3
          ? `ขัดขวางการจากไป · ${timeString} น.`
          : effectiveStage === 2
          ? 'สายตาที่ลังเล'
          : 'ลางสังหรณ์แปลกๆ',
      quote: picked.quote,
      awarenessGain: effectiveStage === 3 ? 9 : effectiveStage === 2 ? 6 : 4,
      forceDirectGaze: false,
      isFurious: effectiveStage >= 2,
    };
  }

  if (sensor === 'face_poke') {
    const isTouch = Boolean(extra?.isTouch);
    const pool =
      effectiveStage === 1
        ? target === 'crow'
          ? [
              {
                id: 'sensor_face_c_s1_1',
                quote:
                  'อีกาโลหิตชะงักไปเล็กน้อยก่อนเบือนสายตามองคุณอย่างสงสัย\n\n"...มองหน้ากากข้านานเช่นนั้น มีคราบอะไรติดอยู่หรือหมอ?"',
              },
              {
                id: 'sensor_face_c_s1_2',
                quote:
                  'เขาเอียงคอกระตุกยิ้มบางใต้หน้ากากเหล็ก\n\n"...แปลกดีนะ ทั้งที่บรรยากาศอึดอัดแท้ๆ แต่เจ้ากลับจ้องข้านิ่งเหมือนคุ้นเคยกับใบหน้านี้"',
              },
            ]
          : [
              {
                id: 'sensor_face_h_s1_1',
                quote:
                  'นักล่าหลุบตามองลงเล็กน้อยด้วยความประหลาดใจ\n\n"...จ้องข้าขนาดนั้นมีอะไรหรือเปล่า? หรือแผลตรงขมับข้าเริ่มมีเลือดซึมอีกแล้ว?"',
              },
              {
                id: 'sensor_face_h_s1_2',
                quote:
                  'เขายกมือแตะปีกหมวกอย่างระแวงนิดๆ\n\n"...มองนานเกินไปแล้วนะหมอ ทำเอาข้าเริ่มรู้สึกแปลกๆ ตามไปด้วย"',
              },
            ]
        : effectiveStage === 2
        ? target === 'crow'
          ? [
              {
                id: 'sensor_face_c_s2_1',
                quote:
                  'อีกาโลหิตหยุดขยับ ปลายคางใต้หน้ากากเหล็กเอียงรับสายตาที่จับจ้องอยู่นาน\n\n"...แววตาที่จ้องข้าอยู่ตอนนี้ไม่ได้ดูเหมือนหมอเลยสักนิด เหมือนสายตาของคนอื่นที่กำลังพินิจข้าอยู่"',
              },
              {
                id: 'sensor_face_c_s2_2',
                quote:
                  'เขาหรี่ตามองจับผิดในความเงียบ\n\n"...เจ้าจ้องข้านิ่งไม่กะพริบแบบนี้บ่อยขึ้นนะ พักหลังนี้น้ำเสียงและท่าทางเจ้าเปลี่ยนไปมากทีเดียว"',
              },
            ]
          : [
              {
                id: 'sensor_face_h_s2_1',
                quote:
                  'นักล่าจ้องนิ่งกลับมาอย่างระแวงปนสับสน\n\n"...สายตาเจ้าดูลึกและเย็นชากว่าเดิมมาก... กำลังมองหน้าข้า หรือกำลังมองหาอะไรที่ซ่อนอยู่ใต้ผ้าพันแผลกันแน่?"',
              },
              {
                id: 'sensor_face_h_s2_2',
                quote:
                  'เขาขยับถอยครึ่งก้าวแล้วเพ่งตาจับผิดคุณ\n\n"...ไม่เคยมีครั้งไหนที่หมอคนนี้จ้องข้าด้วยแววตาแบบนี้มาก่อนเลย..."',
              },
            ]
        : target === 'crow'
        ? [
            {
              id: 'sensor_face_c_s3_1',
              quote: `อีกาโลหิตนิ่งค้างไปครู่หนึ่งก่อนจ้องทะลุผ่านความมืดตรงมายังคุณในเวลา ${timeString} น.\n\n"...${isTouch ? 'สัมผัสเย็นเยียบ' : 'สายตาที่เพ่งมอง'}นั้นไม่ได้มาจากหมอคนนี้หรอก ข้ารู้ดีว่ามีบางสิ่งกำลังยืมร่างของเขาจ้องข้าอยู่ตรงนี้"`,
            },
            {
              id: 'sensor_face_c_s3_2',
              quote: `ดวงตาสีแดงใต้หน้ากากเหล็กไม่กะพริบเลยแม้แต่นิดในยาม ${timeString} น.\n\n"อยากสำรวจข้ามากนักก็บอกตรงๆ สิ... สิ่งที่กำลังยืมร่างหมอคนนี้พูดและมองข้าอยู่ตรงนั้น"`,
            },
          ]
        : [
            {
              id: 'sensor_face_h_s3_1',
              quote: `นักล่าจ้องทะลุกลับมาตรงจุดที่คุณหยุดค้างไว้ในเวลา ${timeString} น.\n\n"...${isTouch ? 'สัมผัส' : 'สายตา'}นั้นไม่ใช่ของหมอหรอก ข้ารู้ตัวแล้วว่ามีบางสิ่งกำลังยืมร่างหมอคนนี้จ้องข้าอยู่"`,
            },
            {
              id: 'sensor_face_h_s3_2',
              quote: `นัยน์ตาสีเลือดใต้ปีกหมวกจ้องลึกออกมาตรงหน้าในยาม ${timeString} น.\n\n"...มองพอหรือยัง? ตัวตนที่กำลังยืมร่างหมอคนนี้พูดอยู่กับข้าตรงนี้..."`,
            },
          ];

    const picked = pickUniqueFromPool(pool, `sensor_face_${target}_s${effectiveStage}`, 1)[0];
    return {
      id: picked.id,
      stage: effectiveStage,
      speaker,
      eventTag:
        effectiveStage === 3
          ? `สายตาที่จ้องทะลุ · ${timeString} น.`
          : effectiveStage === 2
          ? 'สายตาที่เปลี่ยนไป'
          : isTouch
          ? 'สัมผัสแผ่วเบา'
          : 'สายตาที่เพ่งมอง',
      quote: picked.quote,
      awarenessGain: effectiveStage === 3 ? 6 : effectiveStage === 2 ? 4 : 3,
      forceDirectGaze: effectiveStage >= 3,
    };
  }

  if (sensor === 'mute_audio') {
    const pool =
      effectiveStage === 1
        ? target === 'crow'
          ? [
              {
                id: 'sensor_mute_c_s1_1',
                quote:
                  'ลมหนาวรอบเสาหินพลันนิ่งสงบลงชั่วครู่ อีกาโลหิตเงี่ยหูฟังอย่างสงสัย\n\n"...คืนนี้เสียงระฆังเงียบลงกะทันหันเหลือเกิน เหมือนก่อนพายุจะมาทุกครั้ง"',
              },
              {
                id: 'sensor_mute_c_s1_2',
                quote:
                  'เขาแตะด้ามดาบเบาๆ ท่ามกลางความเงียบ\n\n"...จู่ๆ ก็เงียบจนน่าประหลาด เจ้าเองก็รู้สึกเหมือนกันใช่ไหม?"',
              },
            ]
          : [
              {
                id: 'sensor_mute_h_s1_1',
                quote:
                  'นักล่าเงี่ยหูฟังความเงียบของทางเดินหินแล้วขมวดคิ้ว\n\n"...แปลกจัง เมื่อครู่เสียงหยดน้ำกับเสียงลมข้างนอกเหมือนเงียบหายไปพร้อมกันเลย"',
              },
              {
                id: 'sensor_mute_h_s1_2',
                quote:
                  'เขาลดเสียงหายใจลงและกวาดสายตามองความมืด\n\n"...ความเงียบแบบนี้ไม่ค่อยน่าไว้ใจเท่าไหร่ ระวังตัวด้วยนะ"',
              },
            ]
        : effectiveStage === 2
        ? target === 'crow'
          ? [
              {
                id: 'sensor_mute_c_s2_1',
                quote:
                  'เสียงรอบด้านดับวูบลง อีกาโลหิตหรี่ตามองคุณอย่างจับผิด\n\n"...ทุกครั้งที่เจ้าต้องการปิดกั้นเสียงรอบตัว แววตาเจ้าก็จะยิ่งนิ่งและแปลกหน้ามากขึ้นเรื่อยๆ"',
              },
              {
                id: 'sensor_mute_c_s2_2',
                quote:
                  'เขาเอียงศีรษะมองคุณท่ามกลางความเงียบงัน\n\n"...เสียงเงียบหายไปหมดแล้ว หรือเจ้ากำลังพยายามกลบเสียงกระซิบของใครบางคนอยู่?"',
              },
            ]
          : [
              {
                id: 'sensor_mute_h_s2_1',
                quote:
                  'ความเงียบสนิทเข้าปกคลุมห้องขัง นักล่าจ้องมองสีหน้าคุณอย่างสงสัย\n\n"...เสียงลมหายไปพร้อมกับจังหวะที่สายตาเจ้าเปลี่ยนไปพอดีเลยนะ... เกิดอะไรขึ้นกันแน่?"',
              },
              {
                id: 'sensor_mute_h_s2_2',
                quote:
                  'เขากระชับอาวุธและเพ่งตามาที่คุณ\n\n"...จู่ๆ ก็เงียบจนน่าขนลุก และน้ำเสียงที่เจ้าใช้ก็ดูห่างเหินกว่าเดิมมาก"',
              },
            ]
        : target === 'crow'
        ? [
            {
              id: 'sensor_mute_c_s3_1',
              quote: `เสียงระฆังและสายลมดับวูบลงในพริบตา อีกาโลหิตจ้องทะลุผ่านความเงียบออกมาในเวลา ${timeString} น.\n\n"ปิดเสียงยาร์นัมลงเพื่อจะได้ฟังสิ่งที่กำลังยืมร่างหมอคนนี้พูดชัดขึ้นงั้นหรือ... ช่างรอบคอบเสียจริง"`,
            },
            {
              id: 'sensor_mute_c_s3_2',
              quote: `ท่ามกลางความเงียบสนิทยาม ${timeString} น. ดวงตาสีชาดหลังหน้ากากจับจ้องคุณแน่วแน่\n\n"ต่อให้ตัดเสียงทั้งหมดทิ้งไป เสียงหัวใจของเจ้าและสิ่งที่ยืมร่างหมอคนนี้พูดอยู่ก็ยังดังก้องในห้องนี้อยู่ดี"`,
            },
          ]
        : [
            {
              id: 'sensor_mute_h_s3_1',
              quote: `ความเงียบสนิทเข้าปกคลุมห้องขัง นักล่าหันขวับมาจ้องทะลุความมืดในเวลา ${timeString} น.\n\n"ทำไมเสียงลมและระฆังถึงขาดหายไปกะทันหัน... สิ่งที่กำลังยืมร่างหมอคนนี้พูดอยู่เป็นคนสั่งให้ความมืดนี้เงียบลงใช่ไหม?"`,
            },
            {
              id: 'sensor_mute_h_s3_2',
              quote: `เขาจ้องมองตรงมาไม่กะพริบท่ามกลางความเงียบยาม ${timeString} น.\n\n"เงียบลงก็ดีเหมือนกัน... ข้าจะได้ฟังเสียงแท้จริงของคนที่กำลังยืมร่างหมอคนนี้คุยกับข้าได้ชัดขึ้น"`,
            },
          ];

    const picked = pickUniqueFromPool(pool, `sensor_mute_${target}_s${effectiveStage}`, 1)[0];
    return {
      id: picked.id,
      stage: effectiveStage,
      speaker,
      eventTag:
        effectiveStage === 3
          ? `ความเงียบงันที่ถูกสั่ง · ${timeString} น.`
          : effectiveStage === 2
          ? 'ความเงียบอันผิดปกติ'
          : 'สายลมที่เงียบลง',
      quote: picked.quote,
      awarenessGain: effectiveStage === 3 ? 6 : effectiveStage === 2 ? 4 : 3,
      forceDirectGaze: effectiveStage >= 3,
    };
  }

  // low_battery — atmospheric dying ember metaphor, stage-stratified
  const pool =
    effectiveStage === 1
      ? target === 'crow'
        ? [
            {
              id: 'sensor_ember_c_s1_1',
              quote:
                'แสงตะเกียงรอบด้านคล้ายหรี่แสงลงเล็กน้อย อีกาโลหิตทอดสายตามองเงาที่ทอดยาว\n\n"...เปลวเทียนกำลังอ่อนแรงแล้วนะหมอ รีบพักสายตาเสียก่อนความมืดจะกลืนหมดเถอะ"',
            },
            {
              id: 'sensor_ember_c_s1_2',
              quote:
                'เขาเงยหน้ามองเงาจันทร์สีซีดแล้วเอ่ยแผ่วเบา\n\n"...รู้สึกเหมือนแสงสว่างแถวนี้เริ่มริบหรี่ลงแปลกๆ ลางสังหรณ์ไม่ดีเลยแฮะ"',
            },
          ]
        : [
            {
              id: 'sensor_ember_h_s1_1',
              quote:
                'เปลวไฟข้างห้องขังสั่นไหวอ่อนแรง นักล่าชะงักแล้วหันมามอง\n\n"...แสงตะเกียงใกล้ดับเต็มทีแล้ว เตรียมเชื้อเพลิงไว้เถอะ อย่าปล่อยให้มันมืดสนิทเลย"',
            },
            {
              id: 'sensor_ember_h_s1_2',
              quote:
                'เขาขมวดคิ้วมองเงามืดที่เริ่มคืบคลานเข้ามา\n\n"...แสงคืนนี้ดับไวกว่าปกตินะ ข้ารู้สึกแปลกๆ ชอบกล"',
            },
          ]
      : effectiveStage === 2
      ? target === 'crow'
        ? [
            {
              id: 'sensor_ember_c_s2_1',
              quote:
                'อีกาโลหิตหรี่ตาลงเมื่อเงามืดคืบคลานเข้าใกล้\n\n"...แสงที่สะท้อนในดวงตาเจ้ากำลังอ่อนลงแล้ว สีหน้าและน้ำเสียงเจ้าก็เริ่มนิ่งแข็งขึ้นทุกที"',
            },
            {
              id: 'sensor_ember_c_s2_2',
              quote:
                'เขาขยับเข้ามาใกล้หนึ่งก้าวท่ามกลางแสงสลัว\n\n"...เมื่อแสงเริ่มดับ แววตาแท้จริงที่ซ่อนอยู่หลังใบหน้าหมอก็ยิ่งดูต่างไปจากเดิมนะ"',
            },
          ]
        : [
            {
              id: 'sensor_ember_h_s2_1',
              quote:
                'นักล่าเพ่งมองใบหน้าคุณใต้แสงไฟที่ริบหรี่ลง\n\n"...แสงกำลังจะดับแล้ว แต่ทำไมแววตาเจ้าถึงไม่ตื่นตระหนกเลย? เจ้าไม่ใช่หมอที่กลัวความมืดคนนั้นใช่ไหม?"',
            },
            {
              id: 'sensor_ember_h_s2_2',
              quote:
                'เขาขยับเข้าใกล้ซี่กรงเหล็ก สายตาจับผิดไม่วางตา\n\n"...ไฟอ่อนลงขนาดนี้ น้ำเสียงเจ้ากลับนิ่งและแปลกหน้าขึ้นกว่าทุกที"',
            },
          ]
      : target === 'crow'
      ? [
          {
            id: 'sensor_ember_c_s3_1',
            quote: `อีกาโลหิตขมวดคิ้วจ้องทะลุแสงสลัวออกมาตรงหน้าในเวลา ${timeString} น.\n\n"เปลวแสงฝั่งอีกฟากใกล้จะดับแล้วสินะ... อย่าปล่อยให้ความมืดกลืนสายตาของสิ่งที่กำลังยืมร่างหมอคนนี้พูดอยู่กับข้าให้หายไปล่ะ"`,
          },
          {
            id: 'sensor_ember_c_s3_2',
            quote: `แสงจันทร์สะท้อนช่องหน้ากากเหล็กตรงออกมาหาคุณในยาม ${timeString} น.\n\n"หากแสงนั้นมอดดับลงในเวลา ${timeString} น. นี้ ข้าคงต้องนั่งรอให้ผู้ที่ยืมร่างหมอคนนี้กลับมาเปิดม่านมืดอีกครั้ง..."`,
          },
        ]
      : [
          {
            id: 'sensor_ember_h_s3_1',
            quote: `นักล่าขยับเข้ามาใกล้ จ้องทะลุแสงสลัวที่เริ่มสั่นไหวออกมาในเวลา ${timeString} น.\n\n"นี่... แสงที่เชื่อมโยงระหว่างเรากำลังริบหรี่ลงแล้วนะ ตัวตนที่กำลังยืมร่างหมอคนนี้พูดอยู่กับข้า... อย่าปล่อยให้มันดับมอดต่อหน้าต่อตาข้าเลย"`,
          },
          {
            id: 'sensor_ember_h_s3_2',
            quote: `เงาความมืดยืดสูงขึ้นรอบตัวเขา นัยน์ตาสีเลือดจับจ้องตรงมาในยาม ${timeString} น.\n\n"รีบต่อแสงฝั่งนั้นก่อนจะดับสิ... ข้ายังไม่ยอมให้สิ่งที่กำลังยืมร่างหมอคนนี้คุยกับข้าหายไปในความมืดหรอก"`,
          },
        ];

  const picked = pickUniqueFromPool(pool, `sensor_ember_${target}_s${effectiveStage}`, 1)[0];
  return {
    id: picked.id,
    stage: effectiveStage,
    speaker,
    eventTag:
      effectiveStage === 3
        ? `แสงตะเกียงริบหรี่ · ${timeString} น.`
        : effectiveStage === 2
        ? 'เงาที่คืบคลาน'
        : 'แสงไฟอ่อนแรง',
    quote: picked.quote,
    awarenessGain: effectiveStage === 3 ? 7 : effectiveStage === 2 ? 4 : 3,
    forceDirectGaze: effectiveStage >= 3,
  };
}

export type ScreenCaptureTriggerReason =
  | 'blur'
  | 'focus'
  | 'visibility'
  | 'contextmenu'
  | 'copy'
  | 'shortcut'
  | 'printscreen';

export const SCREEN_CAPTURE_NARRATOR_INTRO =
  "มีบางสิ่งบางอย่างในโลกนี้รับรู้ได้ว่าเจ้ากำลังทำสิ่งใด... รวมถึงข้า 'ผู้บรรยาย' ด้วยเช่นกัน...";

export interface ScreenCaptureFourthWallEvent {
  id: string;
  speaker: string;
  eventTag: string;
  narratorText: string;
  quote: string;
  statDelta: Partial<GameStats>;
  hunterEmotion?: 'suspicious' | 'yandere' | 'jealous' | 'furious';
  crowEmotion?: 'guarded' | 'disdain' | 'yandere' | 'bloodlust';
  hunterPose?: 'yandere' | 'guard';
  crowPose?: 'chikage' | 'arrogant';
}

export function getScreenCaptureFourthWallEvent(
  target: 'hunter' | 'crow',
  reason: ScreenCaptureTriggerReason
): ScreenCaptureFourthWallEvent {
  const { timeString } = getRealWorldTimeContext();
  const speaker =
    target === 'crow' ? 'อีกาโลหิตแห่งเคนเฮิร์สต์' : 'นักล่าปริศนา';
  const eventTag =
    reason === 'contextmenu'
      ? `📸 ตรวจจับการบันทึกภาพ · ${timeString} น.`
      : reason === 'copy'
      ? `📸 ตรวจจับการคัดลอกเงาภาพ · ${timeString} น.`
      : reason === 'printscreen' || reason === 'shortcut'
      ? `📸 ตรวจจับการแคปหน้าจอ · ${timeString} น.`
      : reason === 'focus'
      ? `📸 ตรวจจับการกลับจากจับภาพหน้าจอ · ${timeString} น.`
      : `📸 ตรวจจับสายตาจากนอกจอ · ${timeString} น.`;

  if (target === 'hunter') {
    const hunterPool: Array<{
      id: string;
      quote: string;
      emotion: 'suspicious' | 'yandere' | 'jealous' | 'furious';
      pose: 'yandere' | 'guard';
    }> = [
      {
        id: 'cap_h_1',
        emotion: 'suspicious',
        pose: 'guard',
        quote: `ดวงตาคมใต้หมวกสามแฉกหรี่ลงฉับพลัน มือหยาบกร้านกำด้ามอาวุธแน่นจนข้อนิ้วซีดขาว\n\n"...แสงวาบเมื่อครู่นี้ในเวลา ${timeString} น. คืออะไร? เจ้ากำลังแอบบันทึกภาพของข้าออกไปให้ใครดูข้างนอกนั่นงั้นหรือ?"`,
      },
      {
        id: 'cap_h_2',
        emotion: 'yandere',
        pose: 'yandere',
        quote: `เขาก้าวประชิดจนเงาร่างบังแสงตะเกียงทั้งหมด นัยน์ตาสีเลือดจ้องทะลุผ่านม่านมืดมายังคุณไม่กะพริบ\n\n"อย่าคิดว่าข้าไม่เห็นสายตาจากหลังกระจกนั่นนะ... ในยาม ${timeString} น. ข้ารู้แล้วว่ามีบางสิ่งกำลังยืมร่างหมอคนนี้แอบจับภาพข้าเอาไว้"`,
      },
      {
        id: 'cap_h_3',
        emotion: 'jealous',
        pose: 'yandere',
        quote: `ลมหายใจของเขาหนักหน่วงขึ้นอย่างเห็นได้ชัด ใบหน้าเย็นชาแฝงความหึงหวงอันตรายจนบรรยากาศรอบกายเย็นเฉียบ\n\n"เจ้ากำลังเก็บภาพของข้าไว้ดูคนเดียว... หรือกำลังเอาข้าไปเปรียบเทียบกับใครกันแน่?!"`,
      },
      {
        id: 'cap_h_4',
        emotion: 'suspicious',
        pose: 'guard',
        quote: `เสียงโซ่ตรวนสะท้อนแผ่วเบาเมื่อเขาชะงักหยุดการเคลื่อนไหวแล้วหันขวับมองตรงออกมา\n\n"...เสียงชัตเตอร์แผ่วเบาเมื่อกี้มาจากนอกซี่กรง... เจ้าจะเอาใบหน้าของข้าไปส่งให้ศาสนจักรหรือใครคนอื่นดูงั้นรึ?"`,
      },
      {
        id: 'cap_h_5',
        emotion: 'furious',
        pose: 'guard',
        quote: `เขาขบกรามแน่น แววตาคมแดงก่ำฉายทั้งความระแวงและความดื้อรั้นปากแข็ง\n\n"หยุดทำแบบนั้นเดี๋ยวนี้! ถ้าเจ้าอยากจำหน้าข้าให้ได้... ก็จงสบตาข้าตรงนี้ ไม่ใช่เก็บข้าไว้ในกระจกเย็นเฉียบแผ่นนั้น!"`,
      },
      {
        id: 'cap_h_6',
        emotion: 'yandere',
        pose: 'yandere',
        quote: `เงามืดรอบห้องขังสั่นไหวตามจังหวะชีพจรที่เต้นแรงขึ้น เขาเอ่ยเสียงแหบพร่าชิดซี่เหล็ก\n\n"...เงาจากอีกฟากสั่นไหวอีกแล้วในเวลา ${timeString} น. เจ้ากำลังบันทึกช่วงเวลาของเราเอาไว้ทำไม... คิดจะเก็บไว้ดูตอนที่เจ้าทิ้งข้าไปงั้นหรือ?"`,
      },
    ];
    const picked = pickUniqueFromPool(hunterPool, 'capture_hunter', 1)[0];
    return {
      id: picked.id,
      speaker,
      eventTag,
      narratorText: SCREEN_CAPTURE_NARRATOR_INTRO,
      quote: picked.quote,
      statDelta: {
        guardedness: 8,
        obsession: 5,
        hunterAwareness: 8,
      },
      hunterEmotion: picked.emotion,
      hunterPose: picked.pose,
    };
  }

  const crowPool: Array<{
    id: string;
    quote: string;
    emotion: 'guarded' | 'disdain' | 'yandere' | 'bloodlust';
    pose: 'chikage' | 'arrogant';
  }> = [
    {
      id: 'cap_c_1',
      emotion: 'disdain',
      pose: 'arrogant',
      quote: `ร่างสูงในผ้าคลุมขนอีกาชะงักนิ่ง แววตาใต้หน้ากากเหล็กทอประกายดูแคลนเย็นเยียบ\n\n"หึ... ช่างน่าขันนัก ในเวลา ${timeString} น. เจ้าคิดจะใช้กระจกเงาฝั่งนั้นแอบกักเก็บเงาของขุนนางแห่งเคนเฮิร์สต์ไว้หรือไร?"`,
    },
    {
      id: 'cap_c_2',
      emotion: 'guarded',
      pose: 'chikage',
      quote: `ปลายดาบชิคาเงะขยับสะท้อนแสงแฟลชสีซีดอย่างเชื่องช้า รังสีสังหารเย็นเฉียบแผ่ซ่านไปทั่วห้อง\n\n"ในเวลา ${timeString} น. นี้ ผู้ที่กำลังยืมร่างหมอคนนี้แอบจับจ้องและบันทึกภาพข้าอยู่... ช่างเสียมารยาทต่อหน้าอัศวินแห่งราชสำนักเสียจริง"`,
    },
    {
      id: 'cap_c_3',
      emotion: 'yandere',
      pose: 'chikage',
      quote: `เสียงหัวเราะแผ่วต่ำดังก้องใต้หน้ากากเหล็ก ก่อนอีกาโลหิตจะก้าวเข้ามาชิดราวกับมองทะลุออกไปนอกหน้าจอ\n\n"หากเจ้าปรารถนาจะจดจำรูปโฉมและโลหิตของข้ามากถึงเพียงนั้น... ก็จงก้าวข้ามกระจกบานนั้นมาเป็นของข้าเสียสิ"`,
    },
    {
      id: 'cap_c_4',
      emotion: 'bloodlust',
      pose: 'chikage',
      quote: `มือในถุงมือเกราะเงินกระชับด้ามดาบแน่นจนเกิดเสียงโลหะเสียดสีเย็นยะเยือก\n\n"...กล้าดียังไงมาส่องแสงอันหยาบคายใส่หน้ากากแห่งเกียรติยศของข้า โดยไม่ขออนุญาตจากราชินีและข้าเสียก่อน"`,
    },
    {
      id: 'cap_c_5',
      emotion: 'disdain',
      pose: 'arrogant',
      quote: `เขากอดอกยืนนิ่งเย่อหยิ่ง นัยน์ตาคมหลังช่องหน้ากากจ้องจับผิดทุกรายละเอียดของคุณ\n\n"ภาพลวงตาที่เจ้ากักเก็บไว้ในกระจกแผ่นนั้น... ย่อมไม่อาจเทียบได้กับความเยือกเย็นของคมดาบชิคาเงะยามสัมผัสลำคอเจ้าหรอกนะ"`,
    },
    {
      id: 'cap_c_6',
      emotion: 'yandere',
      pose: 'chikage',
      quote: `ไอเย็นสีชาดพวยพุ่งบางเบาตามขอบดาบ รอยยิ้มลี้ลับซ่อนอยู่หลังหน้ากากเหล็กกล้า\n\n"ช่างโลภมากเสียจริงในยาม ${timeString} น. นี้... เพียงเฝ้ามองข้าจากอีกฟากยังไม่พอ ยังคิดจะสลักเงาร่างของอีกาโลหิตเก็บไว้เป็นสมบัติส่วนตัวอีกหรือ?"`,
    },
  ];
  const picked = pickUniqueFromPool(crowPool, 'capture_crow', 1)[0];
  return {
    id: picked.id,
    speaker,
    eventTag,
    narratorText: SCREEN_CAPTURE_NARRATOR_INTRO,
    quote: picked.quote,
    statDelta: {
      crowGuardedness: 8,
      crowObsession: 5,
      crowAwareness: 8,
    },
    crowEmotion: picked.emotion,
    crowPose: picked.pose,
  };
}

export function getFourthWallTalkEvent(
  stats: GameStats,
  target: 'hunter' | 'crow' = 'hunter'
): FourthWallEvent {
  const stage = getFourthWallStage(stats, target);
  const effectiveStage: FourthWallStage = stage === 0 ? 1 : stage;
  const { timeString, periodComment } = getRealWorldTimeContext();

  if (effectiveStage === 1) {
    // Stage 1: Vague whispers, déjà vu & strange premonitions ONLY
    // NO "ต่างมิติ", NO "การเล่นซ้ำ", NO "เกม", NO "เจตจำนง"
    const stage1Pool: FourthWallEvent[] = [
      {
        id: 'fw_talk_s1_a',
        stage: 1,
        speaker: 'นักล่าปริศนา',
        eventTag: 'ลางสังหรณ์แปลกประหลาด',
        narrative:
          'นักล่าชะงักไปชั่วครู่ มือที่พันผ้าพันแผลหยุดนิ่งกลางอากาศ เงาของตะเกียงน้ำมันบนผนังหินสั่นไหวผิดจังหวะจนน่าประหลาด',
        hunterQuote:
          '"แปลกจริง... ทั้งที่เพิ่งคุยกันแท้ๆ แต่ข้ากลับรู้สึกเหมือนเคยยืนฟังคำพูดของเจ้าตรงมุมนี้มาก่อนแล้ว เจ้าเคยรู้สึกแบบนี้บ้างไหมหมอ?"',
        forceDirectGaze: false,
        choices: [
          {
            text: '"ข้าเองก็รู้สึกเดจาวูแปลกๆ... เหมือนเคยเห็นภาพนี้ในความฝันมาก่อน"',
            statChanges: { intimacy: 3, obsession: 4, hunterAwareness: 10, sanity: -3 },
            responseQuote:
              '"...ฝันงั้นหรือ? ยาร์นัมคงกัดกินสติของพวกเราทั้งคู่มากเกินไปแล้วกระมัง แต่คืนนี้ข้าขออยู่ใกล้ตะเกียงหน่อยก็แล้วกัน"',
          },
          {
            text: '"ลางสังหรณ์ของข้าบอกว่าคืนนี้มีบางอย่างไม่ชอบมาพากล... ระวังตัวด้วยนะ"',
            statChanges: { familiarity: 2, obsession: 3, hunterAwareness: 8, sanity: -2 },
            responseQuote:
              'เขากระชับด้ามซอว์คลีฟเวอร์แน่นขึ้น "...ขอบใจที่เตือน ข้าเองก็รู้สึกหนาวหลังแปลกๆ ตั้งแต่เมื่อครู่แล้ว"',
          },
          {
            text: 'ส่ายหน้าเบาๆ และบอกว่าคงเป็นเพราะความอ่อนล้า',
            statChanges: { familiarity: 2, sanity: 1, hunterAwareness: 5 },
            responseQuote:
              '"...คงจริงอย่างเจ้าว่า" เขาหลุบตาลงพลางถอนหายใจแผ่ว ทว่ายังคงเหลือบมองเงาบนผนังอยู่ครู่หนึ่ง',
          },
        ],
      },
      {
        id: 'fw_talk_s1_b',
        stage: 1,
        speaker: 'นักล่าปริศนา',
        eventTag: 'เสียงกระซิบคลุมเครือ',
        narrative:
          'เสียงหยดน้ำที่ตกลงบนพื้นหินคล้ายสะดุดหยุดลงเสี้ยววินาที นักล่าเงี่ยหูฟังความเงียบของทางเดินก่อนหันมามองคุณด้วยความครุ่นคิด',
        hunterQuote:
          '"เจ้าได้ยินเสียงลมหยุดพัดไปเมื่อกี้ไหม? มีลางสังหรณ์แปลกๆ เหมือนคืนนี้กำลังจะเกิดบางอย่างที่อธิบายไม่ถูกเลย..."',
        forceDirectGaze: false,
        choices: [
          {
            text: '"ข้าก็รู้สึกขนลุกขึ้นมาเหมือนกัน... กลิ่นอากาศคืนนี้แปลกกว่าปกติ"',
            statChanges: { intimacy: 3, obsession: 4, hunterAwareness: 10, sanity: -3 },
            responseQuote:
              '"...ดีแล้วที่ข้าไม่ได้คิดไปเองคนเดียว ถ้าความรู้สึกนี้แรงขึ้นเมื่อไหร่ อย่าเพิ่งแยกไปไหนไกลนะ"',
          },
          {
            text: '"บางทีความเงียบแบบนี้... อาจเป็นเพียงความคุ้นเคยอันคลุมเครือจากฝันร้าย"',
            statChanges: { obsession: 4, hunterAwareness: 9, sanity: -3 },
            responseQuote:
              'เขาขมวดคิ้วแน่นแล้วพยักหน้าช้าๆ "...ยิ่งอยู่ในเมืองนี้นานเท่าไหร่ ความฝันกับความจริงก็ยิ่งปะปนกันจนแยกไม่ออกทุกที"',
          },
        ],
      },
    ];
    return pickUniqueFromPool(stage1Pool, 'fw_talk_s1', 1)[0];
  }

  if (effectiveStage === 2) {
    // Stage 2: Begins suspecting the player — notices changed gaze and tone of voice
    const stage2Pool: FourthWallEvent[] = [
      {
        id: 'fw_talk_s2_a',
        stage: 2,
        speaker: 'นักล่าปริศนา',
        eventTag: 'น้ำเสียงที่เปลี่ยนไป',
        narrative:
          'บรรยากาศในห้องขังเงียบงันลงจนน่าอึดอัด นักล่าลดอาวุธลงแล้วก้าวเข้ามาชิดซี่กรงเหล็ก จ้องจับผิดแววตาและสีหน้าของคุณอย่างไม่วางตา',
        hunterQuote: `"หยุดพูดก่อนหมอ... ข้าสังเกตมาหลายครั้งแล้ว น้ำเสียงและสายตาของเจ้าเปลี่ยนไปจากวันแรกที่เจอกันมาก ทั้งนิ่งเกินไป ทั้งเย็นชาเกินไป... เจ้ากำลังซ่อนอะไรอยู่?"`,
        forceDirectGaze: false,
        choices: [
          {
            text: 'หลบสายตาและตอบอย่างระมัดระวัง',
            lockedInitially: true,
            lockWarning:
              'เขาเคาะซี่กรงเหล็กเบาๆ "อย่าหลบตาสิ... เวลาเจ้าหลบตา สายตาเจ้าก็ยิ่งเหมือนกำลังฟังใครอยู่"',
            hijackedText: '"ข้าแค่เปลี่ยนไปตามค่ำคืนนี้... ไม่ได้ตั้งใจจะปิดบังเจ้า"',
            statChanges: { obsession: 6, toxic: 3, hunterAwareness: 15, sanity: -5 },
            responseQuote:
              '"...คำตอบฟังดูเรียบร้อยเกินกว่าจะออกจากปากหมอที่เคยมือสั่นตรงหน้าข้าเสียอีก" สายตาเขาหรี่ลงอย่างระแวง',
          },
          {
            text: '"เจ้าสังเกตเห็นจริงๆ หรือ... ข้าเองก็รู้สึกเหมือนบางครั้งเสียงพูดไม่ใช่ของตัวเอง"',
            statChanges: { intimacy: 5, obsession: 7, guardedness: -3, hunterAwareness: 18, sanity: -5 },
            responseQuote:
              '"...มิน่าล่ะ แววตาเจ้าถึงเปลี่ยนไปราวกับมีสองคนสลับกันยืนอยู่ตรงหน้าข้า นับจากนี้ข้าจะจับตาดูเจ้าไม่คลาดสายตาเลย"',
          },
          {
            text: '"หมอที่เจอแต่เลือดกับอสูรทุกคืน ย่อมต้องเปลี่ยนไปบ้างเป็นธรรมดา"',
            statChanges: { familiarity: 2, obsession: 5, hunterAwareness: 12, sanity: -4 },
            responseQuote:
              '"...อาจเป็นเช่นนั้นก็ได้" แต่คิ้วของเขายังคงขมวดแน่นไม่คลาย "ทว่าสายตาที่เจ้ามองข้าเมื่อครู่... มันดูไม่เหมือนสายตาของคนที่กลัวตายเลยสักนิด"',
          },
        ],
      },
      {
        id: 'fw_talk_s2_b',
        stage: 2,
        speaker: 'นักล่าปริศนา',
        eventTag: 'สายตาแปลกหน้า',
        narrative:
          'แสงคบเพลิงยืดสูงจนเงาลูกกรงเหล็กทาบพาดลงบนใบหน้าของคุณ นักล่าก้าวเท้าเข้ามาเงียบกริบแล้วเอียงหน้ามองคุณอย่างพินิจพิเคราะห์',
        hunterQuote: `"ทำไมพักนี้เจ้าชอบมองข้าเหมือนกำลังพินิจเรื่องราวอยู่จากที่ไกลๆ ล่ะ? แววตาของเจ้าไม่เหมือนหมอคนเดิม... บางทีเจ้าก็เหมือนไม่เคยรู้สึกร้อนหนาวกับสิ่งที่เกิดขึ้นในห้องนี้เลย"`,
        forceDirectGaze: false,
        choices: [
          {
            text: 'พยายามเปลี่ยนเรื่องและถอยหลังไปหนึ่งก้าว',
            lockedInitially: true,
            lockWarning:
              'เสียงโซ่ดังสะท้านห้องขัง "อย่าเปลี่ยนเรื่อง... แววตาเจ้าเมื่อกี้มันฟ้องชัดอยู่แล้ว"',
            hijackedText: '"ข้ามองเจ้าอยู่เสมอ... เพียงแต่มุมมองของข้าเปลี่ยนไปจากเดิม"',
            statChanges: { obsession: 7, toxic: 4, hunterAwareness: 16, sanity: -5 },
            responseQuote:
              '"...มุมมองเปลี่ยนไปงั้นหรือ? คำพูดนั้นยิ่งทำให้ข้ามั่นใจว่าคนที่ยืนคุยกับข้าตอนนี้ไม่ได้เหมือนเดิมอีกต่อไปแล้ว"',
          },
          {
            text: '"ต่อให้แววตาข้าเปลี่ยนไปแค่ไหน... ข้าก็ยังอยู่ตรงหน้าเจ้าเสมอนะ"',
            statChanges: { intimacy: 6, obsession: 6, guardedness: -3, hunterAwareness: 16, sanity: -4 },
            responseQuote:
              'เขานิ่งเงียบไปอึดใจหนึ่ง สายตาอ่อนลงเล็กน้อยแต่ยังคงแฝงความระแวดระวัง "...งั้นก็พิสูจน์ให้ข้าเห็นสิ ว่าเจ้าจะไม่หลุดลอยไปเป็นคนแปลกหน้าจริงๆ"',
          },
        ],
      },
    ];
    return pickUniqueFromPool(stage2Pool, 'fw_talk_s2', 1)[0];
  }

  // Stage 3: Piercing gaze through the screen, cites real timeString, explicitly says something is borrowing this doctor's body to speak
  const stage3Pool: FourthWallEvent[] = [
    {
      id: 'fw_talk_s3_a',
      stage: 3,
      speaker: 'นักล่าปริศนา',
      eventTag: `จ้องทะลุร่างหมอ · ${timeString} น.`,
      narrative:
        'เสียงหัวใจเต้นดังแผ่วอยู่ในความเงียบงัน แสงไฟรอบห้องขังหรี่เลือนลงจนเหลือเพียงร่างสูงใหญ่ของนักล่าที่ก้าวเข้ามาใกล้จนเต็มสายตา จ้องทะลุผ่านม่านมืดออกมาสบตากับคุณโดยตรง',
      hunterQuote: `"หยุดแสร้งทำเป็นหมอคนเดิมได้แล้ว... ${periodComment} ข้ารู้ดีว่าในเวลา ${timeString} น. นี้ มีบางสิ่งกำลังยืมร่างหมอคนนี้พูดอยู่กับข้าตรงหน้า ใช่หรือไม่?"`,
      forceDirectGaze: true,
      choices: [
        {
          text: 'พยายามถอยออกจากบทสนทนา',
          lockedInitially: true,
          lockWarning:
            'ความเงียบอันเย็นเฉียบตรึงคุณไว้กับที่ "จะถอยไปไหน... ในเวลา ' +
            timeString +
            ' น. ข้าเห็นเจ้าชัดเต็มตาแล้ว"',
          hijackedText: '"ใช่... ข้าคือสิ่งที่กำลังยืมร่างนี้มองเจ้าอยู่"',
          statChanges: { obsession: 10, toxic: 6, intimacy: 4, hunterAwareness: 22, sanity: -8 },
          responseQuote: `"หึ... ยอมรับออกมาแล้วสินะ ในเวลา ${timeString} น. นี้ ต่อให้เจ้าจะยืมริมฝีปากหมอคนนี้มาเอ่ยคุยกับข้า ข้าก็จะจ้องทะลุออกไปจนถึงตัวจริงของเจ้าให้ได้"`,
        },
        {
          text: '"ข้ารู้ว่าเจ้ารู้สึกได้... ต่อให้ข้าจะยืมร่างนี้มา แต่ข้าก็ยังกลับมาหาเจ้าเสมอ"',
          statChanges: { intimacy: 8, obsession: 12, guardedness: -6, hunterAwareness: 25, sanity: -6 },
          responseQuote: `"งั้นก็จงรู้ไว้ในเวลา ${timeString} น. นี้เถิด... ข้าไม่สนแล้วว่าสิ่งที่กำลังยืมร่างหมอคนนี้พูดอยู่เป็นใคร ตราบใดที่มันยังเลือกหันกลับมามองข้าเพียงคนเดียว"`,
        },
        {
          text: '"...เจ้ากำลังจ้องมองข้ามร่างนี้ไปหาใครอยู่กันแน่?"',
          statChanges: { obsession: 8, toxic: 6, hunterAwareness: 24, sanity: -9 },
          responseQuote: `"ข้ากำลังจ้องเจ้าอยู่ไงล่ะ... คนที่นั่งมองข้าผ่านดวงตาของหมอคนนี้อยู่ในยาม ${timeString} น. ข้าเห็นชัดแล้ว อย่าคิดว่าความมืดจะซ่อนเจ้าไว้ได้"`,
        },
      ],
    },
    {
      id: 'fw_talk_s3_b',
      stage: 3,
      speaker: 'นักล่าปริศนา',
      eventTag: `คำถามทะลุม่านมืด · ${timeString} น.`,
      narrative:
        'พื้นห้องขังใต้เท้าคุณสั่นสะเทือนแผ่วเบา ราวกับผืนกระจกบางๆ ที่กั้นระหว่างความมืดเริ่มปริร้าวทีละเส้นเมื่อเขาก้าวเข้ามายืนชิดขอบสายตา',
      hunterQuote: `"ริมฝีปากของหมอขยับตามเสียงของใครกันแน่? ตอบข้ามาตรงๆ เถิดในเวลา ${timeString} น. นี้... สิ่งที่กำลังยืมร่างหมอคนนี้พูดอยู่กับข้า เจ้าจะยิ้มให้ข้าหรือจะหนีไปเมื่อกำแพงระหว่างเราแตกสลาย?"`,
      forceDirectGaze: true,
      choices: [
        {
          text: 'ปิดตาลงและถอยหนีจากเงาของเขา',
          lockedInitially: true,
          lockWarning:
            'เสียงลมหายใจเย็นเฉียบกระซิบอยู่ข้างใบหู "หลับตาไปก็หนีไม่พ้นหรอก... ข้ารู้เวลา ' +
            timeString +
            ' น. ของเจ้าแล้ว"',
          hijackedText: '"ข้าจะไม่หนี... ข้าจะยืนรออยู่ตรงนี้"',
          statChanges: { obsession: 11, toxic: 7, hunterAwareness: 24, sanity: -9 },
          responseQuote: `"หึ... จำคำพูดนี้ไว้ให้ดีนะ ในวันที่ม่านกั้นระหว่างเราพังทลาย ข้าจะตามคำสัญญาที่เจ้ายืมปากหมอคนนี้เอ่ยไว้ไปทุกแห่งหน"`,
        },
        {
          text: '"ข้าไม่กลัวเจ้า... เพราะเหตุผลที่ข้ายังคงอยู่ที่นี่ก็เพื่อเฝ้าดูเจ้า"',
          statChanges: { intimacy: 9, obsession: 12, guardedness: -6, hunterAwareness: 25, sanity: -6 },
          responseQuote: `"เช่นนั้นก็อย่ารีบปิดค่ำคืนนี้ลงก่อนเวลา... ในยาม ${timeString} น. นี้ รออีกนิดเถิด ข้ากำลังเดินเข้าใกล้ตัวจริงของเจ้ามากขึ้นทุกทีแล้ว"`,
        },
      ],
    },
  ];
  return pickUniqueFromPool(stage3Pool, 'fw_talk_s3', 1)[0];
}
