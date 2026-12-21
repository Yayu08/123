import { GameStats } from '../types/game';

export type InsightTier = 'clear' | 'uneasy' | 'pierced' | 'eldritch';

export interface GreatOneClue {
  flagKey: string;
  index: number;
  title: string;
  choiceText: string;
  whisperPrompt: string;
  speaker: string;
  narrative: string;
  quote: string;
  sanityLoss: number;
  insightGain: number;
  obsessionGain: number;
}

export const GREAT_ONE_CLUES: GreatOneClue[] = [
  {
    flagKey: 'great_one_clue_oedon',
    index: 1,
    title: 'สุรเสียงไร้รูปแห่งโอเดียน (Formless Oedon)',
    choiceText: '👁️ [ภาพหลอน] เงี่ยหูฟังเสียงสะอื้นไร้ร่างที่ลอดออกมาจากเลือดบนพื้นหิน...',
    whisperPrompt: 'จงเงี่ยหูฟังสิ... เลือดทุกหยดมีเสียงร้องไห้ของทารกไร้รูป...',
    speaker: '??? (เสียงกระซิบจากมิติอื่น)',
    narrative:
      'ขอบสายตาของคุณพลันพร่ามัวไปด้วยหมอกสีม่วงเยือกเย็น! เสียงฝีเท้าและกำแพงห้องขังละลายหายไปชั่วครู่ แทนที่ด้วยเสียงสะท้อนก้องในกะโหลก — ราวกับมีมหาสมุทรแห่งโลหิตกำลังกระเพื่อมอยู่ใต้ฐานรากของสุสานโอเดียน...',
    quote:
      '"โอเดียนมิเคยมีกายา... ท่านดำรงอยู่ในเสียงกระซิบ ในน้ำคร่ำ และในหยาดโลหิตที่เจ้าทั้งหลายต่างแย่งชิงกันดื่มกิน... แม้แต่เลือดปาฏิหาริย์ของเจ้า ก็คือเศษเสี้ยวแห่งการประสูติอันมิอาจหลีกเลี่ยง"',
    sanityLoss: 18,
    insightGain: 6,
    obsessionGain: 8,
  },
  {
    flagKey: 'great_one_clue_amygdala',
    index: 2,
    title: 'ดวงตานับร้อยเหนือยอดวิหาร (The Unseen Watchers)',
    choiceText: '👁️ [ภาพหลอน] เงยหน้ามองผ่านเพดานหินไปยังดวงตาที่จ้องลงมาจากความมืด...',
    whisperPrompt: 'พวกมันเกาะอยู่ตรงนั้นเสมอ... ตั้งแต่ก่อนเจ้าจะเกิด...',
    speaker: '??? (เงาร่างเหนือยอดหอคอย)',
    narrative:
      'เมื่อคุณเงยหน้าขึ้นตามแรงดึงดูดอันเย็นเฉียบ เพดานหินของยาร์แธมกลับโปร่งใสราวแก้วบาง! เหนือหลังคามหาวิหารมีสิ่งมีชีวิตร่างมหึมาแขนเรียวยาวเกาะตรึงอยู่ทุกมุมตึก ศีรษะที่เต็มไปด้วยรูพรุนนับร้อยหันขวับลงมาจับจ้องคุณพร้อมกัน!',
    quote:
      '"น่าสมเพช... มนุษย์ช่างตาบอดเสียจริง เผ่าพันธุ์ที่ต่ำต้อยสร้างวิหารขึ้นสวดภาวนา โดยไม่เคยรู้เลยว่าเทพเจ้าที่พวกตนกลัวเกรง กำลังก้มมองและหัวเราะอยู่เหนือยอดหอคอยมานับร้อยปี"',
    sanityLoss: 20,
    insightGain: 6,
    obsessionGain: 9,
  },
  {
    flagKey: 'great_one_clue_rom',
    index: 3,
    title: 'ม่านลวงตาของแมงมุมไร้สติ (The Vacuous Veil)',
    choiceText: '👁️ [ภาพหลอน] ยื่นมือฉีกม่านหมอกสีเงินที่ปิดบังดวงจันทร์ปลอมเบื้องบน...',
    whisperPrompt: 'ค่ำคืนนี้ไม่เคยจบลง... ดวงจันทร์ที่เจ้าเห็นเป็นเพียงผ้าคลุม...',
    speaker: '??? (เสียงกล่องดนตรีแตกร้าว)',
    narrative:
      'คุณรู้สึกเหมือนปลายนิ้วสัมผัสเข้ากับเส้นใยแมงมุมเย็นเฉียบที่ขึงกั้นท้องฟ้า! เสียงกล่องดนตรีเพี้ยนโทนดังแทรกเข้ามาในหู ขณะผืนฟ้าแตกออกเป็นรอยร้าวสีม่วงอมชาดเผยให้เห็นทะเลสาบนิรันดร์อันว่างเปล่า...',
    quote:
      '"แมงมุมผู้โง่เขลาซ่อนพิธีกรรมทั้งหมดไว้ใต้แสงจันทร์สีขาว เพื่อให้จิตใจอันเปราะบางของชาวเมืองไม่ต้องแตกสลาย... ทว่าบัดนี้ม่านนั้นกำลังฉีกขาดแล้ว และดวงจันทร์สีเลือดจะทวงคืนหนี้ของมัน"',
    sanityLoss: 20,
    insightGain: 7,
    obsessionGain: 10,
  },
  {
    flagKey: 'great_one_clue_kos',
    index: 4,
    title: 'คำสาปคลื่นทะเลแห่งคอส (Curse of the Coast)',
    choiceText: '👁️ [ภาพหลอน] ก้มลงดมกลิ่นเกลือทะเลที่ลอยคละคลุ้งแทนกลิ่นคาวเลือด...',
    whisperPrompt: 'จงชดใช้แก่บุตรของนาง... นักล่าทุกคนต้องจมในฝันร้าย...',
    speaker: '??? (เสียงคลื่นสีดำ)',
    narrative:
      'ความหนาวชื้นของลมทะเลพัดกระแทกใบหน้าคุณทั้งที่ไม่มีมหาสมุทรใกล้ยาร์แธมเลยแม้แต่น้อย! ภาพชายหาดสีเทาที่มีเงาร่างสีขาวซีดนอนทอดกายซ้อนทับกับพื้นห้องขัง พร้อมเสียงสาปแช่งจากผู้ล่วงลับ...',
    quote:
      '"จงสาปแช่งเหล่านักล่า... จงสาปแช่งลูกหลานของพวกมันตลอดกาล... เพื่อบุตรชายแห่งคอสที่ถูกพรากไปกลางหอวิจัยโลหิตของศาสนจักร!"',
    sanityLoss: 22,
    insightGain: 7,
    obsessionGain: 10,
  },
  {
    flagKey: 'great_one_clue_moon',
    index: 5,
    title: 'เจตจำนงใต้จันทราสีเลือด (The Crimson Host)',
    choiceText: '👁️ [ภาพหลอน] ขานรับเสียงเพรียกสีม่วงจากด้านหลังเงาของนักล่าตรงหน้า...',
    whisperPrompt: 'จงมอบตาของเจ้าให้ข้า... แล้วเราจะอยู่เหนือความมืดและค่ำคืนนี้...',
    speaker: '??? (เงาสุรเสียงใต้จันทราสีเลือด)',
    narrative:
      'เงาของบุคคลตรงหน้าคุณยืดขยายผิดสัดส่วนจนทาบทับเต็มผนังหิน! ในเสี้ยววินาทีที่หัวใจหยุดเต้น คุณกลับมองเห็น "ด้ายสีแดงจางๆ" นับไม่ถ้วนที่ผูกโยงนักล่า อีกาโลหิต และตัวคุณเองเข้ากับบางสิ่งอันมหึมาเหนือท้องฟ้ายามราตรี...',
    quote:
      '"ทุกการล่า ทุกคำสัญญา ทุกหยดเลือดที่เจ้าถ่ายให้แก่กัน... ล้วนเป็นอาหารของฝันร้ายไร้ขอบเขต หากเจ้ากล้าที่จะมีดวงตาเพิ่มขึ้นอีกสักคู่ บางทีเจ้าอาจไม่ใช่เหยื่อ... แต่เป็นผู้กำเนิดใหม่แห่งรุ่งอรุณ!"',
    sanityLoss: 24,
    insightGain: 8,
    obsessionGain: 12,
  },
];

