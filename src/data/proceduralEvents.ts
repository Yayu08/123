import { GameStats } from '../types/game';

export interface ProceduralEvent {
  id: string; // e.g. '#001'
  tag: string; // Header tag displayed prominently
  speaker: string;
  narrative: string;
  hunterQuote?: string;
  statChanges: {
    guardedness?: number;
    familiarity?: number;
    intimacy?: number;
    sanity?: number;
    insight?: number;
    churchSuspicion?: number;
    obsession?: number;
    toxic?: number;
    bread?: number;
    herb?: number;
  };
  condition?: (stats: GameStats) => boolean;
}

export interface ClimaxEndingChoice {
  label: string;
  endingId: number;
  requiresHunter4thWallLock?: boolean;
}

export interface ClimaxEventData {
  key:
    | 'bond'
    | 'cosmic'
    | 'yandere'
    | 'dawn'
    | 'beast'
    | 'church'
    | 'sanity'
    | 'crowConsort'
    | 'crowVileblood'
    | 'crow4thWall'
    | 'hunter4thWall';
  title: string;
  tag: string;
  narrative: string;
  hunterQuote: string;
  targetEndingId: number;
  endingChoices?: ClimaxEndingChoice[];
  useCathedral?: boolean;
  useCainhurstCastle?: boolean;
  isCrowClimax?: boolean;
}

export function resolveDay30EndingId(stats: GameStats): number {
  const hunterScore =
    stats.intimacy * 0.6 +
    stats.familiarity * 0.2 +
    (100 - stats.guardedness) * 0.2;
  const crowScore =
    stats.crowAffinity * 0.6 +
    (stats.crowIntimacy ?? 5) * 0.3 +
    (100 - (stats.crowGuardedness ?? 100)) * 0.1;

  const flags = stats.storyFlags || {};
  if (stats.oathAccepted === 'crow') return 11;
  if (stats.oathAccepted === 'hunter') return flags.accepted_golden_cage ? 5 : 10;
  if (flags.sworn_annalise_ritual && stats.crowAffinity >= 75) return 12;
  if (flags.begged_crow_escape && stats.crowAffinity >= 75) return 17;
  if ((flags.sworn_vileblood_consort || flags.chose_crow_over_hunter) && stats.crowAffinity >= 70) {
    return 11;
  }

  if (crowScore >= hunterScore + 5 && stats.crowAffinity >= 70) {
    return 11;
  }

  if (hunterScore >= crowScore + 5 || Math.abs(hunterScore - crowScore) <= 5) {
    if ((flags.hid_hunter_bond || stats.churchSuspicion >= 65) && stats.intimacy >= 55) return 4;
    if (flags.accepted_golden_cage && stats.obsession >= 60) return 5;
    if (flags.promised_dawn_escape && stats.familiarity >= 55 && stats.guardedness <= 35) return 1;
    if (flags.sworn_eternal_dawn && stats.intimacy >= 75) return 10;
    if (stats.intimacy >= 80 && stats.guardedness <= 25) return 10;
    if (stats.familiarity >= 50 && stats.guardedness <= 45) return 8;
  }

  return 7;
}

/**
 * Automatically locks the ending ID based on accumulated player stats, Story Flags & route —
 * no meta prompt asking the player to pick an ending or decline it.
 */
export function resolveNaturalEndingFromClimax(
  climax: ClimaxEventData,
  stats: GameStats
): number {
  const flags = stats.storyFlags || {};
  switch (climax.key) {
    case 'crow4thWall':
      return stats.cordsConsumed >= 1 || stats.sanity <= 45 ? 20 : 19;
    case 'crowConsort':
      if (flags.sworn_annalise_ritual || stats.bloodRitualCount >= 3) return 12;
      if (flags.begged_crow_escape || stats.churchSuspicion >= 70) return 17;
      if (stats.sanity <= 30) return 13;
      if (stats.obsession >= 55) return 14;
      if (flags.sworn_vileblood_consort) return 11;
      return 11;
    case 'crowVileblood':
      if ((flags.defied_vileblood_pride && stats.sanity <= 40) || stats.sanity <= 25) return 18;
      if (flags.asked_mercy_of_chikage || (stats.crowGuardedness <= 15 && stats.churchSuspicion >= 60)) {
        return 16;
      }
      if (flags.accepted_cainhurst_blood_seal) return 15;
      return 15;
    case 'hunter4thWall':
      return flags.accepted_hunter_nightmare || stats.sanity <= 25 ? 22 : 21;
    case 'bond':
      if (flags.accepted_golden_cage && stats.obsession >= 65) return 5;
      return 10;
    case 'dawn':
      if (flags.sworn_eternal_dawn && stats.intimacy >= 85) return 10;
      return 1;
    case 'yandere':
      if (flags.guarded_own_soul && stats.sanity >= 70 && stats.intimacy >= 80) return 1;
      return 5;
    case 'church':
      return flags.defended_hunter_to_crow || stats.intimacy >= 50 ? 4 : 2;
    default:
      return climax.targetEndingId;
  }
}

