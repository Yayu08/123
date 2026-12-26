import type { EndingBuildupStep } from './types';

export const ending25: EndingBuildupStep[] = [
  {
    speaker: 'ผู้ดูแลโบสถ์โอเดียน (Oedon Chapel Dweller)',
    text: 'ตะเกียงทุกดวงในโบสถ์ดับวูบพร้อมกัน ควันกำยานขาดสาย ผู้ดูแลโบสถ์ยกสองมือกุมหู ตัวสั่นจนฟันกระทบกัน\n\n"ควัน... ควันดับหมดแล้ว! มีเสียงกำลังเข้ามาในนี้!"',
    eventTag: '✦ บทนำสู่ฉากจบที่ 25 (1/4) · ควันกำยานที่ดับลง',
    nextButtonText: 'เงี่ยหูฟังความเงียบ',
    location: 'oedon_chapel',
    sfx: 'bell',
  },
  {
    speaker: 'Formless Oedon',
    text: 'ไม่มีเงาร่างใดยืนอยู่หน้าแท่นบูชา มีเพียงแรงสั่นในอากาศที่ไหลตรงเข้าสู่กระดูก เสียงทารกร้องไห้ดังสะท้อนขึ้นจากทุกทิศของความมืด',
    eventTag: '✦ บทนำสู่ฉากจบที่ 25 (2/4) · สุรเสียงไร้รูป',
    nextButtonText: 'ทรงตัวไว้กลางแรงสั่นสะเทือน',
    location: 'oedon_chapel',
    sfx: 'whisper',
    hallucination: true,
    choices: [
      {
        text: 'ปิดหูลงทั้งที่รู้ว่ามันดังอยู่ในเลือดตัวเอง',
        reactionSpeaker: 'ผู้บรรยาย',
        reactionText:
          'ยิ่งปิดหู เสียงนั้นยิ่งชัดขึ้นในกะโหลก จนลมหายใจของคุณเริ่มขยับตามจังหวะของมันเอง',
        sfx: 'heartbeat',
        hallucination: true,
      },
      {
        text: '"...ต้องการอะไรจากข้า?"',
        reactionSpeaker: 'Formless Oedon',
        reactionText:
          'ไม่มีคำตอบเป็นภาษา มีเพียงเสียงกระจกสีบนหน้าต่างสูงที่สั่นกริ่งเบาๆ ราวกำลังหัวเราะ',
        sfx: 'whisper',
        hallucination: true,
      },
    ],
  },
  {
    speaker: 'ผู้บรรยาย',
    text: 'ชีพจรในอกเต้นผิดจังหวะ วงคลื่นสีม่วงแดงแผ่จากแผ่นอกไปกระทบหน้าต่างกระจกสีจนแตกกระจาย เศษแก้วร่วงกระทบพื้นดังกังวานราวระฆังวิวาห์',
    eventTag: '✦ บทนำสู่ฉากจบที่ 25 (3/4) · ภาชนะที่ไร้ที่ติ',
    nextButtonText: 'รับฟังเสียงลมหายใจใหม่',
    location: 'oedon_chapel',
    sfx: 'heartbeat',
    crimson: true,
    flash: true,
    choices: [
      {
        text: 'คุกเข่าลง วางมือทาบแผ่นอกที่เต้นแรง',
        reactionSpeaker: 'ผู้บรรยาย',
        reactionText:
          'จังหวะที่เต้นอยู่ใต้ฝ่ามือคุณไม่ใช่หนึ่งดวงอีกต่อไป',
        sfx: 'heartbeat',
        crimson: true,
      },
      {
        text: 'เงยหน้ามองช่องหน้าต่างที่แตกละเอียด',
        reactionSpeaker: 'ผู้บรรยาย',
        reactionText:
          'ลมหนาวพัดผ่านช่องโหว่ นำกลิ่นดินเปียกและเสียงระฆังห่างไกลเข้ามาจนเต็มปอด',
        sfx: 'bell',
        crimson: true,
      },
    ],
  },
  {
    speaker: 'Formless Oedon',
    text: '"โลหิตไร้ตำหนิ... เสียงของเราได้มีลมหายใจแล้ว"',
    eventTag: '✦ บทนำสู่ฉากจบที่ 25 (4/4) · การจุติของทายาท',
    nextButtonText: 'เข้าสู่ฉากจบที่ 25: ทายาทไร้ที่ติแห่งสุรเสียง',
    location: 'oedon_chapel',
    sfx: 'whisper',
    hallucination: true,
  },
];
