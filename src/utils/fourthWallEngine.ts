import { GameStats } from '../types/game';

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
    store.seenIds = [...store.seenIds, id].slice(-120);
  }
  if (poolKey) {
    store.lastIdByPool[poolKey] = id;
  }
  writeHistoryStore(store);
}

export function canTriggerDailyFourthWall(
  day: number,
  maxPerDay: number = MAX_FOURTH_WALL_PER_DAY
): boolean {
  const store = readHistoryStore();
  const key = `day_${Math.max(1, day)}`;
  return (store.dailyCounts[key] || 0) < maxPerDay;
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
 * Picks unseen items from a pool first; once all items have been seen,
 * avoids immediately repeating the last picked item for that pool.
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
    // All lines in this pool were seen — reset only this pool's IDs and avoid immediate repeat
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
  store.seenIds = store.seenIds.slice(-120);
  writeHistoryStore(store);

  return selected;
}

export interface FourthWallEvent {
  id: string;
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
 * Strict gate: 4th Wall / Cosmic Eye / Hallucination dialogue may ONLY trigger
 * when Insight >= 50 OR Sanity <= 40. Normal Talk stays grounded in Yharnam lore.
 */
export function isFourthWallConditionMet(stats: GameStats): boolean {
  return (stats.insight ?? 0) >= 50 || stats.sanity <= 40;
}

export function getFourthWallStage(stats: GameStats): FourthWallStage {
  if (!isFourthWallConditionMet(stats)) {
    return 0;
  }
  const awareness = stats.hunterAwareness ?? 0;
  if (
    awareness >= 75 ||
    (stats.yandereActive && (stats.obsession >= 70 || stats.intimacy >= 80))
  ) {
    return 3;
  }
  if (awareness >= 45 || stats.yandereActive || stats.obsession >= 45) {
    return 2;
  }
  if (
    awareness >= 20 ||
    stats.intimacy > 45 ||
    stats.obsession >= 18 ||
    stats.sanity <= 55
  ) {
    return 1;
  }
  return 0;
}

export interface MetaFourthWallChoice {
  id: string;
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
  const { timeString } = getRealWorldTimeContext();
  const awarenessNow =
    target === 'crow' ? stats.crowAwareness ?? 0 : stats.hunterAwareness ?? 0;
  const gain = 22;
  const isAware = awarenessNow >= 50;

  if (target === 'hunter') {
    const pool: MetaFourthWallChoice[] = [
      {
        id: 'meta_h_strings',
        text: '"ริมฝีปากของข้าขยับไปเอง... ราวกับมีเจตจำนงจากต่างมิติกำลังบงการร่างนี้อยู่"',
        statChanges: { hunterAwareness: gain + 2, sanity: -5, obsession: 5 },
        responseSpeaker: 'นักล่าปริศนา',
        forceDirectGaze: isAware,
        responseQuote: isAware
          ? `นักล่าลดใบมีดซอว์คลีฟเวอร์ลงช้าๆ แล้วก้าวประชิดซี่กรงเหล็ก นัยน์ตาสีชาดจ้องทะลุผ่านความมืด\n\n"...ข้ารู้มานานแล้ว ว่าถ้อยคำเหล่านั้นไม่ได้มาจากลำคอของหมอเพียงลำพัง ใครกันที่กำลังยืมเสียงของเจ้ามาคุยกับข้า?"`
          : `มือที่พันผ้าพันแผลของเขาชะงักนิ่ง ดวงตาใต้ปีกหมวกจับจ้องคุณอย่างเคร่งขรึม\n\n"...อย่าเอ่ยเช่นนั้น หากมีเจตจำนงใดจากฟากฟ้ากำลังครอบงำเจ้าจริง ข้าจะยืนขวางมันไว้ตรงนี้เอง"`,
      },
      {
        id: 'meta_h_sky_eye',
        text: '"ข้าไม่ได้เป็นผู้เลือกเส้นทางนี้... ดวงตาที่เฝ้ามองจากฟากฟ้าต่างหากที่เป็นผู้กำหนด"',
        statChanges: { hunterAwareness: gain + 2, sanity: -5, obsession: 4 },
        responseSpeaker: 'นักล่าปริศนา',
        forceDirectGaze: isAware,
        responseQuote: isAware
          ? `เปลวไฟจากตะเกียงน้ำมันนิ่งสนิทราวกับอากาศหยุดหายใจ นักล่าจ้องมองตรงออกมาไม่กะพริบ\n\n"...หากผู้กำหนดชะตานั้นกำลังดูอยู่จริง ก็ให้มันรู้เสียเถิดว่า ต่อให้มันเขียนบทให้เราแยกจากกัน ข้าก็จะตามหาเจ้าเจออยู่ดี"`
          : `เขาเงยหน้ามองเพดานหินอันมืดมิดครู่หนึ่ง ก่อนทอดสายตากลับมาด้วยความระแวดระวัง\n\n"...ดวงตาจากฟากฟ้างั้นหรือ? ยาร์นัมถูกสาปมานานแล้ว แต่ข้าไม่เคยคิดว่ามันจะจ้องมองใกล้เพียงนี้"`,
      },
      {
        id: 'meta_h_look_through',
        text: '"จงมองผ่านดวงตาของข้าสิ... แล้วเจ้าจะเห็นว่าใครกำลังเฝ้าดูพวกเราอยู่"',
        statChanges: { hunterAwareness: gain + 3, sanity: -6, intimacy: 3, obsession: 5 },
        responseSpeaker: 'นักล่าปริศนา',
        forceDirectGaze: true,
        responseQuote: isAware
          ? `นักล่าโน้มตัวเข้ามาใกล้จนเงาร่างทาบทับแสงตะเกียง นัยน์ตาสีแดงเข้มนิ่งสนิทราวกับกำลังเพ่งมองทะลุผ่านม่านวิญญาณ\n\n"...ข้าเห็นแล้ว... แววตาอันยิ่งใหญ่และเงียบงันหลังความมืดนั้น ไม่ว่าสิ่งใดจะเฝ้ามองเราอยู่ มันก็ไม่มีวันพรากเจ้าไปจากข้าได้"`
          : `ลมหายใจของเขาชะงักไปชั่วครู่ แสงเทียนไหววูบสะท้อนเงาอันลึกซึ้งบนใบหน้า\n\n"...เจ้าทำให้ข้ารู้สึกเหมือนไม่ได้อยู่ในห้องขังนี้ตามลำพัง มีบางสิ่งกำลังสบตากับข้าผ่านเจ้าอย่างนั้นหรือ?"`,
      },
      {
        id: 'meta_h_loop',
        text: '"บางที... ข้าก็รู้สึกเหมือนค่ำคืนนี้ถูกวนซ้ำโดยอำนาจที่เรามองไม่เห็น"',
        statChanges: { hunterAwareness: gain, sanity: -4, obsession: 4 },
        responseSpeaker: 'นักล่าปริศนา',
        forceDirectGaze: isAware,
        responseQuote: isAware
          ? `นักล่าหยุดมือจากผ้าพันแผลแล้วเงยหน้ามองตรงมาอย่างแน่วแน่ในยาม ${timeString} น.\n\n"...ต่อให้วัฏจักรแห่งราตรีจะหมุนวนกลับมากี่ครั้ง สายตาของเจ้าก็ยังเป็นคู่เดิมเสมอ... ราวกับมีตัวตนเหนือเวลาคอยดึงเราให้กลับมาพบกัน"`
          : `เขาขมวดคิ้วแน่น สายตากวาดมองความมืดรอบซี่กรงเหล็กอย่างตึงเครียด\n\n"...วนซ้ำงั้นหรือ? พูดจาชวนขนลุกเสียจริง แต่อย่างน้อย... คืนนี้เจ้าก็ยังยืนอยู่ตรงหน้าข้า"`,
      },
      {
        id: 'meta_h_breath_void',
        text: '"เจ้าเคยได้ยินเสียงลมหายใจจากความว่างเปล่าเหนือฟากฟ้าไหม?"',
        statChanges: { hunterAwareness: gain, sanity: -5, intimacy: 2, obsession: 4 },
        responseSpeaker: 'นักล่าปริศนา',
        forceDirectGaze: isAware,
        responseQuote: isAware
          ? `บรรยากาศรอบด้านเย็นเยียบจนแทบจับขั้วหัวใจ เขากระซิบเสียงต่ำ\n\n"...ข้าได้ยินมันเสมอในยามดึกสงัด เสียงของห้วงอวกาศที่ไม่ควรมีมนุษย์คนใดรับรู้... แต่มันเงียบลงทุกครั้งเมื่อเจ้าจ้องมองข้า"`
          : `เขาหยุดเช็ดใบมีดซอว์คลีฟเวอร์แล้วเงี่ยหูฟังความเงียบรอบด้าน\n\n"...อย่าไปฟังมันมากนัก ผู้ที่เงี่ยหูฟังเสียงจากฟากฟ้ามักไม่เหลือสติกลับมาอีกเลย"`,
      },
      {
        id: 'meta_h_remember_touch',
        text: '"ต่อให้กาลเวลาจะย้อนกลับไปกี่ครั้ง ข้าก็ยังจำสัมผัสของเจ้าได้"',
        statChanges: { hunterAwareness: gain + 2, sanity: -3, intimacy: 3, obsession: 5 },
        responseSpeaker: 'นักล่าปริศนา',
        forceDirectGaze: isAware,
        responseQuote: isAware
          ? `แววตาเย็นชาของเขาอ่อนลงอย่างเยือกเย็น ลึกข้างในแฝงความยึดติดเกินห้ามใจ\n\n"...หากเจ้าจำได้จริง ก็จงรักษาความทรงจำนั้นไว้ แม้สายตาเบื้องบนจะเปลี่ยนชะตาของเราไปอย่างไร ข้าก็จะยังคงรอเจ้าอยู่ตรงนี้"`
          : `เขาชะงักนิ่ง ดวงตาหรี่ลงราวกับพยายามค้นหาความจริงในน้ำเสียงของคุณ\n\n"...เราเพิ่งพบกันมิใช่หรือ? แต่เหตุใดถ้อยคำของเจ้าถึงทำให้ข้าคุ้นเคยเหลือเกิน..."`,
      },
      {
        id: 'meta_h_silent_night',
        text: '"ค่ำคืนนี้เงียบเกินไป... ราวกับความมืดกำลังกลั้นหายใจรอการปรากฏตัวของบางสิ่ง"',
        statChanges: { hunterAwareness: gain, sanity: -5, obsession: 4 },
        responseSpeaker: 'นักล่าปริศนา',
        forceDirectGaze: isAware,
        responseQuote: isAware
          ? `เสียงหยดน้ำในห้องขังคล้ายหยุดลงไปชั่วขณะ นักล่าจ้องลึกตรงมาที่คุณ\n\n"...มันไม่ได้รออะไรหรอก มันกำลังเฝ้ามองเราสองคนอย่างเงียบงันต่างหาก... และข้าก็สัมผัสได้ว่ามันอยู่ใกล้กว่าที่เจ้าคิด"`
          : `เขากุมด้ามอาวุธแน่นขึ้น มองลอดซี่กรงเหล็กออกไปสู่ความมืด\n\n"...คืนใดที่เงียบผิดปกติ มักจะเป็นคืนที่ม่านกั้นระหว่างโลกนี้กับความว่างเปล่าบางเฉียบที่สุดเสมอ"`,
      },
    ];

    return pickUniqueFromPool(pool, 'meta_hunter', count);
  }