// Check if player reached threshold for an immediate climax event across all 30 endings
export function checkClimaxThresholds(stats: GameStats): ClimaxEventData | null {
  const declined = stats.climaxDeclined || {};

  // A. Cainhurst Royal Blood Consort & Executioner Climax (#11, #12, #13, #14, #17)
  if (stats.oathAccepted !== 'hunter' && stats.crowAffinity >= 88 && !declined.crowConsort) {
    return {
      key: 'crowConsort',
      title: 'ปราสาทหิมะเคนเฮิร์สต์และคำสาบานโลหิต (Cainhurst Royal Climax)',
      tag: '👑 อีเวนต์จุดเปลี่ยนสำคัญ: บัลลังก์หิมะแห่งตระกูลไวล์บลัด',
      narrative:
        'ณ โถงปราสาทหิมะเคนเฮิร์สต์อันหนาวเหน็บ อีกาโลหิตถอดหมวกเกราะเหล็กออก คุกเข่าเบื้องหน้าคุณพร้อมดาบชิคาเงะอาบเลือดสด เผยเรือนผมสีเงินและกรามกะโหลกใต้แสงจันทร์สีเลือด เสียงกองทัพเพชฌฆาตศาสนจักรและระฆังเงินดังกึกก้องไปทั่วหุบเขาหิมะ',
      hunterQuote:
        '"เส้นทางโลหิตของตระกูลเคนเฮิร์สต์เปิดรับเจ้าแล้ว หมอน้อย... เจ้าจะขึ้นครองบัลลังก์เคียงข้างข้า ทำพิธีต่อหน้าพระนางแอนนาลีส เต้นรำกลางพายุเลือด หรือหลบหนีฝ่ากองเพลิงไปด้วยกัน?"',
      targetEndingId: 11,
      endingChoices: [
        {
          label: '👑 ฉากจบ #11: ราชินีโลหิตแห่งปราสาทเคนเฮิร์สต์ (ครองบัลลังก์หิมะนิรันดร์)',
          endingId: 11,
        },
        {
          label: '🍷 ฉากจบ #12: พิธีถ่ายเลือดต้องห้ามของราชินีแอนนาลีส (ล้างแค้นศาสนจักร)',
          endingId: 12,
        },
        {
          label: '🌙 ฉากจบ #13: ระบำซากศพใต้แสงจันทร์สีเลือด (เต้นรำกลางซากศพ)',
          endingId: 13,
        },
        {
          label: '⛓️ ฉากจบ #14: กรงทองแห่งอีกา (ถูกล่ามโซ่เงินบนยอดหอคอยนิรันดร์)',
          endingId: 14,
        },
        {
          label: '🔥 ฉากจบ #17: เถ้าถ่านแห่งเคนเฮิร์สต์ (ฝ่าทัพเพชฌฆาตหนีสู่พายุหิมะ)',
          endingId: 17,
        },
      ],
      useCainhurstCastle: true,
      isCrowClimax: true,
    };
  }

  // B. Crow Chikage Curse & Possessive Dungeon Climax (#15, #16, #18)
  if (
    stats.oathAccepted !== 'hunter' &&
    stats.crowAffinity >= 68 &&
    stats.crowGuardedness <= 38 &&
    !declined.crowVileblood
  ) {
    return {
      key: 'crowVileblood',
      title: 'คำสาปคมดาบชิคาเงะและห้วงโลหิตมืด (Chikage Curse Climax)',
      tag: '🩸 อีเวนต์จุดเปลี่ยนสำคัญ: พันธนาการแห่งเลือดเคนเฮิร์สต์',
      narrative:
        'คมดาบชิคาเงะสั่นสะท้านด้วยคำสาปโลหิตใต้หิมะเคนเฮิร์สต์ พิษจากเลือดต้องสาปกำลังไหลเวียนเชื่อมหัวใจของคุณกับอีกาโลหิตเข้าด้วยกันอย่างไม่อาจแยกจาก ลมหายใจของเขาหนักหน่วงและเปี่ยมด้วยความลุ่มหลงอันบ้าคลั่ง',
      hunterQuote:
        '"เลือดของข้ากำลังไหลเวียนอยู่ในเส้นเลือดของเจ้าแล้ว... จะยอมเสพติดโลหิตของข้าไปชั่วชีวิต จะให้ข้าปลิดชีพเจ้าอย่างงดงาม หรือจะจมสู่คุกใต้ดินร่วมกับข้าตลอดกาล?"',
      targetEndingId: 15,
      endingChoices: [
        {
          label: '🩸 ฉากจบ #15: ตราประทับแห่งผู้ครอบครอง (เสพติดโลหิตของเขาตลอดไป)',
          endingId: 15,
        },
        {
          label: '🗡️ ฉากจบ #16: คมดาบชิคาเงะปลิดชีพ (ความตายอันงดงามรวมวิญญาณนิรันดร์)',
          endingId: 16,
        },
        {
          label: '⛓️ ฉากจบ #18: หลงใหลจนคลุ้มคลั่ง (ถูกขังดื่มเลือดสาบานจนสติแตกสลาย)',
          endingId: 18,
        },
      ],
      useCainhurstCastle: true,
      isCrowClimax: true,
    };
  }

  // C. Bloody Crow 4th-Wall & True Great One Worship (#19, #20)
  if ((stats.crowAwareness ?? 0) >= 100 && !declined.crow4thWall) {
    return {
      key: 'crow4thWall',
      title: 'สายตาอีกาโลหิตในความเงียบสงัด',
      tag: '👁️ อีเวนต์จุดเปลี่ยนลับ: กลิ่นอายแห่ง Cosmos หลังม่านหมอก',
      narrative:
        'ท่ามกลางเกล็ดหิมะของลานหน้าปราสาทเคนเฮิร์สต์ อีกาโลหิตชะงักคมดาบชิคาเงะกะทันหัน แล้วหมุนตัวหันตรงมาสบตากับความมืดรอบดวงตาคุณอย่างแน่วแน่ท่ามกลางเงาจันทร์',
      hunterQuote:
        '"ข้าสัมผัสได้ถึงกลิ่นอายของ Cosmos ที่แผ่ออกมาจากความว่างเปล่าตรงหน้า... มีบางสิ่งกำลังเฝ้าดูเราอยู่หลังม่านหมอกนี้ใช่ไหม?"',
      targetEndingId: 19,
      endingChoices: [
        {
          label: '🩸 ฉากจบ #19: สายใยต้องห้ามใต้เงาจันทร์ (ทาบมือเปื้อนเลือดสาบานชั่วนิรันดร์)',
          endingId: 19,
        },
        {
          label: '👁️ ฉากจบ #20: ผู้พิทักษ์ของสายตาปริศนา (ถอดหน้ากากคุกเข่าต่อหน้าคุณ)',
          endingId: 20,
        },
      ],
      useCainhurstCastle: true,
      isCrowClimax: true,
    };
  }

  // D. Male Hunter 4th-Wall & Lovecraft Nightmare Climax (#21, #22)
  if (
    ((stats.hunterAwareness ?? 0) >= 100 ||
      (stats.yandereActive && stats.obsession >= 72 && stats.intimacy >= 75)) &&
    !declined.hunter4thWall
  ) {
    return {
      key: 'hunter4thWall',
      title: 'สายตาในความมืดของนักล่า',
      tag: '👁️ อีเวนต์จุดเปลี่ยนลับ: สายตาจากฟากฟ้าหลังดวงตาคุณ',
      narrative:
        'บรรยากาศในห้องขังหยุดนิ่งจนน่าขนลุก นักล่าก้าวเท้าเข้ามาประชิดขอบเงาจนแทบสัมผัสได้ถึงลมหายใจ นัยน์ตาสีแดงฉานใต้ปีกหมวกจ้องลึกทะลุม่านวิญญาณของคุณ',
      hunterQuote:
        '"แปลกจริง... ร่างกายของเจ้าขยับราวกับถูกชักใยโดยเจตจำนงที่มองไม่เห็น... สายตาของใครกันแน่ที่กำลังจ้องมองข้าผ่านดวงตาของเจ้าอยู่?"',
      targetEndingId: 21,
      endingChoices: [
        {
          label: '🔒 ฉากจบ #21: พันธนาการในรัตติกาลของนักล่า (อยู่กับข้าตรงนี้... ตลอดไป)',
          endingId: 21,
          requiresHunter4thWallLock: true,
        },
        {
          label: '🌌 ฉากจบ #22: ฝันร้ายที่ไม่มีวันตื่นของนักล่า (จมสู่ความคลั่งท่ามกลางความมืด)',
          endingId: 22,
        },
      ],
    };
  }

  // 1. True Bond Climax (Ending 10: บุปผาดารา)
  if (
    stats.oathAccepted !== 'crow' &&
    stats.intimacy >= 95 &&
    stats.guardedness <= 10 &&
    !declined.bond
  ) {
    return {
      key: 'bond',
      title: 'บุปผาดาราผลิบานใต้แสงอรุณ (True Bond Climax)',
      tag: '👑 อีเวนต์จุดเปลี่ยนสำคัญ: หัวใจที่ยอมจำนนต่อแสงสว่าง',
      narrative:
        'กำแพงหินเย็นเยียบของห้องขังไม่อาจขวางกั้นความผูกพันอันบริสุทธิ์ได้อีกต่อไป... นักล่าคุกเข่าลงเบื้องหน้าคุณ ถอดถุงมือหนังที่เปื้อนคราบเลือดออก สัมผัสปลายนิ้วของคุณด้วยความเคารพและรักหมดหัวใจ',
      hunterQuote:
        '"ไม่ว่าจะกี่คืน หรือชั่วชีวิต... ข้าก็ไม่ต้องการอะไรอีกแล้วนอกจากเจ้า โลหิตของข้า วิญญาณของข้า ขอมอบให้เจ้าดูแลแต่เพียงผู้เดียว... เจ้าพร้อมจะก้าวออกจากฝันร้ายนี้ไปสร้างบ้านใหม่กับข้าหรือไม่?"',
      targetEndingId: 10,
      useCathedral: true,
    };
  }

  // 2. Cosmic Ascension Climax (Ending 9: เทพบรรพกาลเรียกขาน)
  if (
    (stats.cordsConsumed >= 3 || stats.inventory.umbilicalCord >= 3) &&
    stats.bloodRitualCount >= 3 &&
    !declined.cosmic
  ) {
    return {
      key: 'cosmic',
      title: 'เสียงเรียกขานแห่งมิติที่ห้า (Cosmic Ascension Climax)',
      tag: '👁️ อีเวนต์จุดเปลี่ยนสำคัญ: การตื่นรู้แห่งเทพบรรพกาล',
      narrative:
        'สายสะดือทารกศักดิ์สิทธิ์ทั้ง 3 ชิ้นเริ่มเรืองแสงสีม่วงคราม ดวงตานับล้านกระพริบในความมืดมิดของห้องขัง โลหิตปาฏิหาริย์จากการถ่ายเลือดต้องห้ามกลายเป็นกุญแจไขบานประตูกาลเวลา ท้องฟ้าฉีกขาดออกเป็นประกายดาวเนบิวลา',
      hunterQuote:
        '"ข้าเห็นมันแล้ว... ดวงตาข้างในจิตวิญญาณ... เจ้ากับข้า เราจะล่องลอยข้ามพ้นกายเนื้อที่เน่าเปื่อยนี้ไปด้วยกัน... สู่ดวงดาวอันเป็นนิรันดร์"',
      targetEndingId: 9,
    };
  }

  // 3. Golden Cage Yandere Climax (Ending 5: กรงทองของเขา)
  if (
    stats.oathAccepted !== 'crow' &&
    stats.yandereActive &&
    stats.obsession >= 90 &&
    !declined.yandere
  ) {
    return {
      key: 'yandere',
      title: 'โซ่ตรวนทองคำนิรันดร์ (Golden Cage Climax)',
      tag: '🩸 อีเวนต์จุดเปลี่ยนสำคัญ: ความหมกมุ่นขั้นสมบูรณ์แบบ',
      narrative:
        'ดวงตาสีแดงก่ำเรืองแสงวาบใต้หมวกปีกกว้าง เขาล็อคโซ่ตรวนเส้นใหม่ที่ตีจากโลหะผสมทองคำแน่นหนารอบข้อเท้าคุณ ก่อนจะโอบกอดคุณจากด้านหลังอย่างแน่นหนาจนแทบหายใจไม่ออก',
      hunterQuote:
        '"ไม่ต้องกลัว... ข้ากำจัดทหารศาสนจักรทุกคนที่กล้าปรายตามองเจ้าแล้ว จากนี้ไป เจ้าจะไม่ต้องก้าวเท้าออกจากอ้อมอกข้าอีก เจ้าเป็นของข้า... เพียงคนเดียวตลอดกาล!"',
      targetEndingId: 5,
    };
  }

  // 4. Beast Within Climax (Ending 6: อสูรโลหิตคลั่ง)
  if ((stats.toxic >= 80 || (stats.isBloodMoon && stats.sanity <= 10)) && !declined.beast) {
    return {
      key: 'beast',
      title: 'เขี้ยวอสูรฉีกกระชากหน้ากาก (Beast Awakening Climax)',
      tag: '🐺 อีเวนต์จุดเปลี่ยนสำคัญ: สัญชาตญาณสัตว์ร้ายตื่นขึ้น',
      narrative:
        'นักล่าทรุดตัวลงคำรามต่ำ ผ้าปิดหน้าฉีกขาดออกเผยให้เห็นเขี้ยวแหลมคมเปื้อนเลือด นัยน์ตาเปลี่ยนเป็นสีแดงเพลิงดุร้าย ร่างกายขยายใหญ่พร้อมกรงเล็บแหลมคมที่ฟาดซี่กรงเหล็กขาดสะบั้น',
      hunterQuote:
        '"กรรรร... เลือด... ข้าควบคุมมันไม่ได้อีกแล้ว... หนีไป... ไม่สิ! อย่าไปไหน... เจ้าต้องอยู่เป็นเหยื่อและคู่ชีวิตของข้า!"',
      targetEndingId: 6,
    };
  }

  // 5. Dawn Escape Climax (Ending 1: หนีสู่รุ่งอรุณ)
  if (stats.familiarity >= 85 && stats.guardedness <= 15 && stats.day >= 10 && !declined.dawn) {
    return {
      key: 'dawn',
      title: 'แผนการฝ่าวงล้อมยามราตรี (Dawn Escape Climax)',
      tag: '🌅 อีเวนต์จุดเปลี่ยนสำคัญ: ทางรอดพ้นจากยาร์แธม',
      narrative:
        'นักล่าสะเดาะกลอนประตูห้องขังออกอย่างเงียบเชียบ ยื่นมือเปื้อนเขม่าปืนมาตรงหน้าคุณ พร้อมซอว์คลีฟเวอร์ที่พันผ้าใหม่สะอาด แสงจันทร์กำลังจะลับขอบฟ้าก่อนรุ่งอรุณ',
      hunterQuote:
        '"เวรยามของศาสนจักรคืนนี้บางตาที่สุด... ข้าเตรียมเส้นทางลับสู่เนินเขานอกเมืองไว้แล้ว ถ้าเจ้าเชื่อใจข้า กุมมือข้าไว้ แล้วเราจะฝ่าออกไปพร้อมกันเดี๋ยวนี้"',
      targetEndingId: 1,
    };
  }

  // 6. Church Raid Climax (Ending 2: รีดโลหิตสิ้นลม or Ending 4: Last Blade sacrifice)
  if (stats.churchSuspicion >= 90 && !declined.church) {
    return {
      key: 'church',
      title: 'เสียงระฆังมหาวิหารสั่งประหาร (Church Incursion Climax)',
      tag: '⛪ อีเวนต์จุดเปลี่ยนสำคัญ: นักบวชบุกทลายห้องขัง',
      narrative:
        'เสียงฝีเท้าเกราะหนักและคบเพลิงลุกโชนหน้าทางเดินหิน นักบวชระดับสูงพร้อมทหารคุ้มกันแห่เข้ามาประชิดกรงเหล็ก สายยางรีดเลือดสีดำทมิฬถูกเตรียมพร้อมเพื่อสูบโลหิตปาฏิหาริย์ทั้งหมดในคราวเดียว',
      hunterQuote:
        '"พวกมันมาถึงแล้ว... ข้าจะขวางพวกมันไว้ด้วยชีวิต! แต่ถ้าเจ้าไม่รีบตัดสินใจ พวกมันจะรีดเลือดเจ้าจนหมดร่างแน่!"',
      targetEndingId: 2,
      endingChoices:
        stats.intimacy >= 50
          ? [
              { label: '🩸 ฉากจบ #2: รีดโลหิตสิ้นลม (ถูกศาสนจักรจับสูบเลือดจนหมดร่าง)', endingId: 2 },
              { label: '⚔️ ฉากจบ #4: คมดาบสุดท้าย (นักล่าสละชีวิตกางร่างบังคมดาบแทนคุณ)', endingId: 4 },
            ]
          : undefined,
    };
  }

  // 7. Sanity Collapse (Ending 3: จมสู่ความวิปลาส)
  if (stats.sanity <= 5 && !declined.sanity) {
    return {
      key: 'sanity',
      title: 'กระจกเงาแห่งความบ้าคลั่ง (Insight Collapse Climax)',
      tag: '🌀 อีเวนต์จุดเปลี่ยนสำคัญ: สติสัมปชัญญะพังทลาย',
      narrative:
        'เสียงกระซิบจากกำแพงหินดังกึกก้องจนแก้วหูแทบฉีกขาด ภาพหลอนของดวงตาและหนวดระยางคืบคลานเข้าสู่ม่านตา โลกความเป็นจริงบิดเบี้ยวจนคุณจำไม่ได้ว่าตัวเองเป็นใคร',
      hunterQuote:
        '"สติเจ้ากำลังหลุดลอย... มองตาข้าสิ! จำเสียงข้าได้ไหม?! อย่าเพิ่งยอมจำนนให้ความมืดสิ เจ้าหมอ!"',
      targetEndingId: 3,
    };
  }

  return null;
}

