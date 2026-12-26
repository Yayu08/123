import type { MetaFourthWallChoice } from '../../../utils/fourthWallEngine';

export const CROW_META_FOURTH_WALL_STAGE_1: MetaFourthWallChoice[] = [
  {
    id: 'fw_c_s1_heavy_mask',
    stage: 1,
    text: '"คืนนี้หน้ากากของข้ารู้สึกหนักกว่าปกติ"',
    statChanges: { crowAwareness: 7, sanity: -2 },
    responseSpeaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
    forceDirectGaze: false,
    responseQuote:
      'เขาเอียงศีรษะเล็กน้อย แต่ไม่ได้หันมามองคุณตรง ๆ\n\n"ราวกับมีสายตาเพิ่มอีกคู่ที่ข้ามองไม่เห็น"',
  },
  {
    id: 'meta_c_s1_dejavu',
    stage: 1,
    text: '"กลิ่นสนิมเหล็กบนถุงมือเจ้า... ทำไมข้ารู้สึกเหมือนเคยจำมันได้จากความฝันอันไกลโพ้น"',
    statChanges: { crowAwareness: 8, sanity: -2, crowIntimacy: 1 },
    responseSpeaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
    forceDirectGaze: false,
    responseQuote:
      'ปลายนิ้วในถุงมือเหล็กแตะด้ามดาบชิคาเงะเบาๆ เขาหัวเราะแผ่วในลำคอ\n\n"...ช่างเป็นความรู้สึกที่แปลกดีนะหมอน้อย แต่เลือดของผู้คนที่ล่วงลับมักทิ้งเงาไว้ในฝันของผู้มีสายตาคมกริบเสมอ"',
  },
  {
    id: 'meta_c_s1_omen',
    stage: 1,
    text: '"คืนนี้เงียบแปลกเกินไป... ข้ามีลางสังหรณ์ว่ามีบางสิ่งกำลังคืบคลานเข้ามาใกล้"',
    statChanges: { crowAwareness: 9, sanity: -3, crowObsession: 2 },
    responseSpeaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
    forceDirectGaze: false,
    responseQuote:
      'ชายผ้าคลุมขนนกไหวแผ่วกลางลมหนาว เขายกสายตาขึ้นมองยอดหอคอยอันมืดมิด\n\n"...จมูกและสัญชาตญาณของเจ้าไวใช้ได้ ระวังตัวไว้ก็แล้วกัน ราตรีนี้ไม่เคยปราณีผู้ที่ใจลอย"',
  },
  {
    id: 'meta_c_s1_echo',
    stage: 1,
    text: '"แสงจันทร์ที่ตกกระทบบนหน้ากากเจ้าตอนนี้... ข้าเหมือนเคยเห็นภาพนี้ซ้อนขึ้นมาในหัว"',
    statChanges: { crowAwareness: 10, sanity: -3, crowObsession: 2 },
    responseSpeaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
    forceDirectGaze: false,
    responseQuote:
      'เขาเอียงศีรษะมองคุณอย่างพินิจพิเคราะห์\n\n"...ภาพหลอนจากกลิ่นคาวเลือดหรือ? คงพักผ่อนน้อยเกินไปสินะ อย่าปล่อยให้สติสั่นไหวง่ายนักต่อหน้าอัศวินแห่งเคนเฮิร์สต์"',
  },
];