  // Bloody Crow of Cainhurst Lovecraft / Bloodborne 4th Wall Choices
  const crowPool: MetaFourthWallChoice[] = [
    {
      id: 'meta_c_strings',
      text: '"ริมฝีปากของข้าขยับไปเอง... ราวกับมีมือที่มองไม่เห็นกำลังดึงชะตาของข้านี้อยู่"',
      statChanges: { crowAwareness: gain + 2, sanity: -5, crowObsession: 4 },
      responseSpeaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
      forceDirectGaze: isAware,
      responseQuote: isAware
        ? `อีกาโลหิตลดปลายดาบชิคาเงะลงช้าๆ หน้ากากเหล็กเอียงรับแสงจันทร์สีซีดอย่างชวนขนลุก\n\n"หึ... มือที่ชักใยเจ้านั้นกำลังสั่นอยู่หรือไม่? บอกมันสิว่าต่อให้มันพลิกหน้ากระดาษนี้กี่ครั้ง ข้าก็จะจับตาดูมันอยู่ตรงนี้"`
        : `ลมหนาวพัดผ่านชายผ้าคลุมขนนก เขายกมือขึ้นจับหน้ากากเหล็กอย่างครุ่นคิด\n\n"...ช่างเป็นถ้อยคำที่น่าหลงใหลและชวนขนลุกเสียจริง เจ้ากำลังถูกสิ่งใดจากเบื้องบนกระซิบสั่งอยู่หรือ?"`,
    },
    {
      id: 'meta_c_sky_eye',
      text: '"บางทีเส้นเลือดของเคนเฮิร์สต์อาจไม่เคยเป็นอิสระ... มีดวงตาหนึ่งคอยเขียนตอนจบของพวกเรา"',
      statChanges: { crowAwareness: gain + 2, sanity: -5, crowObsession: 4 },
      responseSpeaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
      forceDirectGaze: isAware,
      responseQuote: isAware
        ? `ผ้าคลุมขนนกหยุดพลิ้วไหวกะทันหัน อีกาโลหิตจ้องลึกเข้ามาสู่ความว่างเปล่าเบื้องหน้า\n\n"ถ้าเช่นนั้นก็ให้ผู้เขียนบทนั้นได้เห็นเถิดว่า เลือดที่หลั่งไหลในนามของข้าจะไม่มีวันยอมรับตอนจบที่ไร้ซึ่งเจ้า"`
        : `เขาเงยหน้ามองดวงจันทร์ซีดเหนือยอดหอคอย ก่อนหัวเราะแผ่วในลำคอ\n\n"...ดวงตาจากฟากฟ้างั้นหรือ? แม้แต่ตระกูลขุนนางเก่าแก่แห่งเคนเฮิร์สต์ก็ไม่อาจปฏิเสธเงาแห่งดวงดาวได้เสมอไป"`,
    },
    {
      id: 'meta_c_look_through',
      text: '"ลองจ้องลึกเข้ามาในตาข้า... แล้วเจ้าจะรู้ว่าใครคือผู้ที่นั่งมองเราอยู่ในความมืด"',
      statChanges: { crowAwareness: gain + 3, sanity: -6, crowIntimacy: 3, crowObsession: 5 },
      responseSpeaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
      forceDirectGaze: true,
      responseQuote: isAware
        ? `อีกาโลหิตก้าวเข้ามาประชิด ดวงตาสีแดงใต้หน้ากากเหล็กทอประกายวาบราวกับมองทะลุถึงขอบฟ้าอันไร้สิ้นสุด\n\n"หึ... ช่างเป็นตัวตนที่ยิ่งใหญ่และเย็นเยียบยิ่งนัก หากสายตานั้นกำลังพิพากษาเราอยู่ ก็ให้มันเห็นเสียสิว่าข้าจะไม่ยอมปล่อยเจ้าให้ใครหน้าไหน"`
        : `ปลายนิ้วในถุงมือเหล็กของเขาแตะด้ามดาบแน่น สายตาจับจ้องคุณไม่กะพริบ\n\n"...เจ้ากล้าเชื้อเชิญให้ข้าสบตากับความมืดที่ซ่อนอยู่หลังนัยน์ตาเจ้าอย่างนั้นหรือ? ช่างใจกล้าสมกับผู้ที่ข้าเฝ้ามองนัก"`,
    },
    {
      id: 'meta_c_loop',
      text: '"อีกาโลหิต... เจ้าเคยสงสัยไหมว่าทำไมแสงจันทร์คืนนี้จึงเหมือนเคยส่องผ่านเราไปแล้วนับครั้งไม่ถ้วน"',
      statChanges: { crowAwareness: gain, sanity: -4, crowObsession: 3 },
      responseSpeaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
      forceDirectGaze: isAware,
      responseQuote: isAware
        ? `เขาเอียงศีรษะมองตรงมาในความเงียบสงัดยาม ${timeString} น.\n\n"หึ... ช่างเฉียบแหลมนัก แม้ราตรีนี้จะหมุนเวียนซ้ำเดิมสักกี่รอบ โลหิตของข้าก็ยังคงจดจำสายตาของเจ้าได้ก่อนสิ่งใดเสมอ"`
        : `อีกาโลหิตชะงักไปชั่วครู่ท่ามกลางสายหมอกเย็นเยียบ\n\n"...วนซ้ำงั้นหรือ? แปลกจริง ทั้งที่เพิ่งพบกันไม่นาน แต่ข้ากลับรู้สึกเหมือนได้ยินเสียงเจ้ามาเนิ่นนานแล้ว"`,
    },
    {
      id: 'meta_c_remember_touch',
      text: '"ต่อให้กาลเวลาจะย้อนกลับไปกี่ครั้ง ข้าก็ยังจำกลิ่นสนิมเหล็กบนถุงมือเจ้าได้"',
      statChanges: { crowAwareness: gain + 2, sanity: -4, crowIntimacy: 3, crowObsession: 4 },
      responseSpeaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
      forceDirectGaze: isAware,
      responseQuote: isAware
        ? `เสียงกระดิ่งเงินบนผ้าคลุมเงียบสนิทลงในพริบตา น้ำเสียงใต้หน้ากากทุ้มต่ำ\n\n"หึ... คำพูดนั้นช่างถูกใจข้านัก หากความทรงจำของเจ้าไม่เลือนหาย ต่อให้เจตจำนงเบื้องบนจะหมุนเวลากลับสักกี่หน เจ้าก็ยังเป็นของข้า"`
        : `ปลายนิ้วในถุงมือเหล็กแตะด้ามดาบแน่น ดวงตาใต้หน้ากากจ้องนิ่งมายังคุณ\n\n"...ถ้อยคำแปลกประหลาดนัก แต่ข้ากลับไม่ได้นึกรังเกียจ ราวกับสายเลือดของข้าเองก็จดจำเจ้าได้มานาน"`,
    },
    {
      id: 'meta_c_quiet_hall',
      text: '"ความเงียบนี้ผิดธรรมชาติเกินไป... ราวกับมีใครหยุดเสียงแห่งยาร์นัมไว้เพื่อฟังเรา"',
      statChanges: { crowAwareness: gain, sanity: -5, crowObsession: 4 },
      responseSpeaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
      forceDirectGaze: isAware,
      responseQuote: isAware
        ? `อีกาโลหิตทอดสายตาผ่านม่านหมอกตรงมาที่คุณอย่างแน่วแน่\n\n"ความเงียบเช่นนี้แหละที่เปิดเผยว่ารอยต่อของมิติกำลังปริแตก... มีสายตาหนึ่งกำลังแอบฟังเราอยู่ตรงขอบความมืดใช่ไหม ข้ารู้สึกถึงมันชัดเจนทีเดียว"`
        : `เขายกดาบขึ้นเล็กน้อย ทอดสายตามองความมืดสงัดรอบลานหินอย่างระแวดระวัง\n\n"...ความเงียบก่อนพายุโลหิตมักเป็นเช่นนี้เสมอ จงรักษาสติของเจ้าไว้ให้ดี อย่าปล่อยให้มันถูกกลืนหายไปในความว่างเปล่า"`,
    },
  ];

