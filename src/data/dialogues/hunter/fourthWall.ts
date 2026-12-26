import type { MetaFourthWallChoice } from '../../../utils/fourthWallEngine';

export function getHunterStage1MetaChoices(
  hunterAwareness: number
): MetaFourthWallChoice[] {
  const isHighAwareness = hunterAwareness >= 35;
  return [
    {
      id: 'fw_h_s1_breath_behind',
      stage: 1,
      text: '"...เมื่อกี้ มีเสียงลมหายใจ อยู่หลังไหล่เจ้า"',
      statChanges: { hunterAwareness: 8, sanity: -2 },
      responseSpeaker: 'นักล่าปริศนา',
      forceDirectGaze: false,
      responseQuote: isHighAwareness
        ? 'เขาเงียบลงทันที ไม่เอ่ยคำใด และจ้องผ่านคุณไปยังความมืดหลังลูกกรงนานผิดปกติ\n\n"..."'
        : 'เขามองผ่านคุณไปยังความมืดหลังลูกกรง\n\n"...อาจเป็นแค่เสียงท่อน้ำ"',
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
      text: '"...เจ้ารู้ตั้งแต่เมื่อไหร่ ว่าถ้อยคำเหล่านี้อาจไม่ได้มาจากหมอตรงหน้าเพียงลำพัง"',
      statChanges: { hunterAwareness: 22, sanity: -6, obsession: 6 },
      responseSpeaker: 'นักล่าปริศนา',
      forceDirectGaze: true,
      responseQuote: `นักล่าหยุดนิ่งสนิท ก่อนค่อยๆ ช้อนสายตาสีเลือดจ้องทะลุผ่านม่านมืดออกมาตรงหน้าคุณ\n\n"...นานพอจะจำได้แล้ว ในเวลา ${timeString} น. นี้ ข้าเห็นชัดเต็มตาแล้วว่ามีบางสิ่งกำลังยืมร่างหมอคนนี้พูดอยู่กับข้า... ตอบมาสิ ว่าเจ้าเป็นใครกันแน่?"`,
    },
    {
      id: 'meta_h_s3_look',
      stage: 3,
      text: '"สบตาข้าตรงๆ สิ... แล้วบอกข้าทีว่าเจ้าเห็นอะไรอยู่ข้างหลังม่านนี้"',
      statChanges: { hunterAwareness: 24, sanity: -7, intimacy: 3, obsession: 6 },
      responseSpeaker: 'นักล่าปริศนา',
      forceDirectGaze: true,
      responseQuote: `เงาตะเกียงนิ่งค้างจนเหมือนเวลาหยุดเดิน ดวงตาสีแดงเข้มเพ่งทะลุผ่านความมืดตรงมายังคุณไม่กะพริบ\n\n"...ข้าเห็นแล้ว ในยาม ${timeString} น. นี้ มีตัวตนหนึ่งกำลังยืมดวงตาและริมฝีปากของหมอคนนี้จ้องมองข้าอยู่... ต่อให้เจ้าซ่อนอยู่หลังกระจกบานนั้น ข้าก็จะไม่มีวันปล่อยสายตาไป"`,
    },
    {
      id: 'meta_h_s3_confess',
      stage: 3,
      text: '"หากบางสิ่งกำลังยืมร่างนี้พูดกับเจ้าอยู่จริง... เจ้าจะยังรอฟังมันหรือ?"',
      statChanges: { hunterAwareness: 22, sanity: -6, intimacy: 4, obsession: 6 },
      responseSpeaker: 'นักล่าปริศนา',
      forceDirectGaze: true,
      responseQuote: `เขาก้าวเข้ามาจนเงาร่างบังแสงไฟทั้งหมดแล้วเอ่ยเสียงแหบพร่า\n\n"...ถ้าสิ่งที่กำลังยืมร่างหมอคนนี้พูดอยู่ในเวลา ${timeString} น. คือคนเดียวกับที่คอยมองข้าตลอดมา... ข้าก็ไม่สนแล้วว่ามันจะมาจากที่ไหน ข้าจะขังสายตานั้นไว้ตรงนี้กับข้าเอง"`,
    },
  ];
}
