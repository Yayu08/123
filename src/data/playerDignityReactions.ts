import {
  CrowPortraitEmotion,
  CrowPose,
  GameStats,
  HunterPortraitEmotion,
  HunterPose,
} from '../types/game';

export type HunterDignityContext =
  | 'church_property'
  | 'research_hall'
  | 'lockdown'
  | 'field_rescue';

export type CrowDignityContext = 'crow_rescue' | 'crow_wound_scorn';

export type DignityChoiceType = 'angry' | 'hurt' | 'calm';

export interface HunterDignityOutcome {
  narrative: string;
  quote: string;
  emotion: HunterPortraitEmotion;
  pose: HunterPose;
  delta: Partial<GameStats>;
  eventTag: string;
  toast?: string;
  isCrimson?: boolean;
}

export interface CrowDignityOutcome {
  narrative: string;
  quote: string;
  emotion: CrowPortraitEmotion;
  pose: CrowPose;
  delta: Partial<GameStats>;
  eventTag: string;
  toast?: string;
  isCrimson?: boolean;
}

export interface DignityChoiceOption {
  type: DignityChoiceType;
  label: string;
}

export function getHunterDignityChoiceLabels(
  context: HunterDignityContext,
  isSafehouse = false
): DignityChoiceOption[] {
  const barPlace = isSafehouse ? 'ประตูโรงฝึก' : 'ลูกกรงเหล็ก';

  if (context === 'research_hall') {
    return [
      {
        type: 'angry',
        label:
          '[โกรธ/เย็นชา] ปัดยาและผ้าพันแผลที่เขายื่นให้ทิ้งเบาๆ: "เก็บความห่วงใยจอมปลอมของเจ้าไว้เถอะ... ข้าก็เป็นแค่ \'ภาชนะโลหิต\' ที่เจ้าต้องคุมตัวไปให้พวกมันสูบเลือดอยู่ดีไม่ใช่หรือ?"',
      },
      {
        type: 'hurt',
        label: `[น้อยใจ/เงียบงัน] หันหลังให้เขาโดยไม่ตอบรับคำพูดใดๆ ปล่อยให้เขายืนอึกอักอยู่หน้า${barPlace}เพียงลำพัง`,
      },
      {
        type: 'calm',
        label: '[ใจเย็น/ยอมรับ] รับยาและผ้าพันแผลมาซับรอยเข็มเงียบๆ ตามปกติ',
      },
    ];
  }

  if (context === 'lockdown') {
    return [
      {
        type: 'angry',
        label:
          '[โกรธ/เย็นชา] ปัดยาและผ้าห่มที่เขาเลื่อนให้ทิ้งเบาๆ: "เก็บความห่วงใยจอมปลอมของเจ้าไว้เถอะ... จะกักขังข้าในนามของเจ้าหรือศาสนจักร สุดท้ายข้าก็เป็นแค่นักโทษอยู่ดี!"',
      },
      {
        type: 'hurt',
        label: `[น้อยใจ/เงียบงัน] หันหลังให้เขาโดยไม่ตอบรับคำพูดใดๆ ปล่อยให้เขายืนอึกอักอยู่หน้า${barPlace}เพียงลำพัง`,
      },
      {
        type: 'calm',
        label: '[ใจเย็น/ยอมรับ] ถอนหายใจแล้วรับยาและเสบียงที่เขาวางให้มาเงียบๆ ตามปกติ',
      },
    ];
  }

  if (context === 'field_rescue') {
    return [
      {
        type: 'angry',
        label:
          '[โกรธ/เย็นชา] ปัดผ้าพันแผลที่เขายื่นให้ทิ้งเบาๆ: "เก็บความห่วงใยจอมปลอมของเจ้าไว้เถอะ... ในเมื่อข้าเป็นแค่ \'ถุงเลือด\' ของศาสนจักร ข้าจัดการบาดแผลของตัวเองได้"',
      },
      {
        type: 'hurt',
        label:
          '[น้อยใจ/เงียบงัน] หันหลังให้เขาโดยไม่ตอบรับคำพูดใดๆ ปล่อยให้เขายืนอึกอักอยู่ท่ามกลางสายหมอกเพียงลำพัง',
      },
      {
        type: 'calm',
        label: '[ใจเย็น/ยอมรับ] รับผ้าพันแผลมาเช็ดรอยถลอกเงียบๆ ตามปกติ',
      },
    ];
  }

  // Default: 'church_property' ("ทรัพย์สินสำคัญของศาสนจักร")
  return [
    {
      type: 'angry',
      label:
        '[โกรธ/เย็นชา] ปัดยาและผ้าพันแผลที่เขายื่นให้ทิ้งเบาๆ: "เก็บความห่วงใยจอมปลอมของเจ้าไว้เถอะ... ในเมื่อข้าเป็นแค่ \'ทรัพย์สิน\' ของศาสนจักร ข้าจัดการบาดแผลของตัวเองได้"',
    },
    {
      type: 'hurt',
      label: `[น้อยใจ/เงียบงัน] หันหลังให้เขาโดยไม่ตอบรับคำพูดใดๆ ปล่อยให้เขายืนอึกอักอยู่หน้า${barPlace}เพียงลำพัง`,
    },
    {
      type: 'calm',
      label: '[ใจเย็น/ยอมรับ] รับยาและผ้าพันแผลมาเงียบๆ ตามปกติ',
    },
  ];
}

