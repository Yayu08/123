import { CrowPose, GameStats, HunterPose, LocationType } from '../types/game';

export interface HunterReturnScentEvent {
  speaker: string;
  narrative: string;
  quote: string;
  pose: HunterPose;
  eventTag: string;
  statDelta: Partial<GameStats>;
  playHeartbeat: boolean;
}

export function buildHunterReturnScentEvent(
  location: LocationType,
  metCrow: boolean,
  stats: GameStats
): HunterReturnScentEvent {
  const isCainhurstLocation =
    location === 'cainhurst_castle' ||
    location === 'cainhurst_entrance' ||
    location === 'cainhurst_hallway' ||
    location === 'cainhurst_throne';
  const hasCrowOrCainhurstScent = metCrow || isCainhurstLocation;
  const isHighObsession = (stats.obsession ?? 0) >= 45;

  if (hasCrowOrCainhurstScent) {
    if (isHighObsession) {
      return {
        speaker: 'นักล่าปริศนา',
        pose: 'yandere',
        playHeartbeat: true,
        eventTag: '👃 ประสาทสัมผัสนักล่า · กลิ่นอายเย็นยะเยือกและเลือดต้องสาป',
        statDelta: { guardedness: 5, obsession: 6, sanity: -2 },
        narrative:
          location === 'garden'
            ? 'ทันทีที่คุณก้าวพ้นบันไดหินลงมา นักล่าในห้องขังก็หยุดยืนขวางหน้าประตู เขาย่อสายตามองชายเสื้อคลุมที่เปื้อนดินชื้นจากสวนร้างก่อนนัยน์ตาสีแดงฉานจะหรี่ลงอย่างเย็นเยียบ'
            : 'ทันทีที่คุณก้าวพ้นบันไดหินลงมา นักล่าในห้องขังก็หยุดยืนขวางหน้าประตู เขาย่อสายตามองปลายชายเสื้อที่เย็นเฉียบผิดปกติ ก่อนนัยน์ตาสีแดงฉานจะหรี่ลงอย่างเย็นเยียบ',
        quote:
          location === 'garden'
            ? '"...กลิ่นดินชื้นกับดอกไม้ยามค่ำคืนจากสวนร้าง... แถมยังปนกลิ่นอายเย็นยะเยือกและกลิ่นเลือดต้องสาปของเคนเฮิร์สต์ติดตัวเจ้ามาด้วย เจ้าแอบออกไปพบอีกาโลหิตมาอีกแล้วสินะ... อย่าคิดว่าจะปิดบังจมูกของข้าได้"'
            : '"...กลิ่นอายเย็นยะเยือกและกลิ่นเลือดต้องสาปของปราสาทเคนเฮิร์สต์ติดชายเสื้อเจ้ากลับมา... เจ้าแอบไปคลุกคลีกับอีกาโลหิตมาใช่ไหม อย่าคิดจะก้าวออกจากสายตาข้าไปหาพวกมันอีก..."',
      };
    }

    return {
      speaker: 'นักล่าปริศนา',
      pose: 'conflict',
      playHeartbeat: false,
      eventTag: '👃 ประสาทสัมผัสนักล่า · จับกลิ่นอายเย็นยะเยือก',
      statDelta: { guardedness: 4, obsession: 3 },
      narrative:
        'ทันทีที่คุณย่องกลับเข้ามาในห้องขังใต้ดิน นักล่าที่ยืนเฝ้าอยู่หน้าลูกกรงเหล็กก็หันมามองนิ่งๆ ปลายจมูกคมกริบสัมผัสได้ถึงไอเย็นผิดธรรมชาติที่เกาะติดปลายเสื้อคลุมของคุณ',
      quote:
        location === 'garden'
          ? '"...กลิ่นดินชื้นและดอกไม้ยามค่ำคืนจากสวนร้าง... แต่กลับแฝงกลิ่นอายเย็นยะเยือกและกลิ่นเลือดต้องสาปปนมาด้วย ไม่ว่าเจ้าจะเฉียดเข้าใกล้ร่องรอยของใครข้างนอกนั่น ก็อย่าประมาท... สายเลือดต้องสาปไม่เคยปรานีใคร"'
          : '"...กลิ่นอายเย็นยะเยือกและกลิ่นเลือดต้องสาป... เจ้าพาตัวเองไปสัมผัสกับเงามืดของเคนเฮิร์สต์มาสินะ ข้าไม่รู้ว่าเจ้าคิดจะทำอะไร แต่ถ้ายังไม่อยากเอาชีวิตไปทิ้ง ก็อย่าเข้าใกล้กลิ่นนั้นอีก..."',
    };
  }

  if (location === 'garden') {
    return {
      speaker: 'นักล่าปริศนา',
      pose: 'conflict',
      playHeartbeat: false,
      eventTag: '👃 ประสาทสัมผัสนักล่า · กลิ่นดินชื้นและดอกไม้ยามค่ำคืน',
      statDelta: { guardedness: 3, obsession: 2 },
      narrative:
        'ทันทีที่คุณย่องกลับลงบันไดหินเข้าสู่ห้องขังใต้ดิน นักล่าที่ยืนเฝ้าอยู่หน้าลูกกรงเหล็กก็หันมามองนิ่งๆ สายตาคมกริบไล่มองรอยดินบนรองเท้าก่อนสูดรับกลิ่นที่ติดปลายเสื้อคลุมของคุณ',
      quote: isHighObsession
        ? '"...กลิ่นดินชื้นและดอกไม้ยามค่ำคืน... เจ้าแอบขึ้นไปเดินในสวนร้างหลังโบสถ์มาสินะ ครั้งหน้าหากคิดจะก้าวออกไปจากห้องขังนี้อีก ข้าจะตามไปคุมด้วยตัวเอง..."'
        : '"...กลิ่นดินชื้นและดอกไม้ยามค่ำคืน... เจ้าแอบขึ้นไปที่สวนร้างหลังโบสถ์มาสินะ ต่อให้ข้างนอกนั่นดูเงียบสงบเพียงใด หากเวรยามศาสนจักรผ่านมาเห็นเข้า เจ้าจะไม่รอดกลับมาง่ายๆ แบบนี้..."',
    };
  }

  if (location === 'oedon_chapel') {
    return {
      speaker: 'นักล่าปริศนา',
      pose: 'conflict',
      playHeartbeat: false,
      eventTag: '👃 ประสาทสัมผัสนักล่า · กลิ่นควันกำยานโบสถ์โอเดียน',
      statDelta: { guardedness: 3, obsession: 2 },
      narrative:
        'ทันทีที่คุณย่องกลับเข้ามาในห้องขังใต้ดิน นักล่าที่พิงผนังหินอยู่ก็ขยับสายตามามองอย่างพินิจพิเคราะห์ ปลายจมูกของเขาจับกลิ่นเครื่องหอมจางๆ ที่ซึมติดผ้าคลุมของคุณได้ในทันที',
      quote:
        '"...กลิ่นควันกำยานเครื่องหอมของโบสถ์โอเดียนติดตัวเจ้ามา... เจ้าแอบขึ้นไปหาคนในโบสถ์นั่นมาหรือ ระวังตัวไว้บ้าง ในยาร์แธมไม่มีใครที่ไว้ใจได้ทั้งหมด แม้แต่คนที่ยื่นตะเกียงส่องทางให้เจ้าก็ตาม..."',
    };
  }

  if (location === 'iosefkas_clinic') {
    return {
      speaker: 'นักล่าปริศนา',
      pose: 'conflict',
      playHeartbeat: false,
      eventTag: '👃 ประสาทสัมผัสนักล่า · กลิ่นสมุนไพรฆ่าเชื้อและโลหิตแปลกปลอม',
      statDelta: { guardedness: 4, obsession: 2 },
      narrative:
        'ทันทีที่คุณก้าวพ้นบันไดหินลงมา นักล่าในห้องขังก็หยุดนิ่งและหรี่ตาลงเล็กน้อย ราวกับประสาทสัมผัสอันเฉียบคมกำลังแยกแยะกลิ่นยาที่ลอยมากับอากาศรอบตัวคุณ',
      quote:
        '"...กลิ่นสมุนไพรฆ่าเชื้อและโลหิตแปลกปลอม... เจ้าแอบกลับไปคลินิกของไอโอเซฟกามาสินะ กลิ่นยาจากที่นั่นช่วงนี้ผิดเพี้ยนไปมาก... อย่าเผลอรับโลหิตหรือยาประหลาดจากใครเข้าตัวก็แล้วกัน"',
    };
  }

  if (location === 'alleys') {
    return {
      speaker: 'นักล่าปริศนา',
      pose: 'conflict',
      playHeartbeat: false,
      eventTag: '👃 ประสาทสัมผัสนักล่า · กลิ่นเขม่าควันและดินปืน',
      statDelta: { guardedness: 4, obsession: 2 },
      narrative:
        'ทันทีที่คุณย่องกลับลงบันไดหินเข้าสู่ห้องขังใต้ดิน นักล่าก็กวาดตามองคราบเขม่าบนชายเสื้อคลุมของคุณด้วยสีหน้าเรียบนิ่งทว่ากดดัน',
      quote:
        '"...กลิ่นเขม่าควันไฟและดินปืนจากตรอกมืด... เจ้าแอบย่องลงไปป้วนเปี้ยนแถวถนนในเมืองมาสินะ ข้างนอกนั่นเต็มไปด้วยชาวบ้านคลั่งกับอสูร อย่าพาตัวเองไปตายโดยเปล่าประโยชน์..."',
    };
  }

  if (location === 'forbidden_woods' || location === 'woods_windmill_interior') {
    return {
      speaker: 'นักล่าปริศนา',
      pose: 'conflict',
      playHeartbeat: false,
      eventTag: '👃 ประสาทสัมผัสนักล่า · กลิ่นโคลนป่าและไอชื้นกังหันลม',
      statDelta: { guardedness: 4, obsession: 2 },
      narrative:
        'ทันทีที่คุณก้าวกลับเข้าสู่ห้องขังใต้ดิน นักล่าก็จ้องลงมาที่คราบโคลนหนาและละอองชื้นบนชายเสื้อคลุมของคุณอย่างเยือกเย็น',
      quote:
        '"...กลิ่นโคลนป่าทึบ ยางสน และไออับชื้นของกังหันลม... เจ้าเดินออกไปไกลถึงป่าต้องห้ามเชียวหรือ สถานที่แบบนั้นกลืนกินแม้แต่นักล่าที่มีประสบการณ์ อย่าคิดว่าโชคจะเข้าข้างเจ้าเสมอไป..."',
    };
  }

  if (location === 'tomb_of_oedon') {
    return {
      speaker: 'นักล่าปริศนา',
      pose: 'conflict',
      playHeartbeat: false,
      eventTag: '👃 ประสาทสัมผัสนักล่า · กลิ่นเถ้าถ่านสุสานโอเดียน',
      statDelta: { guardedness: 4, obsession: 2 },
      narrative:
        'ทันทีที่คุณย่องกลับเข้าห้องขังใต้ดิน นักล่าก็ขมวดคิ้วบางๆ ขณะรับกลิ่นเถ้าถ่านและสนิมอาวุธที่ลอยติดตัวคุณมา',
      quote:
        '"...กลิ่นเถ้าถ่านสุสานและหินชื้นของสุสานโอเดียน... ที่นั่นเคยเป็นลานนองเลือดของเหล่านักล่า เจ้าไม่ควรพาตัวเองไปยืนอยู่ท่ามกลางเงาอสูรในสุสานเช่นนั้น..."',
    };
  }

  if (
    location === 'grand_cathedral' ||
    location === 'cathedral_lady_altar' ||
    location === 'cathedral_logarius_altar' ||
    location === 'cathedral_hall' ||
    location === 'church_altar'
  ) {
    return {
      speaker: 'นักล่าปริศนา',
      pose: 'conflict',
      playHeartbeat: false,
      eventTag: '👃 ประสาทสัมผัสนักล่า · กลิ่นเทียนไขและโลหิตมหาวิหาร',
      statDelta: { guardedness: 4, obsession: 2 },
      narrative:
        'ทันทีที่คุณก้าวลงบันไดหินกลับมา นักล่าก็ปรายตามองคุณอย่างเคร่งขรึมเมื่อสัมผัสได้ถึงกลิ่นพิธีกรรมที่ยังจางอยู่ในอากาศ',
      quote:
        '"...กลิ่นน้ำตาเทียนไขและโลหิตพิธีกรรมของมหาวิหาร... เจ้าแอบขึ้นไปเฉียดใกล้เขตของพวกนักบวชศาสนจักรมาสินะ ระวังตัวไว้... หากพวกมันจับพิรุธได้ แม้แต่ข้าก็ช่วยถ่วงเวลาให้เจ้าได้ไม่นาน"',
    };
  }

  if (location === 'altar_of_despair') {
    return {
      speaker: 'นักล่าปริศนา',
      pose: 'conflict',
      playHeartbeat: false,
      eventTag: '👃 ประสาทสัมผัสนักล่า · กลิ่นอายเย็นชื้นใต้แท่นบูชา',
      statDelta: { guardedness: 3, obsession: 2 },
      narrative:
        'ทันทีที่คุณย่องกลับลงมา นักล่าก็หยุดนิ่งครู่หนึ่ง พลางหรี่ตามองคราบฝุ่นหินเย็นเยียบที่เกาะอยู่บนปลายรองเท้าของคุณ',
      quote:
        '"...กลิ่นอายเย็นชื้นและตะไคร่หินโบราณจากใต้แท่นบูชาลึก... บรรยากาศตรงนั้นผิดธรรมชาติเกินไป อย่าลงไปขุดคุ้ยสิ่งที่ควรถูกฝังกลบไว้..."',
    };
  }

  if (location === 'astral_clocktower') {
    return {
      speaker: 'นักล่าปริศนา',
      pose: 'conflict',
      playHeartbeat: false,
      eventTag: '👃 ประสาทสัมผัสนักล่า · กลิ่นน้ำมันเฟืองและลมหนาวหอคอย',
      statDelta: { guardedness: 3, obsession: 2 },
      narrative:
        'ทันทีที่คุณก้าวกลับเข้ามาในห้องขัง นักล่าก็เงยหน้ามองอย่างเงียบงันเมื่อรับรู้ถึงกลิ่นน้ำมันเครื่องจักรและลมหนาวที่ติดมากับเส้นผมของคุณ',
      quote:
        '"...กลิ่นน้ำมันเฟืองนาฬิกาและลมหนาวจากหอคอยสูง... เจ้าแอบปีนขึ้นไปถึงหอนาฬิกาดาราเชียวหรือ บนนั้นสูงชันและเงียบสงัดจนน่าขนลุก อย่าเสี่ยงขึ้นไปลำพังอีก..."',
    };
  }

  return {
    speaker: 'นักล่าปริศนา',
    pose: 'conflict',
    playHeartbeat: false,
    eventTag: '👃 ประสาทสัมผัสนักล่า · จับกลิ่นข้างนอกได้',
    statDelta: { guardedness: 3, obsession: 2 },
    narrative:
      'ทันทีที่คุณย่องกลับเข้าห้องขังใต้ดิน นักล่าก็ปรายตามองเส้นผมและเสื้อคลุมของคุณที่ยังเย็นเฉียบจากแรงลมยามราตรี',
    quote:
      '"...กลิ่นลมหนาวและฝุ่นหินจากระเบียงสูงชั้นบน... เจ้าขึ้นไปสอดแนมลานพิธีข้างนอกมาสินะ ระวังสายตาของพวกเพชฌฆาตที่เดินตรวจตราให้ดี..."',
  };
}

