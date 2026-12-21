import { CrowPose, GameStats, HunterPose } from '../types/game';

export interface CrowActionReaction {
  speaker: string;
  narrative: string;
  quote: string;
  pose: CrowPose;
  eventTag: string;
  statChanges: {
    crowGuardedness?: number;
    crowAffinity?: number;
    crowIntimacy?: number;
    crowObsession?: number;
    crowCurse?: number;
    sanity?: number;
    intimacy?: number;
    guardedness?: number;
    obsession?: number;
    churchSuspicion?: number;
  };
  unlockCG?: string;
}

export interface JealousyClashData {
  tag: string;
  narrative: string;
  hunterLine: string;
  crowLine: string;
  choices: Array<{
    text: string;
    outcomeSpeaker: string;
    outcomeText: string;
    statChanges: {
      intimacy?: number;
      obsession?: number;
      guardedness?: number;
      crowAffinity?: number;
      crowGuardedness?: number;
      crowIntimacy?: number;
      crowObsession?: number;
      crowCurse?: number;
      sanity?: number;
    };
    triggerSecretDuel?: boolean;
  }>;
}

export interface SecretDuelFollowUpEvent {
  target: 'hunter' | 'crow';
  speaker: string;
  tag: string;
  narrative: string;
  quote: string;
  hunterPose?: HunterPose;
  crowPose?: CrowPose;
  choices: Array<{
    text: string;
    outcomeSpeaker: string;
    outcomeText: string;
    hunterPose?: HunterPose;
    crowPose?: CrowPose;
    setStoryFlag?: string;
    statChanges: {
      intimacy?: number;
      familiarity?: number;
      obsession?: number;
      guardedness?: number;
      crowAffinity?: number;
      crowGuardedness?: number;
      crowIntimacy?: number;
      crowObsession?: number;
      crowCurse?: number;
      sanity?: number;
    };
  }>;
}

export function getCrowEncounterIntro(stats: GameStats): {
  narrative: string;
  quote: string;
  pose: CrowPose;
} {
  if (stats.crowAffinity > 75 && stats.crowGuardedness < 25) {
    return {
      pose: 'unmasked',
      narrative:
        'ใต้แสงจันทร์สีเงินกลางสวนร้างหลังโบสถ์ (Secret Back Courtyard Garden) อีกาโลหิตแห่งเคนเฮิร์สต์ถอดหมวกเกราะเหล็กออกถือไว้ใต้แขน เผยเรือนผมสีเงินปลิวไสวท่ามกลางดอกลูเมนสีขาว ดวงตาสีแดงก่ำดั่งทับทิมจับจ้องคุณเพียงผู้เดียว',
      quote:
        '"ในที่สุดเจ้าก็หลบสายตาของอัลเฟรดมาหาข้าในสวนร้างนี้จนได้... ทิ้งนักล่าชั้นต่ำคนนั้นไว้ในห้องใต้ดินเสียเถอะ หมอน้อย โลหิตของเจ้าเกิดมาเพื่อเคียงคู่บัลลังก์เคนเฮิร์สต์กับข้า"',
    };
  }
  if (stats.crowGuardedness <= 50) {
    return {
      pose: 'chikage',
      narrative:
        'ท่ามกลางซุ้มหินปกคลุมด้วยเถาวัลย์ในสวนร้างหลังโบสถ์ ดาบชิคาเงะในมือของเขาหยดเลือดสีเข้มลงบนกอดอกไม้สีขาว เขากำลังกุมหมวกเกราะแน่นเพื่อสะกดพิษคำสาปโลหิตขณะคอยฟังเสียงฝีเท้าเวรยามของอัลเฟรด',
      quote:
        '"...มาได้ถูกเวลาดีนี่ ถุงเลือดของศาสนจักร ข้าย้ายจุดนัดพบมาหลบในสวนร้างหลังโบสถ์นี้เพื่อเลี่ยงสายตาไอ้เพชฌฆาตอัลเฟรดและอีกาเฒ่า แล้วเจ้าล่ะ... แอบย่องมาหาข้าเพราะอะไร?"',
    };
  }
  return {
    pose: 'arrogant',
    narrative:
      'เงาร่างสูงโปร่งในผ้าคลุมขนนกอีกาสีดำสนิทยืนซ่อนตัวใต้ซุ้มเสาหินผุพังกลางสวนร้างหลังโบสถ์ แสงจันทร์สะท้อนคมดาบชิคาเงะและหมวกเกราะเหล็กสลักลวดลายโบราณอย่างเย็นชา',
    quote:
      '"ช่วงนี้อัลเฟรดตรวจตราระเบียงบนถี่นัก ข้าเลยย้ายมาซ่อนในสวนร้างหลังโบสถ์นี้แทน... กล้ามากนะที่ตามกลิ่นขนนกมาจนพบ เจ้าหมอเชลย มีธุระอะไรกับอีกาโลหิตงั้นรึ?"',
  };
}

