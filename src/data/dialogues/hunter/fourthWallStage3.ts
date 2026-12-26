import type { MetaFourthWallChoice } from '../../../utils/fourthWallEngine';

export function getHunterStage3MetaChoices(
  timeString: string
): MetaFourthWallChoice[] {
  return [
    {
      id: 'fw_h_s3_dont_close_eyes',
      stage: 3,
      text: '"อย่าหลับตา"',
      statChanges: { hunterAwareness: 18, sanity: -6, obsession: 6 },
      responseSpeaker: 'นักล่าปริศนา',
      forceDirectGaze: true,
      responseQuote:
        'ดวงตาสีเลือดมองตรงออกมาจากจอ\nไม่ใช่ไปที่ร่างของคุณในเกม\nแต่ไปที่คุณ\n\n"..."',
    },
    {
      id: 'meta_h_s3_borrow',
      stage: 3,
      text: '"...เจ้ารู้ตั้งแต่เมื่อไหร่ ว่าถ้อยคำนี้ไม่ได้มาจากหมอคนเดียว"',
      statChanges: { hunterAwareness: 22, sanity: -6, obsession: 6 },
      responseSpeaker: 'นักล่าปริศนา',
      forceDirectGaze: true,
      responseQuote: `เขาไม่ขยับ มีเพียงดวงตาสีเลือดที่เลื่อนตรงออกมา\n\n"${timeString} น. ...ใครกันที่ยืมปากหมอคนนี้พูดอยู่"`,
    },
    {
      id: 'meta_h_s3_look',
      stage: 3,
      text: '"สบตาข้าสิ... แล้วบอกมาว่าเห็นอะไรหลังม่านนี้"',
      statChanges: { hunterAwareness: 24, sanity: -7, intimacy: 3, obsession: 6 },
      responseSpeaker: 'นักล่าปริศนา',
      forceDirectGaze: true,
      responseQuote: `เปลวตะเกียงนิ่งค้าง เขาจ้องกลับมาไม่กะพริบ\n\n"${timeString} น. ...สายตานั้นไม่ใช่ของหมอ"`,
    },
    {
      id: 'meta_h_s3_confess',
      stage: 3,
      text: '"ถ้าบางสิ่งกำลังยืมร่างนี้คุยกับเจ้าจริง... เจ้าจะยังรอฟังไหม"',
      statChanges: { hunterAwareness: 22, sanity: -6, intimacy: 4, obsession: 6 },
      responseSpeaker: 'นักล่าปริศนา',
      forceDirectGaze: true,
      responseQuote: `เงาร่างเขาก้าวบังแสงไฟจนหมด\n\n"${timeString} น. ...ข้าไม่สนว่าเจ้ามาจากไหน แต่อย่าละสายตาไป"`,
    },
  ];
}
