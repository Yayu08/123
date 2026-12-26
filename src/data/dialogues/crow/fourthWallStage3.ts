import type { MetaFourthWallChoice } from '../../../utils/fourthWallEngine';

export function getCrowStage3MetaChoices(
  timeString: string
): MetaFourthWallChoice[] {
  return [
    {
      id: 'fw_c_s3_dont_run',
      stage: 3,
      text: '"อย่าหนีไปไหน"',
      statChanges: { crowAwareness: 18, sanity: -5, crowObsession: 7 },
      responseSpeaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
      forceDirectGaze: true,
      responseQuote:
        'เขาถอดถุงมือข้างหนึ่งออกช้า ๆ\nแล้ววางฝ่ามือลงบนลูกกรง ตรงจุดที่ราวกับกำลังแตะกระจกหน้าจอ\n\n"ตอนนี้ข้าเห็นเจ้าชัดแล้ว"',
    },
    {
      id: 'meta_c_s3_borrow',
      stage: 3,
      text: '"หากข้าไม่ใช่หมออย่างที่เจ้าคิด... ยังคุ้มให้เจ้าสบตาอยู่ไหม"',
      statChanges: { crowAwareness: 22, sanity: -6, crowObsession: 6 },
      responseSpeaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
      forceDirectGaze: true,
      responseQuote: `ปลายดาบชิคาเงะลดลงช้าๆ หน้ากากเหล็กหันตรงออกมา\n\n"${timeString} น. ...มีบางสิ่งยืมร่างหมอคนนี้พูดอยู่จริงๆ สินะ"`,
    },
    {
      id: 'meta_c_s3_look',
      stage: 3,
      text: '"มองให้ลึกพอสิ อีกาโลหิต... แล้วจะเห็นว่าใครกำลังพูด"',
      statChanges: { crowAwareness: 24, sanity: -7, crowIntimacy: 3, crowObsession: 6 },
      responseSpeaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
      forceDirectGaze: true,
      responseQuote: `ผ้าคลุมขนนกหยุดไหวกะทันหัน\n\n"${timeString} น. ...อย่าหลบสายตาไปหลังความมืดนั้น"`,
    },
    {
      id: 'meta_c_s3_confess',
      stage: 3,
      text: '"สิ่งที่คุยกับเจ้าอยู่ตอนนี้... ไม่เคยอยู่ในยาร์นัม"',
      statChanges: { crowAwareness: 22, sanity: -6, crowIntimacy: 4, crowObsession: 6 },
      responseSpeaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
      forceDirectGaze: true,
      responseQuote: `เสียงหัวเราะแผ่วต่ำดังลอดหน้ากากเหล็กเพียงครั้งเดียว\n\n"${timeString} น. ...ต่อให้ยืมร่างนี้มา ข้าก็จะจำเจ้าไว้"`,
    },
  ];
}