export function buildHunterDignityReaction(
  context: HunterDignityContext,
  choice: DignityChoiceType,
  stats: Pick<GameStats, 'intimacy' | 'obsession' | 'hunterBetrayedChurch'>
): HunterDignityOutcome {
  const isHighBond = stats.intimacy >= 60 || stats.obsession >= 60;
  const isSafehouse = Boolean(stats.hunterBetrayedChurch);
  const placeName = isSafehouse ? 'หน้าประตูไม้' : 'หน้าลูกกรงเหล็ก';

  if (choice === 'calm') {
    const delta: Partial<GameStats> = {
      hp: 4,
      sanity: 2,
      familiarity: 2,
      intimacy: 2,
      guardedness: -2,
    };
    if (isHighBond) {
      return {
        narrative:
          'คุณเอื้อมมือรับห่อยาสมุนไพรและผ้าพันแผลมาอย่างสงบโดยไม่เอ่ยตำหนิเขามากไปกว่านั้น แววตาคมกริบของนักล่าอ่อนลงเล็กน้อยและพยักหน้ารับอย่างโล่งใจปนสำนึกผิด',
        quote:
          '"...อืม อย่าปล่อยให้แผลติดเชื้อล่ะ หากปวดแผลขึ้นมาก็เรียกข้าได้ตลอด"',
        emotion: 'tired',
        pose: 'soft',
        delta,
        eventTag: '🩹 ยอมรับการรักษาอย่างสงบ (+4 HP, +2 สติ)',
        toast: 'รับยาและผ้าพันแผลมาดูแลอาการ (+4 HP)',
      };
    }
    return {
      narrative:
        'คุณรับยาและผ้าพันแผลมาเก็บไว้เงียบๆ เพื่อไม่ให้ความตึงเครียดบานปลาย นักล่าขยับถอยหลังเล็กน้อยและพยักหน้าขรึม',
      quote: '"...ดูแลตัวเองให้ดี อย่าปล่อยให้บาดแผลแย่ลงก็แล้วกัน"',
      emotion: 'cold',
      pose: 'guard',
      delta,
      eventTag: '🩹 รับยาและผ้าพันแผลตามปกติ (+4 HP, +2 สติ)',
      toast: 'รับยาและผ้าพันแผลมาดูแลอาการ (+4 HP)',
    };
  }

  if (choice === 'angry') {
    if (isHighBond) {
      return {
        narrative: `มือของคุณปัดห่อยาและผ้าพันแผลร่วงลงบนพื้นหินเสียงดังเบาๆ ท่ามกลางความเงียบงัน! Male Hunter ชะงักค้างในเสี้ยววินาที ร่างสูงใหญ่แข็งทื่อราวกับถูกตบหน้า เขาอึกอักพูดไม่ออก กำหมัดแน่นจนข้อนิ้วซีดขาวด้วยความรู้สึกผิดปนกระวนกระวาย ก่อนจะหลับตาถอนหายใจระอาและทำตัวไม่ถูกอยู่${placeName}...`,
        quote:
          context === 'lockdown'
            ? '"...ข้า... ไม่ใช่... ข้าไม่ได้คิดจะล่ามเจ้าไว้เหมือนนักโทษเลยนะ หมอ... ข้าแค่กลัวว่าถ้าปล่อยเจ้าออกไป ข้าจะเสียเจ้าไปจริงๆ..."'
            : '"...ข้า... ข้าไม่ได้หมายความแบบนั้นเลย... ข้าไม่เคยเห็นเจ้าเป็นแค่ทรัพย์สินหรือถุงเลือดของพวกมัน... อย่าผลักไสข้าแบบนี้สิ..."',
        emotion: 'sigh',
        pose: 'conflict',
        delta: {
          obsession: 4,
          familiarity: 2,
          guardedness: -3,
          sanity: 2,
        },
        eventTag: '💢 โต้กลับด้วยศักดิ์ศรี · นักล่าชะงักรู้สึกผิดปนกระวนกระวาย',
        toast: 'คุณปัดยาและผ้าพันแผลทิ้งด้วยความโกรธ! (+2 สติ)',
      };
    }

    return {
      narrative: `ห่อยาและผ้าพันแผลกลิ้งตกกระทบพื้นหินเย็นเฉียบ Male Hunter ชะงักสายตามองมันนิ่งงันไปครู่หนึ่ง บรรยากาศอึดอัดปกคลุมไปทั่ว${placeName} ก่อนที่เขาจะเอ่ยเสียงขรึมต่ำลงด้วยความรู้สึกผิดลึกๆ ที่ไม่อาจปฏิเสธได้...`,
      quote:
        context === 'lockdown'
          ? '"...เข้าใจแล้ว ข้าคงล้ำเส้นมากเกินไป... หากเจ้าเกลียดการคุ้มกันของข้าถึงเพียงนั้น ข้าจะไม่ยัดเยียดมันให้เจ้าอีก"'
          : '"...ขอโทษด้วย คำพูดของข้าเมื่อครู่คงไร้หัวใจเกินไปจริง... หากเจ้าไม่ต้องการความช่วยเหลือจากข้า ข้าก็จะวางมันทิ้งไว้ตรงนี้แหละ"',
      emotion: 'cold',
      pose: 'conflict',
      delta: {
        guardedness: -2,
        familiarity: 2,
        intimacy: 1,
        sanity: 2,
      },
      eventTag: '💢 ปฏิเสธน้ำใจด้วยศักดิ์ศรี · นักล่านิ่งขรึมและรู้สึกผิด',
      toast: 'คุณปฏิเสธความช่วยเหลือจากนักล่า (+2 สติ)',
    };
  }

  // choice === 'hurt' (น้อยใจ/เงียบงัน)
  if (isHighBond) {
    return {
      narrative: `คุณไม่เอ่ยคำพูดใดๆ เพียงหันหลังให้เขาอย่างเงียบงัน Male Hunter ยืนชะงักค้างอยู่${placeName} อึกอักพูดไม่ออกอยู่นาน มือหนากำซี่เหล็กแน่นด้วยความรู้สึกผิดปนกระวนกระวาย ก่อนจะหลับตาถอนหายใจระอาอย่างทำตัวไม่ถูก...`,
      quote:
        '"...อย่าเงียบใส่ข้าแบบนี้ได้ไหม... ข้ารู้ตัวว่าข้าพูดจาไม่เข้าท่า... หันมามองข้าเถอะนะ หมอ..."',
      emotion: 'sigh',
      pose: 'conflict',
      delta: {
        obsession: 5,
        intimacy: 2,
        guardedness: -2,
        sanity: 1,
      },
      eventTag: '💔 หันหลังเงียบงัน · นักล่ากระวนกระวายและรู้สึกผิด',
      toast: 'คุณหันหลังเงียบงัน ทิ้งให้เขายืนอึกอักอยู่ลำพัง (+1 สติ)',
    };
  }

  return {
    narrative: `คุณหันหลังให้เขาโดยไม่ตอบรับคำพูดใดๆ ปล่อยให้เงาร่างสูงนิ่งเงียบไปครู่ใหญ่ท่ามกลางความเย็นเยียบของห้องหิน ก่อนที่เสียงทุ้มขรึมจะเอ่ยแผ่วลงอย่างสำนึกผิดลึกๆ จากด้านหลัง...`,
    quote:
      '"...ข้าขอโทษก็แล้วกันที่พูดจาทำร้ายความรู้สึกเจ้า... ข้าจะวางผ้าพันแผลไว้ตรงมุมนี้ หากเจ็บมากก็หยิบใช้เถอะ"',
    emotion: 'suspicious',
    pose: 'conflict',
    delta: {
      guardedness: -2,
      intimacy: 2,
      familiarity: 1,
      sanity: 1,
    },
    eventTag: '💔 หันหลังเงียบงัน · นักล่านิ่งเงียบและขอโทษเสียงขรึม',
    toast: 'คุณหันหลังเงียบงันไม่ยอมตอบโต้ (+1 สติ)',
  };
}

