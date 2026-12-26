import type { EndingBuildupStep } from './types';

export const ending24: EndingBuildupStep[] = [
  {
    speaker: 'ผู้บรรยาย',
    text: 'น้ำเย็นใต้แท่นบูชาสั่นเป็นวงคลื่นสีเงิน ละอองแสงจากเพดานถ้ำค่อยๆ ร่วงลงสู่ร่างใหญ่โตของ Ebrietas ที่หมอบอยู่ลำพัง',
    eventTag: '✦ บทนำสู่ฉากจบที่ 24 (1/4) · แท่นบูชาแห่งความสิ้นหวัง',
    nextButtonText: 'ก้าวลงสู่ผืนน้ำตื้น',
    location: 'altar_of_despair',
    sfx: 'whisper',
  },
  {
    speaker: 'Ebrietas, Daughter of the Cosmos',
    text: 'ปีกกระดูกสั่นไหว ปลายหนวดเย็นชื้นหยุดค้างห่างจากแก้มคุณเพียงคืบ ก่อนแตะลงแผ่วเบา\n\n"...ไม่หนีหรือ? ทุกคน... ทิ้งข้าไว้ที่นี่หมดแล้ว..."',
    eventTag: '✦ บทนำสู่ฉากจบที่ 24 (2/4) · เสียงสะอื้นของดวงดาว',
    nextButtonText: 'มองลึกเข้าไปในดวงตาที่ว่างเปล่า',
    location: 'altar_of_despair',
    sfx: 'heartbeat',
    hallucination: true,
    choices: [
      {
        text: 'แนบแก้มรับสัมผัสนั้นไว้เงียบๆ',
        reactionSpeaker: 'Ebrietas, Daughter of the Cosmos',
        reactionText:
          'เสียงครางต่ำคล้ายเสียงคลื่นทะเลลึกดังสะท้อนในอก แทนคำขอบคุณ ร่างอันใหญ่โตค่อยๆ โน้มลงมาบังความมืดทั้งหมดไว้ให้คุณ',
        sfx: 'heartbeat',
        hallucination: true,
      },
      {
        text: '"ข้ายังอยู่... ไม่ไปไหนหรอก"',
        reactionSpeaker: 'ผู้บรรยาย',
        reactionText:
          'หยดน้ำเย็นเยียบหยดหนึ่งร่วงลงบนหลังมือคุณ — คุณไม่อาจแยกได้ว่าเป็นน้ำตา หรือเป็นเศษเสี้ยวจากห้วงดารา',
        sfx: 'whisper',
        hallucination: true,
      },
    ],
  },
  {
    speaker: 'ผู้บรรยาย',
    text: 'ผิวหนังตรงปลายนิ้วเริ่มเย็นและพร่าเลือน แสงสีเงินซึมผ่านรอยต่อระหว่างกระดูกกับอากาศ เสียงหัวใจช้าลงจนแทบกลายเป็นเสียงสะท้อนของถ้ำ',
    eventTag: '✦ บทนำสู่ฉากจบที่ 24 (3/4) · รอยต่อที่เลือนหาย',
    nextButtonText: 'ปล่อยให้ลมหายใจสงบลง',
    location: 'altar_of_despair',
    sfx: 'whisper',
    hallucination: true,
    flash: true,
    choices: [
      {
        text: 'หลับตาลงและปล่อยให้ร่างจมไปกับน้ำ',
        reactionSpeaker: 'ผู้บรรยาย',
        reactionText:
          'ความหนาวเหน็บไม่กัดกินอีกต่อไป เหลือเพียงความเงียบกว้างใหญ่ที่โอบรัดคุณไว้แทนผืนน้ำ',
        sfx: 'whisper',
        hallucination: true,
      },
      {
        text: 'ลืมตาค้างไว้ มองละอองแสงเป็นครั้งสุดท้าย',
        reactionSpeaker: 'ผู้บรรยาย',
        reactionText:
          'ภาพสุดท้ายที่ติดอยู่ในดวงตาคือท้องฟ้าอันไร้ดาว ที่ส่องสะท้อนอยู่ในผิวน้ำใต้แท่นบูชา',
        sfx: 'bell',
        hallucination: true,
      },
    ],
  },
  {
    speaker: 'Ebrietas, Daughter of the Cosmos',
    text: '"...ไม่ต้องร้องไห้ลำพังอีกแล้ว"',
    eventTag: '✦ บทนำสู่ฉากจบที่ 24 (4/4) · เอกภาพนิรันดร์',
    nextButtonText: 'เข้าสู่ฉากจบที่ 24: เอกภาพแห่งความโศกเศร้า',
    location: 'altar_of_despair',
    sfx: 'bell',
    hallucination: true,
  },
];