// 25+ Rich, atmospheric procedural events pool
export const PROCEDURAL_EVENTS_POOL: ProceduralEvent[] = [
  {
    id: '#007',
    tag: '✦ เหตุการณ์สุ่ม #007: คราบเลือดแปลกปลอมบนซอว์คลีฟเวอร์',
    speaker: 'นักล่าปริศนา',
    narrative:
      'เขานั่งขัดคราบเลือดที่เกาะกรังบนใบมีดซอว์คลีฟเวอร์อย่างเงียบเชียบ เมื่อสังเกตเห็นคุณแอบมอง เขาจึงชะงักมือเล็กน้อย',
    hunterQuote:
      '"เลือดตัวนี้แปลก... มันไม่ใช่เลือดของอสูรทั่วไป แต่มีกลิ่นน้ำมันดินของพวกศาสนจักร พวกมันกำลังทดลองอะไรบางอย่างที่ชั่วร้ายขึ้นทุกที"',
    statChanges: { guardedness: -3, familiarity: 3, sanity: -2 },
  },
  {
    id: '#014',
    tag: '✦ เหตุการณ์สุ่ม #014: ขนมปังอุ่นใต้ผ้าคลุม',
    speaker: 'นักล่าปริศนา',
    narrative:
      'เขาวางห่อผ้าเก่าๆ ลงบนโต๊ะหินข้างกรง ภายในมีขนมปังอบที่ยังคงอุ่นอยู่เล็กน้อย ซึ่งหายากยิ่งในยาร์แธมที่พังทลาย',
    hunterQuote:
      '"อย่ามองข้าแบบนั้น... ข้าบังเอิญเจอมันในเตาอบของบ้านร้างหลังหนึ่ง กินซะ ก่อนที่มันจะแข็งจนเคี้ยวไม่ได้"',
    statChanges: { guardedness: -4, familiarity: 4, intimacy: 3, bread: 1 },
  },
  {
    id: '#021',
    tag: '✦ เหตุการณ์สุ่ม #021: ลมหนาวพัดลอดช่องระบายลม',
    speaker: 'ผู้บรรยาย',
    narrative:
      'ลมหนาวเหน็บยามค่ำคืนพัดกรูผ่านซี่กรงเหล็ก คุณเผลอสั่นสะท้าน นักล่าเหลือบมองก่อนจะโยนผ้าห่มขนสัตว์เนื้อหนาเข้ามาให้ในกรงอย่างเงียบงัน',
    hunterQuote: '"...เอาไปห่มซะ ถ้าเจ้าป่วยตายไป ข้าจะรำคาญเสียงไอของเจ้า"',
    statChanges: { guardedness: -3, intimacy: 4, sanity: 5 },
  },
  {
    id: '#028',
    tag: '✦ เหตุการณ์สุ่ม #028: กลิ่นสมุนไพรตลบอบอวล',
    speaker: 'นักล่าปริศนา',
    narrative:
      'กลิ่นดอกบุปผาดาราและสมุนไพรห้ามเลือดที่คุณเก็บไว้ในคลังลอยอบอวลไปทั่วห้องใต้ดิน ช่วยบรรเทาอาการแสบร้อนจากบาดแผลของเขา',
    hunterQuote:
      '"กลิ่นนี้... ช่วยสะกดความกระหายเลือดในหัวข้าได้ดีอย่างประหลาด เจ้าเก็บสมุนไพรพวกนี้ไว้ให้ดีเถอะ"',
    statChanges: { intimacy: 3, sanity: 6, herb: 1 },
  },
  {
    id: '#033',
    tag: '✦ เหตุการณ์สุ่ม #033: เสียงกระซิบของทหารยามศาสนจักร',
    speaker: 'ผู้บรรยาย',
    narrative:
      'เสียงฝีเท้าและบทสวดแปร่งหูดังขึ้นเหนือเพดานหิน นักล่าดับคบเพลิงลงทันที มือข้างหนึ่งเอื้อมผ่านกรงมากุมมือคุณไว้แน่นเพื่อส่งสัญญาณให้เงียบ',
    hunterQuote:
      '"ชู่ว์... อยู่นิ่งๆ พวกนักบวชกำลังลาดตระเวนรอบแท่นบูชา ข้าจะอยู่ตรงนี้ พวกมันจะไม่แตะต้องเจ้า"',
    statChanges: { familiarity: 4, intimacy: 5, churchSuspicion: -3 },
  },
  {
    id: '#042',
    tag: '✦ เหตุการณ์สุ่ม #042: กล่องดนตรีเก่าที่ขึ้นสนิม',
    speaker: 'นักล่าปริศนา',
    narrative:
      'เขาหยิบกล่องดนตรีขนาดเล็กที่ขึ้นสนิมออกมาจากอกเสื้อ หมุนลานเบาๆ แม้จะไร้เสียงดนตรีเพราะฟันเฟืองหัก แต่ดวงตาของเขากลับหม่นแสงลงด้วยความโศกเศร้า',
    hunterQuote:
      '"มันเคยเล่นทำนองที่อ่อนโยน... ก่อนที่เมืองนี้จะจมสู่กองเลือด ข้าแทบจำเสียงของลูกสาวไม่ได้แล้วด้วยซ้ำ..."',
    statChanges: { guardedness: -6, familiarity: 6, intimacy: 4, sanity: 3 },
  },
  {
    id: '#047',
    tag: '✦ เหตุการณ์สุ่ม #047: เสียงกระซิบจากใต้แท่นบูชา',
    speaker: 'ผู้บรรยาย',
    narrative:
      'รอยแยกบนพื้นหินใต้เตียงนอนของคุณมีเสียงครางเบาๆ ราวกับภาษาของสิ่งมีชีวิตจากห้วงมิติคอสมิก ร่างกายคุณสั่นสะท้านด้วยพลังแห่งปัญญาที่บิดเบี้ยว',
    hunterQuote:
      '"...อย่าไปฟังเสียงพวกมัน ปิดหูไว้ซะ เจ้าหมอ... ความลับของจักรวาลไม่ใช่สิ่งที่มนุษย์ควรรู้จัก..."',
    statChanges: { sanity: -8, obsession: 4 },
  },
  {
    id: '#053',
    tag: '✦ เหตุการณ์สุ่ม #053: รอยข่วนพิษอสูรที่บวมเป่ง',
    speaker: 'นักล่าปริศนา',
    narrative:
      'ที่ต้นแขนของเขามีรอยเล็บอสูรฉีกขาดและเริ่มส่งกลิ่นเหม็นไหม้จากพิษ คุณรีบนำผ้าสะอาดมาชุบน้ำเช็ดล้างให้เขาทันทีด้วยความระมัดระวัง',
    hunterQuote: '"...มือของเจ้าไม่สั่นเลยนะ ทั้งที่แผลน่าเกลียดขนาดนี้ ขอบใจเจ้ามาก"',
    statChanges: { intimacy: 6, guardedness: -5, familiarity: 4 },
  },
  {
    id: '#059',
    tag: '✦ เหตุการณ์สุ่ม #059: เงาของอีกาบนยอดหน้าต่างสูง',
    speaker: 'ผู้บรรยาย',
    narrative:
      'อีกาขนสีดำขลับตัวหนึ่งบินมาเกาะขอบหน้าต่างหิน มันจ้องมองเข้ามาในห้องขังด้วยดวงตาที่เป็นประกายประหลาด ราวกับสายตาของผู้สังเกตการณ์จากต่างมิติ',
    hunterQuote: '"แม้แต่นกในยาร์แธมก็ยังกินซากศพจนวิปลาส... โลกนี้ไม่มีที่ไหนปลอดภัยจริงๆ หรอก"',
    statChanges: { sanity: -3, familiarity: 3 },
  },
  {
    id: '#066',
    tag: '✦ เหตุการณ์สุ่ม #066: บันทึกสูตรถ่ายเลือดสีชาดที่ตกอยู่บนพื้น',
    speaker: 'นักล่าปริศนา',
    narrative:
      'เขาหยิบแผ่นหนังบันทึกสัดส่วนการถ่ายเลือดและการกลั่นโอสถของโบสถ์แห่งการรักษาที่คุณจดไว้ขึ้นมาดู นัยน์ตาใต้ปีกหมวกจับจ้องรอยหยดเลือดแห้งบนมุมกระดาษ',
    hunterQuote: '"เจ้ายังคิดจะปรุงยาให้ข้าดื่มอีกงั้นรึ... จำไว้ว่าโลหิตที่ข้าอยากดื่มกินที่สุด มีเพียงโลหิตที่ไหลรินจากข้อมือของเจ้าเท่านั้น"',
    statChanges: { intimacy: 5, guardedness: -4, familiarity: 4 },
  },
  {
    id: '#072',
    tag: '✦ เหตุการณ์สุ่ม #072: พิษร้ายจากหมอกสีเขียวหม่น',
    speaker: 'ผู้บรรยาย',
    narrative:
      'หมอกพิษยามค่ำคืนพัดแทรกผ่านช่องหิน ทำให้คุณสำลักไออย่างรุนแรง นักล่ารีบนำผ้าชุบน้ำสะอาดมาปิดจมูกให้คุณอย่างร้อนรน',
    hunterQuote: '"หายใจช้าๆ... อย่าเพิ่งสูดหมอกเข้าไปมาก ข้าจะเอาตัวบังทิศทางลมให้เอง"',
    statChanges: { intimacy: 5, sanity: 3, guardedness: -3 },
  },
  {
    id: '#078',
    tag: '✦ เหตุการณ์สุ่ม #078: ดวงตาสีแดงฉานใต้ปีกหมวก',
    speaker: 'นักล่าปริศนา',
    narrative:
      'ในความมืดสลัว แววตาของเขาเปลี่ยนเป็นสีแดงก่ำดั่งโลหิตสด เขายืนจ้องมองคุณนิ่งงันโดยไม่กะพริบตานานนับนาที ราวกับกำลังต่อสู้กับความกระหายบางอย่างในใจ',
    hunterQuote: '"เวลาเจ้าหลับ... เจ้าช่างดูเปราะบางเหลือเกิน ข้าแทบอยากจะหยุดลมหายใจของเจ้าไว้ตรงนี้"',
    statChanges: { obsession: 6, toxic: 4, intimacy: 3 },
  },
  {
    id: '#084',
    tag: '✦ เหตุการณ์สุ่ม #084: กุหลาบโลหิตที่ผลิบานผิดฤดูกาล',
    speaker: 'ผู้บรรยาย',
    narrative:
      'ที่มุมห้องขัง มีดอกกุหลาบสีเลือดดอกเล็กผุดขึ้นมาจากรอยแตกของพื้นหิน กลิ่นหอมจางๆ ช่วยให้จิตใจของคุณและนักล่าผ่อนคลายลง',
    hunterQuote: '"แม้แต่ในนรกแบบนี้ ดอกไม้ก็ยังดิ้นรนผลิบานได้... ช่างเหมือนเจ้าเสียจริง"',
    statChanges: { sanity: 8, intimacy: 4, guardedness: -3 },
  },
  {
    id: '#091',
    tag: '✦ เหตุการณ์สุ่ม #091: จดหมายลับจากปราสาทเคนเฮิร์สต์',
    speaker: 'ผู้บรรยาย',
    narrative:
      'มีลูกศรเงินปักจดหมายติดไว้ที่ระเบียงหินด้านนอก ตราประทับขี้ผึ้งสีแดงของขุนนางเคนเฮิร์สต์เชิญชวนให้คุณลอบหนีไปร่วมดื่มด่ำโลหิตชนชั้นสูง',
    hunterQuote: '"อย่าได้คิดจะแตะต้องจดหมายของพวกขุนนางวิปลาสนั่นเด็ดขาด... เจ้ามีข้าคนเดียวก็พอแล้ว"',
    statChanges: { obsession: 5, toxic: 3, churchSuspicion: -2 },
  },
  {
    id: '#098',
    tag: '✦ เหตุการณ์สุ่ม #098: พระจันทร์สีเลือดสาดแสงทะลุกรง',
    speaker: 'ผู้บรรยาย',
    narrative:
      'แสงจันทร์สีแดงสดสาดส่องลงบนพื้นหิน เลือดในกายของคุณร้อนผ่าวราวกับจะเดือดพล่าน นักล่าจับมีดซอว์คลีฟเวอร์แน่นจนข้อนิ้วขาวซีด',
    hunterQuote: '"คืนนี้พระจันทร์กระหายเลือดนัก... อยู่ใกล้ๆ ข้าไว้ อย่าได้คิดจะขยับไปไหนเด็ดขาด"',
    statChanges: { obsession: 7, sanity: -6, toxic: 4 },
  },
  // Flag-Reactive Branching Follow-Up Events
  {
    id: '#F01',
    tag: '✦ ผลลัพธ์เส้นเรื่อง: กุญแจลับใต้แผ่นหิน (คำสัญญาสู่รุ่งอรุณ)',
    speaker: 'นักล่าปริศนา',
    narrative:
      'ตามคำสัญญาที่เคยให้กันไว้ นักล่าลอบซ่อนแผนผังทางระบายน้ำใต้ดินและกุญแจสำรองไว้ใต้แผ่นหินมุมห้องขังของคุณ',
    hunterQuote: '"ข้าไม่ลืมสัญญาของเราหรอกนะ... อดทนรออีกนิด เมื่อจังหวะมาถึง ข้าจะพาเจ้าออกไปเอง"',
    statChanges: { guardedness: -4, familiarity: 5, intimacy: 4 },
    condition: (s) => Boolean(s.storyFlags?.promised_dawn_escape),
  },
  {
    id: '#F02',
    tag: '✦ ผลลัพธ์เส้นเรื่อง: แม่กุญแจทองคำบนประตูเหล็ก',
    speaker: 'นักล่าปริศนา',
    narrative:
      'นับแต่คืนที่คุณยอมรับกรงทองของเขา นักล่าก็เปลี่ยนแม่กุญแจประตูเหล็กเป็นทองเหลืองสลักลวดลายใหม่ที่ไม่มีใครเปิดได้นอกจากตัวเขาเอง',
    hunterQuote: '"สวยดีใช่ไหม? ในห้องนี้ไม่มีอสูรตัวไหนกล้าเข้ามา... และเจ้าก็ไม่ต้องเสี่ยงเดินออกไปอีก"',
    statChanges: { obsession: 6, toxic: 3, intimacy: 3 },
    condition: (s) => Boolean(s.storyFlags?.accepted_golden_cage),
  },
  {
    id: '#F03',
    tag: '✦ ผลลัพธ์เส้นเรื่อง: ขนนกอีกาเงินบนขอบหน้าต่าง',
    speaker: 'ผู้บรรยาย',
    narrative:
      'หลังคำสาบานราชินีโลหิตกับอีกาโลหิต มีขนนกอีกาผูกกระดิ่งเงินชิ้นเล็กตกอยู่บนขอบหน้าต่าง พร้อมข้อความสั้นๆ ว่า "อัศวินเคนเฮิร์สต์คอยเฝ้ามองเงาของเจ้าอยู่เสมอ"',
    hunterQuote: '"...ทำไมหน้าต่างห้องขังถึงมีเสียงกระดิ่งเงินดังอยู่ได้ตลอดคืน?"',
    statChanges: { sanity: 5, obsession: 4 },
    condition: (s) => Boolean(s.storyFlags?.sworn_vileblood_consort || s.storyFlags?.chose_crow_over_hunter),
  },
  {
    id: '#F04',
    tag: '✦ ผลลัพธ์เส้นเรื่อง: ความไว้ใจหลังรอยผ้าพันแผล',
    speaker: 'นักล่าปริศนา',
    narrative:
      'นักล่าเข้ามาพร้อมม้วนผ้าพันแผลใหม่สะอาด แต่ยังคงเก็บปมผ้าเก่าที่คุณเคยผูกให้ไว้ในกระเป๋าอกเสื้ออย่างหวงแหน',
    hunterQuote: '"...ข้าไม่กล้าแกะปมนั้นทิ้งเลย มันช่วยให้ข้าไม่ลืมว่ามีคนยังรอข้ากลับมา"',
    statChanges: { intimacy: 5, guardedness: -4, sanity: 4 },
    condition: (s) => Boolean(s.storyFlags?.hunter_bandaged_secret || s.storyFlags?.chose_hunter_over_crow),
  },
];