export function getCrowDignityChoiceLabels(
  context: CrowDignityContext
): DignityChoiceOption[] {
  if (context === 'crow_wound_scorn') {
    return [
      {
        type: 'angry',
        label:
          '[โกรธ/เย็นชา] ปัดผ้าห้ามเลือดที่เขาโยนมาให้ทิ้งเบาๆ: "เก็บความห่วงใยจอมปลอมของเจ้าไว้เถอะ... ข้าไม่ต้องการให้ใครมาประเมินค่าชีวิตหรือบาดแผลของข้าทั้งนั้น!"',
      },
      {
        type: 'hurt',
        label:
          '[น้อยใจ/เงียบงัน] กุมแผลหันหลังให้เขาโดยไม่ตอบรับคำพูดใดๆ ปล่อยให้เขายืนอึกอักอยู่กลางความมืดเพียงลำพัง',
      },
      {
        type: 'calm',
        label: '[ใจเย็น/ยอมรับ] ข่มความขุ่นเคืองแล้วรับผ้าห้ามเลือดมาเงียบๆ ตามปกติ',
      },
    ];
  }

  return [
    {
      type: 'angry',
      label:
        '[โกรธ/เย็นชา] ปัดผ้าสะอาดและขวดยาในมือเขาทิ้งเบาๆ: "เก็บความห่วงใยจอมปลอมของเจ้าไว้เถอะ... เลือดและชีวิตของข้าไม่ใช่สมบัติของตระกูลเคนเฮิร์สต์ ข้าดูแลตัวเองได้!"',
    },
    {
      type: 'hurt',
      label:
        '[น้อยใจ/เงียบงัน] หันหลังให้เขาโดยไม่ตอบรับคำพูดใดๆ ปล่อยให้เขายืนอึกอักอยู่กลางม่านหมอกเพียงลำพัง',
    },
    {
      type: 'calm',
      label: '[ใจเย็น/ยอมรับ] รับผ้าสะอาดและยามาเช็ดแผลเงียบๆ ตามปกติ',
    },
  ];
}

