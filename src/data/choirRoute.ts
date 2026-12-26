import type {
  CrowPortraitEmotion,
  CrowPose,
  GameStats,
  HunterPortraitEmotion,
  HunterPose,
} from '../types/game';

export type ChoirStage = 1 | 2 | 3;

export interface ChoirChoice {
  id: string;
  text: string;
  statDelta: Partial<GameStats>;
  setFlag?: string;
  outcomeSpeaker: string;
  outcomeText: string;
  outcomeTag: string;
  triggersEnding32?: boolean;
  requiresControlOrDependenceForEnding?: boolean;
}

export interface ChoirStageEvent {
  stage: ChoirStage;
  stageLabel: string;
  speaker: string;
  eventTag: string;
  introText: string;
  choices: ChoirChoice[];
}

export interface RivalChoirJealousyChoice {
  id: string;
  text: string;
  statDelta: Partial<GameStats>;
  outcomeSpeaker: string;
  outcomeText: string;
  hunterEmotion?: HunterPortraitEmotion;
  crowEmotion?: CrowPortraitEmotion;
}

export interface RivalChoirJealousyEvent {
  speaker: string;
  eventTag: string;
  introText: string;
  hunterPose?: HunterPose;
  hunterEmotion?: HunterPortraitEmotion;
  crowPose?: CrowPose;
  crowEmotion?: CrowPortraitEmotion;
  choices: RivalChoirJealousyChoice[];
}

export const CHOIR_SPEAKER = 'ผู้ส่งสารแห่ง The Choir';

export const CHOIR_LOCK_REASON =
  'ยังไม่ปลดล็อคจนถึงวันที่ 4 หรือหลังผ่านการสกัดเลือดของหอวิจัย';

export function isChoirRouteUnlocked(stats: GameStats): boolean {
  if (stats.hunterBetrayedChurch) return false;
  return (
    stats.day >= 4 ||
    (stats.choirExtractionCount ?? 0) >= 1 ||
    (stats.readLetterIds || []).includes('LETTER_CHOIR_DEMAND')
  );
}

export function getChoirStage(stats: GameStats): ChoirStage {
  const affinity = stats.choirAffinity ?? 0;
  const control = stats.choirControl ?? 0;
  const dependence = stats.choirInsightDependence ?? 0;
  const peak = Math.max(control, dependence);
  const sum = affinity + control + dependence;

  if (peak >= 50 || sum >= 115) return 3;
  if (peak >= 22 || sum >= 50) return 2;
  return 1;
}

export function getChoirStageName(stage: ChoirStage): string {
  switch (stage) {
    case 1:
      return 'สังเกต';
    case 2:
      return 'พึ่งพา';
    case 3:
      return 'ลุ่มหลง';
  }
}

export function canTriggerEnding32(stats: GameStats): boolean {
  return (stats.choirControl ?? 0) >= 55 || (stats.choirInsightDependence ?? 0) >= 55;
}

