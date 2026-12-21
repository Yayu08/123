import { CrowPose, GameStats, HunterPose } from '../types/game';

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

  const severe = stats.crowAffinity >= 45;
  const clue = stats.storyFlags?.accepted_cainhurst_blood_seal
    ? 'ตราขี้ผึ้งกลิ่นหิมะที่ติดอยู่บนข้อมือ'
    : 'กลิ่นเลือดเคนเฮิร์สต์และไอเย็นประหลาดบนเสื้อโค้ท';

  return {
    rival: 'crow',
    speaker: 'นักล่าปริศนา',
    tag: severe
      ? '🩸 รักสามเส้าเดือดพล่าน: กลิ่นเลือดเคนเฮิร์สต์'
      : '⚠️ ความหึงหวงในเงามืด: เงาขนอีกาบนชายเสื้อ',
    hunterPose: severe ? 'yandere' : 'conflict',
    narrative: severe
      ? `นักล่าก้าวประชิดซี่กรงจนมือในถุงมือหนังจับลูกกรงเหล็กดังเคร้ง นัยน์ตาสีแดงฉานใต้ปีกหมวกจ้องลงมาที่${clue}ของคุณอย่างเย็นเฉียบ`
      : `นักล่าหยุดชะงักขณะรับลมหายใจเข้า ดวงตาสีฟ้าเยียบเย็นตวัดมองชายเสื้อของคุณด้วยความสงสัยปนขมขื่น "${clue}..."`,
    quote: severe
      ? '"เจ้าแอบออกไปที่สวนร้างหลังโบสถ์นั่นอีกแล้วใช่ไหม?! กลิ่นเลือดเคนเฮิร์สต์เหม็นคาวติดตัวเจ้าไปหมด... คิดจะทิ้งข้าไปหาอีกาวิปลาสนั่นหรือไง!"'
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
          'ใบหน้าใต้หมวกปีกกว้างมืดครึ้มลงทันที "...โกหก! เจ้าคิดว่าข้าแยกกลิ่นเลือดอสูรกับเลือดขุนนางไม่ออกงั้นรึ น่าผิดหวังจริงๆ"',
        feedbackType: 'obsession',
      },
      {
        text: 'สบตาตอบอย่างตรงไปตรงมาว่า อีกาโลหิตเองก็ไม่ได้เลวร้ายอย่างที่เขาคิด',
        flagKey: 'defied_hunter_for_crow',
        statChanges: { intimacy: -8, guardedness: 10, obsession: 7, crowAffinity: 2 },
        responseSpeaker: 'นักล่าปริศนา',
        responseText:
          'คมซอว์คลีฟเวอร์กระแทกพื้นหินดังสนั่น "ดีมาก... ในเมื่อเจ้ากล้าปกป้องมันต่อหน้าข้า ข้าก็จะได้รู้ว่าต้องจับตามองเจ้าให้แน่นขึ้นแค่ไหน!"',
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
