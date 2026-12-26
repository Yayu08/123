import { LocationType, MonsterId, MonsterPose, TimePhase } from '../types/game';

export const MONSTER_SPRITES: Record<MonsterId, Record<MonsterPose, string>> = {
  snatcher: {
    stand: '/assets/monsters/snatcher_stand.png',
    attack: '/assets/monsters/snatcher_attack.png',
    fall: '/assets/monsters/snatcher_fall.png',
  },
  huntsman: {
    stand: '/assets/monsters/huntsman_stand.png',
    attack: '/assets/monsters/huntsman_attack.png',
    fall: '/assets/monsters/huntsman_fall.png',
  },
  snake_huntsman: {
    stand: '/assets/monsters/snake_huntsman_stand.png',
    attack: '/assets/monsters/snake_huntsman_attack.png',
    fall: '/assets/monsters/snake_huntsman_fall.png',
  },
  scourge_beast: {
    stand: '/assets/monsters/scourge_beast_stand.png',
    attack: '/assets/monsters/scourge_beast_attack.png',
    fall: '/assets/monsters/scourge_beast_fall.png',
  },
};

export interface MonsterMeta {
  id: MonsterId;
  nameTh: string;
  nameEn: string;
  dangerLabel: string;
  introText: string;
  qteTitle: string;
  qteLine: string;
  qteAction: string;
  qteDurationMs: number;
}

export const MONSTER_META: Record<MonsterId, MonsterMeta> = {
  snatcher: {
    id: 'snatcher',
    nameTh: 'ตัวแบกถุงลักพาตัว (Snatcher)',
    nameEn: 'Snatcher of Yahar\'gul',
    dangerLabel: '⚠️ ภัยร้ายระดับสูง · ลักพาตัวสู่คุกมืด',
    introText:
      'เงาร่างสูงโปร่งในผ้าคลุมขาดวิ่นค่อยๆ ก้าวออกมาจากหมอกหนายามค่ำคืน มือสีน้ำเงินซีดผอมเกร็งกระชับปากถุงกระสอบเปื้อนเลือดที่สะพายอยู่บนบ่า กลิ่นคาวโลหิตและคำสาปย่าฮาร์กูลแผ่ซ่านจนขนลุกไปทั้งร่าง!',
    qteTitle: '⚠️ Snatcher เงื้อกรงเล็บพุ่งเข้าฟาดเพื่อลักพาตัว!',
    qteLine:
      'ร่างสูงใหญ่พุ่งทะยานเข้ามาอย่างผิดธรรมชาติ กรงเล็บสีเทาซีดและถุงกระสอบเปื้อนเลือดกำลังจะตะครุบตัวคุณ!',
    qteAction: 'กลิ้งหลบแรงฟาดและดิ้นหลุดจากปากถุง!',
    qteDurationMs: 4200,
  },
  huntsman: {
    id: 'huntsman',
    nameTh: 'ชาวบ้านคลุ้มคลั่ง (Yharnam Huntsman)',
    nameEn: 'Yharnam Huntsman',
    dangerLabel: '⚠️ ชาวเมืองติดเชื้อคลุ้มคลั่ง',
    introText:
      'แสงไฟจากคบเพลิงสั่นไหวส่องทะลุสายหมอก ชาวเมืองยาร์นัมในเสื้อโค้ทสีหม่นและหมวกทรงสูงคำรามแหบแห้งขณะแกว่งขวานเปื้อนเลือดค้นหาเหยื่ออยู่ในตรอกหิน!\n\n"...ออกไป! ออกไปให้พ้น! พวกคนนอกสกปรก...!"',
    qteTitle: '⚠️ Yharnam Huntsman เงื้อขวานพุ่งเข้าฟัน!',
    qteLine:
      'เปลวไฟคบเพลิงสว่างวาบตรงหน้า ขวานเหล็กอาบเลือดกำลังจามตรงลงมา!',
    qteAction: 'เบี่ยงตัวหลบคมขวานและพุ่งเข้าสู่เงามืด!',
    qteDurationMs: 4000,
  },
  snake_huntsman: {
    id: 'snake_huntsman',
    nameTh: 'ชาวบ้านปรสิตงู (Snake Parasite Huntsman)',
    nameEn: 'Snake Parasite Huntsman',
    dangerLabel: '☠️ ภัยพิษรุนแรง · ปรสิตแห่งป่าต้องห้าม',
    introText:
      'เงาร่างของชายผู้สิ้นสติยืนโซเซอยู่กลางหมอก ก่อนที่กะโหลกศีรษะจะแยกออกและฝูงอสรพิษสีดำเมี่ยมจะเลื้อยชูคอฟ่อพ่นพิษขึ้นพร้อมกันนับสิบตัว!',
    qteTitle: '⚠️ ฝูงงูปรสิตพุ่งฉกออกจากเงามืด!',
    qteLine:
      'หัวอสรพิษนับสิบฉกกรูเข้าใส่พร้อมเขี้ยวพิษและเสียงขู่ก้องสะท้อนไปทั่วตรอก!',
    qteAction: 'ยกแขนปัดและดีดตัวถอยพ้นระยะฉก!',
    qteDurationMs: 3900,
  },
  scourge_beast: {
    id: 'scourge_beast',
    nameTh: 'อสูรคลั่ง (Scourge Beast)',
    nameEn: 'Scourge Beast',
    dangerLabel: '🩸 ระดับอันตรายสูงสุด · อสูรหมาป่ากระหายเลือด',
    introText:
      'เสียงขู่คำรามต่ำสะเทือนพื้นหินกรวด! หมาป่าอสูรโครงกระดูกขนาดมหึมาดวงตาวาวโรจน์สีอำพันค่อยๆ ย่อตัวแยกเขี้ยวอาบเลือดอยู่ในความมืดข้างหน้า — ความเร็วของมันเหนือกว่ามนุษย์ธรรมดาจะหนีพ้นด้วยสองขาเปล่า!',
    qteTitle: '🩸 Scourge Beast กระโจนเข้าขย้ำคอหอย!',
    qteLine:
      'กรงเล็บมหึมาและเขี้ยวแหลมคมพุ่งทะยานตัดสายหมอกตรงเข้าใส่คุณด้วยแรงสังหารเต็มพิกัด!',
    qteAction: 'กลิ้งหลบสุดชีวิตใต้ซุ้มหินแคบๆ!',
    qteDurationMs: 3600,
  },
};