export function buildCrowDignityReaction(
  context: CrowDignityContext,
  choice: DignityChoiceType,
  stats: Pick<GameStats, 'crowAffinity' | 'crowIntimacy' | 'crowObsession'>
): CrowDignityOutcome {
  const isHighBond =
    stats.crowAffinity >= 60 ||
    (stats.crowIntimacy ?? 5) >= 60 ||
    (stats.crowObsession ?? 0) >= 60;

  if (choice === 'calm') {
    return {
      narrative:
        'คุณเอื้อมมือรับผ้าสะอาดมาซับแผลอย่างสงบ อีกาโลหิตภายใต้หน้ากากเหล็กหยุดมองคุณนิ่งๆ ก่อนจะลดท่าทีแข็งกร้าวลงเล็กน้อย',
      quote: '"...รู้จักประมาณตนก็ดีแล้ว รีบทำแผลเสีย อย่าให้เลือดหยดเสียเปล่าไปมากกว่านี้"',
      emotion: 'normal',
      pose: 'arrogant',
      delta: {
        hp: 4,
        sanity: 2,
        crowAffinity: 2,
        crowGuardedness: -2,
      },
      eventTag: '🦅 ยอมรับผ้าสะอาดอย่างสงบ (+4 HP, +2 สติ)',
      toast: 'รับผ้าสะอาดมาดูแลบาดแผล (+4 HP)',
    };
  }

  if (choice === 'angry') {
    if (isHighBond) {
      return {
        narrative:
          'ผ้าสะอาดร่วงตกกระทบพื้นหินทันทีที่คุณปัดมือเขาออก! อีกาโลหิตแห่งเคนเฮิร์สต์ชะงักค้างในเสี้ยววินาที แขนในชุดเกราะเงินยกค้างกลางอากาศก่อนจะกำหมัดแน่นเข้าหาอกด้วยความรู้สึกผิดปนกระวนกระวาย เสียงทุ้มใต้หน้ากากเหล็กอึกอักพูดไม่ออกอย่างที่ไม่เคยเป็นมาก่อน...',
        quote:
          '"...ช้าก่อน... ข้า... ข้าไม่ได้ตั้งใจจะดูถูกศักดิ์ศรีของเจ้าเลยแม้แต่น้อย หมอน้อย... ถ้อยคำของข้ามันคงจองหองเกินไปจริงๆ ขออภัย..."',
        emotion: 'jealous',
        pose: 'unmasked',
        delta: {
          crowObsession: 4,
          crowAffinity: 2,
          crowGuardedness: -3,
          sanity: 2,
        },
        eventTag: '💢 โต้กลับด้วยศักดิ์ศรี · อีกาโลหิตชะงักอึกอักและรู้สึกผิด',
        toast: 'คุณปัดความช่วยเหลือของอีกาโลหิตทิ้ง (+2 สติ)',
      };
    }

    return {
      narrative:
        'ผ้าสะอาดตกบนพื้นท่ามกลางสายหมอกเย็น อีกาโลหิตนิ่งเงียบไปครู่หนึ่ง ศีรษะสวมหน้ากากเงินก้มลงเล็กน้อยอย่างชั่งใจ ก่อนจะเอ่ยด้วยน้ำเสียงขรึมต่ำที่เจือความรู้สึกผิดลึกๆ...',
      quote:
        context === 'crow_wound_scorn'
          ? '"...ดูเหมือนข้าจะใช้ถ้อยคำดูแคลนผู้บาดเจ็บหนักเกินไปจริงๆ... ขออภัยด้วย หมอน้อย หากเจ้าจะจัดการบาดแผลด้วยมือตัวเอง ข้าก็ขอเคารพการตัดสินใจนั้น"'
          : '"...เงียบไปครู่หนึ่ง... ข้าคงพูดจาเหยียบย่ำศักดิ์ศรีแพทย์ของเจ้าเกินไปสินะ ขออภัยด้วย ข้าจะไม่บังคับเจ้าอีก"',
      emotion: 'bloodlust',
      pose: 'chikage',
      delta: {
        crowGuardedness: -2,
        crowAffinity: 1,
        sanity: 2,
      },
      eventTag: '💢 ปฏิเสธน้ำใจด้วยศักดิ์ศรี · อีกาโลหิตขอโทษเสียงขรึม',
      toast: 'คุณปฏิเสธความช่วยเหลือจากอีกาโลหิต (+2 สติ)',
    };
  }

  // choice === 'hurt'
  if (isHighBond) {
    return {
      narrative:
        'คุณเบือนหน้าหนีและหันหลังให้เขาโดยไม่ตอบรับคำพูดใดๆ อีกาโลหิตชะงักค้างในความมืด อึกอักพูดไม่ออกอยู่นาน มือในถุงมือเกราะกำแขนเสื้อตัวเองแน่นด้วยความรู้สึกผิดปนกระวนกระวาย...',
      quote:
        '"...อย่าหันหลังให้ความเงียบกั้นระหว่างเราเลย หมอน้อย... ข้ารู้แล้วว่าคำพูดเมื่อครู่ทำร้ายใจเจ้ามากเพียงใด..."',
      emotion: 'jealous',
      pose: 'unmasked',
      delta: {
        crowObsession: 5,
        crowIntimacy: 2,
        crowGuardedness: -2,
        sanity: 1,
      },
      eventTag: '💔 หันหลังเงียบงัน · อีกาโลหิตกระวนกระวายและรู้สึกผิด',
      toast: 'คุณหันหลังเงียบงัน ทิ้งให้อีกาโลหิตยืนอึกอัก (+1 สติ)',
    };
  }

  return {
    narrative:
      'คุณหันหลังให้เงาร่างขนนกอีกาอย่างเงียบงัน อีกาโลหิตนิ่งเงียบไปครู่ใหญ่ท่ามกลางสายลมราตรี ก่อนเอ่ยเสียงขรึมแผ่วเบาด้วยความรู้สึกผิดลึกๆ...',
    quote:
      '"...ข้ายอมรับว่าคำพูดเมื่อครู่หยาบกระด้างเกินไป... ข้าขอโทษก็แล้วกัน เก็บผ้าสะอาดนี่ไว้เถอะ อย่าฝืนแผลตัวเอง"',
    emotion: 'guarded',
    pose: 'chikage',
    delta: {
      crowGuardedness: -2,
      crowAffinity: 1,
      sanity: 1,
    },
    eventTag: '💔 หันหลังเงียบงัน · อีกาโลหิตนิ่งเงียบและเอ่ยขอโทษเสียงขรึม',
    toast: 'คุณหันหลังเงียบงันไม่ยอมตอบโต้ (+1 สติ)',
  };
}

export interface BondReturnOutcome {
  speaker: string;
  narrative: string;
  quote: string;
  emotion: HunterPortraitEmotion | CrowPortraitEmotion;
  pose: HunterPose | CrowPose;
  delta: Partial<GameStats>;
  eventTag: string;
  toast: string;
}