export const CHOIR_STAGE_EVENTS: Record<ChoirStage, ChoirStageEvent[]> = {
  1: [
    {
      stage: 1,
      stageLabel: 'ระยะที่ 1 · สังเกต',
      speaker: CHOIR_SPEAKER,
      eventTag: '✦ The Choir (1/3) · การสังเกต',
      introText:
        'เสียงฝีเท้าสม่ำเสมอหยุดอยู่หน้าซี่กรง ชายชุดคลุมขาวผู้สวมผ้าคาดตาเดินเข้ามาพร้อมกระเป๋าโลหะสีเงิน\n\nไม่มีคำทักทาย ไม่มีอารมณ์ใดในน้ำเสียง เขาสวมถุงมือยางสีซีด หยิบหลอดแก้วและเข็มขนาดยาวออกจากผ้าห่อสะอาด\n\n"อย่าเกร็ง... ยิ่งเกร็ง เข็มยิ่งหาทางได้ยาก"\n\nปลายนิ้วเย็นเฉียบจับข้อมือคุณนิ่งสนิทราวกับจับภาชนะทดลองมากกว่าสิ่งมีชีวิต',
      choices: [
        {
          id: 'choir_s1_cooperate',
          text: 'วางแขนนิ่งๆ ยอมให้เจาะเลือดตามขั้นตอน',
          statDelta: {
            choirAffinity: 12,
            choirControl: 10,
            choirInsightDependence: 8,
            hp: -6,
            sanity: -2,
            insight: 1,
            churchSuspicion: -2,
          },
          setFlag: 'choir_stage1_seen',
          outcomeSpeaker: CHOIR_SPEAKER,
          outcomeText:
            'เลือดสีคล้ำไหลลงสู่หลอดแก้วอย่างเชื่องช้า เขาปิดจุกแก้วด้วยขี้ผึ้งขาวแล้วจรดปากกาลงบนสมุดหนัง\n\n"ชีพจรคงที่ ค่าความต้านทานสูงกว่าตัวอย่างชุดก่อนหน้า... เป็นผลลัพธ์ที่น่าพึงพอใจ"\n\nเขาเก็บเข็มกลับเข้ากล่องโดยไม่เหลียวมองรอยเข็มบนแขนคุณ ทิ้งไว้เพียงกลิ่นน้ำยาฆ่าเชื้อที่เย็นจัดและบาดจมูก',
          outcomeTag: '✦ The Choir · บันทึกตัวอย่าง (ระยะที่ 1)',
        },
        {
          id: 'choir_s1_observe',
          text: 'เงียบไว้ แล้วสังเกตอาการของเขาผ่านความมืด',
          statDelta: {
            choirAffinity: 6,
            choirControl: 6,
            choirInsightDependence: 6,
            hp: -5,
            insight: 2,
            sanity: -3,
          },
          setFlag: 'choir_stage1_seen',
          outcomeSpeaker: CHOIR_SPEAKER,
          outcomeText:
            'คุณไม่พูดแม้แต่คำเดียว ปล่อยให้เข็มผ่านผิวหนังไปพร้อมกับจ้องมองใต้ขอบผ้าคาดตาของเขา\n\nชั่ววินาทีสั้นๆ ปลายนิ้วที่จับปากกาของเขาสั่นเล็กน้อยก่อนจะนิ่งกลับไปเหมือนเดิม\n\n"ไม่ต้องจดจ้องขนาดนั้น... คุณเพียงแค่ต้องคงสภาพเลือดชุดนี้ไว้ก็พอ" เขาปิดสมุดบันทึกแล้วถอยออกจากแสงตะเกียงอย่างไร้เสียง',
          outcomeTag: '✦ The Choir · การสังเกตสองทาง (ระยะที่ 1)',
        },
        {
          id: 'choir_s1_resist',
          text: 'ดึงข้อมือหนีและปฏิเสธไม่ให้เจาะเลือด',
          statDelta: {
            choirAffinity: -2,
            choirControl: 14,
            choirInsightDependence: 4,
            hp: -8,
            sanity: -5,
            churchSuspicion: 4,
          },
          setFlag: 'choir_stage1_seen',
          outcomeSpeaker: CHOIR_SPEAKER,
          outcomeText:
            'เขามิได้ขึ้นเสียงแม้แต่น้อย เพียงแต่ขยับข้อมือของคุณกดแนบกับแผ่นไม้เย็นเฉียบด้วยแรงที่คำนวณไว้อย่างแม่นยำ\n\n"การขัดขืนทำให้ค่าความดันคลาดเคลื่อน ซึ่งไม่มีประโยชน์ต่อทั้งสองฝ่าย"\n\nเข็มยังเจาะผ่านผิวของคุณอยู่ดี ก่อนที่เขาจะเช็ดคราบเลือดออกด้วยสำลีชุบน้ำเกลือแล้วเก็บอุปกรณ์กลับไปอย่างเป็นระเบียบ',
          outcomeTag: '✦ The Choir · การตรึงตัวอย่าง (ระยะที่ 1)',
        },
      ],
    },
    {
      stage: 1,
      stageLabel: 'ระยะที่ 1 · สังเกต',
      speaker: CHOIR_SPEAKER,
      eventTag: '✦ The Choir (1/3) · บันทึกค่าความต้านทาน',
      introText:
        'ตะเกียงในห้องขังถูกปรับให้สว่างขึ้นเล็กน้อย ผู้ส่งสารแห่ง The Choir นั่งอยู่บนเก้าอี้เหล็กห่างออกไปสองก้าว ในมือมีเอกสารปึกหนาที่มีเลขรหัสแทนชื่อของคุณ\n\n"เมื่อคืนมีการกระเพื่อมของระดับการหยั่งรู้ในเขตนี้ ผู้ช่วยสองคนของเราเสียสติก่อนรุ่งสาง"\n\nเขาหันหน้ามาทางคุณแม้ดวงตาจะถูกปิดไว้\n\n"แต่ชีพจรของคุณกลับไม่เปลี่ยนเลย... ช่วยยื่นแขนออกมาสักครู่ครับ"',
      choices: [
        {
          id: 'choir_s1b_yield',
          text: 'ยื่นแขนให้เขาเก็บตัวอย่างเงียบๆ',
          statDelta: {
            choirAffinity: 10,
            choirControl: 12,
            choirInsightDependence: 10,
            hp: -5,
            insight: 1,
          },
          setFlag: 'choir_stage1_seen',
          outcomeSpeaker: CHOIR_SPEAKER,
          outcomeText:
            '"ความร่วมมือช่วยประหยัดเวลาของเราได้มาก" เขาขีดเส้นใต้ข้อความบางอย่างลงบนกระดาษแล้วซ่อนไว้ในอกเสื้อ\n\n"หากรู้สึกมึนศีรษะ ให้หลับตาลง อย่าฟังเสียงจากข้างนอกมากเกินไป... เราไม่ต้องการให้ตัวอย่างเสียหายก่อนเวลา"',
          outcomeTag: '✦ The Choir · ตัวอย่างสมบูรณ์ (ระยะที่ 1)',
        },
        {
          id: 'choir_s1b_ask_code',
          text: 'ถามถึงเหตุผลที่ชื่อของคุณถูกแทนด้วยรหัส',
          statDelta: {
            choirAffinity: 8,
            choirControl: 6,
            choirInsightDependence: 8,
            hp: -5,
            insight: 2,
            sanity: -2,
          },
          setFlag: 'choir_stage1_seen',
          outcomeSpeaker: CHOIR_SPEAKER,
          outcomeText:
            'เขาวางปากกาลงอย่างนุ่มนวล\n\n"ชื่อทำให้ผู้บันทึกเกิดความลำเอียงครับ เมื่อปราศจากชื่อ เราย่อมเห็นคุณค่าที่แท้จริงของคุณได้ชัดกว่า"\n\nเข็มถูกดึงออก ทิ้งรอยแดงจางๆ ไว้ที่ข้อพับแขนราวกับตราประทับ',
          outcomeTag: '✦ The Choir · รหัสแทนตัวตน (ระยะที่ 1)',
        },
      ],
    },
  ],
  2: [
    {
      stage: 2,
      stageLabel: 'ระยะที่ 2 · พึ่งพา',
      speaker: CHOIR_SPEAKER,
      eventTag: '✦ The Choir (2/3) · สิ่งที่ทำให้ไม่แตกสลาย',
      introText:
        'คืนนี้เขาไม่ได้นำสมุดบันทึกเล่มหนาเข้ามาด้วย มีเพียงกล่องโลหะใบเล็กกับผ้าเช็ดหน้าขาวที่มีรอยเลือดจางๆ เปื้อนอยู่ตรงมุมผ้า\n\nลมหายใจของเขาช้าผิดปกติ ปลายนิ้วที่ปลดถุงมือออกสั่นไหวเป็นครั้งแรกเมื่อแตะลงบนขอบซี่กรง\n\n"เลือดของคุณไม่ได้มีไว้เพื่อมีชีวิตอยู่ตามปกติ"\n\nเขาเว้นจังหวะยาวนานก่อนเอ่ยต่อด้วยน้ำเสียงราบเรียบและเยือกเย็น\n\n"ด้วยคุณ เราเข้าใกล้สิ่งนั้นได้โดยยังไม่ต้องบ้าทั้งหมด... และนั่นหมายความว่าคุณไม่ควรเข้าไปใกล้นักล่าหรือผู้ใดที่พาความแปดเปื้อนเข้ามาอีก"',
      choices: [
        {
          id: 'choir_s2_steady',
          text: 'ยื่นข้อมือให้เขาโดยไม่ถาม — ยอมเป็นเกราะกันคลั่ง',
          statDelta: {
            choirAffinity: 16,
            choirControl: 14,
            choirInsightDependence: 18,
            hp: -8,
            sanity: -4,
            insight: 2,
          },
          setFlag: 'choir_stage2_seen',
          outcomeSpeaker: CHOIR_SPEAKER,
          outcomeText:
            'เลือดสดของคุณถูกดูดเข้าสู่หลอดฉีดยาอย่างเร่งร้อนกว่าทุกครั้ง ทันทีที่เขาส่งมันเข้าสู่เส้นเลือดตัวเอง เสียงหายใจที่ติดขัดก็กลับมานิ่งสนิทจนน่าขนลุก\n\n"...ความเงียบกลับมาแล้ว"\n\nเขาค่อยๆ โน้มศีรษะลงใกล้ซี่กรงโดยไม่แตะต้องตัวคุณ\n\n"อย่าทำให้เราต้องแบ่งปันสิ่งที่สำคัญที่สุดให้ใครอีกเลยครับ"',
          outcomeTag: '✦ The Choir · การพึ่งพา (ระยะที่ 2)',
        },
        {
          id: 'choir_s2_bargain',
          text: 'ถามอย่างใจเย็นว่า "พวกคุณกำลังมองขึ้นไปดูอะไรกันแน่"',
          statDelta: {
            choirAffinity: 10,
            choirControl: 10,
            choirInsightDependence: 14,
            hp: -7,
            insight: 4,
            sanity: -5,
          },
          setFlag: 'choir_stage2_seen',
          outcomeSpeaker: CHOIR_SPEAKER,
          outcomeText:
            'เขาเงียบไปอึดใจหนึ่ง ริมฝีปากยกขึ้นเพียงเล็กน้อยจนแทบไม่เรียกว่ารอยยิ้ม\n\n"เหนือท้องฟ้าของยาร์นัมไม่ได้ว่างเปล่าอย่างที่คนทั่วไปคิด พวกเราพยายามปลูกดวงตาไว้ข้างในศีรษะเพื่อให้เห็นมัน แต่สายตามนุษย์มักแตกสลายก่อนจะเข้าใจ"\n\nเขาลดขวดเลือดของคุณลงใส่กระเป๋าเสื้อด้านใน\n\n"ต่างจากคุณ... เลือดของคุณทำให้เราจ้องมันได้นานขึ้นอีกหนึ่งลมหายใจ"',
          outcomeTag: '✦ The Choir · ดวงตาภายใน (ระยะที่ 2)',
        },
        {
          id: 'choir_s2_mention_rival',
          text: 'เอ่ยอย่างท้าทายว่านักล่าและอีกาโลหิตเป็นคนคุ้มกันชีวิตนี้ไว้',
          statDelta: {
            choirAffinity: -2,
            choirControl: 16,
            choirInsightDependence: 10,
            hp: -6,
            sanity: -4,
            churchSuspicion: 6,
          },
          setFlag: 'choir_stage2_seen',
          outcomeSpeaker: CHOIR_SPEAKER,
          outcomeText:
            'ความเงียบตกลงบนพื้นหินราวกับแผ่นน้ำแข็ง ไม่มีเสียงตะโกน ไม่มีโทสะ มีเพียงความมั่นใจอันเยือกเย็นที่ชวนให้หลังเย็นวาบ\n\n"นักล่าเหล่านั้นมองคุณเป็นเพียงคนที่ต้องเฝ้าหรือต้องล่า พวกเขาไม่รู้ด้วยซ้ำว่ากำลังถือครองอะไรอยู่"\n\nเขาเช็ดเข็มจนแห้งสนิทแล้วเอ่ยเบาๆ\n\n"หากพวกเขายังเข้ามาใกล้จนทำให้เลือดนี้เสื่อมสภาพ... เราคงต้องหาห้องขังที่เงียบกว่าเดิมให้คุณครับ"',
          outcomeTag: '✦ The Choir · คำเตือนที่สุภาพ (ระยะที่ 2)',
        },
      ],
    },
  ],
  3: [
    {
      stage: 3,
      stageLabel: 'ระยะที่ 3 · ลุ่มหลง',
      speaker: CHOIR_SPEAKER,
      eventTag: '✦ The Choir (3/3) · สะพานที่ยังไม่ตื่น',
      introText:
        'ประตูลูกกรงไม่ถูกล็อคอีกต่อไปเมื่อเขาเดินเข้ามา แต่ความหนักอึ้งในอากาศกลับทำให้คุณไม่อาจก้าวผ่านออกไปได้\n\nผ้าคาดตาของเขาซึมไปด้วยสีเลือดจางๆ ทว่าน้ำเสียงกลับสงบนิ่งยิ่งกว่าทุกคืนที่ผ่านมา\n\n"ห้องขังนี้แคบเกินไปแล้วสำหรับสิ่งที่คุณเป็น... คุณไม่ใช่แค่ตัวอย่างที่ต้องจดบันทึกอีกต่อไป"\n\nเขาหยุดยืนตรงหน้าคุณ รักษาระยะห่างอย่างมีมารยาทราวกับกำลังยืนอยู่หน้าแท่นบูชา\n\n"คุณคือสะพาน คือภาชนะของสิ่งที่ยังไม่ตื่น และเราจะไม่ปล่อยให้ใครหน้าไหนนำคุณไปจาก The Choir... คุณจะก้าวขึ้นไปกับเราโดยดี หรือจะให้เราจัดการพาคุณขึ้นไปเองครับ"',
      choices: [
        {
          id: 'choir_s3_submit',
          text: 'ยอมจำนน — ก้าวขึ้นสู่หอสูงในฐานะ "เกราะกันคลั่ง" ของ The Choir',
          statDelta: {
            choirAffinity: 18,
            choirControl: 20,
            choirInsightDependence: 20,
            sanity: -8,
            insight: 4,
          },
          setFlag: 'choir_stage3_submitted',
          outcomeSpeaker: CHOIR_SPEAKER,
          outcomeText:
            'เขาไม่รีบร้อนคว้าตัวคุณ เพียงแต่ผายมืออย่างสุภาพไปยังบันไดมืดที่ทอดขึ้นสู่ยอดมหาวิหาร\n\n"เป็นการตัดสินใจที่สุขุมครับ... คุณไม่ต้องกลัวความมืดข้างบนอีกต่อไป เพราะต่อจากนี้ หน้าที่ของคุณมีเพียงอย่างเดียว — คงสติของตัวเองไว้ เพื่อให้พวกเราได้มองทะลุผ่านม่านท้องฟ้าไปตลอดกาล"',
          outcomeTag: '✦ The Choir · ยอมจำนน (ระยะที่ 3)',
          triggersEnding32: true,
          requiresControlOrDependenceForEnding: true,
        },
        {
          id: 'choir_s3_resist',
          text: 'ขัดขืน — ถอยชิดผนังหิน ปฏิเสธไม่ยอมเป็นภาชนะให้ใคร',
          statDelta: {
            choirAffinity: -5,
            choirControl: 10,
            choirInsightDependence: 4,
            hp: -12,
            sanity: -10,
            churchSuspicion: 8,
            insight: 2,
          },
          setFlag: 'choir_resisted_stage3',
          outcomeSpeaker: CHOIR_SPEAKER,
          outcomeText:
            'เขาไม่ได้แสดงความโกรธแต่อย่างใด เพียงแต่หยุดมองคุณนิ่งนานจนความเงียบกดทับลมหายใจ\n\n"ความขัดขืนเป็นเพียงปฏิกิริยาตามสัญชาตญาณก่อนการตื่นรู้... เราจะยังไม่ฝืนใช้คุณในคืนนี้"\n\nเขาก้าวถอยหลังไปอย่างนุ่มนวลและปิดประตูกรงลง\n\n"พักผ่อนให้เต็มที่ครับ ภาชนะที่ดีต้องไม่แตกก่อนถึงเวลาใช้งาน"',
          outcomeTag: '✦ The Choir · การปฏิเสธที่ยังไม่จบ (ระยะที่ 3)',
        },
        {
          id: 'choir_s3_question_fear',
          text: 'ถามเสียงแผ่ว: "พวกคุณเริ่มกลัวสิ่งที่กำลังสร้างขึ้นมาแล้วใช่ไหม"',
          statDelta: {
            choirAffinity: 12,
            choirControl: 12,
            choirInsightDependence: 14,
            insight: 5,
            sanity: -6,
          },
          setFlag: 'choir_fear_acknowledged',
          outcomeSpeaker: CHOIR_SPEAKER,
          outcomeText:
            'เป็นครั้งแรกในทุกค่ำคืนที่เขานิ่งเงียบนานเกินไป\n\nปลายนิ้วที่ไขว้ไว้ด้านหลังกระตุกเบาๆ ก่อนจะคลายลง\n\n"...การกลัวในสิ่งที่ยังไม่ตื่น ถือเป็นความระมัดระวังตามหลักวิทยาศาสตร์ครับ" น้ำเสียงของเขายังคงสุภาพ ทว่าเบื้องหลังผ้าคาดตานั้นกลับสั่นไหวจนคุณรู้สึกได้\n\n"และเพราะเหตุนั้นเอง เราจึงยิ่งปล่อยให้คุณหลุดออกจากสายตาไม่ได้"',
          outcomeTag: '✦ The Choir · รอยร้าวหลังผ้าคาดตา (ระยะที่ 3)',
        },
      ],
    },
  ],
};