// 1. โต้คารมอย่างทระนง (Match His Pride)
export function getCrowMatchPrideReaction(stats: GameStats): CrowActionReaction {
  if (stats.crowGuardedness > 60) {
    return {
      speaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
      pose: 'arrogant',
      eventTag: '🦅 โต้คารมอย่างทระนง (Pride vs Pride)',
      narrative:
        'คุณเชิดหน้าขึ้นสบสายตาหลังช่องหน้ากากเหล็กโดยไม่หลบหนี พร้อมตอบกลับด้วยวาจาเฉียบคมถึงศักดิ์ศรีของแพทย์ผู้รักษาชีวิต ไม่ยอมก้มหัวให้คำดูแคลนของขุนนางโลหิต',
      quote:
        '"หึ... ลิ้นคมกล้าไม่เบานี่ ทั้งที่ตัวเปื้อนฝุ่นห้องขังแท้ๆ น่าสนใจ... นานเท่าไรแล้วนะที่ไม่มีใครกล้าจ้องหน้าอีกาโลหิตโดยไม่ตัวสั่นแบบนี้"',
      statChanges: { crowGuardedness: -2, crowAffinity: 2, crowIntimacy: 3, crowCurse: 2, sanity: 2 },
      unlockCG: 'crow_balcony',
    };
  }

  if (stats.crowGuardedness >= 25) {
    return {
      speaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
      pose: 'chikage',
      eventTag: '🦅 โต้คารมอย่างทระนง (Aristocratic Respect)',
      narrative:
        'คุณท้าทายเขากลับถึงเกียรติยศของปราสาทเคนเฮิร์สต์ที่ล่มสลาย อีกาโลหิตชะงักก่อนจะหัวเราะต่ำในลำคออย่างพึงพอใจ',
      quote:
        '"เจ้ามันดื้อด้านและเย่อหยิ่งเสียจริง... ยิ่งเจ้าท้าทายข้ามากเท่าไร ข้าก็ยิ่งอยากกระชากเจ้าออกจากอ้อมแขนของไอ้หมาเฝ้าห้องขังนั่นมาเป็นของข้ามากขึ้นเท่านั้น"',
      statChanges: { crowGuardedness: -3, crowAffinity: 3, crowIntimacy: 4, crowObsession: 3, crowCurse: 2, sanity: 2 },
    };
  }

  return {
    speaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
    pose: 'unmasked',
    eventTag: '👑 ยอมรับในความทระนง (Unmasked Fascination)',
    narrative:
      'เมื่อเห็นแววตาเด็ดเดี่ยวของคุณ เขาคลี่ยิ้มที่เผยรอยแผลเป็นกรามกะโหลกใต้ผิวซีดเผือด ก้าวเข้ามาเชยคางคุณด้วยถุงมือเกราะเงินเย็นเฉียบ',
    quote:
      '"ความสง่างามเช่นนี้ไม่สมควรซ่อนอยู่ในเงามืดของศาสนจักร... เจ้ามีสายเลือดที่คู่ควรกับบัลลังก์ราชา จงมองมาที่ข้าเพียงผู้เดียว"',
    statChanges: { crowGuardedness: -3, crowAffinity: 4, crowIntimacy: 5, crowObsession: 4 },
    unlockCG: 'crow_unmasked',
  };
}

