import { GameStats } from '../types/game';

export interface LoreNoteEntry {
  id: string;
  title: string;
  shortTag: string;
  firstReadText: string;
  repeatReadText: string;
  firstReadInsight: number;
  minDay: number;
}

export const CELL_LORE_NOTES: LoreNoteEntry[] = [
  {
    id: 'NOTE_CHURCH_01',
    title: 'บันทึกศาสนจักร: ตัวอย่างหมายเลข...',
    shortTag: '📜 NOTE_CHURCH_01 · เอกสารปิดผนึก',
    firstReadText:
      'แผ่นกระดาษสีเทาซีดเปื้อนคราบความชื้น ตัวอักษรคมแข็งเขียนด้วยหมึกดำสนิท:\n\n"ตัวอย่างหมายเลข... เลือดต้านอาการคลั่งได้ผิดปกติ\nห้ามส่งต่อให้ School of Mensis โดยเด็ดขาด\nหากพวกเขาได้รู้ ตัวอย่างจะไม่เหลือสภาพให้ศึกษา"',
    repeatReadText:
      'ห้ามส่งต่อตัวอย่างนี้ให้ School of Mensis โดยเด็ดขาด หากพวกนั้นรู้ ตัวอย่างจะไม่เหลือสภาพให้ศึกษา',
    firstReadInsight: 1,
    minDay: 1,
  },
  {
    id: 'NOTE_CHOIR_01',
    title: 'บันทึกของ The Choir: ดวงตาภายใน',
    shortTag: '📜 NOTE_CHOIR_01 · บันทึกคณะประสานเสียง',
    firstReadText:
      'กระดาษเนื้อหนาประทับตราครึ่งดวงจันทร์สีซีด:\n\n"ดวงตาภายในต้องการเวลา\nแต่เลือดของผู้นี้ทำให้เวลาถูกย่นลง\nจงเก็บรักษาไว้ให้ดี อย่าให้ Byrgenwerth แย่งไปก่อน"',
    repeatReadText:
      'เลือดนี้ทำให้ดวงตาภายในใช้เวลาน้อยลง จงเก็บรักษาไว้ให้ดี อย่าให้ Byrgenwerth แย่งไปก่อน',
    firstReadInsight: 2,
    minDay: 1,
  },
  {
    id: 'NOTE_WILLEM_01',
    title: 'เศษบันทึกคำสอนของวิลเลม',
    shortTag: '📜 NOTE_WILLEM_01 · รอยหมึกเก่าแก่',
    firstReadText:
      'เศษกระดาษขาดขอบถูกเขียนซ้ำด้วยลายมือเย็นเยียบ:\n\n"วิลเลมเคยกล่าวไว้ว่า...\n\'เราต้องการดวงตา ไม่ใช่ความบ้า\'\nตัวอย่างนี้ดูจะให้ทั้งสองอย่างในเวลาเดียวกัน\nจงสังเกตต่อไป อย่าเพิ่งตัดสิน"',
    repeatReadText:
      'วิลเลมกล่าวไว้ว่า "เราต้องการดวงตา ไม่ใช่ความบ้า" แต่ตัวอย่างนี้ดูจะให้ทั้งสองอย่างพร้อมกัน',
    firstReadInsight: 1,
    minDay: 2,
  },
  {
    id: 'NOTE_MENSIS_FEAR_01',
    title: 'คำเตือนเรื่อง School of Mensis',
    shortTag: '📜 NOTE_MENSIS_FEAR_01 · กระดาษยับ',
    firstReadText:
      'ลายมือหวัดสั้นราวกับผู้เขียนรีบวางปากกาแล้วหนีไป:\n\n"ถ้า Mensis รู้เรื่องเลือดนี้\nพวกเขาจะไม่ขอ\nพวกเขาจะเอา\nและจะไม่เหลืออะไรให้ใครศึกษาอีก"',
    repeatReadText:
      'ถ้า Mensis รู้เรื่องเลือดนี้ พวกเขาจะไม่ขอ แต่จะเอาไปทั้งหมด',
    firstReadInsight: 1,
    minDay: 2,
  },
  {
    id: 'NOTE_YURIE_01',
    title: 'รายงานลับ: นักวิชาการคนสุดท้ายแห่ง Byrgenwerth',
    shortTag: '📜 NOTE_YURIE_01 · ข่าวกรองจากหอคอย',
    firstReadText:
      'แผ่นกระดาษบางซ่อนกลิ่นฝนเย็นเฉียบ:\n\n"นักวิชาการคนสุดท้ายแห่ง Byrgenwerth ยังมีสติอยู่\nนางสนใจตัวอย่างที่ทน Insight ได้สูง\nหากนางมาถึงที่นี่... การแย่งชิงจะเริ่มขึ้น"',
    repeatReadText:
      'นักวิชาการคนสุดท้ายแห่ง Byrgenwerth สนใจตัวอย่างที่ทน Insight สูง หากนางมาถึง การแย่งชิงจะเริ่มขึ้น',
    firstReadInsight: 2,
    minDay: 3,
  },
  {
    id: 'NOTE_WILLEM_02',
    title: 'จดหมายเหตุ Byrgenwerth: ต้นกำเนิดความคิด',
    shortTag: '📜 NOTE_WILLEM_02 · ตำราเก่าแก่',
    firstReadText:
      'หน้ากระดาษสีงาช้างถูกฉีกออกจากสมุดบันทึกเล่มหนา:\n\n"ท่ามกลางผู้แสวงหาทั้งหมด Master Willem อาจเป็นคนเดียวที่ยังมีสติครบถ้วนที่สุด\nเขาย้ำซ้ำแล้วซ้ำเล่าว่าเราควรแสวงหาดวงตาโดยไม่ปล่อยให้ความบ้ากลืนกินตัวตน\nแต่ในยาร์นัมยุคนี้... ไม่มีใครยอมเดินช้าๆ ตามคำสอนนั้นอีกแล้ว"',
    repeatReadText:
      'Master Willem แห่ง Byrgenwerth เป็นต้นกำเนิดความคิดที่ยังมีสติกว่าทุกฝ่าย — เขาต้องการดวงตาโดยไม่ต้องการความบ้า',
    firstReadInsight: 2,
    minDay: 3,
  },
  {
    id: 'NOTE_YURIE_02',
    title: 'บันทึกสังเกตการณ์: Yurie the Last Scholar',
    shortTag: '📜 NOTE_YURIE_02 · ร่องรอยแห่ง Byrgenwerth',
    firstReadText:
      'กระดาษจดย่อมีกลิ่นหมึกเก่าและฝนฤดูหนาว:\n\n"Yurie the Last Scholar ยังคงเฝ้าประตูเก่าและไม่ยอมให้เลือดแห่งความวิปลาสกลืนสมอง\nสิ่งที่นางตามหาไม่ใช่ปริมาณเลือดหรือความเจ็บปวด แต่นางสนใจผู้ที่สามารถแบกรับ Insight สูงได้โดยยังคงสติไว้ได้ครบ\nหากนางรู้ถึงการมีอยู่ของคุณ... นางจะเดินทางมาแน่นอน"',
    repeatReadText:
      'Yurie นักวิชาการคนสุดท้ายที่ยังมีสติแห่ง Byrgenwerth สนใจผู้ที่ทน Insight สูงโดยไม่แตกสลาย',
    firstReadInsight: 2,
    minDay: 4,
  },
  {
    id: 'NOTE_MENSIS_CONSUME_01',
    title: 'คำให้การขาดช่วง: ความต่างระหว่าง Choir และ Mensis',
    shortTag: '📜 NOTE_MENSIS_CONSUME_01 · เอกสารต้องห้าม',
    firstReadText:
      'กระดาษถูกขีดฆ่าหลายแห่งจนแทบอ่านไม่ออก มีเพียงประโยคท้ายที่ยังคงชัดเจน:\n\n"Choir ที่ Upper Cathedral Ward ยังรู้จักรักษารูปทรงและบันทึกค่าชีพจร\nแต่ School of Mensis ในฝันร้ายและ Lecture Building นั้นต่างออกไปโดยสิ้นเชิง\nพวกเขาจะไม่ปล่อยให้คุณมีเวลาพักหายใจ พวกเขาจะใช้จนไม่เหลืออะไรเลย"',
    repeatReadText:
      'Choir ยังรักษารูปทรงตัวอย่างไว้ แต่ School of Mensis น่ากลัวกว่ามาก — พวกเขาจะใช้จนไม่เหลืออะไรเลย',
    firstReadInsight: 3,
    minDay: 4,
  },
];