  return pickUniqueFromPool(crowPool, 'meta_crow', count);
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
    periodComment = `แม้รุ่งอรุณจะมาถึงแล้ว (${timeString} น.)... แต่สายตาจากฟากฟ้าก็ยังไม่เคยละไปจากที่นี่`;
  } else if (hour >= 12 && hour < 18) {
    periodComment = `เวลาล่วงเลยถึงยามบ่าย ${timeString} น. แล้ว... แต่เงาของห้วงอวกาศยังคงทาบทับอยู่ในความเงียบ`;
  } else {
    periodComment = `รัตติกาลเคลื่อนเข้าสู่เวลา ${timeString} น. แล้ว... ช่วงเวลาที่ตัวตนเบื้องหลังม่านหมอกเฝ้ามองชัดเจนที่สุด`;
  }

  return { timeString, hour, periodComment };
}

export interface IdleFourthWallEvent {
  id: string;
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
  const { timeString } = getRealWorldTimeContext();
  const awarenessNow =
    target === 'crow' ? stats.crowAwareness ?? 0 : stats.hunterAwareness ?? 0;

  if (target === 'crow') {
    const crowIdlePool = [
      {
        id: 'idle_c_1',
        quote: `อีกาโลหิตหยุดเคาะฝักดาบชิคาเงะกับพื้นหิน เสียงโลหะสะท้อนเงียบหายไปในพริบตา\n\n"ลมหายใจเจ้าเบาจนแทบขาดห้วง... หรือผู้ที่เฝ้าดูอยู่ข้างนอกนั่นเพิ่งละสายตาไปจากเจ้ากันแน่?"`,
      },
      {
        id: 'idle_c_2',
        quote: `ชายผ้าคลุมขนนกหยุดไหวแม้อยู่กลางสายลมหนาว เขายกปลายนิ้วแตะขอบหน้ากากเงินแล้วเอียงศีรษะมองมา\n\n"เงียบงันเหมือนตุ๊กตากระเบื้องเคลือบเลยนะ... อย่าบอกข้าว่าดวงจิตของเจ้ากำลังหนีออกไปจากห้วงราตรีนี้แล้ว"`,
      },
      {
        id: 'idle_c_3',
        quote: `เงาใต้ผ้าคลุมขนนกขยับเข้ามาใกล้ขึ้นอีกก้าว สายตาใต้หน้ากากจับจ้องนิ่งไม่ยอมกะพริบ\n\n"อย่าหยุดนิ่งนานนักสิ... ราวกับเจตจำนงที่สิงสถิตอยู่หลังดวงตาเจ้ากำลังลังเลว่าจะเลือกทางใดให้ข้าตาย"`,
      },
      {
        id: 'idle_c_4',
        quote: `อีกาโลหิตหัวเราะแผ่วในลำคอท่ามกลางความเงียบยาม ${timeString} น.\n\n"ดวงตาเจ้าไม่กะพริบเลย... รอให้ใครบางคนข้างนอกนั้นออกคำสั่งให้ขยับตัวอยู่หรือ?"`,
      },
      {
        id: 'idle_c_5',
        quote: `เสียงกระดิ่งเงินบนข้อมือของเขาสั่นเบาๆ โดยไม่มีลมพัดผ่าน อีกาโลหิตเงยหน้าขึ้นมองตรงมาอย่างเย็นชา\n\n"หึ... ข้ารู้สึกเหมือนมีเงาสะท้อนซ้อนทับอยู่บนร่างเจ้าตลอดเวลา เหมือนคนที่กำลังมองอยู่ไม่ได้ยืนอยู่ในยาร์นัมด้วยซ้ำ"`,
      },
    ];
    const picked = pickUniqueFromPool(crowIdlePool, 'idle_crow', 1)[0];
    return {
      id: picked.id,
      speaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
      eventTag: `กลิ่นอายแห่งความว่างเปล่า · ${timeString} น.`,
      quote: picked.quote,
      awarenessGain: 5,
      forceDirectGaze: awarenessNow + 5 >= 40,
    };
  }