export function buildReturnBondItemOutcome(
  who: 'hunter' | 'crow',
  stats: Pick<
    GameStats,
    'intimacy' | 'obsession' | 'crowAffinity' | 'crowIntimacy' | 'crowObsession' | 'hunterBetrayedChurch'
  >
): BondReturnOutcome {
  if (who === 'hunter') {
    const isSafehouse = Boolean(stats.hunterBetrayedChurch);
    const isDeep = stats.intimacy >= 60 || stats.obsession >= 60;
    const placeName = isSafehouse ? 'บนโต๊ะไม้ในโรงฝึก' : 'ลงบนพื้นหินหน้าลูกกรงเหล็ก';
    return {
      speaker: 'นักล่าปริศนา',
      narrative: `คุณหยิบ "นกหวีดเงินของนักล่า" ออกมาอย่างสงบและวาง${placeName}ตรงหน้าเขาเสียงดังกริ๊กเบาๆ... ท่าทีเยือกเย็นไร้ความลังเลของคุณทำให้ร่างสูงใหญ่ของ Male Hunter ชะงักค้างในเสี้ยววินาที ดวงตาคมใต้หมวกสามแฉกเบิกกว้างขึ้นเล็กน้อยอย่างตกใจและเจ็บปวด ริมฝีปากใต้หน้ากากผ้าสั่นระริกเหมือนจะเอ่ยห้ามแต่กลับพูดไม่ออก...`,
      quote: isDeep
        ? '"...เดี๋ยวสิ... ทำไมเจ้าถึงคืนนกหวีดนี้ให้ข้า?! ข้าให้มันไว้เพื่อปกป้องชีวิตเจ้า... อย่าบอกนะว่าเจ้าจะไม่เรียกข้าอีกแล้ว... หมอ?!"'
        : '"...นี่เจ้า... คืนของสำคัญของข้ากลับมาทำไม? หรือเจ้าคิดจะตัดขาดจากความคุ้มกันของข้าจริงๆ งั้นรึ..."',
      emotion: 'shocked',
      pose: 'conflict',
      delta: {
        obsession: 10,
        familiarity: 2,
        sanity: 2,
      },
      eventTag: '🥀 ยื่นคืนนกหวีดเงิน · นักล่าชะงักนิ่งงันด้วยความเจ็บปวด (+10 ความหมกมุ่น)',
      toast: 'คุณยื่นคืน "นกหวีดเงินของนักล่า" ให้เขา (+10 ความหมกมุ่น)',
    };
  }

  const isDeep =
    stats.crowAffinity >= 60 ||
    (stats.crowIntimacy ?? 5) >= 60 ||
    (stats.crowObsession ?? 0) >= 60;
  return {
    speaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
    narrative:
      'คุณหยิบ "กระดิ่งอาฆาตแห่งเคนเฮิร์สต์" ออกมาและวางคืนลงตรงหน้าอีกาโลหิตอย่างสงบและเด็ดเดี่ยว เสียงโลหะกระทบหินดังสะท้อนความเงียบเย็นเยียบ ร่างในผ้าคลุมขนอีกาชะงักค้างกลางอากาศ มือในเกราะเงินยกขึ้นกุมหน้าอกเสื้อราวกับถูกคมมีดเสียบแทงความทระนง... ดวงตาสีเข้มหลังหน้ากากเหล็กสั่นไหวด้วยความตกใจปนเจ็บปวดอย่างปิดไม่มิด',
    quote: isDeep
      ? '"...หมอน้อย... เจ้าวางกระดิ่งโลหิตคืนให้ข้าเช่นนี้ หมายความว่าเจ้าจะไม่เรียกหาคมดาบของข้าอีกแล้วงั้นรึ?! ...ช่างโหดร้ายนัก..."'
      : '"...เจ้ากำลังผลักไสพันธะแห่งเคนเฮิร์สต์กลับคืนมางั้นรึ? ...เข้าใจแล้ว ข้าคงประเมินรอยแผลในใจเจ้าต่ำเกินไปจริงๆ"',
    emotion: 'wounded',
    pose: 'unmasked',
    delta: {
      crowObsession: 10,
      crowAffinity: 2,
      sanity: 2,
    },
    eventTag: '🔔 ยื่นคืนกระดิ่งอาฆาต · อีกาโลหิตชะงักนิ่งงันและปวดร้าว (+10 ความหมกมุ่น)',
    toast: 'คุณยื่นคืน "กระดิ่งอาฆาตแห่งเคนเฮิร์สต์" ให้เขา (+10 ความหมกมุ่น)',
  };
}

export function canAttemptReconciliation(
  who: 'hunter' | 'crow',
  stats: GameStats
): boolean {
  if (who === 'hunter') {
    const isAngryOrHolding = Boolean(
      stats.playerAngryAtHunter || stats.hunterHoldingReturnedWhistle
    );
    if (!isAngryOrHolding) return false;
    if (
      stats.lastHunterApologyDay === stats.day &&
      stats.lastHunterApologyPhase === stats.timePhase
    ) {
      return false;
    }
    if (typeof stats.hunterAngerDay === 'number') {
      if (stats.day > stats.hunterAngerDay) return true;
      if (
        stats.day === stats.hunterAngerDay &&
        stats.hunterAngerPhase &&
        stats.timePhase !== stats.hunterAngerPhase
      ) {
        return true;
      }
      return false;
    }
    return true;
  }

  const isAngryOrHolding = Boolean(
    stats.playerAngryAtCrow || stats.crowHoldingReturnedBell
  );
  if (!isAngryOrHolding) return false;
  if (
    stats.lastCrowApologyDay === stats.day &&
    stats.lastCrowApologyPhase === stats.timePhase
  ) {
    return false;
  }
  if (typeof stats.crowAngerDay === 'number') {
    if (stats.day > stats.crowAngerDay) return true;
    if (
      stats.day === stats.crowAngerDay &&
      stats.crowAngerPhase &&
      stats.timePhase !== stats.crowAngerPhase
    ) {
      return true;
    }
    return false;
  }
  return true;
}

export type ReconciliationGiftKey =
  | 'nightbloomPetals'
  | 'coldbloodFlowerbud'
  | 'herb'
  | 'cainhurstSnowRosePetal'
  | 'bloodRose';

export interface ReconciliationActionOutcome {
  narrative: string;
  quote: string;
  emotion: HunterPortraitEmotion | CrowPortraitEmotion;
  pose: HunterPose | CrowPose;
  delta: Partial<GameStats>;
  eventTag: string;
  toast: string;
  isCrimson?: boolean;
}

