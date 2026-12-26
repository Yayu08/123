import { GameStats, MonsterId } from '../types/game';

export const HYPOGEAN_GAOL_COPY = {
  initialDelta: { hp: -16, sanity: -10, insight: 4 } as Partial<GameStats>,
  toastCapture: "ถูก Snatcher ลักพาตัวมายังคุกใต้ดิน Yahar'gul (Hypogean Gaol)!",
  introSpeaker: 'ผู้บรรยาย · Hypogean Gaol',
  introText:
    "ความมืดและเสียงกระดิ่งสวดมนต์อันวิปลาสปลุกให้คุณสะดุ้งตื่นขึ้น... กลิ่นอับชื้นและคาวเลือดแห้งกรังคละคลุ้งไปทั่วห้องขังต่างถิ่นอันน่าสยดสยอง คุณถูก Snatcher ฟาดสลบและ **ยัดใส่ถุงกระสอบเปื้อนเลือด** แบกมาขังไว้ที่ **คุกใต้ดิน Yahar'gul (Hypogean Gaol)**!\n\nเสียงฝีเท้าหนักๆ ของมันยังคงเดินวนเวียนอยู่หน้าลูกกรงเหล็ก... (HP -16, สติ -10, Insight +4)",
  introEventTag: "⛓️ ถูกขังในคุกใต้ดิน Yahar'gul (Hypogean Gaol)",
  waitChoiceText: '🩸 ตั้งสติและปล่อยให้กลิ่นเลือดนำทางผู้ที่จะตามมาช่วย...',
  waitMethodText:
    'คุณกดบาดแผลให้เลือดซึมลงบนพื้นหินอย่างเงียบงัน รอคอยใครบางคนที่จะตามรอยกลิ่นโลหิตนี้มาพบ...',
  callChoiceText: '📣 ส่งสัญญาณเรียกหาความช่วยเหลือสุดกำลัง',
  callMethodText:
    'คุณตะโกนและเคาะลูกกรงเหล็กเสียงก้องไปทั่วคุกมืดจนดึงดูดทั้ง Snatcher และเงาร่างของผู้ช่วยชีวิตที่บุกมาถึงพอดี!',
  rescueCrowDelta: {
    crowAffinity: 10,
    crowObsession: 12,
    crowIntimacy: 6,
    sanity: 8,
    bloodEchoes: 90,
  } as Partial<GameStats>,
  rescueHunterDelta: {
    intimacy: 10,
    obsession: 12,
    guardedness: -6,
    sanity: 8,
    bloodEchoes: 90,
  } as Partial<GameStats>,
  getRescueText: (crowRescue: boolean, methodText: string) =>
    `${methodText}\n\n💥 เคร้ง!! ประตูเหล็กกรงขังของคุกใต้ดิน Hypogean Gaol ถูกฟันพังทลายลงในพริบตา! ${
      crowRescue
        ? 'อีกาโลหิตแห่งเคนเฮิร์สต์ตามกลิ่นคาวเลือดของคุณข้ามเขตเมืองมาจนถึงที่นี่ เขาตวัดคมดาบ Chikage อาบโลหิตผ่าร่าง Snatcher จนทรุดเข่าจมกองเลือดก่อนจะก้าวเข้ามาปลดพันธนาการให้คุณด้วยดวงตาเย็นเยียบแต่แฝงความหวงแหน\n\n"...บังอาจมาแตะต้องของๆ ข้า... เจ้าเองก็เหมือนกัน หมอน้อย กล้าปล่อยให้ตัวเองถูกยัดใส่ถุงสกปรกนั่นมาขังที่นี่ได้อย่างไร?"'
        : 'Male Hunter ที่คลั่งไคล้ตามรอยเลือดของคุณพุ่งกระแทกประตูคุกเข้ามาพร้อมซอว์คลีฟเวอร์อาบเลือด! เขาฟันกระหน่ำใส่ Snatcher จนร่างผอมสูงทรุดเข่าพ่ายแพ้แทบเท้า แล้วรีบคว้าร่างของคุณมากอดแนบอกด้วยแรงหวงแหนอันสั่นสะท้าน\n\n"...ไอ้ตัวลักพาตัวสกปรก...! บอกแล้วใช่ไหมว่าข้างนอกมันอันตรายแค่ไหน! ต่อจากนี้ไปข้าจะไม่ยอมให้เจ้าคลาดสายตาอีกแม้แต่วินาทีเดียว!"'
    }`,
  escapeCrowChoice: '🦅 ยอมให้อีกาโลหิตพาตัวออกจากคุกใต้ดิน (+90 Echoes)',
  escapeHunterChoice: '🔒 ยอมให้ Male Hunter พากลับห้องขังใต้ดิน (+90 Echoes)',
  rescueEventTag: "🩸 ช่วยเหลือกลางคุกใต้ดิน Yahar'gul (Hypogean Gaol)",
  escapeSuccessToast: "รอดชีวิตออกจากคุกใต้ดิน Yahar'gul ได้สำเร็จ!",
} as const;