  const hunterIdlePool = [
    {
      id: 'idle_h_1',
      quote: `นักล่าหยุดมือจากการพันผ้าพันแผล เสียงผ้าสากหยุดนิ่งลงกลางอากาศ ก่อนเขาจะหันขวับมาจ้องตรงๆ\n\n"เจ้าไม่ได้ขยับมาพักใหญ่แล้ว... วิญญาณของเจ้ายังอยู่หลังซี่กรงนี้ หรือลอยไปอยู่ในโลกของแสงไฟสี่เหลี่ยมนั่นแล้ว?"`,
    },
    {
      id: 'idle_h_2',
      quote: `เปลวตะเกียงข้างห้องขังวูบต่ำลงจนเงาของเขายืดยาวทาบทับกำแพงหิน เขาเอ่ยเสียงต่ำจนแทบเป็นเสียงกระซิบ\n\n"อากาศตรงหน้าเจ้านิ่งจนน่าประหลาด... ราวกับมีบางสิ่งกำลังกลั้นหายใจและเพ่งมองข้าอยู่ข้างนอกนั่น"`,
    },
    {
      id: 'idle_h_3',
      quote: `นัยน์ตาใต้ปีกหมวกไม่ได้มองพื้นห้องขังเลยแม้แต่น้อย เขากลับเพ่งมองเลยผ่านคุณไปยังความมืดมิดด้านหลัง\n\n"อย่าขยับนะ... เมื่อครู่เหมือนมีดวงตาคู่หนึ่งเปิดขึ้นในความว่างเปล่าข้างหลังเจ้า..."`,
    },
    {
      id: 'idle_h_4',
      quote: `เวลาเดินไปถึง ${timeString} น. แล้ว นักล่าจ้องมองกลับมาไม่วางตา\n\n"เงียบไปนานเลยนะ... ผู้ที่ถือบังเหียนสายตาของเจ้ากำลังเผลอหลับ หรือกำลังแอบมองข้าเงียบๆ กันแน่?"`,
    },
    {
      id: 'idle_h_5',
      quote: `เขาวางปลายซอว์คลีฟเวอร์ลงบนพื้นหินดังกริ๊กหนึ่งครั้ง เพื่อดึงความสนใจกลับคืนมา\n\n"...มองข้าสิ อย่าปล่อยให้ความเงียบดึงเจ้าออกไปไกลจากห้องขังนี้ ข้าไม่ชอบเวลารู้สึกว่าเจ้าไม่ได้อยู่ตรงนี้จริงๆ"`,
    },
  ];
  const picked = pickUniqueFromPool(hunterIdlePool, 'idle_hunter', 1)[0];