export interface LoreSecretLetterDef {
  id: string;
  sender: 'church';
  title: string;
  subtitle: string;
  deliveryNote: string;
  body: string;
  signature: string;
  unlockHint: string;
  isUnlocked: (stats: GameStats) => boolean;
}

export const LORE_SECRET_LETTERS: LoreSecretLetterDef[] = [
  {
    id: 'LETTER_CHOIR_DEMAND',
    sender: 'church',
    title: 'หนังสือทวงรายงานตัวอย่าง (The Choir)',
    subtitle: 'ซองกระดาษขาวหม่น ประทับตราขี้ผึ้งสีเงินเย็น',
    deliveryNote: 'สอดผ่านช่องเหล็กใต้ประตูห้องขังโดยไร้เสียงฝีเท้า',
    body:
      'ถึงผู้ดูแลห้องขังใต้ดินหมายเลขสี่\n\nขอให้จัดส่งรายงานประจำรอบโดยทันทีตามข้อกำหนดของคณะประสานเสียง:\n1. อาการทางสติและระดับความทนทานต่อ Insight ของตัวอย่างในปัจจุบัน\n2. ปริมาณโลหิตที่กรีดเก็บและบรรจุลงขวดปลอดเชื้อได้ทั้งหมดจนถึงคืนนี้\n3. บันทึกความผิดปกติใดๆ ระหว่างการถ่ายเลือดโดยตรงแก่ผู้เฝ้ายาม\n\nโปรดรักษาตัวอย่างให้อยู่ในสภาพสมบูรณ์ พร้อมส่งมอบหากมีคำสั่งเคลื่อนย้าย ความล่าช้าไม่เป็นที่ยอมรับ',
    signature: '— สำนักหอวิจัยชั้นสูง · The Choir',
    unlockHint: 'ปลดล็อกเมื่อถึงวันที่ 4 หรือทำพิธีถ่ายเลือด ≥ 2 ครั้ง / เก็บขวดเลือด ≥ 1 ขวด',
    isUnlocked: (s) =>
      s.day >= 4 || s.bloodRitualCount >= 2 || (s.inventory.doctorBloodVial || 0) >= 1,
  },
  {
    id: 'LETTER_WARNING_MENSIS',
    sender: 'church',
    title: 'คำเตือนไร้ชื่อจากภายในโบสถ์',
    subtitle: 'เศษกระดาษเปื้อนเขม่าธูป พับซ่อนในช่องลม',
    deliveryNote: 'ทิ้งไว้ใต้ธรณีประตูเหล็กก่อนรุ่งสาง',
    body:
      'อย่าเผาเอกสารฉบับนี้ต่อหน้ายามกะกลางคืน\n\nมีผู้ส่งสาส์นจาก School of Mensis เริ่มเดินไต่สวนเรื่องตัวอย่างใต้ดินแล้ว พวกเขากำลังไล่ตรวจรายชื่อผู้ถูกกักกันและจำนวนขวดเลือดที่ออกจากชั้นนี้\n\nหากมีใครอ้างคำสั่งเคลื่อนย้ายโดยไม่มีตราประทับของหอวิจัยชั้นสูง จงปิดปากเงียบไว้และซ่อนเลือดที่เก็บได้ให้พ้นสายตา — ในเมืองนี้ ไม่มีใครถูกพาตัวไปเพราะความเมตตา',
    signature: '— ไม่ประสงค์ออกนาม (ภายในโบสถ์)',
    unlockHint: 'ปลดล็อกเมื่อถึงวันที่ 5 หรือค่า Insight ≥ 25 หรือความระแวงของศาสนจักร ≥ 20',
    isUnlocked: (s) =>
      s.day >= 5 || (s.insight ?? 0) >= 25 || (s.churchSuspicion ?? 0) >= 20,
  },
  {
    id: 'LETTER_BYRGENWERTH_YURIE',
    sender: 'church',
    title: 'โทรเลขแจ้งเตือน: เงาจาก Byrgenwerth',
    subtitle: 'แผ่นกระดาษพับมุมเปื้อนคราบฝน ประทับตราเก่าซีด',
    deliveryNote: 'แทรกอยู่ระหว่างกองบันทึกประจำวันข้างประตู',
    body:
      'ด่วน — เฉพาะเจ้าหน้าที่ Upper Cathedral Ward\n\nมีรายงานว่า Yurie the Last Scholar แห่ง Byrgenwerth กำลังสืบข่าวการเคลื่อนย้ายตัวอย่างทน Insight จาก Research Hall นางอาจเดินทางเข้าใกล้เขตนี้ภายในไม่กี่คืน\n\nข้อสำคัญที่สุด: ห้ามให้ข่าวนี้รั่วไปถึง Lecture Building หรือ School of Mensis โดยเด็ดขาด หากฝ่ายนั้นล่วงรู้ ตัวอย่างจะถูกช่วงชิงและใช้จนไม่เหลือสภาพให้ใครศึกษาอีกต่อไป',
    signature: '— เจ้าหน้าที่เวรยามหอสูง (ไม่ระบุชื่อ)',
    unlockHint: 'ปลดล็อกเมื่อถึงวันที่ 6 หรือได้ยินข่าวลือเรื่อง Yurie / Mensis นอกประตู',
    isUnlocked: (s) =>
      s.day >= 6 ||
      Boolean(s.storyFlags?.heard_yurie_rumor) ||
      Boolean(s.storyFlags?.heard_mensis_warning),
  },
];
