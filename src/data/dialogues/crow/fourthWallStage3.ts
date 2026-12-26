import type { MetaFourthWallChoice } from '../../../utils/fourthWallEngine';

export function getCrowStage3MetaChoices(
  timeString: string
): MetaFourthWallChoice[] {
  const crowS3Pool: MetaFourthWallChoice[] = [
    {
      id: 'fw_c_s3_dont_run',
      stage: 3,
      text: '"อย่าหนีไปไหน"',
      statChanges: { crowAwareness: 18, sanity: -5, crowObsession: 7 },
      responseSpeaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
      forceDirectGaze: true,
      responseQuote:
        'เขาถอดถุงมือข้างหนึ่งออกช้า ๆ\nแล้ววางฝ่ามือลงบนลูกกรง\nตรงจุดที่ราวกับกำลังแตะกระจกหน้าจอ\n\n"ตอนนี้ข้าเห็นเจ้าชัดแล้ว"',
    },
    {
      id: 'meta_c_s3_borrow',
      stage: 3,
      text: '"หากข้าไม่ใช่คนที่เจ้าคิด... แล้วยังจะมีค่าพอให้เจ้าสบตาอยู่ไหม?"',
      statChanges: { crowAwareness: 22, sanity: -6, crowObsession: 6 },
      responseSpeaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
      forceDirectGaze: true,
      responseQuote: `หน้ากากเหล็กหันตรงทะลุความมืดออกมา\n\n"...ในเวลา ${timeString} น. นี้\nข้าเห็นเจ้าชัดแล้ว"`,
    },
    {
      id: 'meta_c_s3_look',
      stage: 3,
      text: '"จ้องเข้ามาให้ลึกพอสิ"',
      statChanges: { crowAwareness: 24, sanity: -7, crowIntimacy: 3, crowObsession: 6 },
      responseSpeaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
      forceDirectGaze: true,
      responseQuote: `ผ้าคลุมขนนกหยุดพลิ้วไหว\nดวงตาสีชาดหลังหน้ากากเพ่งตรงออกมา\n\n"...ในยาม ${timeString} น.\nอย่าหลบสายตา"`,
    },
    {
      id: 'meta_c_s3_confess',
      stage: 3,
      text: '"ใช่... ข้าไม่ได้อยู่ในยาร์นัม"',
      statChanges: { crowAwareness: 22, sanity: -6, crowIntimacy: 4, crowObsession: 6 },
      responseSpeaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
      forceDirectGaze: true,
      responseQuote: `เขาโน้มตัวเข้ามาใกล้จนแทบไร้ระยะห่าง\n\n"ในเวลา ${timeString} น. นี้...\nเลือดของเคนเฮิร์สต์จะจดจำเจ้าไว้"`,
    },
  ];
  return crowS3Pool;
}