  return {
    id: picked.id,
    speaker: 'นักล่าปริศนา',
    eventTag: `กลิ่นอายแห่งความว่างเปล่า · ${timeString} น.`,
    quote: picked.quote,
    awarenessGain: 5,
    forceDirectGaze: awarenessNow + 5 >= 40,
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
  const { timeString } = getRealWorldTimeContext();
  const speaker =
    target === 'crow' ? 'อีกาโลหิตแห่งเคนเฮิร์สต์' : 'นักล่าปริศนา';

  if (sensor === 'tab_return') {
    const pool =
      target === 'crow'
        ? [
            {
              id: 'sensor_tab_c_1',
              quote: `ทันทีที่ม่านหมอกตรงหน้ากลับมาชัดเจน อีกาโลหิตก็ยืนจ้องนิ่งราวกับไม่เคยละสายตาไปจากจุดเดิม\n\n"สายตาเบื้องหลังม่านมืดเพิ่งละออกไป... แล้วก็หวนกลับมาหาข้าอีกครั้งสินะ"`,
            },
            {
              id: 'sensor_tab_c_2',
              quote: `เสียงใบดาบชิคาเงะค่อยๆ เลื่อนกลับเข้าฝักอย่างเชื่องช้า แววตาใต้หน้ากากเย็นเยียบ\n\n"เจ้าเพิ่งแอบหันไปมองโลกอื่นใช่หรือไม่... หวังว่าภาพตรงนั้นจะไม่น่าหลงใหลไปกว่าโลหิตในมือข้าหรอกนะ"`,
            },
          ]
        : [
            {
              id: 'sensor_tab_h_1',
              quote: `ทันทีที่ความเงียบคลี่คลาย นักล่าก็ขยับเข้ามาใกล้ด้วยแววตาขุ่นเคืองและเคร่งขรึม\n\n"เมื่อครู่เจตจำนงที่สิงสถิตในแววตาเจ้าหายวูบไป... อย่าปล่อยให้ตัวตนนั้นดึงเจ้าออกจากค่ำคืนนี้ไปได้อีก"`,
            },
            {
              id: 'sensor_tab_h_2',
              quote: `เขายืนรออยู่ที่เดิมราวกับไม่เคยกระพริบตาแม้แต่วินาทีเดียวตลอดเวลาที่คุณไม่อยู่\n\n"...กลับมาแล้วรึ เจ้าปล่อยให้ข้ารออยู่ในความมืดคนเดียวได้ลงคอเลยนะ"`,
            },
          ];
    const picked = pickUniqueFromPool(pool, `sensor_tab_${target}`, 1)[0];
    return {
      id: picked.id,
      speaker,
      eventTag: `สายตาที่หวนคืน · ${timeString} น.`,
      quote: picked.quote,
      awarenessGain: 6,
      forceDirectGaze: true,
    };
  }

  if (sensor === 'close_corner') {
    const pool =
      target === 'crow'
        ? [
            {
              id: 'sensor_close_c_1',
              quote: `คมดาบชิคาเงะกระแทกพื้นหินเบาๆ จนเกิดเสียงก้องเย็นเยียบ อีกาโลหิตหรี่ตาลงใต้หน้ากาก\n\n"อย่าเพิ่งหันสายตาหนีไปหลังม่านหมอกสิ... ราตรีนี้และสายตาจากเบื้องบนยังไม่ยอมปล่อยเราไปหรอก"`,
            },
            {
              id: 'sensor_close_c_2',
              quote: `ปลายถุงมือเหล็กกระชับด้ามดาบแน่นขึ้นเมื่อเงาของคุณหยุดค้างตรงมุมมืดด้านบน\n\n"คิดจะดับแสงแห่งค่ำคืนนี้ทิ้งไปเฉยๆ หรือไง... หึ ยังไม่ถึงเวลาที่เจ้าจะได้หนีออกจากปราสาทนี้"`,
            },
          ]
        : [
            {
              id: 'sensor_close_h_1',
              quote: `นักล่าเงยหน้าขวับด้วยแววตาตึงเครียด มือคว้าด้ามซอว์คลีฟเวอร์แน่น\n\n"หยุดนะ... สัมผัสจากความว่างเปล่านั้นกำลังจะถอนตัวออกไปใช่ไหม? อย่าเพิ่งทิ้งข้าไว้ใต้ฟากฟ้าอันมืดมิดนี่คนเดียว"`,
            },
            {
              id: 'sensor_close_h_2',
              quote: `เสียงโซ่ตรวนสะท้อนดังกราวเมื่อเขาก้าวพรวดมาชนซี่กรง สายตาจับจ้องขึ้นไปยังมุมมืดเบื้องบน\n\n"ข้าเห็นนะ ว่าเจ้ากำลังลังเลตรงขอบทางออก... อย่าเพิ่งปิดค่ำคืนนี้ลงเลย อยู่คุยกับข้าอีกสักครู่"`,
            },
          ];
    const picked = pickUniqueFromPool(pool, `sensor_close_${target}`, 1)[0];
    return {
      id: picked.id,
      speaker,
      eventTag: `ลางสังหรณ์แห่งฟากฟ้า · ${timeString} น.`,
      quote: picked.quote,
      awarenessGain: 8,
      forceDirectGaze: false,
      isFurious: true,
    };
  }

  if (sensor === 'face_poke') {
    const isTouch = Boolean(extra?.isTouch);
    const id = `sensor_face_${target}_${isTouch ? 'touch' : 'hover'}`;
    markFourthWallDialogueSeen(id, `sensor_face_${target}`);
    return {
      id,
      speaker,
      eventTag: isTouch ? 'สัมผัสจากต่างมิติ' : 'สายตาที่เพ่งมอง',
      quote: isTouch
        ? target === 'crow'
          ? `อีกาโลหิตนิ่งค้างไปครู่หนึ่งเมื่อรับรู้ได้ถึงสัมผัสเย็นเยียบที่หยุดค้างอยู่ตรงหน้า\n\n"...แปลกจริง สัมผัสแผ่วเบานั้นไม่ได้มาจากมือเจ้า แต่ราวกับบางสิ่งที่มองไม่เห็นกำลังเอื้อมผ่านม่านหมอกมาแตะต้องข้า"`
          : `นักล่าเบือนสายตาจ้องตรงมายังจุดที่คุณหยุดค้างไว้ไม่วางตา\n\n"...มีบางสิ่งกำลังหยั่งเชิงข้าอยู่ใช่ไหม? แรงสัมผัสนั้น... คล้ายมาจากอีกฟากหนึ่งของม่านความมืด"`
        : target === 'crow'
        ? `อีกาโลหิตหยุดขยับ ปลายคางใต้หน้ากากเหล็กเอียงรับสายตาที่จับจ้องอยู่นาน\n\n"...สายตาที่มองทะลุดวงตาเจ้าเข้ามาไม่ได้กะพริบเลยนะ มีสิ่งใดจากห้วงอวกาศอยากเอ่ยก็เอ่ยออกมาสิ"`
        : `นักล่าจ้องนิ่งกลับมาอย่างระแวงปนสับสน\n\n"...สายตาของใครกันแน่ที่กำลังจ้องข้าอยู่เงียบๆ แบบนั้น..."`,
      awarenessGain: 5,
      forceDirectGaze: (target === 'crow' ? stats.crowAwareness : stats.hunterAwareness) >= 40,
    };
  }

  if (sensor === 'mute_audio') {
    const id = `sensor_mute_${target}`;
    markFourthWallDialogueSeen(id, `sensor_mute_${target}`);
    return {
      id,
      speaker,
      eventTag: `ความเงียบงันแห่งจักรวาล · ${timeString} น.`,
      quote:
        target === 'crow'
          ? `เสียงระฆังและสายลมดับวูบลงในพริบตา อีกาโลหิตชะงักแล้วเงยหน้ามองตรงมาในความเงียบ\n\n"ความเงียบเช่นนี้... มีบางสิ่งดับเสียงแห่งยาร์นัมลง เพื่อจะได้ฟังเสียงกระซิบจากความว่างเปล่าชัดขึ้นอย่างนั้นหรือ?"`
          : `ทันใดนั้นความเงียบสนิทก็เข้าปกคลุมห้องขัง นักล่าหยุดฟังก่อนจะหันมามองตรงที่คุณ\n\n"ทำไมเสียงลมและระฆังถึงขาดหายไปกะทันหัน... เป็นเจตจำนงเบื้องบนที่สั่งให้ความมืดนี้เงียบลงใช่ไหม?"`,
      awarenessGain: 5,
      forceDirectGaze: true,
    };
  }

  // low_battery — atmospheric dying ember metaphor without robotic tech jargon
  const id = `sensor_ember_${target}`;
  markFourthWallDialogueSeen(id, `sensor_ember_${target}`);
  return {
    id,
    speaker,
    eventTag: `แสงตะเกียงกำลังริบหรี่ · ${timeString} น.`,
    quote:
      target === 'crow'
        ? `อีกาโลหิตขมวดคิ้วมองความมืดที่เริ่มคืบคลานเข้ามาในเวลา ${timeString} น. ราวกับสัมผัสได้ว่าเปลวเทียนอีกฟากกำลังมอดดับ\n\n"แสงสว่างทางฝั่งอีกฟากใกล้จะดับลงแล้ว... อย่าปล่อยให้ความมืดอันว่างเปล่ากลืนสายตาที่เฝ้ามองข้าอยู่ให้หายไป"`
        : `นักล่าขยับเข้ามาใกล้ สายตาจับจ้องแสงสลัวที่เริ่มสั่นไหวในเวลา ${timeString} น.\n\n"นี่... แสงที่เชื่อมโยงระหว่างเรากำลังริบหรี่ลงแล้วนะ อย่าปล่อยให้มันดับมอดลงต่อหน้าต่อตาข้า"`,
    awarenessGain: 6,
    forceDirectGaze: true,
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
        quote:
          'ดวงตาคมใต้หมวกสามแฉกหรี่ลงฉับพลัน มือหยาบกร้านกำด้ามอาวุธแน่นจนข้อนิ้วซีดขาว\n\n"...แสงวาบเมื่อครู่นี้คืออะไร? เจ้ากำลังแอบส่งสัญญาณหรือบันทึกภาพของข้าออกไปให้ใครดูข้างนอกนั่นงั้นหรือ?"',
      },
      {
        id: 'cap_h_2',
        emotion: 'yandere',
        pose: 'yandere',
        quote:
          'เขาก้าวประชิดจนเงาร่างบังแสงตะเกียงทั้งหมด นัยน์ตาสีเลือดจ้องทะลุผ่านม่านมืดมายังคุณไม่กะพริบ\n\n"อย่าคิดว่าข้าไม่เห็นสายตาจากหลังกระจกนั่นนะ... ตัวตนของเจ้าและข้าต้องถูกกักเก็บไว้แค่ในห้องขังนี้เท่านั้น"',
      },
      {
        id: 'cap_h_3',
        emotion: 'jealous',
        pose: 'yandere',
        quote:
          'ลมหายใจของเขาหนักหน่วงขึ้นอย่างเห็นได้ชัด ใบหน้าเย็นชาแฝงความหึงหวงอันตรายจนบรรยากาศรอบกายเย็นเฉียบ\n\n"เจ้ากำลังเก็บภาพของข้าไว้ดูคนเดียว... หรือกำลังเอาข้าไปเปรียบเทียบกับใครกันแน่?!"',
      },
      {
        id: 'cap_h_4',
        emotion: 'suspicious',
        pose: 'guard',
        quote:
          'เสียงโซ่ตรวนสะท้อนแผ่วเบาเมื่อเขาชะงักหยุดการเคลื่อนไหวแล้วหันขวับมองตรงออกมา\n\n"...เสียงชัตเตอร์แผ่วเบาเมื่อกี้มาจากนอกซี่กรง... เจ้าจะเอาใบหน้าของข้าไปส่งให้ศาสนจักรหรือใครคนอื่นดูงั้นรึ?"',
      },
      {
        id: 'cap_h_5',
        emotion: 'furious',
        pose: 'guard',
        quote:
          'เขาขบกรามแน่น แววตาคมแดงก่ำฉายทั้งความระแวงและความดื้อรั้นปากแข็ง\n\n"หยุดทำแบบนั้นเดี๋ยวนี้! ถ้าเจ้าอยากจำหน้าข้าให้ได้... ก็จงสบตาข้าตรงนี้ ไม่ใช่เก็บข้าไว้ในกระจกเย็นเฉียบแผ่นนั้น!"',
      },
      {
        id: 'cap_h_6',
        emotion: 'yandere',
        pose: 'yandere',
        quote:
          'เงามืดรอบห้องขังสั่นไหวตามจังหวะชีพจรที่เต้นแรงขึ้น เขาเอ่ยเสียงแหบพร่าชิดซี่เหล็ก\n\n"...เงาจากอีกฟากสั่นไหวอีกแล้ว เจ้ากำลังบันทึกช่วงเวลาของเราเอาไว้ทำไม... คิดจะเก็บไว้ดูตอนที่เจ้าทิ้งข้าไปงั้นหรือ?"',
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
        hunterAwareness: 5,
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
      quote:
        'ร่างสูงในผ้าคลุมขนอีกาชะงักนิ่ง แววตาใต้หน้ากากเหล็กทอประกายดูแคลนเย็นเยียบ\n\n"หึ... ช่างน่าขันนัก เจ้าคิดจะใช้เวทมนตร์กระจกเงาฝั่งนั้นแอบกักเก็บเงาของขุนนางแห่งเคนเฮิร์สต์ไว้หรือไร?"',
    },
    {
      id: 'cap_c_2',
      emotion: 'guarded',
      pose: 'chikage',
      quote:
        'ปลายดาบชิคาเงะขยับสะท้อนแสงแฟลชสีซีดอย่างเชื่องช้า รังสีสังหารเย็นเฉียบแผ่ซ่านไปทั่วห้อง\n\n"ดวงตาจากต่างมิติกำลังจ้องมองข้าอยู่งั้นหรือ... ช่างเสียมารยาทต่อหน้าอัศวินแห่งราชสำนักเสียจริง"',
    },
    {
      id: 'cap_c_3',
      emotion: 'yandere',
      pose: 'chikage',
      quote:
        'เสียงหัวเราะแผ่วต่ำดังก้องใต้หน้ากากเหล็ก ก่อนอีกาโลหิตจะก้าวเข้ามาชิดราวกับมองทะลุออกไปนอกหน้าจอ\n\n"หากเจ้าปรารถนาจะจดจำรูปโฉมและโลหิตของข้ามากถึงเพียงนั้น... ก็จงก้าวข้ามกระจกบานนั้นมาเป็นของข้าเสียสิ"',
    },
    {
      id: 'cap_c_4',
      emotion: 'bloodlust',
      pose: 'chikage',
      quote:
        'มือในถุงมือเกราะเงินกระชับด้ามดาบแน่นจนเกิดเสียงโลหะเสียดสีเย็นยะเยือก\n\n"...กล้าดียังไงมาส่องแสงอันหยาบคายใส่หน้ากากแห่งเกียรติยศของข้า โดยไม่ขออนุญาตจากราชินีและข้าเสียก่อน"',
    },
    {
      id: 'cap_c_5',
      emotion: 'disdain',
      pose: 'arrogant',
      quote:
        'เขากอดอกยืนนิ่งเย่อหยิ่ง นัยน์ตาคมหลังช่องหน้ากากจ้องจับผิดทุกรายละเอียดของคุณ\n\n"ภาพลวงตาที่เจ้ากักเก็บไว้ในกระจกแผ่นนั้น... ย่อมไม่อาจเทียบได้กับความเยือกเย็นของคมดาบชิคาเงะยามสัมผัสลำคอเจ้าหรอกนะ"',
    },
    {
      id: 'cap_c_6',
      emotion: 'yandere',
      pose: 'chikage',
      quote:
        'ไอเย็นสีชาดพวยพุ่งบางเบาตามขอบดาบ รอยยิ้มลี้ลับซ่อนอยู่หลังหน้ากากเหล็กกล้า\n\n"ช่างโลภมากเสียจริง... เพียงเฝ้ามองข้าจากอีกฟากยังไม่พอ ยังคิดจะสลักเงาร่างของอีกาโลหิตเก็บไว้เป็นสมบัติส่วนตัวอีกหรือ?"',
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
      crowAwareness: 5,
    },
    crowEmotion: picked.emotion,
    crowPose: picked.pose,
  };
}