// Empty-cell inner-monologue & environmental events when Male Hunter is out hunting (!stats.isHunterPresent)
export const EMPTY_CELL_DOCTOR_EVENTS: ProceduralEvent[] = [
  {
    id: '#E01',
    tag: '✦ ห้องขังว่างเปล่า: ตรวจเข็มเงินและสมุนไพรลำพัง',
    speaker: 'หมอ (รำพึงในใจ)',
    narrative:
      'ห้องขังใต้ดินเงียบสนิทไร้เงาของนักล่า... มีเพียงเสียงหยดน้ำกระทบพื้นหินเป็นจังหวะ คุณนั่งเช็ดเข็มเงินและคัดแยกสมุนไพรห้ามเลือดที่ซ่อนไว้ใต้แผ่นหินอย่างเงียบเชียบ\n\n"ในเมื่อเขาออกไปกวาดล้างอสูรข้างนอกแล้ว... ช่วงเวลานี้แหละที่เราพอจะได้พักหายใจและจัดเตรียมยาไว้ให้พร้อม"',
    statChanges: { sanity: 4, herb: 1 },
  },
  {
    id: '#E02',
    tag: '✦ ห้องขังว่างเปล่า: เสียงฝีเท้าทหารยามศาสนจักรเหนือเพดาน',
    speaker: 'หมอ (รำพึงในใจ)',
    narrative:
      'เสียงรองเท้าบูทหนักๆ และเสียงสวดพึมพำของนักบวชลาดตระเวนดังขึ้นบนทางเดินหินด้านบน คุณรีบดับตะเกียงน้ำมันและนั่งนิ่งชิดผนังในความมืด จนกระทั่งฝีเท้านั้นเดินห่างออกไป\n\n"พวกศาสนจักรยังคงเดินตรวจตราเข้มงวด... ดีที่ห้องขังนี้มืดพอจะซ่อนร่องรอยการปรุงยาของเราไว้ได้"',
    statChanges: { churchSuspicion: -3, sanity: -2 },
  },
  {
    id: '#E03',
    tag: '✦ ห้องขังว่างเปล่า: แสงจันทร์ลอดซี่กรงเหล็ก',
    speaker: 'หมอ (รำพึงในใจ)',
    narrative:
      'ลำแสงสีเงินเยือกเย็นสาดผ่านช่องหน้าต่างแคบๆ ลงมาต้องกลีบดอกไม้แห้งบนโต๊ะไม้ กลิ่นหอมจางๆ ช่วยให้ใจที่ตึงเครียดค่อยๆ สงบลงท่ามกลางราตรีอันยาวนาน\n\n"ไม่รู้ว่าป่านนี้ข้างนอกนั่น... การล่าจะจบลงหรือยังนะ"',
    statChanges: { sanity: 5 },
  },
  {
    id: '#E04',
    tag: '✦ ห้องขังว่างเปล่า: รอยขีดบนผนังหินเก่า',
    speaker: 'หมอ (รำพึงในใจ)',
    narrative:
      'ปลายนิ้วของคุณลูบไปตามรอยขีดนับวันบนผนังหินชื้นเย็นที่ผู้ถูกจองจำคนก่อนๆ ทิ้งไว้ บางรอยลากเป็นรูปดวงตาและอักขระประหลาดของหอวิจัย\n\n"คนที่เคยถูกขังที่นี่ก่อนหน้าเรา... พวกเขาเห็นอะไรกันแน่ในความฝันของยาร์นัม"',
    statChanges: { insight: 2, sanity: -3 },
  },
  {
    id: '#E05',
    tag: '✦ ห้องขังว่างเปล่า: เสียงระฆังมหาวิหารยามดึก',
    speaker: 'หมอ (รำพึงในใจ)',
    narrative:
      'เสียงระฆังทองเหลืองขนาดใหญ่จากมหาวิหารก้องกังวานสะเทือนลงมาถึงชั้นใต้ดิน เสียงสัตว์ร้ายคำรามตอบรับจากตรอกไกลๆ ก่อนทุกอย่างจะจมสู่ความเงียบงันอีกครั้ง\n\n"คืนแห่งการล่ายังอีกยาวไกล... เราต้องประคองสติและพลังชีวิตให้รอดพ้นคืนนี้ไปให้ได้"',
    statChanges: { sanity: -2, insight: 1 },
  },
  {
    id: '#E06',
    tag: '✦ ห้องขังว่างเปล่า: เศษขนมปังสำรองใต้เตียงฟาง',
    speaker: 'หมอ (รำพึงในใจ)',
    narrative:
      'ขณะจัดระเบียบฟูกฟางในห้องขังที่ว่างเปล่า คุณพบห่อผ้าลินินที่แอบซ่อนขนมปังแห้งเอาไว้จากมื้อก่อน แม้จะแข็งกระด้างแต่ก็ยังพอกินประทังความเหนื่อยล้าได้\n\n"เก็บไว้เผื่อฉุกเฉินตอนที่ต้องแอบออกไปสำรวจข้างนอกดีกว่า"',
    statChanges: { sanity: 3, bread: 1 },
  },
  {
    id: '#E07',
    tag: '✦ ห้องขังว่างเปล่า: เสียงลมหายใจของเมืองยาร์นัม',
    speaker: 'ผู้บรรยาย',
    narrative:
      'ห้องขังใต้ดินว่างเปล่าไร้ผู้คุม... ลมหนาวพัดกลิ่นควันปืนและกำยานโบสถ์ลอดเข้ามาจางๆ คุณใช้เวลาอันเงียบสงัดนี้ทบทวนบันทึกทางการแพทย์และประคองสติให้มั่นคง',
    statChanges: { sanity: 4 },
  },
];