// 2. ทำแผลจากคำสาปดาบชิคาเงะ (Tend Chikage Blood Wounds)
export function getCrowTendChikageReaction(stats: GameStats): CrowActionReaction {
  if (stats.crowGuardedness > 60) {
    return {
      speaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
      pose: 'chikage',
      eventTag: '🩸 บรรเทาคำสาปดาบชิคาเงะ (Chikage Wound Care)',
      narrative:
        'คุณสังเกตเห็นเลือดสีเข้มซึมทะลุผ้าคลุมขนนกจากพิษสูบชีวิตของดาบชิคาเงะ จึงรีบดึงผ้าพันแผลและสมุนไพรออกมาห้ามเลือดที่แขนเขาอย่างชำนาญโดยไม่หวั่นคมดาบ',
      quote:
        '"...ถอยออกไป! ดาบชิคาเงะดื่มเลือดผู้ถือครองเป็นเรื่องปกติ... แต่มือเจ้า... ทำไมถึงไม่สั่นเลยแม้แต่น้อย? ช่างเป็นหมอที่ประหลาดคนนัก"',
      statChanges: { crowGuardedness: -3, crowAffinity: 3, crowIntimacy: 3, crowCurse: -4 },
    };
  }

  if (stats.crowAffinity <= 75) {
    return {
      speaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
      pose: 'chikage',
      eventTag: '🩸 สัมผัสใกล้ชิดใต้คมดาบอาบโลหิต',
      narrative:
        'เขายอมลดเกราะแขนลงให้คุณเช็ดคราบเลือดและพันแผลอย่างแผ่วเบา ลมหายใจเย็นยะเยือกของเขาเป่ารดข้างขมับคุณอย่างจงใจ',
      quote:
        '"ความอบอุ่นจากปลายนิ้วของเจ้า... กำลังชะลอคำสาปในเลือดข้าได้อย่างน่าประหลาด เจ้ากำลังใช้เวทมนตร์อะไรล่อลวงขุนนางเคนเฮิร์สต์กันแน่?"',
      statChanges: { crowGuardedness: -3, crowAffinity: 4, crowIntimacy: 4, crowObsession: 2, crowCurse: -5 },
    };
  }

  return {
    speaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
    pose: 'unmasked',
    eventTag: '🩸 รักษาแผลด้วยหัวใจที่เปิดเปลือย',
    narrative:
      'เขาถอดหมวกเกราะเหล็กวางลงข้างตัว ปล่อยให้คุณแตะต้องใบหน้าและบาดแผลบริเวณลำคอได้อย่างเต็มที่ นัยน์ตาสีแดงสดมองคุณอย่างลุ่มหลง',
      quote:
        '"เลือดของข้าเย็นเฉียบมาชั่วนิรันดร์... จนกระทั่งได้สัมผัสมือของเจ้า อย่ากลับไปหาไอ้นักล่าซอว์คลีฟเวอร์นั่นเลย อยู่รักษาข้าตลอดไปเถิด"',
    statChanges: { crowGuardedness: -4, crowAffinity: 5, crowIntimacy: 5, crowObsession: 4, crowCurse: -6 },
    unlockCG: 'crow_unmasked',
  };
}

