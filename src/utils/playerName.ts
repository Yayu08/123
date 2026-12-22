import { CompanionId, GameStats } from '../types/game';

export interface YharnamNamePreset {
  name: string;
  origin: string;
}

export const YHARNAM_NAME_PRESETS: YharnamNamePreset[] = [
  { name: 'เอลีน่า', origin: 'Yharnam Clinic' },
  { name: 'คาสเซียน', origin: 'Cathedral Ward' },
  { name: 'เวสเปอร์', origin: 'Byrgenwerth' },
  { name: 'เซเลสเต้', origin: 'Cainhurst' },
  { name: 'ลูเซียน', origin: 'Old Yharnam' },
  { name: 'อิโซลด์', origin: 'Astral Clocktower' },
  { name: 'Adelaide', origin: 'Healing Church' },
  { name: 'Lucian', origin: 'Oedon Chapel' },
  { name: 'Isolde', origin: 'Cainhurst Spire' },
  { name: 'Corvus', origin: 'Hunter of Hunters' },
  { name: 'Seraphina', origin: 'Lumenflower Garden' },
  { name: 'Evelyn', origin: 'Vileblood Heir' },
  { name: 'Alaric', origin: 'Old Yharnam' },
  { name: 'Ophelia', origin: 'Moonlit Ward' },
];

export type CanonEasterEggId = 'maria' | 'eileen' | 'annalise' | 'gehrman' | 'flora';

export interface CanonEasterEggReaction {
  id: CanonEasterEggId;
  matchedLabel: string;
  speaker: string;
  reactionText: string;
  statDelta: Partial<GameStats>;
}

export interface CrossRunNameEvaluation {
  kind: 'same_name' | 'changed_name';
  speaker: string;
  reactionText: string;
  statDelta: Partial<GameStats>;
}

export function sanitizePlayerName(raw: string): string {
  // Remove control characters and collapse multiple spaces
  return raw
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 24);
}