export interface ReconciliationSceneData {
  who: 'hunter' | 'crow';
  speaker: string;
  giftKey: ReconciliationGiftKey;
  giftName: string;
  holdingReturnedItem: boolean;
  pose: HunterPose | CrowPose;
  emotion: HunterPortraitEmotion | CrowPortraitEmotion;
  eventTag: string;
  introText: string;
  acceptLabel: string;
  rejectLabel: string;
  walkAwayLabel: string;
  acceptOutcome: ReconciliationActionOutcome;
  rejectOutcome: ReconciliationActionOutcome;
  walkAwayOutcome: ReconciliationActionOutcome;
}

const GIFT_DISPLAY_NAMES: Record<ReconciliationGiftKey, string> = {
  nightbloomPetals: 'กลีบดอกไม้ราตรี (Nightbloom Petals)',
  coldbloodFlowerbud: 'ดอกไม้เย็นแห่งความฝัน (Coldblood Flowerbud)',
  herb: 'สมุนไพรห้ามเลือด (Blood Herb)',
  cainhurstSnowRosePetal: 'กลีบกุหลาบหิมะเคนเฮิร์สต์ (Cainhurst Snow Rose Petal)',
  bloodRose: 'กุหลาบโลหิต (Blood Rose)',
};

export function buildReconciliationSceneData(
  who: 'hunter' | 'crow',
  stats: GameStats
): ReconciliationSceneData {
  if (who === 'hunter') {
    const isSafehouse = Boolean(stats.hunterBetrayedChurch);
    const placeName = isSafehouse ? 'หน้าประตูไม้โรงฝึก' : 'หน้าลูกกรงเหล็กห้องขัง';
    const hunterPool: ReconciliationGiftKey[] =
      stats.intimacy >= 45
        ? ['nightbloomPetals', 'coldbloodFlowerbud', 'herb']
        : ['nightbloomPetals', 'herb'];
    const giftKey = hunterPool[(stats.day + (stats.obsession || 0)) % hunterPool.length];
    const giftName = GIFT_DISPLAY_NAMES[giftKey];
    const holdingReturnedItem = Boolean(stats.hunterHoldingReturnedWhistle);

    const returnedItemNarrative = holdingReturnedItem
      ? ` อีกมือหนึ่งยังกำ "นกหวีดเงินของนักล่า" ที่คุณคืนให้ไว้แน่นราวกับกลัวมันหล่นหาย`
      : '';
    const returnedItemSpeech = holdingReturnedItem
      ? ' ...ส่วนนกหวีดนี่... รับกลับไปเถอะนะ ถือเสียว่าข้าขอร้อง อย่าคืนมันให้ข้าอีกเลย...'
      : '';

    const introText = `เสียงฝีเท้าหนักๆ หยุดลง${placeName}อย่างลังเลผิดวิสัย... Male Hunter ยืนหลบสายตาอยู่ใต้เงาหมวกสามแฉก ใบหูและแก้มใต้ปีกหมวกขึ้นสีแดงระเรื่ออย่างเก้อเขิน มือหยาบกร้านที่เปื้อนเขม่าดินปืนยื่นช่อ "${giftName}" ที่แอบไปหามาจากข้างนอกลอดผ่านเข้ามาอย่างเงอะงะ${returnedItemNarrative}\n\n"...อะ... เอ้านี่ ข้าเห็นเจ้าเคยสนใจพวกดอกไม้กับสมุนไพรพวกนี้ ตอนออกไปลาดตระเวนเลยแวะเก็บติดมือมาให้... มะ-ไม่ได้มาขอโทษหรืออะไรหรอกนะ! ก็แค่... ข้ารู้ตัวว่าคราวก่อนพูดจาแย่ๆ ทำร้ายความรู้สึกเจ้าไป... หายโกรธข้าได้หรือยัง... หมอ?${returnedItemSpeech}"`;

    return {
      who: 'hunter',
      speaker: 'นักล่าปริศนา',
      giftKey,
      giftName,
      holdingReturnedItem,
      pose: 'soft',
      emotion: 'blush',
      eventTag: holdingReturnedItem
        ? '💐 นักล่าหาของมาง้อและพยายามยื่นคืนนกหวีดเงิน'
        : '💐 นักล่าหน้าแดงอึกอักแอบหาของมาง้อขอคืนดี',
      introText,
      acceptLabel: holdingReturnedItem
        ? `[ยอมรับของง้อและคืนดี] รับ "${giftName}" และรับ "นกหวีดเงินของนักล่า" กลับคืนมา`
        : `[ยอมรับของง้อและคืนดี] ยื่นมือไปรับ "${giftName}" จากมือเขาเบาๆ`,
      rejectLabel: holdingReturnedItem
        ? '[ปฏิเสธไม่รับคืน] เอ่ยปฏิเสธอย่างเย็นชา ไม่ยอมรับทั้งของฝากและนกหวีดเงินคืน'
        : '[ปฏิเสธไม่รับคืน] เบือนหน้าหนีและเอ่ยปฏิเสธของฝากจากเขาอย่างเย็นชา',
      walkAwayLabel:
        '[เดินเลี่ยงหนีไปเงียบๆ] ไม่เอ่ยคำใดๆ แล้วเดินหลบเข้าไปในมุมมืด ปล่อยให้เขายืนถือของเก้ออยู่คนเดียว',
      acceptOutcome: {
        narrative: `คุณถอนหายใจเบาๆ ก่อนจะเอื้อมมือไปรับ "${giftName}"${
          holdingReturnedItem ? ' พร้อมนกหวีดเงิน' : ''
        } กลับมาไว้ในมือ ปลายนิ้วสัมผัสกันเพียงแผ่วเบาแต่นักล่ากลับสะดุ้งเล็กน้อย แก้มใต้ปีกหมวกแดงจัดขึ้นกว่าเดิมทว่าสายตากลับเต็มไปด้วยความโล่งอกอย่างเห็นได้ชัด`,
        quote:
          '"...ขะ-ขอบใจ... ข้าจะระวังคำพูดให้มากกว่านี้ สัญญาว่าจะไม่เรียกเจ้าด้วยถ้อยคำแบบนั้นอีกแล้ว..."',
        emotion: 'blush',
        pose: 'soft',
        delta: {
          intimacy: 6,
          familiarity: 3,
          guardedness: -6,
          sanity: 4,
        },
        eventTag: holdingReturnedItem
          ? `🕊️ คืนดีกัน · รับ ${giftName} และนกหวีดเงินคืน`
          : `🕊️ คืนดีกัน · รับ ${giftName} จากนักล่า`,
        toast: holdingReturnedItem
          ? `รับของง้อ (${giftName.split(' (')[0]}) และรับนกหวีดเงินคืนแล้ว`
          : `ยอมรับของง้อและคืนดีกับนักล่า (+6 ความสนิทสนม)`,
      },
      rejectOutcome: {
        narrative: `คุณมองของในมือเขานิ่งๆ ก่อนจะเอ่ยปฏิเสธด้วยน้ำเสียงเรียบเฉย Male Hunter ชะงักค้าง มือที่ยื่น${
          holdingReturnedItem ? 'นกหวีดและ' : ''
        }ของฝากค้างอยู่กลางอากาศค่อยๆ ลดต่ำลง ก่อนจะกำแน่นเข้าหากันจนสั่นเทาด้วยความรู้สึกผิดปนเสียใจที่ไม่อาจเข้าใกล้หัวใจคุณได้...`,
        quote:
          '"...เข้าใจแล้ว ข้าคงทำให้เจ้าผิดหวังมากเกินกว่าจะอภัยได้ง่ายๆ สินะ... แต่ข้าจะไม่ยอมแพ้หรอก วันหลังข้าจะเอามาให้เจ้าใหม่จนกว่าเจ้าจะหายโกรธ..."',
        emotion: 'sigh',
        pose: 'conflict',
        delta: {
          obsession: 5,
          guardedness: 2,
          sanity: 1,
        },
        eventTag: '🥀 ปฏิเสธการง้อ · นักล่ากำของในมือแน่นด้วยความรู้สึกผิด (+5 ความหมกมุ่น)',
        toast: 'คุณปฏิเสธของง้อจากนักล่า (+5 ความหมกมุ่น)',
        isCrimson: true,
      },
      walkAwayOutcome: {
        narrative: `คุณไม่เอื้อนเอ่ยแม้แต่คำเดียว เพียงสบตาเขาแวบหนึ่งแล้วหมุนตัวเดินเลี่ยงหนีเข้าไปยังมุมมืดของ${
          isSafehouse ? 'โรงฝึก' : 'ห้องขัง'
        } ทิ้งให้ Male Hunter ยืนนิ่งขึงถือ "${giftName}"${
          holdingReturnedItem ? ' กับนกหวีดเงิน' : ''
        } เก้ออยู่ตามลำพังเนิ่นนาน เสียงถอนหายใจหนักหน่วงเจือความกระวนกระวายดังแผ่วตามหลังมา...`,
        quote:
          '"...หมอ... รอก่อนสิ... เฮ้อ... ข้ามันโง่เองจริงๆ..."',
        emotion: 'wounded',
        pose: 'conflict',
        delta: {
          obsession: 4,
          guardedness: 2,
        },
        eventTag: '🚪 เดินเลี่ยงหนีเงียบๆ · ทิ้งให้นักล่ายืนถือของเก้อ (+4 ความหมกมุ่น)',
        toast: 'คุณเดินเลี่ยงหนีไปเงียบๆ ทิ้งให้เขายืนถือของเก้อ',
      },
    };
  }

  // Bloody Crow reconciliation
  const crowPool: ReconciliationGiftKey[] =
    stats.crowAffinity >= 45
      ? ['nightbloomPetals', 'cainhurstSnowRosePetal', 'bloodRose']
      : ['nightbloomPetals', 'bloodRose'];
  const giftKey = crowPool[(stats.day + (stats.crowObsession || 0)) % crowPool.length];
  const giftName = GIFT_DISPLAY_NAMES[giftKey];
  const holdingReturnedItem = Boolean(stats.crowHoldingReturnedBell);

  const returnedBellNarrative = holdingReturnedItem
    ? ' อีกมือหนึ่งประคอง "กระดิ่งอาฆาตแห่งเคนเฮิร์สต์" ไว้ราวกับของล้ำค่าที่ไม่อาจวางห่างกาย'
    : '';
  const returnedBellSpeech = holdingReturnedItem
    ? ' ...และกระดิ่งอาฆาตนี้ เคนเฮิร์สต์ไม่เคยถอดถอนคำสาบาน... จงรับมันกลับคืนไปจากมือข้าเถิด'
    : '';

  const introText = `ม่านหมอกเย็นยามพลบพลันแยกออก... อีกาโลหิตแห่งเคนเฮิร์สต์ปรากฏกายขึ้นอย่างเงียบเชียบทว่าท่าทีกลับเก้อเขินผิดวิสัยผู้เย่อหยิ่ง ศีรษะสวมหน้ากากเงินเบือนหลบไปด้านข้างเล็กน้อย มือสวมเกราะเงินกำแขนเสื้อตัวเองแน่นก่อนจะค่อยๆ ยื่น "${giftName}" ที่แอบเสาะหามาให้ตรงหน้าคุณ${returnedBellNarrative}\n\n"...อะแฮ่ม... ข้าเพียงบังเอิญผ่านมาทางสวนมืดและเห็น "${giftName.split(' (')[0]}" นี้เหมาะกับแพทย์เช่นเจ้า... มะ-มิใช่ว่าบุตรแห่งเคนเฮิร์สต์เช่นข้าจะต้องก้มหัวขอขมาผู้ใดง่ายๆ หรอกนะ! เพียงแต่... คำพูดคราวก่อนของข้าคงบาดลึกศักดิ์ศรีของเจ้าเกินไป... เจ้าจะยอมลดความโกรธเคืองลงสักนิดได้หรือไม่ หมอน้อย?${returnedBellSpeech}"`;

  return {
    who: 'crow',
    speaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
    giftKey,
    giftName,
    holdingReturnedItem,
    pose: 'unmasked',
    emotion: 'jealous',
    eventTag: holdingReturnedItem
      ? '🌺 อีกาโลหิตแอบหาของมาง้อและยื่นคืนกระดิ่งอาฆาต'
      : '🌺 อีกาโลหิตท่าทีเก้อเขินแอบนำของมาง้อขอคืนดี',
    introText,
    acceptLabel: holdingReturnedItem
      ? `[ยอมรับของง้อและคืนดี] รับ "${giftName}" และรับ "กระดิ่งอาฆาตแห่งเคนเฮิร์สต์" กลับคืนมา`
      : `[ยอมรับของง้อและคืนดี] ยื่นมือไปรับ "${giftName}" จากมือเขา`,
    rejectLabel: holdingReturnedItem
      ? '[ปฏิเสธไม่รับคืน] เอ่ยปฏิเสธอย่างเย็นชา ไม่ยอมรับทั้งของฝากและกระดิ่งคืน'
      : '[ปฏิเสธไม่รับคืน] เบือนหน้าหนีและเอ่ยปฏิเสธของฝากจากเขาอย่างเย็นชา',
    walkAwayLabel:
      '[เดินเลี่ยงหนีไปเงียบๆ] ไม่ตอบคำใดๆ แล้วเดินเลี่ยงหายเข้าไปในเงามืด ปล่อยให้เขายืนถือของเก้ออยู่คนเดียว',
    acceptOutcome: {
      narrative: `คุณเอื้อมมือไปรับ "${giftName}"${
        holdingReturnedItem ? ' พร้อมกระดิ่งอาฆาต' : ''
      } มาจากถุงมือเกราะเงิน ชายร่างสูงใต้หน้ากากเหล็กชะงักไปชั่วครู่ก่อนจะคลายไหล่ที่เกร็งแน่นลงอย่างโล่งอก น้ำเสียงทุ้มต่ำเจือความอ่อนโยนที่หาได้ยากยิ่ง`,
      quote:
        '"...หึ... นับว่าเจ้ายังรู้จักเมตตาต่ออีกาผู้โง่เขลาตนนี้... ข้าจะจดจำบทเรียนครั้งนี้ไว้ มิให้ถ้อยคำจองหองทำร้ายใจเจ้าอีก"',
      emotion: 'invite',
      pose: 'unmasked',
      delta: {
        crowAffinity: 6,
        crowIntimacy: 5,
        crowGuardedness: -6,
        sanity: 4,
      },
      eventTag: holdingReturnedItem
        ? `🕊️ คืนดีกัน · รับ ${giftName} และกระดิ่งอาฆาตคืน`
        : `🕊️ คืนดีกัน · รับ ${giftName} จากอีกาโลหิต`,
      toast: holdingReturnedItem
        ? `รับของง้อ (${giftName.split(' (')[0]}) และรับกระดิ่งอาฆาตคืนแล้ว`
        : `ยอมรับของง้อและคืนดีกับอีกาโลหิต (+6 ความผูกพัน)`,
    },
    rejectOutcome: {
      narrative: `คุณเอ่ยปฏิเสธอย่างราบเรียบไม่หวั่นไหว อีกาโลหิตชะงักนิ่ง ดวงตาหลังช่องหน้ากากจ้องมองมือที่ถือ${
        holdingReturnedItem ? 'กระดิ่งและ' : ''
      }ของฝากค้างอยู่อย่างปวดร้าว ก่อนจะกำหมัดแน่นเข้าหาอกด้วยความทระนงที่แตกสลาย...`,
      quote:
        '"...เช่นนั้นเองหรือ... ความโกรธของเจ้าช่างเย็นเยียบยิ่งกว่าหิมะแห่งเคนเฮิร์สต์เสียอีก... แต่จงจำไว้ ว่าข้าจะยังคงกลับมาง้อเจ้าจนกว่าเจ้าจะยอมหันมามองข้าอีกครั้ง"',
      emotion: 'wounded',
      pose: 'unmasked',
      delta: {
        crowObsession: 5,
        crowGuardedness: 2,
        sanity: 1,
      },
      eventTag: '🥀 ปฏิเสธการง้อ · อีกาโลหิตกำของในมือแน่นด้วยความเจ็บปวด (+5 ความหมกมุ่น)',
      toast: 'คุณปฏิเสธของง้อจากอีกาโลหิต (+5 ความหมกมุ่น)',
      isCrimson: true,
    },
    walkAwayOutcome: {
      narrative: `คุณไม่พูดอะไรแม้แต่คำเดียว เพียงหันหลังแล้วเดินเลี่ยงเข้าไปในเงามืดอย่างสงบ ทิ้งให้อีกาโลหิตยืนตัวแข็งทื่อถือ "${giftName}"${
        holdingReturnedItem ? ' และกระดิ่งอาฆาต' : ''
      } เก้ออยู่กลางอากาศท่ามกลางความเงียบงัน...`,
      quote:
        '"...หมอน้อย... เดี๋ยว... ...ช่างเถิด ข้าคงสมควรได้รับความเย็นชาเช่นนี้แล้วจริงๆ"',
      emotion: 'guarded',
      pose: 'chikage',
      delta: {
        crowObsession: 4,
        crowGuardedness: 2,
      },
      eventTag: '🚪 เดินเลี่ยงหนีเงียบๆ · ทิ้งให้อีกาโลหิตยืนถือของเก้อ (+4 ความหมกมุ่น)',
      toast: 'คุณเดินเลี่ยงหนีไปเงียบๆ ทิ้งให้เขายืนถือของเก้อ',
    },
  };
}