const RECURRING_HALLUCINATIONS: Array<{
  choiceText: string;
  speaker: string;
  narrative: string;
  quote: string;
  sanityLoss: number;
  insightGain: number;
  obsessionGain: number;
}> = [
  {
    choiceText: '👁️ [ภาพหลอน] "...เขาไม่ได้มองเจ้า เขากำลังมองทะลุม่านความมืดด้านหลังเจ้า!"',
    speaker: '??? (เสียงกระซิบจากมิติอื่น)',
    narrative:
      'เสียงหัวเราะแผ่วเบาดังก้องอยู่ข้างใบหูซ้ายทั้งที่ไม่มีใครยืนอยู่ตรงนั้น! ลวดลายบนผนังหินบิดเบี้ยวกลายเป็นดวงตาที่กะพริบพร้อมเสียงหัวใจของคุณ...',
    quote: '"ดวงตาเปิดกว้างเกินไปแล้ว หมอน้อย... ยิ่งเจ้ามองเห็นความจริงมากเท่าใด ความเป็นมนุษย์ของเจ้าก็ยิ่งเลือนหายไปเท่านั้น"',
    sanityLoss: 16,
    insightGain: 4,
    obsessionGain: 7,
  },
  {
    choiceText: '👁️ [ภาพหลอน] กลั้นหายใจฟังเสียงขูดประตูเหล็กจากโลกที่ไม่มีอยู่จริง...',
    speaker: '??? (เสียงกระซิบในความว่างเปล่า)',
    narrative:
      'โลกทั้งใบเงียบสงัดลงอย่างน่าขนลุก ก่อนจะมีเสียงเล็บยาวขูดครูดไปตามกรอบสายตาของคุณทีละนิ้ว! เลือดสีม่วงจางๆ ไหลซึมจากรอยแยกอากาศก่อนจะสลายกลายเป็นละอองแสง...',
    quote: '"ข้ากำลังมองเจ้าอยู่... จงจำไว้ว่าไม่มีกำแพงไหนกั้นสายตาของเทพบรรพกาลได้!"',
    sanityLoss: 18,
    insightGain: 4,
    obsessionGain: 8,
  },
  {
    choiceText: '👁️ [ภาพหลอน] "อย่าวางใจเสียงหายใจของเขา... สิ่งนั้นอาจไม่ใช่ตัวเขาแล้ว"',
    speaker: '??? (เสียงระแวงใต้กะโหลก)',
    narrative:
      'ชั่วพริบตาหนึ่ง ใบหน้าของคนที่ยืนอยู่ตรงหน้าคุณพลันพร่าซ้อนเป็นเงาร่างไร้หน้าตาที่กำลังยิ้มกว้างอย่างบิดเบี้ยว ก่อนจะกลับคืนเป็นปกติราวกับไม่มีอะไรเกิดขึ้น...',
    quote: '"เราถูกขังอยู่ในความฝันของใครบางคน... ตื่นสิ... หรือว่าถ้าตื่นขึ้นมา เราจะหายไปตลอดกาล?"',
    sanityLoss: 17,
    insightGain: 5,
    obsessionGain: 9,
  },
];