export interface JealousyChoice {
  text: string;
  flagKey?: string;
  statChanges: {
    intimacy?: number;
    guardedness?: number;
    familiarity?: number;
    obsession?: number;
    toxic?: number;
    sanity?: number;
    crowAffinity?: number;
    crowGuardedness?: number;
  };
  responseSpeaker: string;
  responseText: string;
  feedbackType: 'affection' | 'obsession';
}

export interface JealousyEvent {
  rival: 'crow' | 'hunter';
  speaker: string;
  tag: string;
  narrative: string;
  quote: string;
  hunterPose?: HunterPose;
  crowPose?: CrowPose;
  choices: JealousyChoice[];
}

export function checkHunterJealousy(stats: GameStats): JealousyEvent | null {
  if (!stats.isHunterPresent) return null;
  if (stats.crowAffinity < 25) return null;
  const lastDay = stats.lastJealousyDayHunter ?? -99;
  if (stats.day - lastDay < 2) return null;

  const isHighObsession = (stats.obsession ?? 0) >= 45;
  const severe = stats.crowAffinity >= 45 && isHighObsession;
  const clue = stats.storyFlags?.accepted_cainhurst_blood_seal
    ? 'ตราขี้ผึ้งกลิ่นหิมะที่ติดอยู่บนข้อมือ'
    : 'กลิ่นเลือดเคนเฮิร์สต์และไอเย็นประหลาดบนเสื้อโค้ท';

  return {
    rival: 'crow',
    speaker: 'นักล่าปริศนา',
    tag: severe
      ? '🩸 รักสามเส้าเดือดพล่าน: กลิ่นเลือดเคนเฮิร์สต์'
      : '⚠️ ความระแวงในเงามืด: เงาขนอีกาบนชายเสื้อ',
    hunterPose: severe ? 'yandere' : 'conflict',
    narrative: severe
      ? `นักล่าก้าวประชิดซี่กรงจนมือในถุงมือหนังจับลูกกรงเหล็กดังเคร้ง นัยน์ตาสีแดงฉานใต้ปีกหมวกจ้องลงมาที่${clue}ของคุณอย่างเย็นเฉียบ`
      : `นักล่าหยุดชะงักขณะรับลมหายใจเข้า ดวงตาสีฟ้าเยียบเย็นตวัดมองชายเสื้อของคุณด้วยความสงสัยปนกดดัน "${clue}..."`,
    quote: severe
      ? '"...เจ้าแอบออกไปที่สวนร้างหลังโบสถ์มาอีกแล้วสินะ กลิ่นเลือดเคนเฮิร์สต์ติดตัวเจ้าชัดเจนขนาดนี้... คิดจะหันไปหาอีกาตัวนั้นหรือไง"'
      : '"...บนเสื้อเจ้ามีกลิ่นดอกลูเมนปนไอโลหิตของพวกเคนเฮิร์สต์ ข้าคงไม่ได้ตาฝาดไปเองหรอกนะ เจ้าแอบไปพบมันที่สวนร้างหลังโบสถ์ใช่ไหม?"',
    choices: [
      {
        text: 'จับมือเขาแน่นๆ และยืนยันว่าคนที่เจ้าห่วงที่สุดคือนักล่าเท่านั้น',
        flagKey: 'chose_hunter_over_crow',
        statChanges: { intimacy: 5, guardedness: -4, obsession: -2 },
        responseSpeaker: 'นักล่าปริศนา',
        responseText:
          'เสียงลมหายใจหนักหน่วงของเขาค่อยๆ ผ่อนลง มือที่บีบซี่กรงคลายออกช้าๆ "...จำคำนั้นไว้ก็แล้วกัน อย่าให้ข้าได้กลิ่นพวกมันบนตัวเจ้าอีก"',
        feedbackType: 'affection',
      },
      {
        text: 'แก้ตัวอึกอักว่าแค่ไปเดินเก็บสมุนไพรในสวนร้างคนเดียว ไม่มีอะไรทั้งนั้น',
        statChanges: { intimacy: -5, guardedness: 7, obsession: 6, toxic: 3 },
        responseSpeaker: 'นักล่าปริศนา',
        responseText:
          'ใบหน้าใต้หมวกปีกกว้างมืดครึ้มลงทันที "...โกหก... เจ้าคิดว่าข้าแยกกลิ่นเลือดอสูรกับเลือดขุนนางไม่ออกหรือ น่าผิดหวังจริงๆ"',
        feedbackType: 'obsession',
      },
      {
        text: 'สบตาตอบอย่างตรงไปตรงมาว่า อีกาโลหิตเองก็ไม่ได้เลวร้ายอย่างที่เขาคิด',
        flagKey: 'defied_hunter_for_crow',
        statChanges: { intimacy: -8, guardedness: 10, obsession: 7, crowAffinity: 2 },
        responseSpeaker: 'นักล่าปริศนา',
        responseText:
          'คมซอว์คลีฟเวอร์กระแทกพื้นหินดังก้องอย่างเยือกเย็น "...ดีมาก ในเมื่อเจ้ากล้าปกป้องมันต่อหน้าข้า ข้าก็จะได้รู้ว่าต้องจับตามองเจ้าให้ใกล้กว่าเดิมอีกแค่ไหน..."',
        feedbackType: 'obsession',
      },
    ],
  };
}

