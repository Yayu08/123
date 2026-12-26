export interface StoryFlagMeta {
  key: string;
  label: string;
  route: 'hunter' | 'crow' | 'shadow';
  impactHint: string;
}

export const STORY_FLAG_META: Record<string, StoryFlagMeta> = {
  promised_dawn_escape: {
    key: 'promised_dawn_escape',
    label: 'คำสัญญาสู่รุ่งอรุณ',
    route: 'hunter',
    impactHint: 'เปิดทางสู่ฉากจบหนีออกจากยาร์แธม (#1)',
  },
  sworn_stay_with_hunter: {
    key: 'sworn_stay_with_hunter',
    label: 'สาบานเคียงข้างซี่กรง',
    route: 'hunter',
    impactHint: 'เพิ่มความผูกพันและความหวงแหนของนักล่า',
  },
  hunter_bandaged_secret: {
    key: 'hunter_bandaged_secret',
    label: 'พันแผลแห่งความไว้ใจ',
    route: 'hunter',
    impactHint: 'ทำให้อีกาโลหิตสังเกตเห็นร่องรอยได้ง่ายขึ้น',
  },
  refused_chains: {
    key: 'refused_chains',
    label: 'ปฏิเสธโซ่ตรวน',
    route: 'shadow',
    impactHint: 'ลดโอกาสถูกล่ามในกรงทอง และเพิ่มความระแวงของนักล่า',
  },
  accepted_golden_cage: {
    key: 'accepted_golden_cage',
    label: 'ยอมรับกรงทองของเขา',
    route: 'shadow',
    impactHint: 'เบนเส้นทางสู่ฉากจบกรงทอง (#5)',
  },
  guarded_own_soul: {
    key: 'guarded_own_soul',
    label: 'ปกป้องจิตวิญญาณของตน',
    route: 'hunter',
    impactHint: 'ประคองสติสัมปชัญญะและลดพิษความหมกมุ่น',
  },
  sworn_eternal_dawn: {
    key: 'sworn_eternal_dawn',
    label: 'คำสาบานบุปผาดารา',
    route: 'hunter',
    impactHint: 'เบนเส้นทางสู่ฉากจบแท้ (#10)',
  },
  accepted_hunter_nightmare: {
    key: 'accepted_hunter_nightmare',
    label: 'จำนนต่อฝันร้ายข้ามมิติ',
    route: 'shadow',
    impactHint: 'เบนเส้นทางสู่ฉากจบฝันร้ายของนักล่า (#22)',
  },
  accepted_cainhurst_blood_seal: {
    key: 'accepted_cainhurst_blood_seal',
    label: 'รับตราโลหิตเคนเฮิร์สต์',
    route: 'crow',
    impactHint: 'เบนเส้นทางสู่คำสาปผู้ครอบครอง (#15)',
  },
  hid_hunter_bond: {
    key: 'hid_hunter_bond',
    label: 'ปิดบังความสัมพันธ์กับนักล่า',
    route: 'shadow',
    impactHint: 'เพิ่มความตึงเครียดเมื่อเกิดเหตุการณ์หึงหวง',
  },
  touched_crow_mask: {
    key: 'touched_crow_mask',
    label: 'สัมผัสหน้ากากอีกาโลหิต',
    route: 'crow',
    impactHint: 'เพิ่มความไว้ใจของอีกาและปลดล็อกบทสนทนาอ่อนโยน',
  },
  defied_vileblood_pride: {
    key: 'defied_vileblood_pride',
    label: 'ท้าทายศักดิ์ศรีไวล์บลัด',
    route: 'shadow',
    impactHint: 'หากสติต่ำอาจเบนเส้นทางสู่ความคลุ้มคลั่ง (#18)',
  },
  sworn_vileblood_consort: {
    key: 'sworn_vileblood_consort',
    label: 'คำสาบานราชินีโลหิต',
    route: 'crow',
    impactHint: 'เบนเส้นทางสู่บัลลังก์หิมะเคนเฮิร์สต์ (#11)',
  },
  asked_mercy_of_chikage: {
    key: 'asked_mercy_of_chikage',
    label: 'ขอความเมตตาจากชิคาเงะ',
    route: 'shadow',
    impactHint: 'เบนเส้นทางสู่คมดาบชิคาเงะปลิดชีพ (#16)',
  },
  sworn_annalise_ritual: {
    key: 'sworn_annalise_ritual',
    label: 'พิธีสาบานต่อพระนางแอนนาลีส',
    route: 'crow',
    impactHint: 'เบนเส้นทางสู่พิธีถ่ายเลือดต้องห้าม (#12)',
  },
  met_queen_annalise: {
    key: 'met_queen_annalise',
    label: 'เข้าเฝ้าราชินี Annalise แห่งเคนเฮิร์สต์',
    route: 'crow',
    impactHint: 'เปิดประตูสู่ห้องบัลลังก์คู่และคำสาบานไวล์บลัด',
  },
  vileblood_covenant_joined: {
    key: 'vileblood_covenant_joined',
    label: 'สาบานเข้าภาคี Vilebloods',
    route: 'crow',
    impactHint: 'กลายเป็นอัศวินโลหิตใต้พระนางแอนนาลีส กระตุ้นความคลั่งของอัลเฟรด',
  },
  received_annalise_blessing: {
    key: 'received_annalise_blessing',
    label: 'ได้รับพรโลหิตแห่งราชินี',
    route: 'crow',
    impactHint: 'เสริมความภูมิใจและความหึงหวงของอีกาโลหิตอย่างรุนแรง',
  },
  alfred_throne_climax_resolved: {
    key: 'alfred_throne_climax_resolved',
    label: 'ผ่านพ้นไคลแมกซ์บุกห้องบัลลังก์',
    route: 'crow',
    impactHint: 'หยุดยั้งเพชฌฆาต Gold Ardeo อัลเฟรดหน้าบัลลังก์ราชินีได้สำเร็จ',
  },
  begged_crow_escape: {
    key: 'begged_crow_escape',
    label: 'หนีฝ่ากองเพลิงเคนเฮิร์สต์',
    route: 'crow',
    impactHint: 'เบนเส้นทางสู่เถ้าถ่านแห่งเคนเฮิร์สต์ (#17)',
  },
  chose_hunter_over_crow: {
    key: 'chose_hunter_over_crow',
    label: 'เลือกนักล่าเหนืออีกาโลหิต',
    route: 'hunter',
    impactHint: 'ลดความหึงหวงของนักล่าและผลักดันเส้นทางสายนักล่า',
  },
  defied_hunter_for_crow: {
    key: 'defied_hunter_for_crow',
    label: 'ยอมรับใจที่มีต่ออีกาโลหิต',
    route: 'crow',
    impactHint: 'ทำให้นักล่าคลุ้มคลั่งง่ายขึ้นและเสริมสายเคนเฮิร์สต์',
  },
  chose_crow_over_hunter: {
    key: 'chose_crow_over_hunter',
    label: 'เลือกอีกาโลหิตเหนือนักล่า',
    route: 'crow',
    impactHint: 'ปลอบความหึงหวงของอีกาและเปิดทางสู่บัลลังก์หิมะ',
  },
  defended_hunter_to_crow: {
    key: 'defended_hunter_to_crow',
    label: 'ปกป้องนักล่าต่อหน้าอีกาโลหิต',
    route: 'hunter',
    impactHint: 'เสริมความสัมพันธ์กับนักล่าแต่ทำให้อีกาไม่พอใจ',
  },
  secret_duel_hunter_seen: {
    key: 'secret_duel_hunter_seen',
    label: 'จับพิรุธแผลดาบของนักล่า',
    route: 'shadow',
    impactHint: 'สังเกตเห็นรอยฟันคมดาบโค้งใต้เสื้อคลุมนักล่าหลังการปะทะในสวนร้าง',
  },
  secret_duel_crow_seen: {
    key: 'secret_duel_crow_seen',
    label: 'จับพิรุธแผลกระสุนของอีกาโลหิต',
    route: 'shadow',
    impactHint: 'สังเกตเห็นรอยกระสุนและคมเลื่อยใต้ผ้าคลุมขนนกอีกาหลังการปะทะในสวนร้าง',
  },
  great_one_clue_oedon: {
    key: 'great_one_clue_oedon',
    label: 'เบาะแส Great Ones: สุรเสียงไร้รูปแห่งโอเดียน',
    route: 'shadow',
    impactHint: 'ได้ยินเสียงทารกไร้กายใต้สุสานโอเดียน เปิดเผยต้นกำเนิดโลหิตปาฏิหาริย์',
  },
  great_one_clue_amygdala: {
    key: 'great_one_clue_amygdala',
    label: 'เบาะแส Great Ones: ดวงตานับร้อยเหนือยอดวิหาร',
    route: 'shadow',
    impactHint: 'มองเห็นเงาเทพอสูรเกาะผนังมหาวิหารเมื่อดวงตาภายในเปิดกว้าง',
  },
  great_one_clue_rom: {
    key: 'great_one_clue_rom',
    label: 'เบาะแส Great Ones: ม่านลวงตาของแมงมุมไร้สติ',
    route: 'shadow',
    impactHint: 'ล่วงรู้ว่าความสงบในยาร์แธมเป็นเพียงม่านปิดบังดวงจันทร์สีเลือด',
  },
  great_one_clue_kos: {
    key: 'great_one_clue_kos',
    label: 'เบาะแส Great Ones: คำสาปคลื่นทะเลแห่งคอส',
    route: 'shadow',
    impactHint: 'ได้ยินเสียงร่ำไห้จากชายฝั่งต้องห้ามเกี่ยวกับบาปของเหล่านักล่าโบราณ',
  },
  great_one_clue_moon: {
    key: 'great_one_clue_moon',
    label: 'เบาะแส Great Ones: เงามังสาใต้จันทราสีเลือด',
    route: 'shadow',
    impactHint: 'สัมผัสถึงเจตจำนงเบื้องหลังกรงขังและวงเวียนแห่งค่ำคืนอันไร้สิ้นสุด',
  },
  research_hall_choir_clue: {
    key: 'research_hall_choir_clue',
    label: 'เบาะแสหอวิจัยของ The Choir',
    route: 'shadow',
    impactHint: 'ลอบสังเกตการณ์การทดลองสกัดเลือดและ Saint Adeline ในหอวิจัยศาสนจักร',
  },
  choir_stage1_seen: {
    key: 'choir_stage1_seen',
    label: 'The Choir ระยะที่ 1: สังเกต',
    route: 'shadow',
    impactHint: 'ผู้ส่งสารแห่ง The Choir เริ่มเข้ามาเก็บเลือดและบันทึกค่าความต้านทานความคลั่ง',
  },
  choir_stage2_seen: {
    key: 'choir_stage2_seen',
    label: 'The Choir ระยะที่ 2: พึ่งพา',
    route: 'shadow',
    impactHint: 'The Choir เริ่มพึ่งพาเลือดของคุณเพื่อมองขึ้นไปโดยไม่แตกสลาย',
  },
  choir_stage3_submitted: {
    key: 'choir_stage3_submitted',
    label: 'The Choir ระยะที่ 3: ยอมเป็นเกราะกันคลั่ง',
    route: 'shadow',
    impactHint: 'ยอมรับบทบาทสะพานและภาชนะเบื้องหลังกระจกขุ่นแห่งหอสูง',
  },
  choir_resisted_stage3: {
    key: 'choir_resisted_stage3',
    label: 'The Choir: ปฏิเสธการถูกกักขัง',
    route: 'shadow',
    impactHint: 'ขัดขืนต่อผู้ส่งสารแห่ง The Choir แต่พวกเขายังไม่ยอมปล่อยคุณไป',
  },
  choir_fear_acknowledged: {
    key: 'choir_fear_acknowledged',
    label: 'The Choir: รอยร้าวหลังผ้าคาดตา',
    route: 'shadow',
    impactHint: 'รับรู้ได้ถึงความหวาดหวั่นของ The Choir ต่อสิ่งที่กำลังตื่นขึ้นในเลือดคุณ',
  },
  heard_byrgenwerth_whisper: {
    key: 'heard_byrgenwerth_whisper',
    label: 'เสียงนอกประตู: ชื่อของ Byrgenwerth',
    route: 'shadow',
    impactHint: 'ได้ยินคนในศาสนจักรกล่าวถึงตำราเก่าของ Byrgenwerth และ Master Willem',
  },
  heard_mensis_warning: {
    key: 'heard_mensis_warning',
    label: 'เสียงนอกประตู: "อย่าให้ Mensis รู้"',
    route: 'shadow',
    impactHint: 'รับรู้ความหวาดกลัวที่มีต่อ School of Mensis และ Lecture Building',
  },
  heard_yurie_rumor: {
    key: 'heard_yurie_rumor',
    label: 'เสียงนอกประตู: ข่าวของ Yurie',
    route: 'shadow',
    impactHint: 'Yurie the Last Scholar อาจเดินทางมาเพื่อสังเกตตัวอย่างทน Insight',
  },
  choir_mensis_anxiety_seen: {
    key: 'choir_mensis_anxiety_seen',
    label: 'The Choir: อาการกังวลต่อ Mensis',
    route: 'shadow',
    impactHint: 'เห็นความหวาดระแวงอย่างชัดเจนของผู้ส่งสารเมื่อได้ยินชื่อ School of Mensis',
  },
};

export function getStoryFlagLabel(flagKey: string): string {
  return STORY_FLAG_META[flagKey]?.label ?? flagKey;
}

export function getActiveStoryFlags(flags?: Record<string, boolean>): StoryFlagMeta[] {
  if (!flags) return [];
  return Object.keys(flags)
    .filter((k) => Boolean(flags[k]))
    .map(
      (k) =>
        STORY_FLAG_META[k] ?? {
          key: k,
          label: k,
          route: 'shadow' as const,
          impactHint: 'เหตุการณ์สำคัญในเส้นเรื่อง',
        }
    );
}