export function rollOutdoorMonsterEncounter(
  locationId: LocationType,
  timePhase: TimePhase,
  isBloodMoon: boolean,
  isEscorted: boolean
): MonsterId | null {
  // Safe / indoor / special throne zones
  const safeZones: LocationType[] = [
    'cell',
    'hypogean_gaol',
    'cainhurst_throne',
    'cainhurst_entrance',
    'cainhurst_hallway',
    'astral_clocktower',
    'altar_of_despair',
    'church_altar',
    'cathedral_lady_altar',
    'cathedral_logarius_altar',
    'iosefkas_clinic',
  ];
  if (safeZones.includes(locationId)) return null;

  const isDusk = timePhase === 'ยามเย็น' || timePhase === 'พลบค่ำ';
  const isNight = timePhase === 'รัตติกาล';

  // Encounter probability scales strongly by dusk/night/blood moon and whether unescorted
  let chance = isNight ? 0.42 : isDusk ? 0.28 : 0.08;
  if (isBloodMoon) chance += 0.16;
  if (isEscorted) chance *= 0.45;
  if (locationId === 'oedon_chapel') chance *= 0.72;
  if (locationId === 'garden') chance *= 0.65;

  if (Math.random() > Math.min(0.68, chance)) return null;

  const r = Math.random();

  // Cathedral Ward & outside Oedon Chapel: Snatcher territory
  if (locationId === 'grand_cathedral' || locationId === 'cathedral_hall' || locationId === 'oedon_chapel') {
    if (r < 0.56) return 'snatcher';
    if (r < 0.78) return 'huntsman';
    return isNight || isBloodMoon ? 'scourge_beast' : 'snatcher';
  }

  // Forbidden Woods: Snake Parasite Huntsman & Scourge Beast
  if (locationId === 'forbidden_woods' || locationId === 'woods_windmill_interior') {
    if (r < 0.58) return 'snake_huntsman';
    if (r < 0.80) return 'scourge_beast';
    return 'huntsman';
  }

  // Alleys & Tomb of Oedon & Garden: mixed Yharnam streets
  if (locationId === 'alleys' || locationId === 'tomb_of_oedon' || locationId === 'garden') {
    if (r < 0.30) return 'snatcher';
    if (r < 0.60) return 'huntsman';
    if (r < 0.80) return 'snake_huntsman';
    return 'scourge_beast';
  }

  // Cainhurst exterior / Balcony
  if (locationId === 'cainhurst_castle' || locationId === 'cainhurst') {
    if (isNight || isBloodMoon) return r < 0.6 ? 'scourge_beast' : 'snatcher';
    return null;
  }

  return 'huntsman';
}