export function getInsightTier(insight: number): InsightTier {
  if (insight >= 80) return 'eldritch';
  if (insight >= 60) return 'pierced';
  if (insight >= 40) return 'uneasy';
  return 'clear';
}

export function getUnlockedGreatOneClueCount(stats: GameStats): number {
  const flags = stats.storyFlags || {};
  return GREAT_ONE_CLUES.filter((clue) => Boolean(flags[clue.flagKey])).length;
}

export interface HallucinationChoicePayload {
  text: string;
  isClue: boolean;
  flagKey?: string;
  clueTitle?: string;
  clueIndex?: number;
  speaker: string;
  narrative: string;
  quote: string;
  sanityLoss: number;
  insightGain: number;
  obsessionGain: number;
}

export function getHallucinationChoiceForScene(
  stats: GameStats,
  seedString: string
): HallucinationChoicePayload | null {
  if ((stats.insight ?? 0) < 60) return null;

  const flags = stats.storyFlags || {};
  const lockedClues = GREAT_ONE_CLUES.filter((c) => !flags[c.flagKey]);

  let hash = 0;
  for (let i = 0; i < seedString.length; i++) {
    hash = (hash * 31 + seedString.charCodeAt(i)) >>> 0;
  }

  if (lockedClues.length > 0) {
    const picked = lockedClues[hash % lockedClues.length];
    return {
      text: picked.choiceText,
      isClue: true,
      flagKey: picked.flagKey,
      clueTitle: picked.title,
      clueIndex: picked.index,
      speaker: picked.speaker,
      narrative: picked.narrative,
      quote: picked.quote,
      sanityLoss: picked.sanityLoss,
      insightGain: picked.insightGain,
      obsessionGain: picked.obsessionGain,
    };
  }

  const fallback = RECURRING_HALLUCINATIONS[hash % RECURRING_HALLUCINATIONS.length];
  return {
    text: fallback.choiceText,
    isClue: false,
    speaker: fallback.speaker,
    narrative: fallback.narrative,
    quote: fallback.quote,
    sanityLoss: fallback.sanityLoss,
    insightGain: fallback.insightGain,
    obsessionGain: fallback.obsessionGain,
  };
}