// 3. ถวายยาโลหิตปรุงพิเศษ (Offer Blood-Herb Elixir)
export function getCrowOfferElixirReaction(
  stats: GameStats,
  usedSpecialElixir: boolean
): CrowActionReaction {
  const affinityBoost = usedSpecialElixir ? 5 : 2;
  const guardDrop = usedSpecialElixir ? -4 : -2;
  const intimacyBoost = usedSpecialElixir ? 5 : 2;
  const curseDrop = usedSpecialElixir ? -6 : -3;

  if (stats.crowAffinity > 70 && stats.crowGuardedness < 35) {
    return {
      speaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
      pose: 'unmasked',
      eventTag: usedSpecialElixir
        ? '🍷 ถวายยาโลหิตปรุงพิเศษ (Pure Cainhurst Offering)'
        : '🌿 ถวายโอสถสมุนไพรโลหิต',
      narrative:
        'เขารับขวดโอสถจากมือคุณไปดื่มรวดเดียว ก่อนจะจับข้อมือคุณดึงเข้าหาตัวจนแผ่นหลังแนบกับซุ้มหินเก่าแก่ในสวนร้าง รอยยิ้มอันตรายคลี่ออกท่ามกลางแสงจันทร์และกลีบดอกลูเมน',
      quote:
        '"รสชาติของโอสถที่เจ้าปรุงด้วยมือตัวเอง... หอมหวานยิ่งกว่าไวน์โลหิตใดๆ ในปราสาทเคนเฮิร์สต์ ข้าจะไม่มีวันปล่อยมือที่ปรุงโอสถนี้ให้หลุดไปเป็นของใครอื่น!"',
      statChanges: {
        crowAffinity: affinityBoost,
        crowGuardedness: guardDrop,
        crowIntimacy: intimacyBoost,
        crowObsession: 4,
        crowCurse: curseDrop,
        sanity: 4,
      },
      unlockCG: 'crow_unmasked',
    };
  }

  return {
    speaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
    pose: 'chikage',
    eventTag: usedSpecialElixir
      ? '🍷 ถวายยาโลหิตปรุงพิเศษ (Blood-Herb Elixir)'
      : '🌿 ถวายโอสถสมุนไพรโลหิต',
    narrative:
      'คุณยื่นขวดยาโลหิตปรุงพิเศษที่กลั่นจากสมุนไพรหายากให้เขา อีกาโลหิตเปิดฝาสูดกลิ่นหอมขมปร่าก่อนจะจรดริมฝีปากดื่มมันอย่างสง่างาม',
    quote:
      usedSpecialElixir
        ? '"โอสถบริสุทธิ์ระดับนี้... เจ้ากลั่นมันเพื่อข้าโดยเฉพาะงั้นรึ? พลังโลหิตในตัวข้าสงบลงทันที ช่างเปี่ยมค่าเสียจริง ข้าเป็นหนี้ชีวิตเจ้าแล้ว"'
        : '"สมุนไพรชั้นดี... แม้ไม่วิจิตรเท่าโลหิตขุนนาง แต่ความตั้งใจของเจ้า ข้าขอรับไว้ด้วยความยินดี"',
    statChanges: {
      crowAffinity: affinityBoost,
      crowGuardedness: guardDrop,
      crowIntimacy: intimacyBoost,
      crowCurse: curseDrop,
      sanity: 2,
    },
  };
}

// 4. ถามถึงปราสาทหิมะเคนเฮิร์สต์ (Ask About Castle Cainhurst)
export function getCrowAskCainhurstReaction(stats: GameStats): CrowActionReaction {
  if (stats.crowAffinity >= 65) {
    return {
      speaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
      pose: stats.crowGuardedness < 25 ? 'unmasked' : 'dash',
      eventTag: '🏰 คำเชิญชวนสู่บัลลังก์หิมะเคนเฮิร์สต์',
      narrative:
        'เมื่อคุณเอ่ยถามถึงปราสาทเคนเฮิร์สต์กลางทุ่งหิมะ แววตาของเขาพลันลุกโชนด้วยความปรารถนาอันแรงกล้า เขาโอบรอบเอวคุณเบาๆ พาเดินชมทิวทัศน์เมืองยาร์แธมจากมุมสูง',
      quote:
        '"หิมะสีขาวบริสุทธิ์ หอสมุดต้องห้าม และบัลลังก์หินอ่อนที่รอคอยราชินีองค์ใหม่... หากเจ้ากุมมือข้าไว้ ข้าจะฟันฝ่าทุกกองกำลังพาเจ้าข้ามสะพานน้ำแข็งไปครองบัลลังก์นั้นด้วยกัน!"',
      statChanges: { crowAffinity: 4, crowGuardedness: -3, crowIntimacy: 5, crowObsession: 4, crowCurse: 3, sanity: -2 },
    };
  }

  return {
    speaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
    pose: 'arrogant',
    eventTag: '🏰 ตำนานแห่งปราสาทหิมะเคนเฮิร์สต์',
    narrative:
      'อีกาโลหิตทอดสายตาไปยังเส้นขอบฟ้าไกลโพ้นทางทิศตะวันตกที่ปกคลุมด้วยพายุหิมะ น้ำเสียงของเขาก้องกังวานด้วยความอาลัยและโทสะต่อศาสนจักร',
    quote:
      '"ปราสาทเคนเฮิร์สต์... บ้านเกิดอันสง่างามที่ถูกพวกเพชฌฆาตศาสนจักรสังหารหมู่จนเหลือเพียงซากน้ำแข็งและวิญญาณแค้น สักวันหนึ่ง ข้าจะชุบชีวิตเกียรติยศของสายเลือดนั้นขึ้นมาใหม่... และเจ้าอาจจะเป็นส่วนหนึ่งของมัน"',
    statChanges: { crowAffinity: 3, crowGuardedness: -2, crowIntimacy: 3, crowObsession: 2, crowCurse: 4 },
    unlockCG: 'crow_balcony',
  };
}

