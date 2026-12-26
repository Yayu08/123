import type { EndingBuildupStep } from './types';

export const ending27: EndingBuildupStep[] = [
  {
    speaker: 'Iosefka (ตัวปลอม · The Choir)',
    text: 'เสียงลงกลอนประตูเหล็กดังกึก กลิ่นน้ำยาฆ่าเชื้อถูกกลิ่นคาวสารเคมีเย็นเฉียบกลบจนมิด หญิงในชุดกาวน์ขาววางมีดผ่าตัดลงข้างเตียงเหล็กช้าๆ\n\n"ในที่สุดเจ้าก็เดินกลับมาเองจนได้..."',
    eventTag: '✦ บทนำสู่ฉากจบที่ 27 (1/4) · กลอนประตูที่ปิดตาย',
    nextButtonText: 'หันมองประตูที่ปิดสนิท',
    location: 'iosefkas_clinic',
    sfx: 'bell',
  },
  {
    speaker: 'ผู้บรรยาย',
    text: 'ด้านนอกเงียบสนิท ไม่มีเสียงฝีเท้าของนักล่า ไม่มีเงาผ้าคลุมขนอีกา ไม่มีใครรู้ด้วยซ้ำว่าคุณเดินเข้ามาที่นี่ตามลำพัง',
    eventTag: '✦ บทนำสู่ฉากจบที่ 27 (2/4) · ไม่มีใครมาตามหา',
    nextButtonText: 'ถอยหลังชนขอบเตียงเหล็ก',
    location: 'iosefkas_clinic',
    sfx: 'heartbeat',
    crimson: true,
    choices: [
      {
        text: '"ปลดกลอนประตูเดี๋ยวนี้..."',
        reactionSpeaker: 'Iosefka (ตัวปลอม · The Choir)',
        reactionText:
          'มุมปากใต้เงาหมวกยกขึ้นบางเบา ก่อนเธอจะขยับบังช่องแสงใต้ประตูไว้เสียสนิท\n\n"จะรีบออกไปไหนล่ะ หมอน้อย ที่นี่มีคนรอเจ้าอยู่ตั้งหลายคน"',
        sfx: 'heartbeat',
        crimson: true,
      },
      {
        text: 'ถอยเงียบๆ มือคลำหาขวดยาในกระเป๋าเสื้อ',
        reactionSpeaker: 'ผู้บรรยาย',
        reactionText:
          'กระเป๋าเสื้อว่างเปล่า เหลือเพียงเศษผ้าพันแผลชื้นเหงื่อที่เย็นจนแทบติดนิ้ว',
        sfx: 'whisper',
        crimson: true,
      },
    ],
  },
  {
    speaker: 'ผู้บรรยาย',
    text: 'เงาร่างสีฟ้าซีดคลานออกจากมุมมืด มืออ่อนนุ่มแต่เหนียวหนืดกดท่อนแขนคุณแนบเตียงเหล็ก ขณะเข็มเงินเย็นเฉียบจ่อลงข้างลำคอ',
    eventTag: '✦ บทนำสู่ฉากจบที่ 27 (3/4) · ห้องทดลองแห่ง The Choir',
    nextButtonText: 'ภาพเพดานค่อยๆ พร่าลง',
    location: 'iosefkas_clinic',
    sfx: 'whisper',
    hallucination: true,
    flash: true,
    choices: [
      {
        text: 'เบือนหน้าหนี มองเงาตะเกียงดวงสุดท้าย',
        reactionSpeaker: 'ผู้บรรยาย',
        reactionText:
          'เปลวไฟบนเพดานแตกเป็นดวงเล็กๆ หลายดวงก่อนจางหายลงทีละจุด',
        sfx: 'whisper',
        hallucination: true,
      },
      {
        text: 'จ้องตาหญิงตรงหน้าไว้ไม่ยอมกะพริบ',
        reactionSpeaker: 'Iosefka (ตัวปลอม · The Choir)',
        reactionText:
          'ดวงตาเธอเย็นและว่างเปล่าเหมือนผิวน้ำในหลอดทดลอง ไม่กระเพื่อมแม้แต่ตอนที่ปลายเข็มแตะผิวคุณ',
        sfx: 'heartbeat',
        hallucination: true,
      },
    ],
  },
  {
    speaker: 'Iosefka (ตัวปลอม · The Choir)',
    text: '"อย่าดิ้นเลย... พรุ่งนี้ไม่มีใครในยาร์นัมจะจำได้หรอกว่าเคยมีเจ้าอยู่ที่นี่"',
    eventTag: '✦ บทนำสู่ฉากจบที่ 27 (4/4) · ตัวอย่างทดลองที่ถูกขีดฆ่า',
    nextButtonText: 'เข้าสู่ฉากจบที่ 27: ตัวอย่างทดลองไร้ชื่อในห้องมืด',
    location: 'iosefkas_clinic',
    sfx: 'whisper',
    hallucination: true,
  },
];
