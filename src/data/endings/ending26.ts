import type { EndingBuildupStep } from './types';

export const ending26: EndingBuildupStep[] = [
  {
    speaker: 'ผู้บรรยาย',
    text: 'เปลือกตาปิดลง... เมื่อลืมขึ้นอีกครั้ง กลับไม่มีซี่กรงห้องขัง มีเพียงดวงจันทร์สีแดงฉานที่ลอยต่ำจนเกือบแตะยอดหอคอยมหาวิหาร',
    eventTag: '✦ บทนำสู่ฉากจบที่ 26 (1/4) · จันทราสีเลือด',
    nextButtonText: 'แหงนมองผืนฟ้าสีชาด',
    location: 'cathedral_hall',
    sfx: 'bell',
    crimson: true,
  },
  {
    speaker: 'Moon Presence (Flora)',
    text: 'ร่างผอมเกร็งร่วงลงจากแสงจันทร์โดยไร้เสียงฝีเท้า เส้นหนวดสีเลือดสยายเต็มลานหิน กลิ่นดอกไม้เน่าปนสนิมเหล็กลอยแน่นจนแสบลำคอ',
    eventTag: '✦ บทนำสู่ฉากจบที่ 26 (2/4) · อ้อมกอดของ Flora',
    nextButtonText: 'ก้าวถอยหลังท่ามกลางกลิ่นสนิม',
    location: 'cathedral_hall',
    sfx: 'whisper',
    crimson: true,
    hallucination: true,
    choices: [
      {
        text: 'คว้ามีดผ่าตัดขึ้นมาทั้งที่มือสั่นเทา',
        reactionSpeaker: 'ผู้บรรยาย',
        reactionText:
          'คมมีดเล็กๆ ร่วงจากปลายนิ้วตกกระทบพื้นหินโดยไม่ทันได้เงื้อ เงาสีเลือดแผ่คลุมร่างกายคุณจนเย็นเฉียบ',
        sfx: 'heartbeat',
        crimson: true,
      },
      {
        text: 'ยืนนิ่งไม่ขยับ กลั้นหายใจมองเงาตรงหน้า',
        reactionSpeaker: 'ผู้บรรยาย',
        reactionText:
          'มันเอียงศีรษะลงช้าๆ ราวกำลังพินิจเครื่องบูชาที่เพิ่งถูกนำมาวางไว้กลางลาน',
        sfx: 'whisper',
        hallucination: true,
      },
    ],
  },
  {
    speaker: 'ผู้บรรยาย',
    text: 'เส้นหนวดสีชาดรัดตรึงข้อมือทั้งสองไว้เหนือศีรษะ เลือดอุ่นหยดลงสู่ร่องพื้นหิน ไหลรวมกันเป็นแอ่งสีแดงที่ไม่มีวันเหือดแห้ง',
    eventTag: '✦ บทนำสู่ฉากจบที่ 26 (3/4) · พันธนาการบ่อโลหิต',
    nextButtonText: 'รับสัมผัสเย็นเยียบ',
    location: 'cathedral_hall',
    sfx: 'heartbeat',
    crimson: true,
    flash: true,
    choices: [
      {
        text: 'กัดฟันไม่ส่งเสียงร้องออกมา',
        reactionSpeaker: 'ผู้บรรยาย',
        reactionText:
          'รสเลือดเค็มคลุ้งอยู่ในปาก ขณะความอบอุ่นค่อยๆ ไหลออกจากปลายนิ้วจนชาไปหมด',
        sfx: 'heartbeat',
        crimson: true,
      },
      {
        text: 'เอ่ยเรียกชื่อใครสักคนอย่างแผ่วเบา',
        reactionSpeaker: 'ผู้บรรยาย',
        reactionText:
          'เสียงนั้นขาดหายไปกลางอากาศ ไม่เหลือแม้แต่เสียงสะท้อนกลับมาให้ได้ยิน',
        sfx: 'whisper',
        crimson: true,
      },
    ],
  },
  {
    speaker: 'Moon Presence (Flora)',
    text: 'ไร้เสียงเอ่ย ไร้คำสาป มีเพียงวงแขนผอมเย็นที่โอบคุณไว้ใต้แสงจันทร์ซึ่งไม่มีวันเคลื่อนคล้อย',
    eventTag: '✦ บทนำสู่ฉากจบที่ 26 (4/4) · ค่ำคืนที่ไร้รุ่งสาง',
    nextButtonText: 'เข้าสู่ฉากจบที่ 26: บ่อโลหิตแห่งฝันร้ายนิรันดร์',
    location: 'cathedral_hall',
    sfx: 'whisper',
    crimson: true,
  },
];