// Three-Way Jealousy Clash Data (Triggers when pursuing Crow while Male Hunter intimacy > 50)
export function getThreeWayJealousyClash(): JealousyClashData {
  return {
    tag: '⚔️ การปะทะกลางสวนร้าง: นักล่าปริศนา VS อีกาโลหิต',
    narrative:
      'เสียงเหล็กกระแทกซุ้มประตูดังก้องจากทางเดินหลังโบสถ์ ร่างของนักล่าห้องขังก้าวออกมาพร้อมซอว์คลีฟเวอร์ที่กางคมเลื่อยเต็มที่ ดวงตาใต้ปีกหมวกจับจ้องอีกาโลหิตซึ่งชักดาบชิคาเงะตั้งท่าต้านไว้อย่างเยือกเย็น',
    hunterLine:
      '"ถอยออกไปจากนักโทษของศาสนจักรซะ อีกาเคนเฮิร์สต์"',
    crowLine:
      '"ศาสนจักรไม่มีสิทธิ์กักขังโลหิตบริสุทธิ์... ส่งตัวหมอมาให้ข้า"',
    choices: [
      {
        text: 'ถอยไปยืนหลัง Male Hunter และยอมกลับห้องขังเพื่อยุติการนองเลือด',
        outcomeSpeaker: 'นักล่าปริศนา',
        outcomeText:
          'นักล่าดึงตัวคุณไปยืนหลบด้านหลัง พลางตั้งคมเลื่อยขวางไว้ขณะที่อีกาโลหิตแค่นเสียงเย็นชาแล้วถอยหายไปในม่านหมอก\n\n"...เดินตามข้ากลับมาเงียบๆ อย่าคิดแอบหนีออกมาทางนี้อีก"',
        statChanges: {
          intimacy: 6,
          obsession: 10,
          guardedness: -4,
          crowAffinity: -6,
          crowGuardedness: 4,
        },
      },
      {
        text: 'คว้าชายเสื้อคลุมของ Bloody Crow เพื่ออาศัยจังหวะชุลมุนหลบหนีไปกับเขา',
        outcomeSpeaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
        outcomeText:
          'อีกาโลหิตตวัดดาบชิคาเงะปัดกระสุนของนักล่าออกเฉียดฉิว ก่อนดึงตัวคุณถอยกลืนหายไปตามแนวกำแพงหินทิ้งให้เสียงสบถดังก้องอยู่ด้านหลัง\n\n"...เลือกได้ดี ไม่ต้องห่วง สุนัขศาสนจักรตามมาไม่ทันหรอก"',
        statChanges: {
          crowAffinity: 5,
          crowGuardedness: -4,
          crowIntimacy: 5,
          crowObsession: 6,
          crowCurse: 3,
          guardedness: 10,
          intimacy: -6,
          obsession: 8,
        },
      },
      {
        text: 'หยิบมีดผ่าตัดจ่อลำคอตัวเองขู่: "ถ้าพวกเจ้าฟันกันอีกก้าวเดียว ข้าจะเชือดคอตัวเองตรงนี้"',
        outcomeSpeaker: 'ผู้บรรยาย',
        outcomeText:
          'ปลายมีดเย็นเยียบที่กดลงบนผิวคอทำให้นักล่าทั้งสองหยุดชะงักอาวุธลงพร้อมกัน สายตาทั้งคู่เต็มไปด้วยความตึงเครียดและความโกรธขึงที่ต้องจำยอมลดคมดาบลงช้าๆ\n\nไม่มีใครกล้าก้าวเข้ามาอีกแม้แต่คืบเดียว',
        statChanges: {
          intimacy: 3,
          crowAffinity: 2,
          crowGuardedness: -2,
          guardedness: -3,
          sanity: -6,
          obsession: 6,
          crowObsession: 5,
        },
        triggerSecretDuel: true,
      },
      {
        text: 'อาศัยจังหวะที่ทั้งคู่กำลังจดจ้องจะฆ่ากัน แอบย่องหนีหายไปจากสวนเงียบๆ ปล่อยให้พวกบ้าเลือดทะเลาะกันเอง',
        outcomeSpeaker: 'ผู้บรรยาย',
        outcomeText:
          'ขณะซอว์คลีฟเวอร์และดาบชิคาเงะปะทะกันจนประกายไฟแตกกระจาย คุณค่อยๆ ถอยหลบเข้าไปหลังซุ้มดอกไม้แล้วลอบเดินหนีออกมาจากสวนอย่างเงียบเชียบไร้รอยขีดข่วน\n\nเสียงโลหะปะทะหยุดลงชั่วอึดใจ ตามด้วยเสียงสบถอย่างหัวเสียของทั้งคู่ที่เพิ่งรู้ตัวว่าเป้าหมายหายไปแล้ว... พรุ่งนี้ทั้งสองจะตามหาตัวคุณหนักกว่าเดิมแน่นอน!',
        statChanges: {
          obsession: 12,
          crowObsession: 12,
          guardedness: 6,
          crowGuardedness: 6,
          sanity: 5,
        },
        triggerSecretDuel: true,
      },
    ],
  };
}

