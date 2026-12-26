import type { MetaFourthWallChoice } from '../../../utils/fourthWallEngine';

export const CROW_META_FOURTH_WALL_STAGE_2: MetaFourthWallChoice[] = [
  {
    id: 'fw_c_s2_behind_you',
    stage: 2,
    text: '"บางครั้งข้ารู้สึกเหมือนมีคนยืนอยู่หลังเจ้า"',
    statChanges: { crowAwareness: 13, sanity: -3, crowObsession: 3 },
    responseSpeaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
    forceDirectGaze: true,
    responseQuote:
      'เขาไม่ตอบทันที\nเพียงแค่ขยับเข้ามาใกล้อีกนิด โดยไม่กระพริบตา\n\n"หึ..."',
  },
  {
    id: 'meta_c_s2_voice',
    stage: 2,
    text: '"สายตาเจ้าจับผิดข้าอยู่หรือ... ทำไมจึงมองข้าเหมือนกำลังตามหาใครอีกคน"',
    statChanges: { crowAwareness: 14, sanity: -4, crowObsession: 4 },
    responseSpeaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
    forceDirectGaze: false,
    responseQuote:
      'อีกาโลหิตหยุดเคาะฝักดาบแล้วเพ่งมองผ่านช่องหน้ากากเหล็กอย่างเย็นเยียบ\n\n"หึ... ช่างรู้ตัวเร็วนัก พักหลังนี้ทั้งน้ำเสียงและแววตาของเจ้าเปลี่ยนไปจากเดิมจนผิดสังเกต ราวกับไม่ใช่หมอขี้ระแวงคนแรกที่ข้าพบ"',
  },
  {
    id: 'meta_c_s2_gaze',
    stage: 2,
    text: '"ข้าไม่ได้หลบตาเจ้า... ข้าแค่รู้สึกเหมือนตัวเองไม่ได้มองเจ้าจากมุมเดิมอีกแล้ว"',
    statChanges: { crowAwareness: 15, sanity: -4, crowObsession: 5 },
    responseSpeaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
    forceDirectGaze: false,
    responseQuote:
      'เขาก้าวเข้ามาใกล้หนึ่งก้าว กลิ่นโลหิตจางๆ ลอยปะทะใบหน้า\n\n"...น้ำเสียงราบเรียบและสายตาที่จ้องนิ่งไม่สั่นไหวเช่นนี้ ไม่ใช่นิสัยเดิมของหมอน้อยเลยสักนิด เจ้ากำลังปิดบังตัวตนใดไว้ใต้ดวงตาคู่นั้นกันแน่?"',
  },
  {
    id: 'meta_c_s2_pause',
    stage: 2,
    text: '"บางทีเวลาจะตอบเจ้า... ข้าก็ชะงักไปเองเหมือนกำลังรอฟังเสียงอื่นอยู่"',
    statChanges: { crowAwareness: 16, sanity: -5, crowObsession: 4 },
    responseSpeaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
    forceDirectGaze: false,
    responseQuote:
      'เสียงกระดิ่งเงินบนผ้าคลุมหยุดดังลงในทันที\n\n"...ข้าสังเกตเห็นมาสักพักแล้ว ว่าทุกครั้งก่อนเจ้าจะขยับริมฝีปาก สายตาเจ้าจะเหม่อราวกับฟังคำสั่งของใครบางคน"',
  },
];