export function validatePlayerName(raw: string): {
  valid: boolean;
  cleaned: string;
  error?: string;
} {
  const cleaned = sanitizePlayerName(raw);
  if (cleaned.length < 2) {
    return {
      valid: false,
      cleaned,
      error: 'กรุณากรอกชื่ออย่างน้อย 2 ตัวอักษร (รองรับทั้งภาษาไทยและอังกฤษ)',
    };
  }
  const hasValidChars = /^[\u0E00-\u0E7Fa-zA-Z0-9\s\-'.·]+$/.test(cleaned);
  if (!hasValidChars) {
    return {
      valid: false,
      cleaned,
      error: 'ใช้ได้เฉพาะตัวอักษรภาษาไทย อังกฤษ ตัวเลข เว้นวรรค หรือขีดกลาง (-)',
    };
  }
  return { valid: true, cleaned };
}

export function getRandomYharnamName(excludeName?: string): string {
  const pool = YHARNAM_NAME_PRESETS.filter(
    (p) => p.name.toLowerCase() !== (excludeName || '').trim().toLowerCase()
  );
  const chosen = pool[Math.floor(Math.random() * pool.length)] || YHARNAM_NAME_PRESETS[0];
  return chosen.name;
}

export function isNameAskingConditionMet(stats: GameStats): boolean {
  if (stats.playerName && stats.playerName.trim().length > 0) return false;
  return (
    stats.day >= 4 ||
    stats.intimacy >= 25 ||
    stats.crowAffinity >= 25 ||
    (stats.crowIntimacy ?? 5) >= 25
  );
}

const CANON_PATTERNS: Array<{
  id: CanonEasterEggId;
  matchedLabel: string;
  tokens: string[];
}> = [
  {
    id: 'maria',
    matchedLabel: 'Maria (ท่านหญิงมาเรีย)',
    tokens: ['maria', 'ladymaria', 'มาเรีย', 'เลดี้มาเรีย', 'ท่านมาเรีย'],
  },
  {
    id: 'eileen',
    matchedLabel: 'Eileen (ไอลีน อีกาเฒ่า)',
    tokens: ['eileen', 'eileenthecrow', 'ไอลีน', 'อีกาเฒ่าไอลีน'],
  },
  {
    id: 'annalise',
    matchedLabel: 'Annalise (ราชินีแอนนาลิส)',
    tokens: ['annalise', 'queenannalise', 'แอนนาลิส', 'อันนาลีส', 'แอนนาลิซ', 'อันนาลิซ', 'อนาลิส'],
  },
  {
    id: 'gehrman',
    matchedLabel: 'Gehrman (เกอร์มาน นักล่าคนแรก)',
    tokens: ['gehrman', 'german', 'เกอร์มาน', 'เกอห์มาน', 'แกร์มัน', 'เกอร์แมน'],
  },
  {
    id: 'flora',
    matchedLabel: 'Flora (Moon Presence)',
    tokens: ['flora', 'moonpresence', 'ฟลอร่า', 'ฟลอรา'],
  },
];

export function detectCanonNameEasterEgg(
  chosenName: string,
  askedBy: 'hunter' | 'crow'
): CanonEasterEggReaction | null {
  const normalized = chosenName.toLowerCase().replace(/[\s\-'.·]+/g, '');
  const matched = CANON_PATTERNS.find((entry) =>
    entry.tokens.some((tok) => normalized === tok || normalized.includes(tok))
  );
  if (!matched) return null;

  const isCrow = askedBy === 'crow';
  const speaker = isCrow ? 'อีกาโลหิตแห่งเคนเฮิร์สต์' : 'นักล่าปริศนา';

  switch (matched.id) {
    case 'maria':
      return {
        id: 'maria',
        matchedLabel: matched.matchedLabel,
        speaker,
        reactionText: isCrow
          ? `...ชั่วพริบตาหนึ่ง ดาบชิคาเงะในมืออีกาโลหิตชะงักค้างกลางอากาศ เสียงลมหายใจใต้หน้ากากเหล็กขาดห้วงไปครู่หนึ่ง\n\n"${chosenName}... งั้นรึ? เจ้ากล้าเอ่ยนามต้องห้ามแห่งหอนาฬิกาดารานั่นออกมาได้อย่างไร... ทั้งสายเลือด ทั้งแววตานั่น—หรือว่าเจ้ากำลังล้อเล่นกับความตาย?"`
          : `คำพูดของเขาหยุดชะงักลงกะทันหัน มือที่กำด้ามซอว์คลีฟเวอร์สั่นสะท้านเล็กน้อยจนโลหะส่งเสียงกระทบกันเบาๆ\n\n"...${chosenName}? เจ้า... เจ้าไปได้ยินชื่อนั้นมาจากที่ใดกัน?! อย่าได้นำนามของสตรีแห่งหอนาฬิกาดารามาเอ่ยซ้ำในห้องขังมืดมิดนี้อีกเป็นอันขาด... แต่หากนั่นเป็นชื่อของเจ้าจริงๆ ข้าจะไม่มีวันปล่อยให้เจ้าต้องพบชะตากรรมเดียวกับนาง"`,
        statDelta: {
          insight: 4,
          sanity: -3,
          ...(isCrow ? { crowAwareness: 8, crowObsession: 5 } : { hunterAwareness: 8, obsession: 5 }),
        },
      };
    case 'eileen':
      return {
        id: 'eileen',
        matchedLabel: matched.matchedLabel,
        speaker,
        reactionText: isCrow
          ? `เสียงหัวเราะเย็นเยียบใต้หน้ากากเหล็กหยุดนิ่งลงฉับพลัน จิตสังหารสีเลือดแผ่ซ่านออกมาจนอากาศรอบตัวเย็นยะเยือก\n\n"...${chosenName}? ชื่อนั้นมันของนังอีกาเฒ่าผู้ทรยศแห่งภาคี Hunter of Hunters... เจ้าแอบสมคบคิดกับมัน หรือตั้งใจยั่วโทสะข้ากันแน่?!"`
          : `เขาขมวดคิ้วแน่นใต้ปีกหมวก จ้องลึกเข้ามาในดวงตาของคุณราวกับกำลังสืบค้นความจริง\n\n"...${chosenName}? ช่างเป็นชื่อเดียวกับ 'อีกาเฒ่า' ผู้เฝ้าล่าเหล่านักล่าที่เสียสติเสียจริง... หวังว่าเจ้าจะไม่ได้ถูกส่งมาสืบเรื่องของข้าหรอกนะ"`,
        statDelta: {
          insight: 3,
          ...(isCrow ? { crowAwareness: 7, crowGuardedness: 5 } : { hunterAwareness: 6, guardedness: 4 }),
        },
      };
    case 'annalise':
      return {
        id: 'annalise',
        matchedLabel: matched.matchedLabel,
        speaker,
        reactionText: isCrow
          ? `ร่างสูงสง่าในชุดคลุมขนอีกาถึงกับก้าวถอยหลังไปครึ่งก้าว มือที่กุมดาบชิคาเงะสั่นเทาอย่างไม่อาจปิดบัง\n\n"...${chosenName}?! นั่นมันพระนามขององค์ราชินีแห่งเคนเฮิร์สต์ผู้เป็นอมตะ! ...เหตุใดหมอน้อยเช่นเจ้าจึงถือครองนามเดียวกับพระนางได้... ช่างน่าพิศวงและน่าลุ่มหลงจนข้าแทบคลั่ง"`
          : `นัยน์ตาของนักล่าเบิกกว้างขึ้นด้วยความตื่นตระหนกและคลางแคลงใจในทันที\n\n"...${chosenName}? เจ้ากล้าใช้ชื่อเดียวกับราชินีแห่งพวก Vileblood ที่ศาสนจักรสาปส่งเลยงั้นรึ?! ...เงียบปากไว้ อย่าเผลอเอ่ยนามนี้ต่อหน้าพวกนักบวชหรือเพชฌฆาตอัลเฟรดเด็ดขาด เข้าใจไหม!"`,
        statDelta: {
          insight: 4,
          ...(isCrow ? { crowAffinity: 6, crowAwareness: 8 } : { churchSuspicion: 4, hunterAwareness: 7 }),
        },
      };
    case 'gehrman':
      return {
        id: 'gehrman',
        matchedLabel: matched.matchedLabel,
        speaker,
        reactionText: isCrow
          ? `เขายืนนิ่งเงียบไปเนิ่นนานก่อนจะแค่นเสียงในลำคออย่างเยือกเย็น\n\n"...${chosenName}... ชื่อของนักล่าคนแรกผู้ถูกจองจำอยู่ในความฝันอันเป็นนิรันดร์ เจ้าเป็นใครกันแน่ ถึงได้เลือกเอ่ยนามที่แม้แต่กาลเวลายังไม่อาจกลืนกิน?"`
          : `ลมหายใจของเขาติดขัดไปชั่วขณะ แววตาที่เคยเย็นชากลับสั่นไหวด้วยความทรงจำอันขมขื่น\n\n"...${chosenName}?! ...เจ้าไม่ควรรู้จักชื่อนั้น ด้วยซ้ำไป... นักล่าคนแรกผู้น่าสงสารคนนั้น... เหตุใดเสียงกระซิบของโลกใบนี้จึงส่งเจ้ามาพร้อมนามนั้นกัน?"`,
        statDelta: {
          insight: 5,
          sanity: -4,
          ...(isCrow ? { crowAwareness: 9 } : { hunterAwareness: 10, obsession: 4 }),
        },
      };
    case 'flora':
      return {
        id: 'flora',
        matchedLabel: matched.matchedLabel,
        speaker,
        reactionText: `ทันใดนั้น อากาศรอบตัวพลันบิดเบี้ยวพร้อมเสียงระฆังจันทราที่ดังสะท้อนจากเบื้องบน... ทั้งดวงตาของ${speaker}และเงาในห้องขังต่างหยุดชะงักลงพร้อมกัน\n\n"...${chosenName}..." เสียงกระซิบซ้อนทับดังก้องในกะโหลกศีรษะของคุณ ราวกับอสูรกายแห่งดวงจันทร์สีเลือดกำลังเงี่ยหูฟังนามที่เจ้าเพิ่งเอ่ย — "${chosenName}... เจ้ากล้าขานพระนามลับของมารดาแห่งความฝันเลยงั้นหรือ..."`,
        statDelta: {
          insight: 7,
          sanity: -6,
          hunterAwareness: 8,
          crowAwareness: 8,
        },
      };
  }
}

export function evaluateCrossRunPlayerName(
  chosenName: string,
  cycleNumber: number,
  lastPlayerName: string | undefined,
  askedBy: 'hunter' | 'crow'
): CrossRunNameEvaluation | null {
  if (cycleNumber < 2 || !lastPlayerName || !lastPlayerName.trim()) {
    return null;
  }

  const prev = lastPlayerName.trim();
  const isSame = chosenName.trim().toLowerCase() === prev.toLowerCase();
  const isCrow = askedBy === 'crow';
  const speaker = isCrow ? 'อีกาโลหิตแห่งเคนเฮิร์สต์' : 'นักล่าปริศนา';

  if (isSame) {
    return {
      kind: 'same_name',
      speaker,
      reactionText: isCrow
        ? `...ทันทีที่ริมฝีปากของคุณเอ่ยนาม "${chosenName}" อีกาโลหิตก็ชะงักค้าง ปลายนิ้วใต้ถุงมือหนังสีดำลูบไล้คมดาบชิคาเงะช้าๆ\n\n"...${chosenName}... แปลกเสียจริง ทั้งที่เจ้าเพิ่งบอกข้าเป็นครั้งแรก แต่เสียงกระซิบในสายเลือดของข้ากลับก้องชื่อ '${chosenName}' ซ้ำแล้วซ้ำเล่าราวกับข้าเคยเรียกเจ้าเช่นนี้มาแล้วนับร้อยค่ำคืน..."`
        : `...เมื่อชื่อ "${chosenName}" หลุดออกจากริมฝีปากของคุณ เงาร่างสูงโปร่งของเขากลับแข็งทื่อลงในเงามืด ดวงตาสีเลือดจ้องมองตรงมาไม่กะพริบ\n\n"...${chosenName}... ทำไมทันทีที่ได้ยินชื่อนี้ หัวใจของข้ากลับเต้นรัวราวกับเคยเอ่ยเรียกชื่อ '${chosenName}' ซ้ำแล้วซ้ำเล่าในฝันร้ายที่พังทลายไปแล้ว... เจ้าไม่ใช่คนที่เพิ่งมาถึงที่นี่เป็นครั้งแรกใช่ไหม?"`,
      statDelta: isCrow
        ? { crowAwareness: 12, crowObsession: 5, insight: 2 }
        : { hunterAwareness: 12, obsession: 5, insight: 2 },
    };
  }

  return {
    kind: 'changed_name',
    speaker,
    reactionText: isCrow
      ? `ดวงตาสีเลือดใต้หน้ากากเหล็กหรี่แคบลงอย่างเย็นเยียบ เขาก้าวประชิดจนปลายดาบชิคาเงะแทบแตะปลายคางของคุณ\n\n"...'${chosenName}' อย่างนั้นรึ? หึ... อย่าคิดจะมาปั้นเรื่องโกหกข้าเลย เมื่อวัฏจักรก่อนเจ้ายังใช้ชื่อว่า '${prev}' อยู่แท้ๆ... คิดว่าแค่เปลี่ยนชื่อใหม่แล้วจะหนีพ้นจากความทรงจำและพันธนาการโลหิตของข้าได้งั้นหรือ?"`
      : `เขาก้าวเข้ามาประชิดซี่กรงจนเงาทะมึนบดบังแสงตะเกียงทั้งหมด ฝ่ามือหนายื่นมาจับซี่เหล็กแน่นจนข้อนิ้วขาวซีด\n\n"...${chosenName}? อย่ามาโกหกข้า... เมื่อรอบก่อนเจ้ายังบอกข้าว่าเจ้าชื่อ '${prev}' อยู่เลย! ...คิดจะเปลี่ยนชื่อใหม่แล้วแสร้งทำเป็นคนแปลกหน้าเพื่อหนีความทรงจำของรอบก่อนจากข้าอย่างนั้นรึ?!"`,
    statDelta: isCrow
      ? { crowAwareness: 15, crowObsession: 7, sanity: -3 }
      : { hunterAwareness: 15, obsession: 7, sanity: -3 },
  };
}

function stableHash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Naturally weaves `playerName` into game text alongside "เจ้า" / "หมอ":
 * - Always substitutes explicit `{playerName}` / `{{playerName}}` tokens.
 * - Uses deterministic line hashing + Thai boundary checks to swap a subset of
 *   vocative "หมอน้อย" / "หมอ" / "เจ้า" mentions into `playerName` so characters
 *   alternate organically between calling the player's chosen name and "เจ้า"/"หมอ".
 */
export function personalizeTextWithPlayerName(
  text: string,
  playerName?: string,
  seedHint = ''
): string {
  if (!text) return text;
  const cleanName = playerName?.trim();

  if (!cleanName) {
    return text.replace(/\{\{?playerName\}?\}/g, 'เจ้า');
  }

  let output = text.replace(/\{\{?playerName\}?\}/g, cleanName);

  // Skip system/UI-like meta notices that aren't spoken or whispered
  if (output.includes('บันทึกสำเร็จ') || output.includes('โหลดเซฟ')) {
    return output;
  }

  // Only weave into text that contains dialogue quotes, whispers, or direct address
  const looksSpokenOrWhisper =
    /[""“”「]/.test(output) ||
    output.includes('หมอน้อย') ||
    output.includes('เจ้า') ||
    seedHint.includes('กระซิบ') ||
    seedHint.includes('Great') ||
    seedHint.includes('อีกา') ||
    seedHint.includes('นักล่า') ||
    seedHint.includes('ไอลีน') ||
    seedHint.includes('อัลเฟรด') ||
    seedHint.includes('วอลเตอร์') ||
    seedHint.includes('ราชินี');

  if (!looksSpokenOrWhisper) {
    return output;
  }

  // If the line already explicitly mentions the player's name, don't force additional swaps
  if (output.includes(cleanName)) {
    return output;
  }

  const hash = stableHash(`${seedHint}|${output.slice(0, 72)}`);
  // Interleave organically (~65% of eligible lines get 1 natural name insertion, mixing with "เจ้า"/"หมอ")
  if (hash % 10 >= 7) {
    return output;
  }

  let swapped = false;

  // 1. Replace endearing vocative "หมอน้อย" first when present
  if (/หมอน้อย/.test(output)) {
    output = output.replace(/หมอน้อย/, () => {
      swapped = true;
      return cleanName;
    });
  }

  // 2. Otherwise replace safe standalone vocative/possessive "เจ้า" (never compounds like เจ้าของ, เจ้าหญิง, พระเจ้า)
  if (!swapped) {
    const safeJaoRegex =
      /(?<=[\s""“「(]|^|ของ|แก่|กับ|ให้|เรียก|ชื่อ|ตัว)เจ้า(?=[\s,.!?…"”」)]|$|...)/g;
    const matches = Array.from(output.matchAll(safeJaoRegex));
    if (matches.length > 0) {
      // Pick one match deterministically (often first or second) so other mentions stay "เจ้า"
      const pickIdx = hash % Math.min(matches.length, 2);
      const target = matches[pickIdx];
      if (target && typeof target.index === 'number') {
        output =
          output.slice(0, target.index) +
          cleanName +
          output.slice(target.index + target[0].length);
        swapped = true;
      }
    }
  }

  // 3. Fallback: safe standalone "หมอ" (excluding compounds like หมอผี, หมอยา, หมอหลวง)
  if (!swapped) {
    const safeDoctorRegex = /(?<=[\s""“「(]|^|ของ|กับ|ให้|เรียก)หมอ(?=[\s,.!?…"”」)]|$)/g;
    const match = safeDoctorRegex.exec(output);
    if (match && typeof match.index === 'number') {
      output =
        output.slice(0, match.index) +
        cleanName +
        output.slice(match.index + match[0].length);
    }
  }

  return output;
}

export function getNameAskingPromptText(askedBy: 'hunter' | 'crow'): {
  speaker: string;
  eventTag: string;
  promptText: string;
} {
  if (askedBy === 'crow') {
    return {
      speaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
      eventTag: '🩸 เอ่ยนามแห่งโลหิต (Blood Naming)',
      promptText:
        'อีกาโลหิตหยุดปลายดาบชิคาเงะลงอย่างเชื่องช้า ก่อนหันหน้ากากเหล็กสีเงินเข้ามาใกล้จนคุณสัมผัสได้ถึงลมหายใจอุ่น\n\n"โลหิตของเจ้าช่างพิเศษนัก... จงเอ่ยนามของเจ้าแก่ข้าเถิด ข้าอยากจดจำชื่อของผู้ที่เป็นเจ้าของเลือดนี้"',
    };
  }
  return {
    speaker: 'นักล่าปริศนา',
    eventTag: '🕯️ นามของผู้เฝ้าไข้ (True Name)',
    promptText:
      'นักล่าเอนตัวพิงลูกกรงเหล็กพลางทอดสายตาลงมองผ้าพันแผลบนท่อนแขนของตัวเอง ก่อนเงยหน้าขึ้นสบตากับคุณในความสลัว\n\n"ข้าให้เจ้าทำแผลให้มาตั้งหลายครั้ง แต่ยังไม่รู้แม้กระทั่งชื่อของเจ้าเลย... บอกชื่อของเจ้ามาสิ ข้าจะได้เรียกเจ้าได้ถูกต้อง"',
  };
}

export function getOtherCompanionNameAcknowledgment(
  companion: 'hunter' | 'crow',
  playerName: string
): {
  speaker: string;
  eventTag: string;
  text: string;
  statDelta: Partial<GameStats>;
} {
  if (companion === 'crow') {
    return {
      speaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
      eventTag: '🪶 อีกาโลหิตรับรู้นามของเจ้า',
      text: `อีกาโลหิตแค่นหัวเราะในลำคอเบาๆ เมื่อสายลมหนาวพัดผ่านชายผ้าคลุมขนนก\n\n"ไม่ต้องทำหน้าประหลาดใจไปหรอก... '${playerName}' ชื่อที่ไพเราะใช้ได้นี่ ข้าได้ยินไอ้หมาเฝ้าห้องขังนั่นเผลอพึมพำนามของเจ้าในสายลมแล้ว — แต่จำไว้เสียให้ดี ว่าคนที่มีสิทธิ์เอ่ยเรียกชื่อ '${playerName}' ด้วยน้ำเสียงแบบนั้น... ควรมีเพียงข้าคนเดียวเท่านั้น"`,
      statDelta: { crowAffinity: 2, crowAwareness: 3 },
    };
  }
  return {
    speaker: 'นักล่าปริศนา',
    eventTag: '👁️ นักล่ารับรู้นามของเจ้า',
    text: `นักล่าจ้องมองคุณนิ่งงันครู่หนึ่งก่อนจะเอ่ยนามของคุณออกมาด้วยน้ำเสียงทุ้มต่ำ\n\n"...'${playerName}' งั้นรึ? ข้าได้กลิ่นหมอกและเสียงกระซิบของไอ้อีกาเคนเฮิร์สต์นั่นเรียกชื่อนี้... เจ้ากล้าเอ่ยนามจริงให้มันรู้ก่อนข้าเลยรึไง? ต่อไปนี้ข้าจะเป็นคนเรียกชื่อ '${playerName}' ให้ดังกว่ามันเอง"`,
    statDelta: { obsession: 3, hunterAwareness: 3 },
  };
}

export function getCompanionDisplayRole(companion: CompanionId): string {
  switch (companion) {
    case 'crow':
      return 'อีกาโลหิตแห่งเคนเฮิร์สต์';
    case 'eileen':
      return 'ไอลีน อีกาเฒ่า';
    case 'alfred':
      return 'อัลเฟรด';
    case 'valtr':
      return 'วอลเตอร์ จ้าวแห่งสมาพันธ์';
    case 'annalise':
      return 'ราชินี Annalise';
    default:
      return 'นักล่าปริศนา';
  }
}