export function pickChoirEvent(stats: GameStats): ChoirStageEvent {
  const stage = getChoirStage(stats);
  const pool = CHOIR_STAGE_EVENTS[stage];
  const idx = Math.floor(Math.random() * pool.length);
  return pool[idx] ?? pool[0];
}

export function getHunterChoirJealousyEvent(stats: GameStats): RivalChoirJealousyEvent {
  const highBond = stats.intimacy >= 45 || stats.obsession >= 45 || stats.yandereActive;
  if (highBond) {
    return {
      speaker: 'นักล่าปริศนา',
      eventTag: '⚠ กลิ่นเข็มและน้ำยาของ The Choir',
      hunterPose: 'yandere',
      hunterEmotion: 'jealous',
      introText:
        'ทันทีที่คุณก้าวเข้าใกล้ นักล่าคว้าข้อมือของคุณขึ้นมากะทันหัน ดวงตาใต้ปีกหมวกหดเล็กลงเมื่อเห็นรอยเข็มเรียงตัวบนข้อพับแขน\n\nกลิ่นน้ำยาฆ่าเชื้อเย็นจัดจากหอสูงยังคงเกาะติดเสื้อผ้าของคุณ\n\n"ไอ้พวกสวมผ้าคาดตาลงมาที่นี่อีกแล้วใช่ไหม... ข้าสั่งไว้แล้วว่าอย่าให้มันแตะตัวเจ้า"\n\nนิ้วหัวแม่มือของเขากดทับลงบนรอยเข็มนั้นแน่นจนคุณเจ็บแปลบ น้ำเสียงต่ำจนแทบกลืนไปกับเสียงลมหายใจ\n\n"เลือดของเจ้า... พวกมันไม่มีสิทธิ์แม้แต่จะมอง"',
      choices: [
        {
          id: 'h_choir_calm',
          text: 'จับมือเขาไว้เบาๆ บอกว่าแค่ให้เขาดูอาการตามคำสั่งศาสนจักร',
          statDelta: {
            obsession: 8,
            intimacy: 5,
            guardedness: -4,
            choirControl: -2,
          },
          hunterEmotion: 'suspicious',
          outcomeSpeaker: 'นักล่าปริศนา',
          outcomeText:
            'เขามองรอยเข็มอยู่นาน ก่อนดึงผ้าพันแผลสะอาดมาพันทับข้อพับของคุณอย่างเงียบๆ แรงมือที่เคยบีบแน่นค่อยๆ ผ่อนลง\n\n"ครั้งหน้าถ้าพวกมันเคาะประตู... เจ้าไม่ต้องเปิด ไม่ต้องยื่นแขนให้ใครทั้งนั้น ถ้าจะให้ใครดูแผลก็ให้ข้าคนเดียว"',
        },
        {
          id: 'h_choir_defy',
          text: 'ดึงแขนกลับและบอกว่า The Choir ช่วยทำให้เราไม่เสียสติได้',
          statDelta: {
            obsession: 12,
            toxic: 5,
            sanity: -4,
            choirAffinity: 4,
            choirControl: 4,
          },
          hunterEmotion: 'furious',
          outcomeSpeaker: 'นักล่าปริศนา',
          outcomeText:
            'บรรยากาศในห้องขังเย็นวาบลงทันที นักล่าปล่อยมือคุณ แต่สายตายังจ้องนิ่งไม่กะพริบ\n\n"ไม่เสียสติงั้นหรือ... เจ้าคิดว่าไอ้พวกที่แอบมองฟ้าจนสมองเปื่อยมันจะช่วยให้เจ้ารอดจริงหรือไง"\n\nเขาหันไปขวางประตูกรงไว้ด้วยร่างตัวเอง "ข้าจะจำคำนี้ไว้"',
        },
      ],
    };
  }

  return {
    speaker: 'นักล่าปริศนา',
    eventTag: '⚠ นักล่าสังเกตเห็นร่องรอยของ The Choir',
    hunterPose: 'conflict',
    hunterEmotion: 'suspicious',
    introText:
      'นักล่าหยุดเช็ดใบมีด Saw Cleaver แล้วปรายตามองข้อพับแขนของคุณอย่างเย็นเยียบ\n\n"กลิ่นน้ำเกลือกับเหล็กเย็นของ The Choir... พวกมันลงมาเจาะเลือดเจ้าอีกแล้วสินะ"\n\nเขาขยับเข้ามาใกล้ซี่กรง ใบหน้าเรียบเฉยแต่ขากรรไกรขบแน่น\n\n"อย่าไว้ใจความสุภาพของไอ้พวกนั้น ต่อให้พูดจาดีแค่ไหน ในสายตามันเจ้าก็เป็นแค่ขวดแก้วไว้กันบ้า"',
    choices: [
      {
        id: 'h_choir_low_nod',
        text: 'พยักหน้ารับเงียบๆ แล้วเก็บแขนซ่อนใต้แขนเสื้อ',
        statDelta: {
          familiarity: 5,
          guardedness: -4,
          obsession: 4,
        },
        hunterEmotion: 'serious',
        outcomeSpeaker: 'นักล่าปริศนา',
        outcomeText:
          '"ดี... ถ้ารู้ตัวก็ระวังไว้" เขาโยนขวดผ้าพันแผลสะอาดมาให้เงียบๆ ก่อนจะยืนหันหลังเฝ้าหน้าประตูให้คุณนานกว่าปกติ',
      },
      {
        id: 'h_choir_low_ask',
        text: 'ถามว่าเขาไม่พอใจที่พวกเขาเข้ามา หรือไม่พอใจที่เอาเลือดไป',
        statDelta: {
          obsession: 6,
          intimacy: 3,
          insight: 1,
        },
        hunterEmotion: 'jealous',
        outcomeSpeaker: 'นักล่าปริศนา',
        outcomeText:
          'นักล่าเงียบไปครู่หนึ่งก่อนสบตาคุณตรงๆ\n\n"ทั้งสองอย่าง... พวกมันไม่ควรเข้ามาในที่ของข้า และไม่ควรเอาของที่มีชีวิตไปทำเป็นเครื่องมือ"',
      },
    ],
  };
}

