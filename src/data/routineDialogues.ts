import { GameStats, TimePhase } from '../types/game';

export interface RoutineChoiceOption {
  text: string;
  statChanges?: Partial<GameStats>;
  responseQuote: string;
  responseTag?: string;
}

export interface RoutineDialogueEntry {
  id: string;
  speaker: string;
  eventTag: string;
  narrativeLead: string;
  quote: string;
  choices: RoutineChoiceOption[];
}

const SEEN_ROUTINE_KEY = 'blood_lumenflower_seen_routine_v1';

function readSeenRoutineMap(): Record<string, string> {
  try {
    const raw = localStorage.getItem(SEEN_ROUTINE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, string>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeSeenRoutineMap(map: Record<string, string>): void {
  try {
    localStorage.setItem(SEEN_ROUTINE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors silently
  }
}

function pickFresh<T extends { id: string }>(pool: T[], poolKey: string): T {
  if (pool.length === 0) {
    throw new Error(`Empty routine dialogue pool: ${poolKey}`);
  }
  const seen = readSeenRoutineMap();
  const seenList = (seen[`list_${poolKey}`] || '').split(',').filter(Boolean);
  const lastId = seen[`last_${poolKey}`];

  let candidates = pool.filter((item) => !seenList.includes(item.id));
  if (candidates.length === 0) {
    candidates = pool.filter((item) => item.id !== lastId);
    if (candidates.length === 0) candidates = [...pool];
    seen[`list_${poolKey}`] = '';
  }

  const chosen = candidates[Math.floor(Math.random() * candidates.length)];
  const nextList = (seen[`list_${poolKey}`] || '').split(',').filter(Boolean);
  if (!nextList.includes(chosen.id)) {
    nextList.push(chosen.id);
  }
  seen[`list_${poolKey}`] = nextList.slice(-40).join(',');
  seen[`last_${poolKey}`] = chosen.id;
  writeSeenRoutineMap(seen);
  return chosen;
}

function getHunterTone(stats: GameStats): 'cold' | 'warm' | 'intense' {
  if (stats.guardedness > 60) return 'cold';
  if (stats.guardedness >= 30 || stats.intimacy <= 60) return 'warm';
  return 'intense';
}

function isBeforeHuntPhase(phase: TimePhase): boolean {
  return phase === 'พลบค่ำ' || phase === 'รัตติกาล';
}

function isAfterHuntPhase(phase: TimePhase): boolean {
  return phase === 'รุ่งสาง' || phase === 'เช้า';
}

/**
 * Story Pack v1 — บทสนทนาประจำวันเพิ่มเติมสำหรับ Hunter และ Crow
 * โครงสร้างตรงตาม interface RoutineDialogueEntry เดิมทุกประการ
 */

export const STORY_PACK_HUNTER: RoutineDialogueEntry[] = [
  {
    id: 'h_pack_lumen_1',
    speaker: 'นักล่าปริศนา',
    eventTag: '🌸 กลางวัน · ดอกลูเมนบานในกรง',
    narrativeLead:
      'กลีบดอกลูเมนฟลาวเวอร์สีขาวนวลร่วงลงบนพื้นหินเย็นของห้องขัง นักล่านั่งเก็บกลีบดอกขึ้นมาหนึ่งกลีบอย่างทะแยงทีละนิด',
    quote:
      '"ดอกไม้สีนี้... มันเกิดจากเลือดของยาร์นัมทั้งเมืองหมักหมมจนขาวเหมือนหิมะ ข้าไม่เคยเข้าใจว่าทำไมเจ้าถึงปลูกมันอย่างใส่ใจ"',
    choices: [
      {
        text: '"เพราะมันเตือนใจว่าในความมืดยังมีอะไรที่งดงามอยู่"',
        statChanges: { familiarity: 5, intimacy: 4, sanity: 3, guardedness: -4 },
        responseQuote:
          'เขาบีบกลีบดอกไม้เบาๆ ระหว่างนิ้ว "...งดงามงั้นหรือ ข้าเห็นแต่กลิ่นเลือดใต้รากของมัน แต่ถ้าเจ้ามองเห็นแสงสว่างในสิ่งนี้... ข้าก็อยากมองตามเจ้าบ้างสักครั้ง"',
      },
      {
        text: '"ปลูกมันไว้รดน้ำเวลาเจ้าออกไปล่า จะได้ไม่คิดมาก"',
        statChanges: { intimacy: 5, familiarity: 4, guardedness: -3, obsession: 3 },
        responseQuote:
          'เสียงหายใจของเขาสั่นเพียงเสี้ยววินาที "...เจ้าทำแบบนั้นจริงๆ หรือ เวลาข้าหายออกไปทั้งคืน หมอกลงหนัก อย่าคิดถึงข้านักเลย เพราะข้าจะคิดถึงเจ้ามากกว่า"',
      },
      {
        text: '"เป็นแค่ดอกไม้ธรรมดาเท่านั้นแหละ ไม่ต้องลึกซึ้งอะไร"',
        statChanges: { familiarity: 2, guardedness: 2 },
        responseQuote:
          'เขาวางกลีบดอกลงบนพื้นหินเสียงดังเบาๆ "...ก็ดี ของธรรมดาในยาร์นัมน่ะ มักตายเร็วอยู่เหมือนกัน"',
      },
    ],
  },
  {
    id: 'h_pack_nightmare_1',
    speaker: 'นักล่าปริศนา',
    eventTag: '🌙 รัตติกาล · ฝันร้ายกลางดึก',
    narrativeLead:
      'เสียงลมหวีดระงมจากลูกกรงเหล็ก นักล่านั่งหลังพิงกำแพงกำมือแน่นจนข้อนิ้วขาวซีด ดวงตาใต้ปีกหมวกเบิกกว้างผิดปกติ',
    quote:
      '"...เจ้าก็เห็นเหมือนข้าใช่ไหม ดวงตานั่น มันอยู่ในหมอก มันมองไม่ใช่แค่เมืองนี้ แต่มอง... เรา"',
    choices: [
      {
        text: '"ข้าเห็น แต่ข้าอยู่ตรงนี้กับเจ้า ไม่ได้อยู่ในหมอกนั่น"',
        statChanges: { intimacy: 6, sanity: -2, familiarity: 4, guardedness: -5 },
        responseQuote:
          'มือเขาแตะหลังมือของคุณ ผิวสัมผัสเย็นเยียบ "...มือเจ้าอุ่น ถ้าดวงตานั่นลงมาถึงจริง ข้าจะลากเจ้าหนีให้ได้ก่อนทุกสิ่ง รู้ไว้เถอะ"',
      },
      {
        text: '"เป็นเพียงภาพลวงตาของคนขาดสติเท่านั้น หายใจลึกๆ สิ"',
        statChanges: { sanity: 4, familiarity: 3, guardedness: -2 },
        responseQuote:
          'เขาหายใจเฮือกตามคำของคุณช้าๆ จนไหล่คลายลง "...หมอที่ดีนัก แต่ข้ารู้จักความจริงดีกว่าที่เจ้าคิด อย่างน้อยเสียงเจ้าก็ทำให้หมอกในหัวข้าจางลงได้"',
      },
      {
        text: '"ถ้ามันมาถึง... เจ้าจะปกป้องข้าไหม?"',
        statChanges: { intimacy: 4, obsession: 5, guardedness: -3, toxic: 2 },
        responseQuote:
          'คมซอว์คลีฟเวอร์เสียงดังฉับขณะถูกดึงออกจากฝัก "...ถามอะไรได้ช่างมัน เจ้าไม่จำเป็นต้องถามเลยด้วยซ้ำ คำตอบมันเลือดไหลในข้าอยู่แล้ว"',
      },
    ],
  },
];

export const STORY_PACK_CROW: RoutineDialogueEntry[] = [
  {
    id: 'c_pack_vileblood_1',
    speaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
    eventTag: '🍷 กลางวัน · กลิ่นไวน์โบราณ',
    narrativeLead:
      'ชายคลุมชุดดำนั่งหมุนแก้วคริสตัลเปล่าในมือ กลิ่นหอมหวานกลมกล่อมของไวน์เก่าอายุร้อยปีลอยผ่านลูกกรงห้องขังของคุณ',
    quote:
      '"ไวน์หอมช่างน่ารับประทาน แต่น่าเสียดาย แก้วในเคนเฮิร์สต์นั้นฉลองด้วยโลหิตแท้ของราชวงศ์ต่างหาก ยาร์นัมเจ้าไม่มีอะไรแบบนั้นหรอก"',
    choices: [
      {
        text: '"ถ้าอยากได้เพื่อนจิบไวน์สักคน ก็อย่ามาอวดอำนาจสิ"',
        statChanges: { crowIntimacy: 5, crowGuardedness: -4, crowAffinity: 3 },
        responseQuote:
          'ริมฝีปากเบื้องหลังหน้ากากโพล่งหัวเราะเบาๆ "...ฮะ ความกล้าแบบนี้นี่เองที่ทำให้ข้าขึ้นชื่อ ก็ได้ ครั้งหน้าข้าจะพาเหล้ากับแก้วจริงมาให้ เจ้าเป็นคนแรกในยาร์นัมที่ข้ายอมนั่งดื่มด้วย"',
      },
      {
        text: '"โลหิตแท้หรือไม่ก็เท่ากัน ถ้าคนดื่มมันจบลงที่หลุมศพเหมือนกัน"',
        statChanges: { crowAffinity: 4, crowCurse: 2, crowIntimacy: 2 },
        responseQuote:
          'เขาเลิกคิ้วอย่างพอใจในความเฉียบคม "...ประโยคนั้นแหละ ประโยคแบบนั้นแหละที่ราชวงศ์เคนเฮิร์สต์เคยพูดก่อนจะถูกตอดตอนกลางคืน มองสิ ประวัติศาสตร์มันวนซ้ำเป็นวงกลม เหมือนเลือดในแก้วข้าว"',
      },
      {
        text: '"ข้าไม่สนใจหรอกว่าเจ้าดื่มอะไร แต่ถ้าเมาแล้วมารบกวน อย่าหาว่าข้าไม่เตือน"',
        statChanges: { crowGuardedness: 3, crowAffinity: 2 },
        responseQuote:
          'ไหล่เขาสั่นเป็นจังหวะจากการขำ "...เหนือสิ่งอื่นใด ข้าชอบความหยิ่งของหมอตัวเล็กๆ คนนี้เสียจริง"',
      },
    ],
  },
  {
    id: 'c_pack_moon_1',
    speaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
    eventTag: '🌙 รัตติกาล · เงาจันทร์ผ่านลูกกรง',
    narrativeLead:
      'แสงจันทร์ส่องเป็นแถบยาวผ่านช่องหน้าต่างแคบ ชายผ้าคลุมดำยืนมองดวงจันทร์ด้วยดวงตาที่อ่านไม่ออกว่าเจ็บปวดหรือหลงใหล',
    quote:
      '"จันทร์แห่งคืนนี้สีจางกว่าปกติ... ในเคนเฮิร์สต์เราเรียกคืนแบบนี้ว่า คืนที่บรรพบุรุษกระซิบ ว่าแต่เจ้าเคยได้ยินเสียงกระซิบไหม"',
    choices: [
      {
        text: '"เคย ตอนค่า Insight ของข้าเพิ่มขึ้น มันกระซิบเป็นภาษาที่ข้าเกือบจะเข้าใจ"',
        statChanges: { crowIntimacy: 4, crowAffinity: 4, sanity: -3 },
        responseQuote:
          'เขาหันมามองคุณช้าๆ ดวงตาเบื้องหลังหน้ากากลึกลง "...เกือบจะเข้าใจ นั่นแหละคืออันตรายที่สุด คนที่เกือบจะเข้าใจคือคนที่จะไปถึงที่ที่ไม่ควรไป แล้วก็... เอาเถอะ ข้าจะเฝ้าเจ้าคืนนี้ ฟรีๆ"',
      },
      {
        text: '"ไม่เคย และข้าก็ตั้งใจจะไม่ฟังด้วย"',
        statChanges: { crowIntimacy: 3, crowGuardedness: -2, sanity: 2 },
        responseQuote:
          'เสียงหัวเราะเบาของเขาก้องในห้องโถงเงียบ "...ฉลาดกว่าพวกนักล่าส่วนใหญ่แยะ พวกนั้นขุดดวงตาตัวเองให้สวรรค์ทุกคืนเพื่อเห็นอะไรที่ไม่ควรเห็น"',
      },
      {
        text: '"กระซิบอะไรกันแน่ ให้ข้าฟังบ้างสิ ขอครั้งเดียว"',
        statChanges: { crowAffinity: 5, crowCurse: 4, sanity: -5 },
        responseQuote:
          'เขาเอนเข้ามาใกล้ลูกกรงจนคุณได้ยินเสียงหายใจ "...อย่ามองข้าตาแบบนั้นสิ โทษฐานที่เจ้าอยากรู้จริง ข้าจะบอกแค่ข้อเดียว: คืนที่จันทร์เลือดลงมาถึง อย่าเชื่อเสียงของใครก็ตามที่เรียกชื่อเจ้า แม้แต่เสียงข้า ในคืนนั้น ข้าอาจไม่ใช่ข้า"',
      },
    ],
  },
];

export function getHunterRoutineDialogue(stats: GameStats): RoutineDialogueEntry {
  const tone = getHunterTone(stats);
  const phase = stats.timePhase;

  const beforeHuntPool: RoutineDialogueEntry[] = [
    {
      id: 'h_pre_1',
      speaker: 'นักล่าปริศนา',
      eventTag: '🕯️ ก่อนออกล่า · เตรียมอาวุธ',
      narrativeLead:
        'แสงคบเพลิงส่องกระทบคมซอว์คลีฟเวอร์ขณะที่นักล่านั่งขัดรอยบิ่นและตรวจไกปืนควิกซิลเวอร์อย่างเงียบงันก่อนออกสู่รัตติกาล',
      quote:
        tone === 'cold'
          ? '"ยังจะมองอยู่ได้... กลิ่นอสูรข้างนอกเริ่มคลุ้งแล้ว ข้าต้องออกไปจัดการก่อนพวกมันจะบุกลงมาถึงนี่"'
          : tone === 'warm'
          ? '"คืนนี้หมอกลงหนาเป็นพิเศษ... คมเลื่อยนี่ต้องคมพอสำหรับอสูรตัวใหญ่แถวยาร์นัมเก่า"'
          : '"คืนนี้ข้าต้องออกไปล่าให้เสร็จไวที่สุด... จะได้รีบกลับมาดูเจ้าก่อนพวกนักบวชจะกล้าเข้าใกล้กรงนี้"',
      choices: [
        {
          text: '"คืนนี้ออกไปล่าแถวไหน? ระวังตัวด้วยนะ"',
          statChanges:
            tone === 'cold'
              ? { familiarity: 4, guardedness: -3 }
              : { familiarity: 5, intimacy: 4, guardedness: -4 },
          responseQuote:
            tone === 'cold'
              ? '"แถบตรอกล่างกับลานวิหาร... เรื่องของนักล่า เจ้าไม่ต้องมาห่วงให้เสียเวลา แต่... ขอบใจก็แล้วกัน"'
              : tone === 'warm'
              ? 'มือที่ขัดอาวุธหยุดชะงักครู่หนึ่ง "...แถวสุสานโอเดียนกับสะพานหิน เจ้าไม่ต้องกังวลหรอก ข้ายังตั้งใจจะกลับมาให้เจ้าทำแผลให้เหมือนเดิม"'
              : 'เขาเงยหน้ามองคุณด้วยแววตาแน่วแน่ "...จะไปแค่รอบนอกเท่านั้น ล็อคกลอนด้านในไว้ดีๆ และอย่าให้ใครเข้ามาแทนที่ข้าเด็ดขาด"',
        },
        {
          text: '"ให้ข้าเตรียมยารักษาแผลรอไว้ไหม?"',
          statChanges:
            tone === 'cold'
              ? { familiarity: 5, guardedness: -4 }
              : { intimacy: 5, guardedness: -4, sanity: 2 },
          responseQuote:
            tone === 'cold'
              ? '"...ตามใจเจ้า แต่อย่าใช้สมุนไพรจนหมด เผื่อตัวเองป่วยตายไปเสียก่อนข้าจะกลับมา"'
              : tone === 'warm'
              ? '"อืม... เตรียมผ้าพันแผลสะอาดกับยาระงับพิษไว้สักหน่อยก็ดี มือเจ้าทำแผลเบากว่าใครในยาร์นัม"'
              : '"เก็บไว้ให้ข้าแค่คนเดียวนะ... กลับถึงเมื่อไร ข้าอยากให้กลิ่นสมุนไพรจากมือเจ้าล้างคาวเลือดคืนนี้ให้หมด"',
        },
        {
          text: '"กระสุนกับผ้าพันแผลครบหรือยัง? อย่าฝืนเกินกำลังล่ะ"',
          statChanges: { familiarity: 4, intimacy: 3, guardedness: -3, sanity: 2 },
          responseQuote:
            tone === 'cold'
              ? 'เขาตบกระเป๋าเสื้อโค้ทเบาๆ "...ครบแล้ว เจ้าเลิกจู้จี้เหมือนหมอประจำตัวข้าเสียที"'
              : '"กระสุนควิกซิลเวอร์เต็มสายคาด... หากได้ยินเสียงระฆังเตือน อย่าโผล่หน้าไปใกล้ลูกกรงเด็ดขาด เข้าใจไหม?"',
        },
      ],
    },
    {
      id: 'h_pre_2',
      speaker: 'นักล่าปริศนา',
      eventTag: '⚙️ ก่อนออกล่า · สวมเสื้อโค้ท',
      narrativeLead:
        'นักล่าดึงปกเสื้อโค้ทหนังขึ้นปิดครึ่งใบหน้า กระชับเข็มขัดเหล็กที่ห้อยขวดเลือดและมีดสำรองพร้อมจะก้าวออกจากห้องขัง',
      quote:
        tone === 'cold'
          ? '"อย่าเพิ่งหลับจนลืมดูตะเกียงล่ะ ถ้าไฟดับกลางดึก พวกหนูกับอสูรเล็กๆ มันจะคลานเข้ามา"'
          : '"เสื้อโค้ทนี่เริ่มเปื่อยแล้ว... แต่ยังพอทนเขี้ยวเล็บได้อีกสักคืน หากคืนนี้ข้ากลับช้า เจ้าห้ามแอบออกไปข้างนอกนะ"',
      choices: [
        {
          text: '"ข้าจะเติมน้ำมันตะเกียงรอเจ้าจนกว่าจะกลับ"',
          statChanges: { familiarity: 5, intimacy: 4, guardedness: -4 },
          responseQuote:
            tone === 'cold'
              ? '"...อย่าฝืนตัวเองมากเกินไปก็แล้วกัน ถ้าง่วงก็หลับไปเถอะ"'
              : 'นัยน์ตาใต้ปีกหมวกอ่อนลงชัดเจน "...ขอบใจ ถ้าข้าเห็นแสงตะเกียงนี้จากสุดทางเดิน คืนนั้นข้าก็จะรีบเดินกลับมาไวขึ้น"',
        },
        {
          text: '"ช่วยเล่าให้ฟังหน่อยว่าอะไรทำให้เจ้าต้องออกล่าทุกคืน?"',
          statChanges: { familiarity: 6, guardedness: -4, sanity: -1 },
          responseQuote:
            '"ความเคยชิน... หรือไม่ก็คำสาปที่ไม่มีวันจบ ในยาร์นัม ถ้าไม่มีใครคอยล้มอสูร คืนนี้ทั้งเมืองจะจมอยู่ในเลือด"',
        },
      ],
    },
    ...STORY_PACK_HUNTER.filter((entry) => entry.id === 'h_pack_nightmare_1'),
  ];

  const afterHuntPool: RoutineDialogueEntry[] = [
    {
      id: 'h_post_1',
      speaker: 'นักล่าปริศนา',
      eventTag: '🩸 เพิ่งกลับจากการล่า · อ่อนล้า',
      narrativeLead:
        'นักล่าก้าวกลับเข้ามาในห้องขังด้วยลมหายใจหนักหน่วง เสื้อโค้ทสีเข้มเปียกชุ่มด้วยฝนและคราบเลือดสีคล้ำ กลิ่นคาวโลหิตคละคลุ้งไปทั่วพื้นหิน',
      quote:
        tone === 'cold'
          ? '"...หลบไปหน่อย ข้าไม่อยากให้เลือดอสูรมันกระเด็นเปื้อนรองเท้าเจ้า เดี๋ยวพวกนักบวชจะหาเรื่องอีก"'
          : tone === 'warm'
          ? '"เฮ้อ... คืนนี้พวกมันดุร้ายกว่าปกติเยอะเลย แขนข้าแทบยกซอว์คลีฟเวอร์ไม่ขึ้นแล้ว"'
          : '"...กลับมาแล้ว อย่าถอยหนีเพราะกลิ่นเลือดนี่สิ เดินเข้ามาใกล้ๆ ให้ข้ามั่นใจว่าเจ้ายังอยู่ครบทุกส่วน"',
      choices: [
        {
          text: '"เจ้าไปล่ามาปลอดภัยดีไหม? มีแผลตรงไหนหรือเปล่า?"',
          statChanges:
            tone === 'cold'
              ? { familiarity: 5, guardedness: -4 }
              : { familiarity: 6, intimacy: 5, guardedness: -5, sanity: 2 },
          responseQuote:
            tone === 'cold'
              ? '"แค่รอยถากตื้นๆ ที่ไหล่ ไม่ถึงตายหรอก... นี่เจ้าเป็นห่วงข้าจริงๆ หรือแค่กลัวไม่มีคนเฝ้ากรง?"'
              : tone === 'warm'
              ? '"มีรอยกรงเล็บเฉี่ยวตรงสีข้างนิดหน่อย... ขอบใจนะที่ถามเป็นคำแรก นั่งลงเถอะ เดี๋ยวข้าถอดโค้ทให้เจ้าดู"'
              : 'เขากุมมือคุณมาแนบข้างแก้มที่เย็นชืด "...แค่ได้เห็นหน้าเจ้า แผลพวกนี้ก็หายเจ็บไปครึ่งหนึ่งแล้ว อย่าปล่อยให้ข้าต้องห่วงเจ้าบ้างล่ะ"',
        },
        {
          text: '"กลิ่นคาวเลือดคลุ้งไปหมด... ให้ข้าเช็ดหน้าให้ไหม?"',
          statChanges:
            tone === 'cold'
              ? { familiarity: 5, intimacy: 3, guardedness: -5 }
              : { intimacy: 6, guardedness: -6, obsession: 2, sanity: 3 },
          responseQuote:
            tone === 'cold'
              ? 'เขาชะงักไปชั่วครู่ก่อนยอมลดศีรษะลงเล็กน้อยอย่างเก้ๆ กังๆ "...อย่าเช็ดแรงนักก็แล้วกัน ผ้าเจ้าอุ่นดีนี่"'
              : tone === 'warm'
              ? 'เขาหลับตาลงปล่อยให้ผ้าชุบน้ำอุ่นค่อยๆ ซับคราบเลือดออกจากโหนกแก้ม "...สบายขึ้นเยอะเลย ขอบใจนะ หมอน้อย"'
              : 'มือใหญ่คว้าข้อมือคุณไว้เบาๆ ขณะคุณซับหน้าให้ "...อย่ารีบถอยออกไป... ค้างมือเจ้าไว้ตรงนี้อีกนิดเถอะ"',
        },
        {
          text: '"พักหายใจก่อนเถิด ข้าจะคอยดูแผลและเฝ้าประตูให้เอง"',
          statChanges: { familiarity: 4, guardedness: -3, sanity: 3 },
          responseQuote:
            '"...ขอบใจ สักสิบนาทีก็พอ ในเมืองนี้มีแค่ห้องขังแคบๆ ของเจ้านี่แหละที่ข้าพอจะปิดตาได้บ้าง"',
        },
      ],
    },
    {
      id: 'h_post_2',
      speaker: 'นักล่าปริศนา',
      eventTag: '🌫️ รุ่งสางหลังศึกหนัก',
      narrativeLead:
        'เขาพิงไหล่กับลูกกรงเหล็กอย่างเหน็ดเหนื่อย หยดเลือดจากปลายมีดซอว์คลีฟเวอร์ไหลลงกระทบแอ่งน้ำขังบนพื้นหินดังเป็นจังหวะ',
      quote:
        tone === 'cold'
          ? '"...อย่ามองนานนัก ข้าแค่เหนื่อยเท่านั้น ไม่มีอสูรตัวไหนล้มข้าได้หรอก"'
          : '"คืนนี้รอดกลับมาได้อีกคืนแล้ว... เสียงระฆังตอนรุ่งสางมันฟังดูเหงาแปลกๆ ว่าไหม?"',
      choices: [
        {
          text: '"นั่งพิงผนังพักเถิด เดี๋ยวข้าช่วยถอดปลอกแขนเปื้อนเลือดให้"',
          statChanges: { familiarity: 5, intimacy: 4, guardedness: -4, sanity: 2 },
          responseQuote:
            tone === 'cold'
              ? '"...อย่าเผลอทำบาดตัวเองเข้าล่ะ เหล็กพวกนี้มันเปื้อนพิษอสูร"'
              : '"มือเจ้าเบามากเลย... รู้ตัวไหมว่าเจ้าคือสิ่งเดียวในคุกนี้ที่ยังดูเหมือนมนุษย์จริงๆ"',
        },
        {
          text: '"เมื่อคืนข้างนอกเกิดอะไรขึ้นบ้าง? เล่าให้ข้าฟังได้ไหม"',
          statChanges: { familiarity: 5, guardedness: -3, insight: 1 },
          responseQuote:
            '"ชาวบ้านเริ่มคลั่งกันมากขึ้นแล้ว... บางคนยังจำชื่อตัวเองได้อยู่แท้ๆ แต่กลับถือคบเพลิงวิ่งไล่ฟันเงาตัวเองกลางหมอก"',
        },
      ],
    },
  ];

  const dailyRandomPool: RoutineDialogueEntry[] = [
    {
      id: 'h_day_cold',
      speaker: 'นักล่าปริศนา',
      eventTag: '❄️ ความหนาวในคุกใต้ดิน',
      narrativeLead:
        'ลมชื้นจากท่อระบายน้ำใต้ยาร์นัมพัดลอดช่องระบายอากาศเข้ามา นักล่าขยับไหล่และเคาะฝ่ามือเข้าด้วยกันเบาๆ',
      quote:
        '"คุกใต้ดินนี่ชื้นและหนาวชะมัด... ไม่รู้พวกนักบวชจะประหยัดถ่านไฟไปถึงไหน ผ้าห่มบางๆ แค่นั้นกันความหนาวได้จริงรึ?"',
      choices: [
        {
          text: '"ข้ายังพอทนไหว แล้วเจ้าล่ะ? ยืนเฝ้าหน้าลูกกรงทั้งคืนคงหนาวแย่"',
          statChanges: { familiarity: 5, intimacy: 3, guardedness: -4 },
          responseQuote:
            tone === 'cold'
              ? '"ข้าชินกับความหนาวมานานแล้ว... ข้าแค่ไม่อยากต้องมาขนศพหมอที่แข็งตายคาเตียงฟางก็เท่านั้น"'
              : '"ถ้าข้าหนาว... แค่เห็นตะเกียงในห้องเจ้าสว่างอยู่ก็อุ่นขึ้นแล้วล่ะ อย่าปล่อยให้ตัวเองเป็นไข้เชียว"',
        },
        {
          text: '"บ่นเรื่องความหนาวก็เป็นเหมือนกันนี่นะ"',
          statChanges: { familiarity: 4, guardedness: -3, sanity: 2 },
          responseQuote:
            '"หึ... ข้าก็ยังเป็นคนอยู่นะ ไม่ใช่รูปปั้นหินหน้ามหาวิหาร"',
        },
      ],
    },
    {
      id: 'h_day_past',
      speaker: 'นักล่าปริศนา',
      eventTag: '📖 เรื่องราวในอดีต',
      narrativeLead:
        'บรรยากาศยามบ่ายเงียบสงบกว่าปกติ นักล่ามองอุปกรณ์เย็บแผลและขวดยาในมือคุณด้วยสายตาครุ่นคิด',
      quote:
        '"ก่อนจะถูกพวกนักบวชลากตัวมาขังไว้ที่นี่... เจ้าเคยเป็นหมออยู่ที่ไหนมาก่อน? ทำไมมือถึงไม่สั่นเลยเวลาเห็นเลือดท่วมห้อง?"',
      choices: [
        {
          text: '"ข้าแค่เคยรักษาคนไข้จนชิน... แล้วเจ้าล่ะ ก่อนเป็นนักล่าทำอะไรอยู่?"',
          statChanges: { familiarity: 6, intimacy: 3, guardedness: -4 },
          responseQuote:
            '"ความทรงจำเก่าๆ มันเลือนหายไปพร้อมกลิ่นเลือดหมดแล้ว... รู้แค่ว่าข้าเคยมีครอบครัว และตอนนี้ก็ไม่อยากให้ใครต้องกลายเป็นอสูรอีก"',
        },
        {
          text: '"เพราะข้าเลือกไม่ได้... ถ้ามือข้าสั่น คนตรงหน้าก็อาจตายได้"',
          statChanges: { familiarity: 5, intimacy: 4, guardedness: -4, sanity: 2 },
          responseQuote:
            'เขาพยักหน้าช้าๆ ด้วยความเคารพ "...คนแบบเจ้าไม่ควรมาติดอยู่ในกรงนรกนี่เลยจริงๆ"',
        },
        {
          text: 'ตอบเลี่ยงๆ ว่าไม่อยากนึกถึงอดีตแล้ว',
          statChanges: { guardedness: -2, sanity: 1 },
          responseQuote:
            '"...เข้าใจได้ ในเมืองนี้ไม่มีใครอยากขุดเรื่องเก่าๆ ขึ้นมาจำหรอก"',
        },
      ],
    },
    {
      id: 'h_day_church',
      speaker: 'นักล่าปริศนา',
      eventTag: '⛪ ความเน่าเฟะของศาสนจักร',
      narrativeLead:
        'เสียงระฆังจากมหาวิหารด้านบนดังสะท้อนลงมาถึงเพดานหิน นักล่าแค่นเสียงในลำคอพลางเงยหน้ามองฝ้าเพดานอย่างรังเกียจ',
      quote:
        '"ฟังเสียงระฆังนั่นสิ... พวกศาสนจักรเอาแต่สวดภาวนาและขุดเลือดโบราณมาฉีดให้ชาวเมือง แต่พอคนกลายเป็นอสูร กลับโยนภาระให้พวกนักล่ามากวาดล้าง..."',
      choices: [
        {
          text: '"เห็นด้วยกับเจ้า... ศาสนจักรปิดบังความจริงไว้มากเกินไปแล้ว"',
          statChanges: { familiarity: 5, intimacy: 3, guardedness: -4, churchSuspicion: 2 },
          responseQuote:
            '"เบาเสียงหน่อย เดี๋ยวพวกเวรยามข้างบนก็ได้ยินเข้า... แต่อย่างน้อยข้าก็ดีใจที่เจ้าไม่หลงเชื่อคำโกหกของพวกนักบวช"',
        },
        {
          text: '"แต่ถ้าไม่มีเลือดของศาสนจักร คนเจ็บจำนวนมากคงไม่รอด..."',
          statChanges: { familiarity: 4, churchSuspicion: -3, sanity: 2 },
          responseQuote:
            '"เลือดนั่นมันแค่เลื่อนวันตายออกไปเท่านั้นแหละ... พอถึงเวลามันก็เรียกเอาสติทั้งหมดไปเป็นค่าตอบแทนอยู่ดี"',
        },
      ],
    },
    ...STORY_PACK_HUNTER.filter((entry) => entry.id === 'h_pack_lumen_1'),
  ];

  // Combine routine slot probability so time-of-day feels alive yet never overly rigid
  if (isBeforeHuntPhase(phase)) {
    return Math.random() < 0.72
      ? pickFresh(beforeHuntPool, 'hunter_before')
      : pickFresh(dailyRandomPool, 'hunter_daily');
  }
  if (isAfterHuntPhase(phase)) {
    return Math.random() < 0.72
      ? pickFresh(afterHuntPool, 'hunter_after')
      : pickFresh(dailyRandomPool, 'hunter_daily');
  }
  return pickFresh(dailyRandomPool, 'hunter_daily');
}

export function getCrowRoutineDialogue(stats: GameStats): RoutineDialogueEntry {
  const phase = stats.timePhase;
  const highAffinity = stats.crowAffinity >= 55;

  const afterMissionPool: RoutineDialogueEntry[] = [
    {
      id: 'c_post_1',
      speaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
      eventTag: '🦅 เพิ่งกลับจากการล่านักล่า',
      narrativeLead:
        'อีกาโลหิตก้าวออกมาจากเงามืดพร้อมกลิ่นดินปืนและคาวเลือดสดที่ติดอยู่บนชายผ้าคลุมขนนก คมดาบชิคาเงะยังคงสะท้อนเงาแดงจางๆ',
      quote: highAffinity
        ? '"ค่ำคืนนี้มีนักล่าของศาสนจักรตามกลิ่นข้ามาอีกคน... หึ แต่ฝีมือยังห่างชั้นจากข้ามากนัก ข้าเลยกลับมาหาเจ้าได้ตรงเวลา"'
        : '"อย่าเข้ามาใกล้เกินไป... คาวเลือดบนผ้าคลุมข้ายังไม่แห้งดี และข้าเพิ่งสะบัดคมดาบปลิดชีพเหยื่อรายใหม่มาหมาดๆ"',
      choices: [
        {
          text: '"ไปจัดการเป้าหมายมาหรือ? เจ้าไม่ได้บาดเจ็บใช่ไหม?"',
          statChanges: {
            crowAffinity: 4,
            crowGuardedness: -3,
            crowIntimacy: 4,
            crowObsession: highAffinity ? 2 : 1,
          },
          responseQuote: highAffinity
            ? 'เสียงหัวเราะทุ้มต่ำดังขึ้นใต้หน้ากากเหล็ก "...ห่วงข้าขนาดนั้นเลยหรือ หมอน้อย? แค่รอยเฉียดจากกระสุนเงิน ไม่มีทางล้มขุนนางเคนเฮิร์สต์ได้หรอก"'
            : '"...หึ น่าประหลาดที่มีคนถามว่าข้าบาดเจ็บไหมแทนที่จะหวาดกลัว ข้ายังปลอดภัยดี แต่เจ้าช่างกล้าถามเกินตัวนะ"',
        },
        {
          text: '"เลือดบนผ้าคลุมของเจ้า... ไม่ใช่เลือดของอสูรธรรมดาสินะ"',
          statChanges: {
            crowAffinity: 4,
            crowGuardedness: -3,
            crowIntimacy: 3,
            insight: 2,
          },
          responseQuote:
            '"จมูกและสายตาของหมอช่างเฉียบแหลมนัก... ใช่ มันคือเลือดของนักล่าที่คลั่งจนลืมศักดิ์ศรี เลือดแบบนี้แหละที่คู่ควรเป็นเครื่องสังเวยแด่ราชินีของข้า"',
        },
        {
          text: '"กลิ่นดินปืนกับคาวเลือดแรงนัก... นั่งลงพักให้ข้าดูแผลก่อน"',
          statChanges: {
            crowAffinity: 5,
            crowGuardedness: -4,
            crowIntimacy: 4,
            crowCurse: -3,
          },
          responseQuote:
            'เขาลังเลชั่วครู่ก่อนยอมลดดาบลงข้างตัว "...ได้สิ หากมือเจ้าอยากสัมผัสความเย็นเฉียบของอีกาเคนเฮิร์สต์ขนาดนั้น ข้าจะยอมให้เจ้าทำแผลสักครู่"',
        },
      ],
    },
    {
      id: 'c_post_2',
      speaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
      eventTag: '🩸 เศษขนนกเปื้อนโลหิต',
      narrativeLead:
        'ขนนกอีกาหลายเส้นปลิวร่วงลงพื้นหินยามเขาเช็ดคราบเลือดออกจากใบดาบชิคาเงะด้วยผ้าเช็ดหน้าไหมสีเงินที่เริ่มขาดรุ่ย',
      quote:
        '"ยิ่งออกล่านานเท่าไร เลือดของศาสนจักรก็ยิ่งเหม็นคาว... แต่โลหิตต้องสาปในดาบเล่มนี้กลับเรียกร้องไม่รู้จักพอ"',
      choices: [
        {
          text: '"อย่าปล่อยให้คมดาบดื่มเลือดของเจ้ามากเกินไปเลย"',
          statChanges: { crowAffinity: 4, crowGuardedness: -3, crowIntimacy: 4, crowCurse: -4 },
          responseQuote:
            '"...เจ้าพูดราวกับเป็นห่วงวิญญาณของคนอย่างข้าจริงๆ แต่รู้ไหม คำเตือนนั้นทำให้ความแค้นในอกข้าเบาลงไปนิดหนึ่ง"',
        },
        {
          text: '"เป้าหมายของเจ้าคืนนี้เป็นคนของภาคีไหน?"',
          statChanges: { crowAffinity: 3, insight: 2, crowGuardedness: -2 },
          responseQuote:
            '"พวกหมาล่าเนื้อที่ถือตราประทับแห่งศาสนจักร... ถ้าเจ้ายังเดินเพ่นพ่านข้างนอกโดยไม่ระวัง สักวันพวกมันอาจเล็งมาที่เจ้าด้วย"',
        },
      ],
    },
  ];

  const quietNightPool: RoutineDialogueEntry[] = [
    {
      id: 'c_night_1',
      speaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
      eventTag: '🏰 คืนเงียบสงัด · ความทรงจำเคนเฮิร์สต์',
      narrativeLead:
        'สายลมยามค่ำเงียบสงบกว่าปกติ อีกาโลหิตยืนเหม่อมองขอบฟ้าไกลโพ้นทางทิศตะวันตกที่หิมะตกตลอดกาล',
      quote: highAffinity
        ? '"คืนที่เงียบเช่นนี้ทำให้ข้าคิดถึงเสียงเพลงบรรเลงกลางหิมะในปราสาทเคนเฮิร์สต์... สักวันข้าอยากพาเจ้าไปเห็นมันด้วยตาตัวเอง"'
        : '"ความเงียบของยาร์นัมมันว่างเปล่านัก... เทียบไม่ได้เลยกับเสียงลมหิมะที่พัดผ่านระเบียงหินอ่อนของเคนเฮิร์สต์"',
      choices: [
        {
          text: '"ช่วยเล่าเรื่องปราสาทเคนเฮิร์สต์ก่อนที่จะล่มสลายให้ข้าฟังได้ไหม?"',
          statChanges: { crowAffinity: 4, crowGuardedness: -3, crowIntimacy: 4, sanity: 2 },
          responseQuote:
            '"โคมระย้าคริสตัล พรมแดงยาวสุดโถง และรถม้าที่แล่นข้ามทะเลสาบน้ำแข็ง... ทั้งหมดถูกเพชฌฆาตศาสนจักรเผาจนเหลือเพียงเถ้ากับคำสาป"',
        },
        {
          text: '"ราชินี Annalise เป็นคนแบบไหนในสายตาของเจ้า?"',
          statChanges: { crowAffinity: 4, crowGuardedness: -2, crowIntimacy: 3, crowCurse: 2 },
          responseQuote:
            '"นางคือความงดงามอมตะที่ต้องทนอยู่ในซากปราสาทอันโดดเดี่ยว... นางไม่เคยอ้อนวอนใคร แม้แต่ตอนที่มงกุฎเปื้อนเลือด"',
        },
        {
          text: '"เจ้าต้องบินอยู่ลำพังในเงามืดตลอดเลย... ไม่เหงาบ้างหรือ?"',
          statChanges: {
            crowAffinity: 5,
            crowGuardedness: -4,
            crowIntimacy: 5,
            crowObsession: 2,
          },
          responseQuote:
            'เขาเงียบงันไปครู่หนึ่งจนได้ยินเพียงเสียงลม "...ความโดดเดี่ยวคือโชคชะตาของอีกา แต่... การมีเจ้าคอยถามไถ่ในคืนนี้ก็ไม่เลวเลย"',
        },
      ],
    },
    {
      id: 'c_night_2',
      speaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
      eventTag: '🌙 ความโดดเดี่ยวของอีกา',
      narrativeLead:
        'แสงจันทร์สาดกระทบหน้ากากเหล็กสลักลวดลายโบราณ เขาวางมือบนด้ามดาบแล้วหันมามองคุณเงียบๆ โดยไม่เอ่ยคำเย้ยหยันเหมือนเคย',
      quote:
        '"รู้ไหมหมอน้อย... ผู้คนหวาดกลัวข้าในฐานะมือสังหาร และศาสนจักรก็สาปแช่งข้าในฐานะคนบาป ไม่มีใครเคยแวะมานั่งฟังความเงียบกับข้าอย่างนี้เลย"',
      choices: [
        {
          text: '"ตราบใดที่ข้ายังอยู่ คืนนี้เจ้าก็ไม่ได้อยู่ลำพังนะ"',
          statChanges: {
            crowAffinity: 5,
            crowGuardedness: -4,
            crowIntimacy: 5,
            crowObsession: 3,
            sanity: 2,
          },
          responseQuote:
            '"...คำพูดอันตรายนะ รู้ตัวไหม หากข้าเชื่อคำนั้นเข้าจริงๆ ข้าจะไม่มีวันปล่อยเจ้ากลับไปในกรงขังนั่นอีกเลย"',
        },
        {
          text: '"หากวันหนึ่งคำสาปสิ้นสุดลง เจ้าอยากทำอะไรเป็นอันดับแรก?"',
          statChanges: { crowAffinity: 4, crowGuardedness: -3, crowIntimacy: 4 },
          responseQuote:
            '"...ถอดหมวกเกราะเหล็กใบนี้ทิ้งเสีย แล้วเดินรับลมหิมะใต้จันทร์กระจ่างโดยไม่ต้องถือดาบ... โดยมีเจ้าเดินอยู่ข้างๆ"',
        },
      ],
    },
    ...STORY_PACK_CROW,
  ];

  if (isAfterHuntPhase(phase)) {
    return pickFresh(afterMissionPool, 'crow_after');
  }
  return pickFresh(quietNightPool, 'crow_night');
}

export interface NpcDailyTopic {
  id: string;
  choiceText: string;
  outcomeSpeaker: string;
  outcomeText: string;
  eventTag: string;
  statChanges: { [key: string]: number | boolean | undefined };
}

export function getEileenDailyTopic(stats: GameStats): NpcDailyTopic {
  const highTrust = (stats.eileenTrust ?? 0) >= 40;
  const pool: NpcDailyTopic[] = [
    {
      id: 'eileen_injury',
      choiceText: '🩺 ถามไถ่อาการบาดเจ็บจากการลาดตระเวนเมื่อคืน',
      outcomeSpeaker: 'ไอลีน อีกาเฒ่า (Eileen the Crow)',
      outcomeText: highTrust
        ? 'ไอลีนหัวเราะเบาๆ ในลำคอขณะขยับไหล่ข้างที่พันผ้าพันแผลไว้\n\n"ยังไหวอยู่ เจ้าหนู... เมื่อคืนเจอนักล่าคลั่งแถวบันไดหิน เล่นเอาตึงมือไม่น้อย ขอบใจนะที่คอยห่วงสังขารคนแก่แบบข้า"'
        : 'เธอยกแขนขึ้นแตะแผลถากใต้เสื้อคลุมขนนกเบาๆ\n\n"แค่รอยข่วนเล็กน้อย ไม่ต้องใส่ใจหรอก อีกาเฒ่ายังไม่ร่วงง่ายๆ นัก... เจ้าห่วงตัวเองก่อนเถิด"',
      eventTag: '🦅 ถามไถ่อาการบาดเจ็บของไอลีน',
      statChanges: { eileenTrust: 4, sanity: 3 },
    },
    {
      id: 'eileen_news',
      choiceText: '🌙 ถามข่าวสารเรื่องนักล่าที่เริ่มคลุ้มคลั่งในยาร์นัม',
      outcomeSpeaker: 'ไอลีน อีกาเฒ่า (Eileen the Crow)',
      outcomeText:
        'ไอลีนทอดสายตามองหมอกมืดที่เคลื่อนผ่านซุ้มหินแล้วลดเสียงลง\n\n"คืนนี้มีกลิ่นเลือดคาวกว่าเมื่อวาน พวกที่ดื่มเลือดมากไปเริ่มลืมแม้แต่หน้าตาตัวเองแล้ว หากเจ้าได้ยินเสียงปืนหรือเสียงหัวเราะแปลกๆ ใกล้สุสาน อย่าเดินเข้าไปคนเดียวเด็ดขาด"',
      eventTag: '🦅 ข่าวสารจากลาดตระเวนยามค่ำ',
      statChanges: { eileenTrust: 4, insight: 2, sanity: 1 },
    },
    {
      id: 'eileen_blades',
      choiceText: '⚔️ สังเกตมีดคู่ Blades of Mercy ที่เธอลับอยู่',
      outcomeSpeaker: 'ไอลีน อีกาเฒ่า (Eileen the Crow)',
      outcomeText:
        '"แร่เงินผสมอุกกาบาตจากแดนไกล... เบาและเงียบพอที่จะปลดปล่อยสหายก่อนที่ความบ้าคลั่งจะกลืนกินพวกเขาไปหมด" น้ำเสียงของไอลีนอ่อนลงชั่วครู่ด้วยความเศร้า',
      eventTag: '🦅 เรื่องเล่าแห่งคมมีดอีกาเฒ่า',
      statChanges: { eileenTrust: 5, sanity: 2 },
    },
  ];
  return pickFresh(pool, 'npc_eileen');
}

export function getAlfredDailyTopic(stats: GameStats): NpcDailyTopic {
  const highSuspicion = (stats.crowAffinity ?? 0) >= 35;
  const pool: NpcDailyTopic[] = [
    {
      id: 'alfred_patrol',
      choiceText: '⛪ ถามถึงสถานการณ์การลาดตระเวนรอบมหาวิหารวันนี้',
      outcomeSpeaker: 'อัลเฟรด (Alfred of the Healing Church)',
      outcomeText: highSuspicion
        ? '"วันนี้เงียบสงบดีครับ... แต่มีคนรายงานว่าเห็นเงาสีดำคล้ายอีกาเคนเฮิร์สต์แถวสวนร้าง คุณหมอไม่ได้พบสิ่งผิดปกติอะไรใช่ไหมครับ?"'
        : '"เขตวิหารยังปลอดภัยดีครับคุณหมอ แต่พวกนักบวชชั้นในกำลังเร่งสวดภาวนากันหนักมาก หากคุณต้องการพักใจก็แวะมาตรงนี้ได้เสมอนะครับ"',
      eventTag: '⛪ รายงานลาดตระเวนเขตมหาวิหาร',
      statChanges: { alfredTrust: 4, churchSuspicion: -2 },
    },
    {
      id: 'alfred_before_oath',
      choiceText: '🕯️ ถามเรื่องชีวิตก่อนที่เขาจะเข้าร่วมภาคี Executioners',
      outcomeSpeaker: 'อัลเฟรด (Alfred of the Healing Church)',
      outcomeText:
        'อัลเฟรดยิ้มอย่างอบอุ่นปนเขินอายเล็กน้อย "ผมเคยเป็นเพียงศิษย์ธรรมดาที่หลงใหลในคำสอนของอาจารย์โลการิอุสครับ... ไม่มีอะไรน่าตื่นเต้นหรอก แค่คิดว่าหากมีชีวิตอยู่เพื่อปัดเป่าความมืดให้ผู้อื่นได้ ก็คงคุ้มค่าแล้ว"',
      eventTag: '⛪ อดีตก่อนคำสาบานของอัลเฟรด',
      statChanges: { alfredTrust: 5, sanity: 3 },
    },
  ];
  return pickFresh(pool, 'npc_alfred');
}

export function getValtrDailyTopic(): NpcDailyTopic {
  const pool: NpcDailyTopic[] = [
    {
      id: 'valtr_woods',
      choiceText: '🌲 ถามข่าวสารเกี่ยวกับอสูรในป่าต้องห้าม',
      outcomeSpeaker: 'วอลเตอร์ จ้าวแห่งสมาพันธ์ (Valtr)',
      outcomeText:
        '"ช่วงนี้พวกงูคลั่งกับชาวบ้านถือขวานในป่าเริ่มแห่ออกมาใกล้กังหันลมมากขึ้น! ถ้าจะเดินออกไปไกลกว่านี้ก็ดูทางดีๆ อย่าเผลอเหยียบกับดักของพวกมันล่ะ หมอน้อย!"',
      eventTag: '⚙️ ข่าวสารจากป่าต้องห้าม',
      statChanges: { valtrTrust: 4, insight: 1 },
    },
    {
      id: 'valtr_bucket',
      choiceText: '🪣 ถามว่าเหตุใดเขาจึงสวมหมวกถังเหล็กอยู่ตลอดเวลา',
      outcomeSpeaker: 'วอลเตอร์ จ้าวแห่งสมาพันธ์ (Valtr)',
      outcomeText:
        'วอลเตอร์หัวเราะก้องจนหมวกเหล็กสั่นสะเทือน "ฮ่าๆ! มันกันกลิ่นคาวเลือดกับสายตาอสูรได้ดีเยี่ยม... และคอยเตือนข้าว่าต่อให้ไม่มีใครเห็นใบหน้า ข้าก็ยังเป็นจ้าวแห่งสมาพันธ์ผู้คุ้มครองพวกสหายเสมอ!"',
      eventTag: '⚙️ หมวกเหล็กแห่งสมาพันธ์',
      statChanges: { valtrTrust: 5, sanity: 2 },
    },
  ];
  return pickFresh(pool, 'npc_valtr');
}

export function getOedonDwellerDailyTopic(): NpcDailyTopic {
  const pool: NpcDailyTopic[] = [
    {
      id: 'oedon_news',
      choiceText: '🕯️ ถามข่าวสารในเมืองจากผู้รอดชีวิตในโบสถ์โอเดียน',
      outcomeSpeaker: 'ผู้ดูแลโบสถ์โอเดียน (Oedon Chapel Dweller)',
      outcomeText:
        '"เมื่อคืนมีคนปิดหน้าต่างแน่นกันไปหมดเลย... แต่เราได้ยินเสียงฝีเท้าคนเคาะประตูแถวตรอกล่าง ถ้าเจ้าเจอใครที่ยังสติดี บอกเขาให้มาหลบที่โบสถ์นี้นะ ที่นี่มีกลิ่นกำยานช่วยคุ้มครองอยู่..."',
      eventTag: '🕯️ ข่าวสารจากโบสถ์โอเดียน',
      statChanges: { sanity: 6, churchSuspicion: -4 },
    },
    {
      id: 'oedon_cold',
      choiceText: '🤝 ถามไถ่ว่าเขาเหนื่อยหรือกลัวบ้างไหมที่ต้องเฝ้าโบสถ์คนเดียว',
      outcomeSpeaker: 'ผู้ดูแลโบสถ์โอเดียน (Oedon Chapel Dweller)',
      outcomeText:
        'ร่างผอมสูงสะดุ้งเล็กน้อยก่อนหัวเราะอย่างเขินอายและตื้นตัน "ม... ไม่มีใครเคยถามเราแบบนี้เลย ขอบใจนะ! แค่มีคนแวะมาคุยด้วย เราเองก็หายกลัวความมืดไปตั้งเยอะเลยล่ะ..."',
      eventTag: '🕯️ ความอบอุ่นกลางโบสถ์โอเดียน',
      statChanges: { sanity: 8, toxic: -3 },
    },
    {
      id: 'oedon_incense',
      choiceText: '🌿 ถามถึงที่มาของโถกำยานที่กันอสูรได้',
      outcomeSpeaker: 'ผู้ดูแลโบสถ์โอเดียน (Oedon Chapel Dweller)',
      outcomeText:
        '"เจ้าสิ่งนี้ตั้งอยู่ก่อนที่เราจะมาเสียอีก กลิ่นควันของมันช่วยทำให้อสูรด้านนอกสับสน... ขอแค่เจ้าอย่าปล่อยให้ไฟตะเกียงหน้าประตูดับสนิทก็พอนะ"',
      eventTag: '🕯️ เรื่องเล่าแห่งกำยานโอเดียน',
      statChanges: { sanity: 5, insight: 2 },
    },
  ];
  return pickFresh(pool, 'npc_oedon');
}

export function getLadyMariaDailyTopic(): NpcDailyTopic {
  const pool: NpcDailyTopic[] = [
    {
      id: 'maria_past_cainhurst',
      choiceText: '❄️ ถามถึงเรื่องราวในอดีตของนางที่ปราสาทเคนเฮิร์สต์',
      outcomeSpeaker: 'Lady Maria of the Astral Clocktower',
      outcomeText:
        'แววตาสีเทาอ่อนของ Lady Maria หม่นแสงลงชั่วขณะขณะมองออกไปยังหน้าปัดนาฬิกาที่อาบแสงจันทร์\n\n"ครั้งหนึ่งข้าก็เคยภูมิใจในสายเลือดแห่งราชสำนักนั้น... แต่เมื่อได้เห็นความคลั่งไคล้ของตระกูลตัวเอง ข้าจึงหันหลังให้มันตลอดกาล ความสง่างามไม่อาจชดเชยชีวิตที่สูญเสียไปได้เลย"',
      eventTag: '🕰️ ความทรงจำที่เคนเฮิร์สต์ของ Lady Maria',
      statChanges: { crowCurse: -6, sanity: 6, insight: 3 },
    },
    {
      id: 'maria_patients',
      choiceText: '💧 ถามถึงเหตุผลที่นางคอยเฝ้าดูแลคนไข้ในหอวิจัย',
      outcomeSpeaker: 'Lady Maria of the Astral Clocktower',
      outcomeText:
        '"เพราะเมื่อข้าทอดทิ้งดาบ... เสียงร้องไห้ของพวกเขาคือสิ่งเดียวที่เตือนข้าว่าความบาปของนักล่าหนักหนาสาหัสเพียงใด หากเจ้าเป็นหมอ จงรักษาความเมตตาไว้นานกว่าที่ข้าเคยทำได้เถิด"',
      eventTag: '🕰️ บาปและคำไถ่โทษแห่งหอวิจัย',
      statChanges: { sanity: 8, toxic: -4, insight: 2 },
    },
    {
      id: 'maria_rakuyo',
      choiceText: '🗡️ ถามถึงดาบคู่ Rakuyo ที่นางเคยโยนทิ้งลงบ่อน้ำ',
      outcomeSpeaker: 'Lady Maria of the Astral Clocktower',
      outcomeText:
        'รอยยิ้มเศร้าบางๆ ปรากฏบนริมฝีปากซีดเผือด "ข้าเกลียดศาสตร์โลหิตที่ทำให้ดาบเล่มนั้นแปดเปื้อน... การทิ้งมันไว้เบื้องล่างคือหนทางเดียวที่ข้าจะคืนความสงบให้จิตใจตัวเองได้"',
      eventTag: '🕰️ ตำนานดาบ Rakuyo',
      statChanges: { crowCurse: -8, sanity: 5, insight: 2 },
    },
  ];
  return pickFresh(pool, 'npc_maria');
}
