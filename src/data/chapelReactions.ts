import { GameStats } from '../types/game';
export {
  INSIGHT_WHISPER_THRESHOLDS,
  INSIGHT_WHISPER_TEXTS,
  LOCATION_LABELS,
  getHomeBase,
  isHomeBaseLoc,
  hasWoundCareSupply,
  computeStatBadges,
  FUGITIVE_CHAPEL_RAID_COPY,
  ADELLA_AMBUSH_QTE_CONFIG,
  ADELLA_AMBUSH_OUTCOMES,
} from './chapelEvents';
export type { InsightWhisperTier } from './chapelEvents';

export interface DwellerGiftCandidate {
  key: keyof GameStats['inventory'];
  label: string;
  trustGain: number;
  sanityGain: number;
  dwellerLine: string;
}

export const DWELLER_GIFT_CANDIDATES: DwellerGiftCandidate[] = [
  {
    key: 'bread',
    label: 'ขนมปังแห้ง',
    trustGain: 1,
    sanityGain: 1,
    dwellerLine: '"อ๊ะ... ขนมปัง... ให้เราจริงๆ เหรอ...? มันอุ่นจังเลย ขอบคุณนะ..."',
  },
  {
    key: 'herb',
    label: 'สมุนไพรสด',
    trustGain: 1,
    sanityGain: 1,
    dwellerLine: '"สมุนไพรหอมจังเลย... ข้าจะเอาไปต้มแบ่งให้คนที่หนีมาหลบในโบสถ์นะ..."',
  },
  {
    key: 'warmHerbTea',
    label: 'ชาสมุนไพรอุ่นๆ',
    trustGain: 2,
    sanityGain: 2,
    dwellerLine: '"โอะ... กลิ่นชานี่ทำให้ลืมความหนาวข้างนอกไปเลย... เจ้าใจดีกับเรามากเกินไปแล้ว..."',
  },
  {
    key: 'bloodVial',
    label: 'ขวดเลือดศักดิ์สิทธิ์',
    trustGain: 2,
    sanityGain: 2,
    dwellerLine: '"ขวดเลือดของล้ำค่าขนาดนี้... ให้ข้าไว้ช่วยคนบาดเจ็บเหรอ ข้าจะดูแลอย่างดีที่สุดเลย!"',
  },
  {
    key: 'basicBandage',
    label: 'ผ้าพันแผลพื้นฐาน',
    trustGain: 1,
    sanityGain: 1,
    dwellerLine: '"ผ้าสะอาดแบบนี้หายากมากในยาร์แธม... ขอบคุณนะ เรา... เราดีใจจริงๆ ที่มีเจ้าเป็นเพื่อน"',
  },
  {
    key: 'lumenBandage',
    label: 'ผ้าพันแผลลูเมน',
    trustGain: 2,
    sanityGain: 2,
    dwellerLine: '"แสงเรืองอ่อนๆ บนผ้านี่อบอุ่นมาก... ข้าสัญญาว่าจะช่วยบังตาพวกนักบวชให้เจ้าเท่าที่ทำได้เลย!"',
  },
  {
    key: 'bloodSedative',
    label: 'ยาระงับประสาท',
    trustGain: 2,
    sanityGain: 2,
    dwellerLine: '"ยานี่ช่วยคนที่กำลังคลุ้มคลั่งได้มากเลย... ขอบใจนะ หมอน้อย เจ้าช่างมีเมตตาเหลือเกิน"',
  },
  {
    key: 'craftedSedative',
    label: 'ยาระงับประสาทปรุงเอง',
    trustGain: 2,
    sanityGain: 2,
    dwellerLine: '"เจ้าปรุงยานี่เองเลยเหรอ...? กลิ่นสะอาดมาก เรา... เราไม่เคยมีใครดีกับเราเท่าเจ้ามาก่อนเลย"',
  },
  {
    key: 'lumen',
    label: 'ดอกลูเมนเรืองแสง',
    trustGain: 2,
    sanityGain: 2,
    dwellerLine: '"ด... ดอกไม้แห่งแสงจันทร์... สวยมากเลย! เราจะวางไว้ข้างโถกำยานเพื่อคุ้มครองเจ้าเสมอนะ..."',
  },
];

export const DWELLER_GIFT_COPY = {
  deceasedText:
    'ไม่มีใครเหลืออยู่ข้างโถกำยานอีกแล้ว... เหลือเพียงความเงียบสงัดของโบสถ์โอเดียน',
  deceasedTag: '🕯️ โบสถ์โอเดียน (ไร้ผู้ดูแล)',
  alreadyGiftedToast: 'วันนี้ได้มอบของฝากให้ผู้ดูแลโบสถ์ไปแล้ว (จำกัด 1 ครั้ง/วัน)',
  alreadyGiftedText:
    'วันนี้คุณได้มอบเสบียงให้ลุงผู้ดูแลโบสถ์ไปแล้ว (จำกัด 1 ครั้ง/วัน)\n\n"พอแล้วล่ะเจ้า... เก็บไว้ดูแลตัวเองก่อนเถอะนะ ไว้พรุ่งนี้ค่อยแวะมาคุยกันใหม่ก็ยังได้"',
  alreadyGiftedTag: '🕯️ โบสถ์โอเดียน (มอบของฝากแล้ว 1/1 วันนี้)',
  speaker: 'ผู้ดูแลโบสถ์โอเดียน (Oedon Chapel Dweller)',
  getEmptyText: (curTrust: number) =>
    `ตอนนี้คุณยังไม่มีเสบียงหรือยาที่จะมอบให้ผู้ดูแลโบสถ์ได้ (ความเชื่อใจปัจจุบัน: ${curTrust}/100)\n\nสามารถหาขนมปัง สมุนไพร ขวดเลือด ผ้าพันแผล ยาระงับประสาท หรือดอกลูเมน มาฝากลุงได้ที่นี่โดยไม่เสีย AP`,
  getMenuIntroText: (curTrust: number) =>
    `เลือกเสบียงหรือเวชภัณฑ์ที่ต้องการมอบให้ลุงผู้ดูแลโบสถ์ (0 AP · ความเชื่อใจปัจจุบัน: ${curTrust}/100)\n\n"อ๊ะ... โบสถ์โอเดียนอยู่ใน Cathedral Ward ใกล้ศาสนจักรมาก เรา... เราทำได้เพียงช่วยบังมุมหลังแท่นบูชาให้เจ้าชั่วคราวเท่านั้นนะ ไม่อาจกันพวกมันได้ตลอดไปหรอก..."`,
  menuEventTag: '🎁 มอบของฝากให้ผู้ดูแลโบสถ์ (0 AP · 1/วัน)',
} as const;

export const FUGITIVE_CHAPEL_RETURN_COPY = {
  deceasedText:
    'คุณลอบกลับเข้าสู่โบสถ์โอเดียนอันเงียบสงัด กลิ่นกำยานจางหายเหลือเพียงความหนาวเหน็บ...',
  aliveText:
    '"อ๊ะ... กลับมาแล้วเหรอ รีบมาหลบหลังแท่นบูชานี่เร็วเข้า ข้างนอกพวกนักบวชยังเดินตรวจตราอยู่เลย..."',
  hideChoice: 'พักซ่อนตัวเงียบๆ หลังแท่นบูชา',
  surrenderChoice: 'ขอยอมมอบตัวกลับห้องขังใต้ดิน (เลิกหลบหนี)',
  getTag: (suspicion: number) =>
    `🕯️ ที่ซ่อนผู้หลบหนี: โบสถ์โอเดียน (ระแวงศาสนจักร ${suspicion}/100)`,
} as const;