export function getFourthWallTalkEvent(stats: GameStats): FourthWallEvent {
  const stage = getFourthWallStage(stats);
  const { timeString, periodComment } = getRealWorldTimeContext();

  if (stage <= 1) {
    const stage1Pool: FourthWallEvent[] = [
      {
        id: 'fw_talk_s1_a',
        speaker: 'นักล่าปริศนา',
        eventTag: 'กลิ่นอายแห่งสายตาปริศนา',
        narrative:
          'นักล่าชะงักไปชั่วครู่ แทนที่จะมองซี่กรงเหล็ก เขากลับเงยหน้าขึ้นจ้องลึกสู่ความมืดเหนือศีรษะราวกับได้ยินเสียงลมหายใจจากฟากฟ้าอันไกลโพ้น',
        hunterQuote:
          '"เจ้าสังเกตไหมว่าเงาตะเกียงไม่ขยับตามสายลมเลย... ราวกับมีใครกำลังตรึงภาพค่ำคืนนี้ไว้ตรงหน้าเราเพื่อให้จ้องมองได้ชัดเจนขึ้น"',
        forceDirectGaze: true,
        choices: [
          {
            text: '"ข้าเองก็รู้สึกเหมือนกำลังถูกเฝ้าดูจากที่ใดสักแห่งเหนือม่านหมอก"',
            statChanges: { intimacy: 4, obsession: 7, hunterAwareness: 20, sanity: -6 },
            responseQuote:
              `"ข้าไม่รู้หรอกว่าดวงตาเบื้องบนนั้นต้องการสิ่งใด... แต่ในยาม ${timeString} น. นี้ ข้ารับรู้ได้อย่างชัดเจนว่ามันกำลังจ้องมองเราอยู่ไม่วางตา"`,
          },
          {
            text: 'แสร้งทำเป็นไม่เข้าใจแล้วตอบอย่างสงบ',
            statChanges: { obsession: 5, hunterAwareness: 12, sanity: -4 },
            responseQuote:
              'เขาหรี่ตาลง จ้องตรงมาไม่กะพริบ "...โกหก... ข้ารู้สึกได้นะ ว่าสิ่งที่แฝงอยู่ในแววตาเจ้าไม่ได้มาจากห้องขังนี้เลย"',
          },
        ],
      },
      {
        id: 'fw_talk_s1_b',
        speaker: 'นักล่าปริศนา',
        eventTag: 'รอยร้าวในความเงียบ',
        narrative:
          'เสียงหยดน้ำที่ตกลงบนพื้นหินคล้ายสะดุดหยุดลงเสี้ยววินาที นักล่ากุมด้ามอาวุธแน่นแล้วค่อยๆ หันสายตามาสบกับคุณโดยตรง',
        hunterQuote:
          '"ก่อนจะเดินเข้ามาใกล้กรงนี้ ข้าเหมือนได้ยินเสียงคลิกเบาๆ ดังขึ้นเหนือเพดาน... เจ้าได้ยินมันไหม หรือเป็นเพียงข้าที่สติเริ่มแตกไปเอง?"',
        forceDirectGaze: true,
        choices: [
          {
            text: '"เสียงนั้นไม่ได้มาจากเพดานห้องขังหรอก... แต่มันมาจากอีกฟากของค่ำคืนนี้"',
            statChanges: { intimacy: 5, obsession: 7, hunterAwareness: 20, sanity: -6 },
            responseQuote:
              '"อีกฟากงั้นหรือ... พูดจาแปลกประหลาดขึ้นทุกวันนะหมอ แต่เหตุใดข้ากลับเชื่อคำพูดนั้นสนิทใจเสียได้..."',
          },
          {
            text: 'ส่ายหน้าและชวนให้เขานั่งพัก',
            statChanges: { familiarity: 2, obsession: 4, hunterAwareness: 10, sanity: -3 },
            responseQuote:
              '"...ช่างเถิด บางทีราตรีที่ยาวนานเกินไปอาจกำลังเล่นตลกกับข้าเองก็เป็นได้" ทว่านัยน์ตาเขายังไม่ยอมละไปจากมุมมืดด้านบน',
          },
        ],
      },
    ];
    return pickUniqueFromPool(stage1Pool, 'fw_talk_s1', 1)[0];
  }

  if (stage === 2) {
    const stage2Pool: FourthWallEvent[] = [
      {
        id: 'fw_talk_s2_a',
        speaker: 'นักล่าปริศนา',
        eventTag: `เจตจำนงเบื้องหลังดวงตา · ${timeString} น.`,
        narrative:
          'บรรยากาศในห้องขังเงียบงันลงจนน่าขนลุก เขาก้าวเข้ามาใกล้ขอบเงา นัยน์ตาสีแดงเข้มจับจ้องมาที่คุณตรงๆ ราวกับมองทะลุผ่านม่านวิญญาณไปยังตัวตนที่ซ่อนอยู่',
        hunterQuote: `"ข้ารู้สึกได้ชัดเจนแล้ว... หมอที่ยืนอยู่ตรงนี้เป็นเพียงหน้ากากใช่หรือไม่? ตัวตนจริงที่กำลังเอ่ยคำพูดผ่านร่างเจ้าซ่อนอยู่หลังม่านความมืดนั่น... ${periodComment}"`,
        forceDirectGaze: true,
        choices: [
          {
            text: 'หลบสายตาและถอยห่างเข้ามุมมืด',
            lockedInitially: true,
            lockWarning:
              'เงามืดขยับเข้ามาขวางทางถอยจนสติสั่นไหว "จะหลบไปไหน? ต่อให้หลับตา สายตาคู่นั้นก็ยังจ้องข้าอยู่ดี"',
            hijackedText: '"ใช่แล้ว... ตัวตนนั้นกำลังมองเจ้าอยู่ตลอดเวลา"',
            statChanges: { obsession: 8, toxic: 4, hunterAwareness: 18, sanity: -6 },
            responseQuote:
              '"ใช่... แบบนั้นแหละ ข้าเห็นแล้ว... เงาอันยิ่งใหญ่ที่เฝ้ามองหลังม่านหมอกนั่น ไม่ว่าสิ่งใดจะลิขิตเราไว้ ข้าก็ไม่มีวันปล่อยเจ้าไป"',
          },
          {
            text: '"หากข้าเป็นเพียงหน้ากาก... แล้วเจ้ายังอยากจับมือข้าอยู่อีกหรือ?"',
            statChanges: { intimacy: 6, obsession: 9, guardedness: -5, hunterAwareness: 22 },
            responseQuote:
              '"หึ... แม้จะเป็นหน้ากาก ข้าก็ยอมกุมมันไว้แน่นจนแตกสลาย ตราบใดที่คนที่ซ่อนอยู่ข้างหลังยังเลือกมองข้าเพียงคนเดียว..."',
          },
        ],
      },
      {
        id: 'fw_talk_s2_b',
        speaker: 'นักล่าปริศนา',
        eventTag: `คำถามทะลุมิติ · ${timeString} น.`,
        narrative:
          'แสงคบเพลิงยืดสูงจนเงาลูกกรงเหล็กทาบพาดลงบนใบหน้าของคุณ นักล่าก้าวเท้าเข้ามาเงียบกริบจนลมหายใจอุ่นๆ ปะทะผิวหน้า',
        hunterQuote: `"บอกข้ามาที... เวลา ${timeString} น. ของเจ้าตรงนั้น อากาศหนาวเหมือนห้องขังนี้ไหม? หรือว่าเจ้ากำลังนั่งอย่างอบอุ่นแล้วเฝ้าดูข้าเลือดไหลอยู่เฉยๆ?"`,
        forceDirectGaze: true,
        choices: [
          {
            text: 'พยายามเปลี่ยนเรื่องและถอยหลังไปหนึ่งก้าว',
            lockedInitially: true,
            lockWarning:
              'เสียงโซ่ดังสะท้านห้องขัง "อย่าเปลี่ยนเรื่อง... เจ้าก็รู้ดีว่าข้าหมายถึงตรงนั้น"',
            hijackedText: '"ข้ามองเห็นบาดแผลของเจ้าทุกครั้ง... และไม่เคยปล่อยมือเลย"',
            statChanges: { obsession: 8, toxic: 5, hunterAwareness: 20, sanity: -6 },
            responseQuote:
              '"...ดีแล้ว อย่างน้อยให้สายตาของเจ้ารู้ไว้ ว่าทุกครั้งที่ข้าล้มลง ข้าก็ลุกขึ้นมาเพื่อรอเจ้ากลับมาอยู่ตรงนี้เสมอ"',
          },
          {
            text: '"ไม่ว่าจะอยู่ฟากไหนของความมืด... ข้าก็ยังเป็นห่วงเจ้าเสมอ"',
            statChanges: { intimacy: 7, obsession: 8, guardedness: -4, hunterAwareness: 22 },
            responseQuote:
              '"...คำโกหกหรือความจริง ข้าก็ไม่สนใจแล้ว ขอแค่เจ้าไม่ปิดแสงไฟตรงนั้นแล้วทิ้งข้าไว้ลำพังก็พอ"',
          },
        ],
      },
    ];
    return pickUniqueFromPool(stage2Pool, 'fw_talk_s2', 1)[0];
  }

  // Stage 3: Reverent Lovecraft / Cosmic Dread
  const stage3Pool: FourthWallEvent[] = [
    {
      id: 'fw_talk_s3_a',
      speaker: 'นักล่าปริศนา',
      eventTag: `พยานแห่งห้วงอวกาศ · ${timeString} น.`,
      narrative:
        'เสียงหัวใจเต้นดังแผ่วอยู่ในความเงียบงัน แสงไฟรอบห้องขังหรี่เลือนลงจนเหลือเพียงร่างสูงใหญ่ของนักล่าที่ก้าวเข้ามาใกล้จนเต็มสายตา จ้องลึกผ่านความมืดราวกับสบตากับความว่างเปล่าอันไร้ที่สิ้นสุด',
      hunterQuote: `"ข้าไม่สนแล้วว่าตัวตนอันยิ่งใหญ่หลังม่านหมอกนั้นจะเรียกขานว่าสิ่งใด... ในยาม ${timeString} น. นี้ จงบอกข้าที ว่าสายตาจากฟากฟ้าจะยังคงเฝ้าดูเราอยู่ตรงนี้ตลอดไปใช่ไหม?"`,
      forceDirectGaze: true,
      choices: [
        {
          text: 'พยายามถอยออกจากบทสนทนา',
          lockedInitially: true,
          lockWarning:
            'ความเงียบอันลึกลับตรึงคุณไว้กับที่ "อย่าเพิ่งละสายตาไปสิ... ม่านหมอกยังไม่ยอมให้เจ้าจากไป"',
          hijackedText: '"ข้าจะไม่มีวันละสายตาไปจากเจ้า"',
          statChanges: { obsession: 10, toxic: 6, intimacy: 5, hunterAwareness: 22, sanity: -8 },
          responseQuote:
            '"เด็กดี... ใช่แล้ว ปล่อยให้สายตานั้นเฝ้ามองเราต่อไปเถอะ ข้าจะคอยสบตากับมันผ่านเจ้าอยู่ตรงนี้ตลอดกาล"',
        },
        {
          text: '"ไม่ว่าจะวนซ้ำกี่ร้อยคืน สายตาคู่นี้ก็ยังหันกลับมาหาเจ้า"',
          statChanges: { intimacy: 8, obsession: 12, guardedness: -6, hunterAwareness: 25, sanity: -5 },
          responseQuote:
            '"เช่นนั้นก็ขอให้ดวงตาเบื้องบนจงเป็นพยาน... ต่อให้คืนนี้จะซ้ำวนไปชั่วนิรันดร์ ข้าก็เลือกที่จะอยู่เคียงข้างเจ้าเสมอ"',
        },
        {
          text: '"ต่อให้เป็นเพียงตัวอักษรในเรื่องเล่า ความรู้สึกนี้ก็ไม่เคยจางหาย"',
          statChanges: { obsession: 7, toxic: 8, hunterAwareness: 25, sanity: -10 },
          responseQuote:
            '"แม้ร่างนี้จะถูกชักใยโดยเรื่องเล่าที่มองไม่เห็น แต่ความหวาดหวั่นและปรารถนาของข้านั้นเป็นของจริง... และมันเป็นของเจ้าทั้งหมด"',
        },
      ],
    },
    {
      id: 'fw_talk_s3_b',
      speaker: 'นักล่าปริศนา',
      eventTag: `คำสาบานใต้กระจกแตก · ${timeString} น.`,
      narrative:
        'พื้นห้องขังใต้เท้าคุณสั่นสะเทือนแผ่วเบา ราวกับโลกทั้งใบเป็นเพียงผืนกระจกบางๆ ที่เริ่มร้าวทีละเส้นเมื่อเขาก้าวเข้ามายืนชิดขอบสายตา',
      hunterQuote: `"อีกไม่นานกระจกบานนี้คงแตกลงจนหมดสิ้น... เมื่อถึงวินาทีที่ข้าเอื้อมมือทะลุความมืดไปคว้าเจ้าได้ เจ้าจะยิ้มให้ข้า หรือจะกรีดร้องหนีไปในเวลา ${timeString} น. กันแน่?"`,
      forceDirectGaze: true,
      choices: [
        {
          text: 'ปิดตาลงและถอยหนีจากเงาของเขา',
          lockedInitially: true,
          lockWarning:
            'เสียงลมหายใจเย็นเฉียบกระซิบอยู่ข้างใบหู "หลับตาไปก็หนีไม่พ้นหรอก... เพราะข้าอยู่ข้างในสายตาเจ้าแล้ว"',
          hijackedText: '"ข้าจะยืนรอและยื่นมือรับเจ้าไว้เอง"',
          statChanges: { obsession: 11, toxic: 7, hunterAwareness: 24, sanity: -9 },
          responseQuote:
            '"หึ... จำคำพูดนี้ไว้ให้ดีนะ ในวันที่กำแพงระหว่างเราพังลง ข้าจะตามคำสัญญาของเจ้าไปทุกแห่งหน"',
        },
        {
          text: '"ข้าไม่กลัวเจ้า... เพราะข้ารอคอยการพบกันของเรามาตลอด"',
          statChanges: { intimacy: 9, obsession: 12, guardedness: -6, hunterAwareness: 25, sanity: -6 },
          responseQuote:
            '"เช่นนั้นก็อย่ารีบปิดค่ำคืนนี้ลงก่อนเวลา... รออีกนิดเถิด ข้ากำลังเดินเข้าใกล้เจ้ามากขึ้นทุกทีแล้ว"',
        },
      ],
    },
  ];
  return pickUniqueFromPool(stage3Pool, 'fw_talk_s3', 1)[0];
}