export function checkCrowJealousy(stats: GameStats): JealousyEvent | null {
  if (stats.intimacy < 35) return null;
  const lastDay = stats.lastJealousyDayCrow ?? -99;
  if (stats.day - lastDay < 2) return null;

  const severe = stats.intimacy >= 60;
  const clue = stats.storyFlags?.hunter_bandaged_secret
    ? 'ปมผ้าพันแผลของนักล่าที่ยังมีรอยคราบยาและกลิ่นสนิมเหล็ก'
    : 'รอยผ้าพันแผลหยาบๆ และกลิ่นดินปืนของนักล่าใต้ดิน';

  return {
    rival: 'hunter',
    speaker: 'อีกาโลหิต',
    tag: severe
      ? '⚔️ รักสามเส้าเดือดพล่าน: คมดาบชิคาเงะสั่นสะท้าน'
      : '🦅 ความหึงหวงแห่งเคนเฮิร์สต์: ร่องรอยของสุนัขเฝ้ายาม',
    crowPose: 'chikage',
    narrative: severe
      ? `ทันทีที่คุณก้าวเข้าไปในสวนร้างหลังโบสถ์ อีกาโลหิตก็ชักดาบชิคาเงะออกครึ่งฝักจนไอเลือดสีแดงแผ่ซ่าน สายตาคมใต้หน้ากากเหล็กตรึงแน่นที่${clue}ของคุณ`
      : `อีกาโลหิตเหลือบมอง${clue}บนแขนคุณกลางซุ้มดอกไม้ก่อนจะหัวเราะเหยียดหยันเบาๆ เสียงระฆังเงินบนเสื้อคลุมสั่นไหวด้วยอารมณ์ที่ขุ่นมัว`,
    quote: severe
      ? '"น่าขยะแขยงนัก... เจ้ายอมปล่อยให้สุนัขเฝ้ายามมือเปื้อนโคลนนั่นทิ้งร่องรอยไว้บนตัวขนาดนี้เลยหรือ? หรือข้าควรลงไปตัดแขนมันทิ้งให้จบเรื่อง?"'
      : '"หึ... กลิ่นสนิมเหล็กและดินปืนจากคุกใต้ดินติดตัวเจ้ามาถึงสวนร้างหลังโบสถ์เชียว คงสนิทสนมกับนักล่าชั้นต่ำนั่นน่าดูสินะ"',
    choices: [
      {
        text: 'วางมือลงบนเกราะแขนเขาเบาๆ และบอกว่า หัวใจข้าเลือกเคนเฮิร์สต์เสมอ',
        flagKey: 'chose_crow_over_hunter',
        statChanges: { crowAffinity: 4, crowGuardedness: -3 },
        responseSpeaker: 'อีกาโลหิต',
        responseText:
          'คมดาบชิคาเงะค่อยๆ เลื่อนกลับเข้าฝักอย่างสงบ "...คำตอบที่ชาญฉลาด หมอน้อย ทีหลังก็อย่าปล่อยให้กลิ่นสกปรกนั่นแปดเปื้อนตัวเจ้าอีก"',
        feedbackType: 'affection',
      },
      {
        text: 'รีบซ่อนผ้าพันแผลแล้วแก้ตัวว่าแค่ไปเก็บของตกในห้องขัง',
        statChanges: { crowAffinity: -4, crowGuardedness: 6, obsession: 5 },
        responseSpeaker: 'อีกาโลหิต',
        responseText:
          '"อย่าได้ดูถูกประสาทสัมผัสของอัศวินโลหิต... การปิดบังเช่นนั้นรังแต่จะทำให้ข้าสงสัยเจ้ามากขึ้นเท่านั้น"',
        feedbackType: 'obsession',
      },
      {
        text: 'เอ่ยปากปกป้องนักล่าว่าเขาเองก็ช่วยชีวิตข้าไว้หลายครั้งเหมือนกัน',
        flagKey: 'defended_hunter_to_crow',
        statChanges: { crowAffinity: -5, crowGuardedness: 8, intimacy: 3 },
        responseSpeaker: 'อีกาโลหิต',
        responseText:
          '"...ช่างกล้านักนะ ที่เอ่ยปากเชิดชูศัตรูของข้ากลางสวนร้างนี้ คืนนี้เจ้าคงอยากทดสอบความอดทนของดาบชิคาเงะจริงๆ สินะ"',
        feedbackType: 'obsession',
      },
    ],
  };
}