export const MONSTER_ENCOUNTER_COPY = {
  fleeSuccessText: (nameTh: string) =>
    `คุณกลิ้งหลบการโจมตีอันดุร้ายของ ${nameTh} ได้อย่างฉิวเฉียดจนมันเสียหลักล้มทรุดลงกลางตรอก! คุณรีบอาศัยจังหวะชุลมุนถอยหลุดเข้าสู่เงามืดได้อย่างปลอดภัย (+45 Blood Echoes)`,
  fleeFailText: (nameTh: string, dmg: number) =>
    `ช้าเกินไป! คุณถูก ${nameTh} ฟาดกรงเล็บเข้าอย่างจังก่อนจะดิ้นหลุดหนีออกมาได้พร้อมบาดแผลฉกรรจ์! (HP -${dmg}, สติ -8)`,
  scourgeHideSuccessText:
    'คุณกลั้นหายใจหลบหลังซากรถม้าหินจนเสียงสูดดมของ Scourge Beast ค่อยๆ ห่างออกไปในความมืด... รอดพ้นจากกรงเล็บมรณะมาได้อย่างหวุดหวิด (สติ -4)',
  scourgeHunterEscortLead:
    'Male Hunter ก้าวเข้ามาขวางหน้าคุณทันควันแล้วกางซอว์คลีฟเวอร์ฟันกระหน่ำใส่ Scourge Beast จนร่างมหึมาทรุดเข่าลง!',
  scourgeHunterWhistleLead:
    'เสียงนกหวีดเงินแหลมคมก้องทะลุสายหมอก! เพียงชั่วอึดใจ Male Hunter ก็พุ่งทะยานลงมาจากหลังคาหินแล้วจ้วงซอว์คลีฟเวอร์สังหาร Scourge Beast จนทรุดเข่าสิ้นฤทธิ์!\n\n"...เป่าเรียกได้ทันเวลาดีนี่ เจ้าหมอ... บอกแล้วว่าอย่าเดินเพ่นพ่านตอนดึกคนเดียว"',
  scourgeCrowLead:
    'เสียงสะบัดผ้าคลุมขนนกอีกาดังแว่วจากความมืด! Bloody Crow พุ่งตัดสายหมอกด้วยคมดาบ Chikage สีเลือดผ่าขวางลำตัว Scourge Beast จนมันทรุดเข่าพ่ายแพ้แทบเท้า!\n\n"...หึ อสูรชั้นต่ำบังอาจขวางทางเจ้าอีกแล้วหรือ..."',
  pebbleSuccessText: (nameTh: string) =>
    `คุณหยิบก้อนกรวดริมถนนขว้างกระทบโคมไฟอีกฟากหนึ่ง! ${nameTh} สะดุ้งหันขวับและเสียหลักทรุดลงค้นหากลางสายหมอก คุณรีบย่องถอยออกมาอย่างปลอดภัยพร้อมเก็บถุง Blood Echoes ที่ตกอยู่ใกล้ๆ (+40 Blood Echoes, สติ +2)`,
  genericHideSuccessText: (nameTh: string) =>
    `คุณเบียดตัวเข้ากับมุมเงาของซุ้มหินจนแทบไม่หายใจ... ${nameTh} เดินโซเซเฉียดผ่านไปเพียงไม่กี่คืบก่อนจะหายลับไปในสายหมอก (สติ -3)`,
  getGenericRescueLead: (prefersCrow: boolean, nameTh: string) =>
    prefersCrow
      ? `Bloody Crow ปรากฏกายกลางหมอกพร้อมคมดาบ Chikage สะบั้นร่าง ${nameTh} จนทรุดเข่าพ่ายแพ้!`
      : `Male Hunter พุ่งเข้ามาพร้อมซอว์คลีฟเวอร์ฟันกระหน่ำใส่ ${nameTh} จนทรุดเข่าหมดสภาพ!`,
  getFailDamage: (monsterId: MonsterId) => (monsterId === 'scourge_beast' ? 24 : 16),
} as const;