// Fugitive Church Manhunt Events (replaces dungeon/guard events when hunterBetrayedChurch = true)
export const CHURCH_MANHUNT_EVENTS: ProceduralEvent[] = [
  {
    id: '#M01',
    tag: '🔥 การไล่ล่าของศาสนจักร: หน่วยลาดตระเวน The Choir ผ่านหน้าโรงฝึก',
    speaker: 'นักล่าปริศนา',
    narrative:
      'เสียงสวดภาวนาทุ้มต่ำและแสงตะเกียงสีซีดของหน่วยลาดตระเวนกลุ่ม The Choir เคลื่อนผ่านตรอกหินหน้าโรงฝึกนักล่าร้าง! Male Hunter รีบสาดน้ำดับไฟในเตาผิงให้มืดสนิทก่อนจะดึงคุณเข้ามากอดแนบอกในมุมมืดหลังโต๊ะปรุงยา มือหนาปิดปากคุณแผ่วเบาขณะที่เสียงฝีเท้าและระฆังเงินหยุดลงหน้าประตูไม้เพียงชั่วอึดใจ...\n\n"...ชู่ว์... อย่าเพิ่งหายใจแรง พวกมันกำลังกวาดสายตาหารอยเลือดอยู่ข้างนอก ตราบใดที่ข้ายังอยู่ตรงนี้ พวกมันไม่มีวันหาเจ้าเจอ"',
    hunterQuote:
      'เมื่อเสียงฝีเท้าค่อยๆ เลือนหายไปในหมอก เขาจึงคลายอ้อมแขนออกช้าๆ ทว่ายังคงกุมข้อมือคุณไว้แน่นจนมืออุ่นขึ้นอีกครั้ง',
    statChanges: { churchSuspicion: 6, intimacy: 5, obsession: 4, sanity: -3 },
  },
  {
    id: '#M02',
    tag: '🩸 การไล่ล่าของศาสนจักร: นักล่าบาดเจ็บกลับจากการลอบสกัด',
    speaker: 'นักล่าปริศนา',
    narrative:
      'ประตูไม้ของโรงฝึกถูกผลักเปิดออกอย่างเงียบเชียบพร้อมกลิ่นดินปืนและคาวเลือดสด Male Hunter เดินโซเซเข้ามาพิงโต๊ะทำงาน เสื้อคลุมสีดำของเขามีรอยฉีกยาวจากอาวุธของนักล่าแห่งศาสนจักรที่เขาลอบสกัดไว้ไม่ให้ตามรอยมาถึงที่นี่\n\n"...ไม่ต้องตกใจ ข้าจัดการมันเสร็จก่อนจะหลงเข้ามาในตรอกนี้ได้แล้ว... รีบช่วยห้ามเลือดที อย่าให้กลิ่นคาวเลือดดึงพวก Alfred มาทางนี้"',
    hunterQuote:
      'เขานั่งนิ่งยอมให้คุณทำแผลให้อย่างว่าง่าย แววตาคมกริบจ้องมองมือที่สั่นเล็กน้อยของคุณด้วยความอ่อนโยนปนหวงแหน',
    statChanges: { churchSuspicion: 4, intimacy: 6, guardedness: -5, herb: 1 },
  },
  {
    id: '#M03',
    tag: '⚔️ การไล่ล่าของศาสนจักร: Alfred ตามรอยกลิ่นเลือดเข้ามาใกล้',
    speaker: 'นักล่าปริศนา',
    narrative:
      'เสียงลากอาวุธเหล็กหนักๆ และเสียงหัวเราะเย็นยะเยือกของ Alfred ดังแว่วมาจากแยกถนนถัดไป! เขากำลังตามดมกลิ่นเลือดและร่องรอยสมุนไพรจากบาดแผลครั้งก่อนมาใกล้เขตโรงฝึกนักล่าร้างขึ้นเรื่อยๆ\n\n"...หมาล่าเนื้อของศาสนจักรจมูกไวกว่าที่คิด" Male Hunter รีบหยิบขวดสมุนไพรดับกลิ่นโรยรอบขอบประตูและซัดควันเถ้าถ่านทับรอยเท้า ก่อนจะกางคมซอว์คลีฟเวอร์รออยู่ในเงามืดหน้าประตูไม้',
    hunterQuote:
      '"ถ้าไอ้เพชฌฆาตนั่นกล้าพังประตูเข้ามา ข้าจะลากมันไปแล่เนื้อกลางตรอกเอง... เจ้าอยู่ข้างหลังข้าไว้นะ"',
    statChanges: { churchSuspicion: 8, obsession: 5, sanity: -4 },
  },
  {
    id: '#M04',
    tag: '🕯️ การไล่ล่าของศาสนจักร: ซ่อนตัวเคียงข้างหลังเตาผิงที่ดับมอด',
    speaker: 'นักล่าปริศนา',
    narrative:
      'เสียงนกหวีดเตือนภัยของกองกำลังศาสนจักรดังก้องไปทั่ว Cathedral Ward ทำให้นักล่าต้องดับตะเกียงทุกดวงในโรงฝึก คุณสองคนนั่งเบียดชิดกันในความมืดสลัวที่มีเพียงแสงจันทร์ส่องลอดหน้าต่างไม้เก่า\n\n"...ไม่มีลูกกรงเหล็กกั้นระหว่างเราอีกแล้วนะ หมอ... ต่อให้ทั้งเมืองตามล่าข้ากับเจ้า แต่คืนนี้ข้าก็ยังดีกว่าต้องเห็นเจ้าถูกขังไว้ให้พวก The Choir สูบเลือดอีก"',
    hunterQuote:
      'ลมหายใจอุ่นของเขารินรดข้างขมับคุณ เสื้อคลุมสีดำถูกดึงมาคลุมไหล่คุณไว้อย่างเงียบงันท่ามกลางความมืด',
    statChanges: { intimacy: 6, familiarity: 4, sanity: 4, guardedness: -4 },
  },
  {
    id: '#M05',
    tag: '🔧 การไล่ล่าของศาสนจักร: ตรวจซ่อมกลอนประตูและเช็ดคมซอว์คลีฟเวอร์',
    speaker: 'นักล่าปริศนา',
    narrative:
      'หลังเสียงฝีเท้าผู้ลาดตระเวนเงียบลง Male Hunter ลุกขึ้นตอกลิ่มไม้เสริมกลอนประตูโรงฝึกให้แน่นหนาขึ้น ก่อนกลับมานั่งเช็ดคมซอว์คลีฟเวอร์ข้างเตาผิงอุ่นเพื่อเตรียมรับมือทั้ง Alfred และหน่วยไล่ล่าของศาสนจักร\n\n"...ข้าฝากชีวิตไว้ที่คมเลื่อยนี่มานาน แต่คืนนี้... ข้าไม่ได้สู้เพื่อศาสนจักรอีกต่อไปแล้ว ข้าสู้เพื่อไม่ให้ใครพรากเจ้าไปได้อีก"',
    hunterQuote:
      'แสงไฟสะท้อนใบหน้าคมเข้มที่มองตรงมาที่คุณอย่างแน่วแน่ ไร้ซึ่งความลังเลของนักล่าศาสนจักรในวันวาน',
    statChanges: { intimacy: 4, obsession: 3, churchSuspicion: -2, sanity: 3 },
  },
  {
    id: '#M06',
    tag: '📜 การไล่ล่าของศาสนจักร: พบประกาศจับสองใบหน้าหน้าตรอกร้าง',
    speaker: 'ผู้บรรยาย',
    narrative:
      'ลมหนาวพัดกระดาษประกาศของศาสนจักรปลิวมาติดใต้ช่องประตูไม้ บนแผ่นกระดาษระบุรางวัลนำจับ "นักล่ากบฏและหมอผู้กุมโลหิตต้องห้าม" พร้อมตราประทับของกลุ่ม The Choir\n\nMale Hunter หยิบกระดาษนั้นขึ้นมาโยนเข้ากองไฟจนมอดไหม้เป็นเถ้าธุลี\n\n"...ดี ปล่อยให้พวกมันรู้เสียบ้างว่าใครเป็นคนพาเจ้าออกมา — ต่อจากนี้ไป ข้าจะไม่ยอมให้ใครแตะต้องเจ้าเด็ดขาด"',
    hunterQuote:
      'ประกายไฟสีส้มส่องสะท้อนในนัยน์ตาสีแดงฉานของเขา ก่อนจะเก็บเศษเสบียงที่ตกอยู่รอบตรอกมามอบให้คุณ',
    statChanges: { churchSuspicion: 5, obsession: 4, bread: 1, sanity: -2 },
  },
];

