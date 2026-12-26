import type { MetaFourthWallChoice } from '../../../utils/fourthWallEngine';

export function getHunterStage1MetaChoices(
  _hunterAwareness?: number
): MetaFourthWallChoice[] {
  return [
    {
      id: 'fw_h_s1_breath_behind',
      stage: 1,
      text: '"...เมื่อกี้ มีเสียงลมหายใจ อยู่หลังไหล่เจ้า"',
      statChanges: { hunterAwareness: 8, sanity: -2 },
      responseSpeaker: 'นักล่าปริศนา',
      forceDirectGaze: false,
      responseQuote:
        'เขามองผ่านคุณไปยังความมืดหลังลูกกรงนานผิดปกติ\n\n"...อาจเป็นแค่เสียงท่อน้ำ"',
    },
    {
      id: 'meta_h_s1_dejavu',
      stage: 1,
      text: '"แปลกจัง... ข้ารู้สึกเหมือนเคยเห็นเงาตะเกียงทาบบนหน้าเจ้าแบบนี้มาก่อนแล้ว"',
      statChanges: { hunterAwareness: 8, sanity: -2, intimacy: 1 },
      responseSpeaker: 'นักล่าปริศนา',
      forceDirectGaze: false,
      responseQuote:
        'มือที่พันผ้าพันแผลของเขาชะงักไปครู่หนึ่ง ก่อนเขากระชับเสื้อคลุมแล้วมองซี่กรงอย่างครุ่นคิด\n\n"...คงเป็นเพราะเลือดเสียและความเหนื่อยล้าทำให้ตาฝาดกระมัง แต่แปลกดี... แม้แต่ข้าเองก็รู้สึกคุ้นกับความเงียบแบบนี้แปลกๆ"',
    },
    {
      id: 'meta_h_s1_omen',
      stage: 1,
      text: '"ลางสังหรณ์ของข้าบอกว่าคืนนี้มีบางอย่างผิดปกติ... เหมือนความเงียบกำลังซ่อนอะไรไว้"',
      statChanges: { hunterAwareness: 9, sanity: -3, obsession: 2 },
      responseSpeaker: 'นักล่าปริศนา',
      forceDirectGaze: false,
      responseQuote:
        'เขาเงี่ยหูฟังเสียงหยดน้ำในทางเดินหินอันมืดมิด แล้วขมวดคิ้วแน่น\n\n"...ข้าเองก็ได้กลิ่นคาวแปลกๆ ในอากาศเหมือนกัน ถ้าเจ้ามีลางสังหรณ์อะไรก็อย่าเพิ่งอยู่ห่างจากตะเกียงนักล่ะ"',
    },
    {
      id: 'meta_h_s1_dream',
      stage: 1,
      text: '"ข้าเหมือนเพิ่งตื่นจากฝันร้ายที่ยังจำภาพไม่ได้... แต่หัวใจกลับเต้นแรงอย่างไม่มีเหตุผล"',
      statChanges: { hunterAwareness: 8, sanity: -2, intimacy: 2 },
      responseSpeaker: 'นักล่าปริศนา',
      forceDirectGaze: false,
      responseQuote:
        'แววตาเย็นชาใต้ปีกหมวกอ่อนลงเล็กน้อย เขาเอ่ยเสียงต่ำ\n\n"...นักล่าอย่างข้าก็เจอฝันแบบนั้นทุกคืนเหมือนกัน ยาร์นัมไม่เคยปล่อยให้ใครหลับได้สนิทหรอก พักหายใจสักครู่เถอะ"',
    },
    {
      id: 'meta_h_s1_echo',
      stage: 1,
      text: '"เมื่อครู่... เจ้าพูดประโยคนี้เป็นครั้งแรกจริงๆ หรือ? ทำไมหูข้าถึงคุ้นเหลือเกิน"',
      statChanges: { hunterAwareness: 10, sanity: -3, obsession: 2 },
      responseSpeaker: 'นักล่าปริศนา',
      forceDirectGaze: false,
      responseQuote:
        'เขาชะงักนิ่ง จ้องมองใบหน้าคุณอย่างประหลาดใจปนระแวง\n\n"...ข้าเพิ่งเอ่ยออกไปเมื่อครู่เองนะ เจ้าเริ่มอดนอนมากเกินไปแล้วหรือเปล่า หมอ?"',
    },
  ];
}