export function getCrowChoirJealousyEvent(stats: GameStats): RivalChoirJealousyEvent {
  const highBond = (stats.crowIntimacy ?? 0) >= 40 || (stats.crowObsession ?? 0) >= 40;
  if (highBond) {
    return {
      speaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
      eventTag: '⚠ อีกาโลหิตได้กลิ่นของ The Choir',
      crowPose: 'chikage',
      crowEmotion: 'jealous',
      introText:
        'อีกาโลหิตก้าวเข้าใกล้จนเงาปีกดำทาบทับตัวคุณ ก่อนหยุดนิ่งกะทันหันเมื่อได้กลิ่นน้ำยาเย็นจัดที่ติดอยู่ตรงข้อมือ\n\nรอยยิ้มหยันใต้หน้ากากหายวับไป เหลือเพียงความเงียบอันตราย\n\n"...กลิ่นของหมาล่าเนื้อชุดขาวแห่งหอสูง"\n\nปลายดาบชิคาเงะยกขึ้นแตะเบาๆ ข้างรอยเข็มบนแขนคุณโดยไม่บาดผิว\n\n"ข้าปล่อยให้เจ้าอยู่ในกรงนี้เพื่อรอวันชิงตัวไป... ไม่ได้ปล่อยให้ไอ้พวกตาบอดนั่นมาสูบเลือดเจ้าเล่นเป็นของทดลอง"',
      choices: [
        {
          id: 'c_choir_soothe',
          text: 'ยื่นแขนอีกข้างให้เขาสัมผัสอย่างสงบ เพื่อกลบกลิ่นของศาสนจักร',
          statDelta: {
            crowObsession: 8,
            crowIntimacy: 6,
            crowGuardedness: -5,
            choirControl: -2,
          },
          crowEmotion: 'yandere',
          outcomeSpeaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
          outcomeText:
            'เขาเก็บดาบเข้าฝักอย่างช้าๆ ก่อนจับข้อมือคุณแน่นด้วยมือที่เย็นเฉียบ\n\n"จำใส่ใจไว้ว่าเลือดสายนี้ควรไหลเพื่อใคร... หากพวกชุดขาวลงมาอีก แม้แต่กระดิ่งเงินของข้าก็อาจห้ามคมดาบในคืนนั้นไม่อยู่"',
        },
        {
          id: 'c_choir_provoke',
          text: 'ตอบอย่างเย็นชาว่า "อย่างน้อยพวกเขาก็พูดตรงๆ ว่าต้องการอะไรจากเลือดนี้"',
          statDelta: {
            crowObsession: 10,
            crowCurse: 5,
            sanity: -3,
            choirAffinity: 3,
          },
          crowEmotion: 'bloodlust',
          outcomeSpeaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
          outcomeText:
            'เสียงหัวเราะแผ่วต่ำหลุดออกมาอย่างเย็นยะเยือก\n\n"พูดตรงๆ? เจ้าน่าจะรู้ดีว่าสัตว์ที่สวมหน้ากากนักบุญมันน่าขยะแขยงยิ่งกว่านักล่าเสียอีก... คอยดูเถิด ข้าจะทำให้พวกมันลืมวิธีจับเข็มไปเสียเลย"',
        },
      ],
    };
  }

  return {
    speaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
    eventTag: '⚠ กลิ่นเข็มจากหอสูง',
    crowPose: 'arrogant',
    crowEmotion: 'mocking',
    introText:
      'อีกาโลหิตขยับหน้ากากขึ้นเพียงเล็กน้อยเมื่อลมหายใจของคุณเฉียดผ่าน แล้วเอ่ยด้วยน้ำเสียงเย้ยหยันแฝงความไม่พอใจอย่างชัดเจน\n\n"เหม็นกลิ่นน้ำเกลือกับเลือดเน่าของพวก The Choir... นี่เจ้ายอมให้พวกมันดูดเลือดไปบันทึกค่าความคลั่งแล้วหรือ"\n\nสายตาสีแดงจับจ้องตรงรอยเข็มบนแขนคุณ\n\n"เลือดที่มีค่าเช่นนั้น ควรจะถูกเก็บไว้สำหรับคนที่มีรสนิยมสูงกว่าไอ้พวกตาบอดนั่นเสียหน่อย"',
    choices: [
      {
        id: 'c_choir_low_silent',
        text: 'เก็บแขนลงเงียบๆ ไม่ตอบคำเย้ยหยันของเขา',
        statDelta: {
          crowObsession: 5,
          crowAffinity: 4,
          crowGuardedness: -2,
        },
        crowEmotion: 'guarded',
        outcomeSpeaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
        outcomeText:
          '"เงียบงันเหมือนเคย..." เขายักไหล่เบาๆ ทว่ายังคงหันสายตามองไปทางบันไดหอสูงราวกับกำลังจดจำกลิ่นศัตรูเอาไว้',
      },
      {
        id: 'c_choir_low_warn',
        text: 'เตือนเขาว่าอย่าไปปะทะกับคนของหอสูงในตอนนี้',
        statDelta: {
          crowIntimacy: 4,
          crowObsession: 6,
          crowGuardedness: -4,
        },
        crowEmotion: 'amused',
        outcomeSpeaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
        outcomeText:
          '"เป็นห่วงข้าหรือกลัวพวกมันจะมาทวงของเล่นคืนกันแน่?" เขาหัวเราะเบาๆ ในลำคอ ก่อนเลือนหายไปในเงามืด',
      },
    ],
  };
}