// Fallback procedural event generator for remaining events
export function getRandomProceduralEvent(stats: GameStats): ProceduralEvent {
  // After Male Hunter betrays the Healing Church, replace ALL cell/guard events with Church Manhunt thrillers
  if (stats.hunterBetrayedChurch) {
    return CHURCH_MANHUNT_EVENTS[
      Math.floor(Math.random() * CHURCH_MANHUNT_EVENTS.length)
    ];
  }

  // Strictly NEVER spawn Hunter dialogue/actions when Male Hunter is away on a hunt
  if (!stats.isHunterPresent) {
    if (Math.random() < 0.72 && EMPTY_CELL_DOCTOR_EVENTS.length > 0) {
      return EMPTY_CELL_DOCTOR_EVENTS[
        Math.floor(Math.random() * EMPTY_CELL_DOCTOR_EVENTS.length)
      ];
    }
    const eventNum = Math.floor(Math.random() * 70) + 20;
    const padNum = String(eventNum).padStart(3, '0');
    const emptyThemes = [
      {
        title: 'ความเงียบสงัดในห้องขังไร้ผู้คุม',
        narrative:
          'นักล่ายังคงออกไปกวาดล้างอสูรในยาร์นัม... คุณนั่งพักพิงผนังหินเย็นๆ ตรวจดูอุปกรณ์แพทย์และประคองสติในความมืดสลัวเพียงลำพัง',
        stat: { sanity: 4 },
      },
      {
        title: 'ควันไฟและเสียงระฆังจากเมืองเก่า',
        narrative:
          'กลิ่นเขม่าดินปืนลอยอ่อนๆ มาตามช่องลม คุณคอยระแวดระวังเสียงฝีเท้าบนโถงบันไดศาสนจักรด้วยตัวเองอย่างเงียบเชียบ',
        stat: { churchSuspicion: -2, sanity: 2 },
      },
    ];
    const pickedEmpty = emptyThemes[Math.floor(Math.random() * emptyThemes.length)];
    return {
      id: `#E${padNum}`,
      tag: `✦ ห้องขังว่างเปล่า #${padNum}: ${pickedEmpty.title}`,
      speaker: 'หมอ (รำพึงในใจ)',
      narrative: pickedEmpty.narrative,
      statChanges: pickedEmpty.stat,
    };
  }

  const validEvents = PROCEDURAL_EVENTS_POOL.filter(
    (ev) => !ev.condition || ev.condition(stats)
  );

  if (Math.random() < 0.65 && validEvents.length > 0) {
    return validEvents[Math.floor(Math.random() * validEvents.length)];
  }

  const eventNum = Math.floor(Math.random() * 85) + 15;
  const padNum = String(eventNum).padStart(3, '0');

  const themes = [
    {
      title: 'เงาประหลาดที่คืบคลานตามทางเดินหิน',
      narrative: 'เงามืดที่มีรูปร่างคล้ายหนวดระยางคืบคลานผ่านลูกกรงเหล็ก ก่อนจะจางหายไปในความมืดมิด',
      quote: '"ความจริงแห่งมิติคอสมิกกำลังเริ่มซึมผ่านกำแพงเมืองเข้ามา... ระวังตัวด้วย"',
      stat: { sanity: -4, obsession: 3 },
    },
    {
      title: 'เสียงฝีเท้าของสัตว์ร้ายนอกกำแพง',
      narrative: 'เสียงเล็บคมกริบขูดกับกำแพงหินด้านนอกอย่างบ้าคลั่ง นักล่าชักปืนสั้นออกมาเล็งเตรียมพร้อมทันที',
      quote: '"มันยังเข้ามาไม่ได้... ตราบใดที่ข้ายังยืนอยู่ตรงนี้ ไม่มีอสูรตัวไหนแตะต้องเจ้าได้"',
      stat: { guardedness: -3, intimacy: 3, familiarity: 3 },
    },
    {
      title: 'ความเงียบสงบชั่วครู่ในห้วงรัตติกาล',
      narrative: 'เสียงหวีดหวิวของสายลมสงบลงชั่วคราว คุณและนักล่าต่างนั่งพักผ่อนซึมซับความสงบอันหาได้ยากยิ่ง',
      quote: '"...ความเงียบแบบนี้ นานแค่ไหนแล้วนะที่ข้าไม่ได้สัมผัส ขอบใจที่อยู่เคียงข้างข้า"',
      stat: { sanity: 6, intimacy: 4, guardedness: -2 },
    },
    {
      title: 'หยาดน้ำค้างสีเงินบนยอดดอกไม้',
      narrative: 'หยาดน้ำค้างที่สะท้อนแสงจันทร์ร่วงลงบนแปลงดอกไม้ ช่วยฟื้นฟูดินแดนใต้เงาจันทราให้มีชีวิตชีวา',
      quote: '"ดอกไม้พวกนี้เติบโตได้ดีเพราะการดูแลของเจ้า... เจ้าเป็นคนอ่อนโยนจริงๆ"',
      stat: { sanity: 5, intimacy: 3, familiarity: 2 },
    },
  ];

  const picked = themes[Math.floor(Math.random() * themes.length)];

  return {
    id: `#${padNum}`,
    tag: `✦ เหตุการณ์สุ่ม #${padNum}: ${picked.title}`,
    speaker: 'นักล่าปริศนา',
    narrative: picked.narrative,
    hunterQuote: picked.quote,
    statChanges: picked.stat,
  };
}