export function isSecretDuelWoundedReady(stats: GameStats, target: 'hunter' | 'crow'): boolean {
  if (!stats.secretDuelWounded) return false;
  if (stats.day <= (stats.secretDuelWoundedDay ?? 0)) return false;
  const flagKey = target === 'hunter' ? 'secret_duel_hunter_seen' : 'secret_duel_crow_seen';
  return !stats.storyFlags?.[flagKey];
}

export function getSecretDuelFollowUp(target: 'hunter' | 'crow'): SecretDuelFollowUpEvent {
  if (target === 'hunter') {
    return {
      target: 'hunter',
      speaker: 'นักล่าปริศนา',
      tag: '🩸 สายตาของหมอ: รอยแผลใต้เสื้อคลุม',
      hunterPose: 'conflict',
      narrative:
        'เขายืนนิ่งขรึมพิงกำแพงหินด้วยท่วงท่าแข็งกร้าว พยายามดึงชายเสื้อคลุมสีเข้มปิดสีข้างไว้แน่นราวกับไม่มีสิ่งใดเกิดขึ้น... ทว่าด้วยสายตาที่ผ่านห้องผ่าตัดมาอย่างโชกโชน คุณกลับสังเกตเห็นคราบเลือดสดสีเข้มที่ซึมทะลุเนื้อผ้าหนา และรอยฉีกของเสื้อเป็นทางยาวเรียบกริบ—นั่นไม่ใช่รอยกรงเล็บอสูรที่ฉีกกระชาก แต่เป็นรอยฟันฉกรรจ์จากคมดาบโค้งบางของมนุษย์',
      quote:
        '"...มองอะไรนักหนา หมอ ข้าไม่ได้เป็นอะไร แค่เขม่ากับคราบเลือดเก่าจากตรอกมืดเมื่อคืน กลับไปนั่งที่ของเจ้าซะ"',
      choices: [
        {
          text: 'ทักจับผิดตรงๆ: "นั่นไม่ใช่รอยกรงเล็บอสูร... แต่เป็นรอยฟันดาบโค้งของมนุษย์ เจ้าแอบไปดวลกับอีกาเคนเฮิร์สต์มาใช่ไหม?"',
          outcomeSpeaker: 'นักล่าปริศนา',
          outcomeText:
            'ร่างสูงชะงักไปเสี้ยววินาที กล้ามเนื้อกรามขบแน่นใต้ปีกหมวก ก่อนจะเบือนหน้าหนีและเอ่ยเสียงต่ำเย็นเฉียบ\n\n"...เหลวไหล ข้าก็แค่พลาดโดนเศษเหล็กในตรอกมืดบาดเอา... เลิกสอดรู้เรื่องที่เจ้าไม่ควรถามซะ โดยเฉพาะเรื่องของไอ้นกกาตัวนั้น"',
          hunterPose: 'guard',
          statChanges: {
            obsession: 5,
            intimacy: 2,
            guardedness: -2,
          },
        },
        {
          text: 'ก้าวเข้าไปเปิดชายเสื้อคลุมช่วยทำแผลอย่างเงียบๆ: "ไม่ต้องปากแข็ง... นั่งลง ข้าจะห้ามเลือดให้ก่อนแผลติดเชื้อ"',
          outcomeSpeaker: 'นักล่าปริศนา',
          outcomeText:
            'เขากระชากลมหายใจต่ำคล้ายจะปฏิเสธ แต่เมื่อปลายนิ้วของแพทย์แตะลงบนขอบผ้าที่ชุ่มเลือดอย่างไม่หวั่นไหว เขากลับยอมทรุดตัวนั่งลงบนม้านั่งหินอย่างฝืนใจ\n\n"...อย่ามาออกคำสั่งกับข้า ...แค่มือเจ้าอย่าสั่นก็พอ และข้าไม่ได้ไปสู้กับใครทั้งนั้น จำใส่หัวเจ้าไว้ด้วย"',
          hunterPose: 'soft',
          setStoryFlag: 'hunter_bandaged_secret',
          statChanges: {
            intimacy: 6,
            familiarity: 3,
            guardedness: -5,
            obsession: 3,
          },
        },
        {
          text: 'แกล้งทำเป็นไม่เห็น แต่ทิ้งผ้าพันแผลสะอาดกับขวดยาห้ามเลือดไว้ข้างตัว: "เช่นนั้นก็แล้วแต่เจ้า... ข้าวางของไว้ตรงนี้"',
          outcomeSpeaker: 'นักล่าปริศนา',
          outcomeText:
            'ดวงตาใต้ปีกหมวกเหลือบมองขวดยาห้ามเลือดและม้วนผ้าพันแผลที่วางเรียงอย่างเรียบร้อยข้างโต๊ะหินครู่หนึ่ง ความแข็งกร้าวบนไหล่กว้างค่อยๆ คลายลงเล็กน้อย\n\n"...เจ้ามันดื้อเงียบสิ้นดี หมอ"',
          hunterPose: 'conflict',
          statChanges: {
            familiarity: 3,
            guardedness: -3,
            sanity: 2,
          },
        },
      ],
    };
  }

  return {
    target: 'crow',
    speaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
    tag: '🩸 สายตาของหมอ: รอยกระสุนใต้ขนนกอีกา',
    crowPose: 'chikage',
    narrative:
      'ขุนนางโลหิตยืนตัวตรงสง่างามในท่วงท่าไร้จุดด่างพร้อย พยายามใช้ผ้าคลุมขนนกอีกาปกปิดหัวไหล่ซ้ายไว้อย่างแนบเนียน... แต่สายตาของหมอก็ยังทันสังเกตเห็นรอยเลือดสดที่ซึมเปรอะซับในเสื้อคลุมสีดำ รวมถึงรูฉีกขาดไหม้เกรียมจากหัวกระสุนปืนสั้นและรอยฟันหยักลึกข้างต้นแขน—ไม่ใช่คำสาปของดาบชิคาเงะ และไม่ใช่รอยกรงเล็บอสูร แต่มันคือบาดแผลจากคมอาวุธมนุษย์ในยาร์แธม',
    quote:
      '"...สายตาของเจ้าแหลมคมเสียจริงนะ เจ้าหมอเชลย แค่ลมหนาวคืนนี้พัดแรงไปหน่อยเท่านั้น ข้าไม่ได้รับบาดเจ็บอะไรทั้งนั้น"',
    choices: [
      {
        text: 'ทักจับผิดตรงๆ: "นั่นไม่ใช่คำสาปของดาบชิคาเงะ... แต่เป็นรอยกระสุนกับคมเลื่อยของนักล่า เจ้าแอบไปดวลกับเขามาลับหลังข้าใช่ไหม?"',
        outcomeSpeaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
        outcomeText:
          'เสียงหัวเราะเย็นชาดังลอดช่องหน้ากากเหล็ก แววตาสีทับทิมฉายประกายหงุดหงิดระคนเย่อหยิ่งขณะเขาดึงผ้าคลุมปิดแผลแน่นกว่าเดิม\n\n"หึ... ช่างจินตนาการนักนะ อีกาแห่งเคนเฮิร์สต์ไม่เคยลดตัวลงไปคลุกฝุ่นกับสุนัขรับใช้ศาสนจักร... มันก็แค่รอยขีดข่วนจากเศษเหล็กข้างทาง อย่าสำคัญตัวเองผิดไปเลย"',
        crowPose: 'arrogant',
        statChanges: {
          crowObsession: 5,
          crowAffinity: 2,
          crowGuardedness: -2,
        },
      },
      {
        text: 'ก้าวเข้าไปคีบกระสุนและห้ามเลือดให้เงียบๆ: "อยู่นิ่งๆ เสียที... ปล่อยหัวกระสุนค้างไว้ในไหล่แบบนี้ ต่อให้เป็นสายเลือดเคนเฮิร์สต์ก็ทนได้ไม่นานหรอก"',
        outcomeSpeaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
        outcomeText:
          'มือที่กุมด้ามดาบชิคาเงะกระตุกเกร็งเล็กน้อยราวกับจะขัดขืน แต่สุดท้ายเขาก็ยืนนิ่งปล่อยให้คุณผ่าเอาเศษตะกั่วออกและซับเลือดให้อย่างแม่นยำ\n\n"...อวดดีนักนะ ทั้งที่มือเจ้ายังเล็กเท่านี้... แต่ข้าขอยืนยันคำเดิม ข้าไม่ได้ไปดวลกับใครทั้งนั้น และห้ามเอ่ยถึงหมานั่นต่อหน้าข้าอีก"',
        crowPose: 'unmasked',
        statChanges: {
          crowAffinity: 5,
          crowIntimacy: 5,
          crowGuardedness: -5,
          crowCurse: -4,
        },
      },
      {
        text: 'แกล้งทำเป็นไม่เห็น แล้วยื่นผ้าสะอาดชุบยาฆ่าเชื้อให้อย่างเรียบเฉย: "หากเป็นเพียงลมหนาว... ก็รับผ้านี้ไปซับเหงื่อเสียเถิด"',
        outcomeSpeaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
        outcomeText:
          'อีกาโลหิตมองผ้าสะอาดในมือคุณนิ่งๆ ก่อนจะรับไปเก็บไว้ใต้ผ้าคลุมอย่างรวดเร็ว มุมปากใต้หมวกเหล็กกระตุกยิ้มบางอย่างคาดเดาไม่ได้\n\n"...เจ้าชักจะฉลาดเกินไปแล้ว หมอน้อย รู้จังหวะดีนักว่าเมื่อไรควรปิดปาก"',
        crowPose: 'chikage',
        statChanges: {
          crowIntimacy: 3,
          crowGuardedness: -3,
          sanity: 2,
        },
      },
    ],
  };
}
