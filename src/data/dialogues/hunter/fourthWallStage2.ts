import type { MetaFourthWallChoice } from '../../../utils/fourthWallEngine';

export const HUNTER_META_FOURTH_WALL_STAGE_2: MetaFourthWallChoice[] = [
  {
    id: 'fw_h_s2_not_in_room',
    stage: 2,
    text: '"เจ้า... ได้ยินเสียงเดียวกับข้าใช่ไหม"',
    statChanges: { hunterAwareness: 14, sanity: -4, obsession: 3 },
    responseSpeaker: 'นักล่าปริศนา',
    forceDirectGaze: false,
    responseQuote:
      'เขายังไม่หันมามองคุณ\nแต่สายตาจับจ้องไปที่จุดเดียวกับที่คุณกำลังมองจออยู่\n\n"...ไม่ใช่ในห้องนี้"',
  },
  {
    id: 'meta_h_s2_voice',
    stage: 2,
    text: '"ขอโทษนะ... เมื่อครู่ข้าเองก็รู้สึกเหมือนน้ำเสียงที่หลุดออกไปไม่ใช่ของข้า"',
    statChanges: { hunterAwareness: 14, sanity: -4, obsession: 4 },
    responseSpeaker: 'นักล่าปริศนา',
    forceDirectGaze: false,
    responseQuote:
      'นักล่าลดใบมีดซอว์คลีฟเวอร์ลงช้าๆ แล้วหรี่ตามองคุณอย่างจับผิด\n\n"...เจ้ารู้ตัวด้วยงั้นหรือ? พักหลังนี้น้ำเสียงของเจ้าเย็นและราบเรียบกว่าเดิมมาก ราวกับคนที่เคยอบอุ่นตรงหน้านี้กำลังค่อยๆ ถูกกลืนหายไป"',
  },
  {
    id: 'meta_h_s2_gaze',
    stage: 2,
    text: '"สายตาข้าเปลี่ยนไปมากขนาดนั้นเลยหรือ? ข้าก็แค่พยายามมองให้เห็นความจริง"',
    statChanges: { hunterAwareness: 15, sanity: -4, obsession: 5 },
    responseSpeaker: 'นักล่าปริศนา',
    forceDirectGaze: false,
    responseQuote:
      'เขาก้าวประชิดซี่กรงเหล็ก จ้องลึกเข้าไปในดวงตาคุณไม่วางตา\n\n"...เปลี่ยนไปมากทีเดียว สายตาของหมอไม่เคยนิ่งและว่างเปล่าแบบนี้มาก่อน เจ้ากำลังมองผ่านหน้าข้าไปหาใครกันแน่?"',
  },
  {
    id: 'meta_h_s2_hesitate',
    stage: 2,
    text: '"บางที... ข้าก็เหมือนต้องเงียบฟังบางสิ่งก่อนจะเลือกเอ่ยคำพูดกับเจ้า"',
    statChanges: { hunterAwareness: 16, sanity: -5, obsession: 4 },
    responseSpeaker: 'นักล่าปริศนา',
    forceDirectGaze: false,
    responseQuote:
      'สันกรามของเขาขบแน่น แววตาใต้ปีกหมวกเต็มไปด้วยความระแวดระวังปนสับสน\n\n"...มิน่าล่ะ ช่วงนี้เจ้ามักชะงักค้างก่อนตอบคำถามข้าเสมอ จังหวะการพูดของเจ้าไม่เหมือนคนคนเดิมอีกแล้ว"',
  },
];
