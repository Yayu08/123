import { GameStats, StatDeltaBadge } from '../types/game';
import type { LocationType } from '../components/LocationBackground';

export const INSIGHT_WHISPER_THRESHOLDS = [30, 40, 50, 60, 80, 100] as const;
export type InsightWhisperTier = (typeof INSIGHT_WHISPER_THRESHOLDS)[number];

export const INSIGHT_WHISPER_TEXTS: Record<InsightWhisperTier, string> = {
  30: 'การสดับรับรู้ในสิ่งที่เหนือเกินกว่าสมองจะประมวลได้... เป็นสิ่งที่ควรทำจริงหรือ?',
  40: 'สามารถหันกลับไปได้ไหม.... เสียงกระซิบจากความมืดมิด.... เงาใต้เท้าของเจ้ากำลังพูดกับอะไร?... ว่าแต่สิ่งนั้นคือเงาเจ้าจริงๆ หรือ?...',
  50: 'ดูนั่นสิ.... ขนาดแม้แต่นักโทษแห่งความฝัน และสุนัขรับใช้แห่งก้อนเนื้อโลหิตของราชินีแอนนาลีส ยังต้องการเจ้าแค่เพียงเลือดของเจ้าเองนะ... เจ้ามีค่าแค่นี้หรือ?',
  60: 'ม่านหมอกแห่งความเขลาของมนุษย์ได้ฉีกขาดออกแล้ว... บุตรแห่งโลหิตเอ๋ย จงเงยหน้าขึ้นมองดวงตาอันนับไม่ถ้วนที่กำลังจ้องมองลงมาจากฟากฟ้าเถิด',
  80: 'เนื้อหนังเป็นเพียงภาชนะอันเปราะบาง... มีเพียงสายเลือดอันบริสุทธิ์ของเจ้าเท่านั้นที่คู่ควรจะหลอมรวมเป็นหนึ่งเดียวกับนิรันดร์กาลแห่งจักรวาล',
  100: 'เจ้าได้ล่วงรู้ความจริงทั้งหมดของฝันร้ายนี้แล้ว... บัดนี้ไม่มีสิ่งใดในยาร์นัม หรือแม้แต่ผู้ที่อยู่หลังม่านกระจก จะซ่อนเร้นจากสายตาของพวกเราได้อีกต่อไป...',
};

export const LOCATION_LABELS: Record<LocationType, string> = {
  cell: 'ห้องขังใต้ดินของศาสนจักรบำบัด',
  hunter_safehouse: "โรงฝึกนักล่าร้าง (Abandoned Hunter's Safehouse)",
  garden: 'สวนร้างหลังโบสถ์ (Secret Back Courtyard Garden)',
  alleys: 'ตรอกมืดแห่งยาร์นัม',
  forbidden_woods: 'ทางเข้ากังหันลมริมป่าต้องห้าม (Forbidden Woods Windmill)',
  woods_windmill_interior: 'ด้านในห้องเฟืองไม้ กังหันลมป่าต้องห้าม (Windmill Gear Room)',
  tomb_of_oedon: 'ลานหน้าสุสานโอเดียน (Tomb of Oedon)',
  grand_cathedral: 'ระเบียงหินเขตวิหาร (Cathedral Ward Balcony)',
  cathedral_lady_altar: 'แท่นบูชาลับสตรีแห่งวิหาร (Cathedral Ward Lady Altar)',
  cathedral_logarius_altar: 'แท่นบูชาอาจารย์ Logarius เขตวิหาร (Master Logarius Altar)',
  cainhurst: 'ระเบียงหน้าต่างชั้นบน (Upper Window Balcony)',
  cainhurst_castle: 'ปราสาทหิมะเคนเฮิร์สต์ (Cainhurst Castle)',
  cainhurst_entrance: 'โถงบันไดคู่ปราสาทเคนเฮิร์สต์ (Cainhurst Entrance Hall)',
  cainhurst_hallway: 'โถงทางเดินยาวปราสาทเคนเฮิร์สต์ (Cainhurst Royal Hallway)',
  cainhurst_throne: 'ห้องบัลลังก์คู่ราชินี Annalise (Cainhurst Throne Chamber)',
  church_altar: 'หอวิจัยศาสนจักร (Research Hall)',
  cathedral_hall: 'มหาวิหารใหญ่แห่งยาร์นัม (Grand Cathedral)',
  oedon_chapel: 'โบสถ์โอเดียน (Oedon Chapel)',
  iosefkas_clinic: "คลินิกของไอโอเซฟกา (Iosefka's Clinic)",
  astral_clocktower: 'หอวิจัยและหอนาฬิกาดารา (Astral Clocktower)',
  altar_of_despair: 'แท่นบูชาแห่งความสิ้นหวัง (Altar of Despair)',
  hypogean_gaol: "คุกใต้ดินย่าฮาร์กูล (Yahar'gul, Hypogean Gaol)",
};

export const getHomeBase = (s: Pick<GameStats, 'hunterBetrayedChurch'>): LocationType =>
  s.hunterBetrayedChurch ? 'hunter_safehouse' : 'cell';

export const isHomeBaseLoc = (loc: LocationType): boolean =>
  loc === 'cell' || loc === 'hunter_safehouse';

export const hasWoundCareSupply = (inv: GameStats['inventory']): boolean =>
  (inv.basicBandage || 0) > 0 ||
  (inv.lumenBandage || 0) > 0 ||
  (inv.herb || 0) > 0 ||
  (inv.bloodRose || 0) > 0 ||
  (inv.bloodVial || 0) > 0;

export function computeStatBadges(
  delta: Partial<GameStats> & { [key: string]: any }
): StatDeltaBadge[] {
  const badges: StatDeltaBadge[] = [];
  if (delta.guardedness !== undefined && delta.guardedness !== 0) {
    badges.push({ key: 'guardedness', label: 'ระแวง', delta: delta.guardedness });
  }
  if (delta.familiarity !== undefined && delta.familiarity !== 0) {
    badges.push({ key: 'familiarity', label: 'คุ้นชิน', delta: delta.familiarity });
  }
  if (delta.intimacy !== undefined && delta.intimacy !== 0) {
    badges.push({ key: 'intimacy', label: 'ผูกพัน', delta: delta.intimacy });
  }
  if (delta.chapelTrust !== undefined && delta.chapelTrust !== 0) {
    badges.push({ key: 'chapelTrust', label: 'เชื่อใจโบสถ์โอเดียน', delta: delta.chapelTrust });
  }
  if (delta.crowGuardedness !== undefined && delta.crowGuardedness !== 0) {
    badges.push({ key: 'crowTrust', label: 'ความไว้ใจอีกา', delta: -delta.crowGuardedness });
  }
  if (delta.crowAffinity !== undefined && delta.crowAffinity !== 0) {
    badges.push({ key: 'crowAffinity', label: 'ความลุ่มหลงโลหิต', delta: delta.crowAffinity });
  }
  if (delta.crowIntimacy !== undefined && delta.crowIntimacy !== 0) {
    badges.push({ key: 'crowIntimacy', label: 'ความผูกพันอีกา', delta: delta.crowIntimacy });
  }
  if (delta.crowObsession !== undefined && delta.crowObsession !== 0) {
    badges.push({
      key: 'crowObsession',
      label: 'ความหมกมุ่นอีกา',
      delta: delta.crowObsession,
      isSecret: true,
    });
  }
  if (delta.crowCurse !== undefined && delta.crowCurse !== 0) {
    badges.push({
      key: 'crowCurse',
      label: 'คำสาปโลหิตต้องสาป',
      delta: delta.crowCurse,
      isSecret: true,
    });
  }
  if (delta.sanity !== undefined && delta.sanity !== 0) {
    badges.push({ key: 'sanity', label: 'สติ', delta: delta.sanity });
  }
  if (delta.insight !== undefined && delta.insight !== 0) {
    badges.push({
      key: 'insight',
      label: 'Insight (การหยั่งรู้)',
      delta: delta.insight,
      isSecret: true,
    });
  }
  if (delta.churchSuspicion !== undefined && delta.churchSuspicion !== 0) {
    badges.push({
      key: 'churchSuspicion',
      label: 'ระแวงศาสนจักร',
      delta: delta.churchSuspicion,
      isSecret: true,
    });
  }
  if (delta.obsession !== undefined && delta.obsession !== 0) {
    badges.push({
      key: 'obsession',
      label: 'ความหมกมุ่น',
      delta: delta.obsession,
      isSecret: true,
    });
  }
  if (delta.toxic !== undefined && delta.toxic !== 0) {
    badges.push({
      key: 'toxic',
      label: 'คำสาปโลหิตอสูร',
      delta: delta.toxic,
      isSecret: true,
    });
  }
  if (delta.hp !== undefined && delta.hp !== 0) {
    badges.push({ key: 'hp', label: 'พลังชีวิต HP', delta: delta.hp });
  }
  if (delta.ap !== undefined && delta.ap !== 0) {
    badges.push({ key: 'ap', label: 'แต้ม AP', delta: delta.ap });
  }
  if (delta.bloodEchoes !== undefined && delta.bloodEchoes !== 0) {
    badges.push({ key: 'bloodEchoes', label: 'Blood Echoes', delta: delta.bloodEchoes });
  }
  if (delta.hunterAwareness !== undefined && delta.hunterAwareness !== 0) {
    badges.push({
      key: 'hunterAwareness',
      label: '??? (การรับรู้นอกจอ)',
      delta: delta.hunterAwareness,
      isSecret: true,
    });
  }
  if (delta.crowAwareness !== undefined && delta.crowAwareness !== 0) {
    badges.push({
      key: 'crowAwareness',
      label: '??? (การรับรู้นอกจอ)',
      delta: delta.crowAwareness,
      isSecret: true,
    });
  }
  if (delta.eileenTrust !== undefined && delta.eileenTrust !== 0) {
    badges.push({ key: 'eileenTrust', label: 'ความเชื่อใจไอลีน', delta: delta.eileenTrust });
  }
  if (delta.alfredTrust !== undefined && delta.alfredTrust !== 0) {
    badges.push({ key: 'alfredTrust', label: 'ความเชื่อใจอัลเฟรด', delta: delta.alfredTrust });
  }
  if (delta.valtrTrust !== undefined && delta.valtrTrust !== 0) {
    badges.push({ key: 'valtrTrust', label: 'ความเชื่อใจสมาพันธ์', delta: delta.valtrTrust });
  }
  if (delta.verminCrushed !== undefined && delta.verminCrushed !== 0) {
    badges.push({ key: 'verminCrushed', label: 'Vermin ที่บดขยี้', delta: delta.verminCrushed });
  }
  if (delta.alfredFrenzy !== undefined && delta.alfredFrenzy !== 0) {
    badges.push({
      key: 'alfredFrenzy',
      label: 'ความคลั่งอัลเฟรด',
      delta: delta.alfredFrenzy,
      isSecret: true,
    });
  }
  if (delta.choirAffinity !== undefined && delta.choirAffinity !== 0) {
    badges.push({
      key: 'choirAffinity',
      label: 'ความเข้ากันกับ The Choir',
      delta: delta.choirAffinity,
      isSecret: true,
    });
  }
  if (delta.choirControl !== undefined && delta.choirControl !== 0) {
    badges.push({
      key: 'choirControl',
      label: 'การควบคุมของ The Choir',
      delta: delta.choirControl,
      isSecret: true,
    });
  }
  if (delta.choirInsightDependence !== undefined && delta.choirInsightDependence !== 0) {
    badges.push({
      key: 'choirInsightDependence',
      label: 'การพึ่งพาโลหิตกันคลั่ง',
      delta: delta.choirInsightDependence,
      isSecret: true,
    });
  }
  return badges;
}

export const FUGITIVE_CHAPEL_RAID_COPY = {
  intro: (dwellerAlive: boolean) =>
    '💥 ปัง!! บานประตูไม้ของโบสถ์โอเดียนถูกกระแทกเปิดออกอย่างรุนแรง! เสียงฝีเท้าหนักแน่นของ Male Hunter, แสงตะเกียงและค้อน Kirkhammer ของอัลเฟรด พร้อมเงาร่างนักวิจัยชุดขาวแห่ง The Choir กรูกันเข้ามาล้อมโถกำยานเอาไว้จนหมดสิ้น!\n\n' +
    (dwellerAlive
      ? '"อ๊ะ... อย่านะ! ข้า... ข้าไม่รู้อะไรเลย!" ลุง Oedon Chapel Dweller ร้องเสียงหลงขณะพยายามเอาตัวบังมุมหลังแท่นบูชาให้คุณด้วยความหวาดกลัว...'
      : 'สายตาเย็นเฉียบของเหล่าผู้ไล่ล่ากวาดมองไปทั่วโบสถ์ที่ไร้เงาผู้ดูแล...') +
    '\n\nความระแวงของศาสนจักรพุ่งถึงขีดสุด (100/100) — คุณต้องตัดสินใจเดี๋ยวนี้!',
  eventTag: '🚨 การบุกค้นโบสถ์โอเดียน (Suspicion 100/100!)',
  callHunter: {
    choiceText: '🗣️ ตะโกนเรียก Male Hunter ยอมให้เขาพาตัวกลับคนเดียว (ปกป้องลุงผู้ดูแลโบสถ์)',
    toast: 'Male Hunter กันอัลเฟรดและ The Choir ออกไป ลุงปลอดภัย!',
    speaker: 'นักล่าปริศนา',
    text: 'ทันทีที่เสียงของคุณดังขึ้น Male Hunter ก้าวเข้ามาขวางหน้าแท่นบูชา ยก Saw Cleaver ขวางทางดาบของอัลเฟรดและสายตาของนักวิจัย The Choir ไว้ด้วยน้ำเสียงเย็นเยียบ\n\n"ข้าจะพามันกลับห้องขังเอง... อย่ายุ่งกับคนเฝ้าโบสถ์นี้"\n\nลุงผู้ดูแลโบสถ์รอดชีวิตอย่างปลอดภัย ขณะที่นักล่าจับข้อมือคุณแน่นและพาคุณกลับลงห้องขังใต้ดิน พร้อมสายตาที่หวงแหนและโกรธจัดที่เจ้าเสี่ยงอันตรายเช่นนี้',
    eventTag: '🔥 การบุกค้นโบสถ์โอเดียน — Hunter ปกป้องคุณและลุง',
    badgeDelta: { intimacy: 6, obsession: 12, churchSuspicion: -55 } as Partial<GameStats>,
  },
  surrender: {
    choiceText: '🙏 ยอมมอบตัวและก้าวออกมาเอง เพื่อปกป้องลุงผู้ดูแลโบสถ์',
    toast: 'ยอมเสียสละมอบตัวเพื่อปกป้องลุงผู้ดูแลโบสถ์',
    speaker: 'ผู้บรรยาย',
    text: 'คุณก้าวออกจากเงาแท่นบูชาด้วยตนเองก่อนที่คมอาวุธจะแตะต้องตัวลุง Oedon Chapel Dweller เสียงร้องไห้ด้วยความห่วงใยของลุงดังไล่หลังขณะที่กลุ่ม The Choir และอัลเฟรดสั่งให้ Male Hunter คุมตัวคุณกลับสู่ห้องขังใต้ดิน (HP -12, สติ -8, Chapel Trust +10)',
    eventTag: '🔥 การบุกค้นโบสถ์โอเดียน — ยอมมอบตัวเพื่อปกป้องลุง',
    badgeDelta: {
      hp: -12,
      sanity: -8,
      obsession: 10,
      intimacy: 4,
      chapelTrust: 10,
    } as Partial<GameStats>,
  },
  dwellerSacrifice: {
    choiceText: '🏃 ให้ลุงช่วยบังหลังแท่นบูชาแล้วหนีฝ่าวงล้อม (⚠️ เสี่ยงสูงต่อชีวิตลุง!)',
    toast: 'ลุง Oedon Chapel Dweller สละชีวิตปกป้องคุณ...',
    speaker: 'ผู้บรรยาย',
    text: '"หนี... หนีไปเถอะ... เจ้า... เจ้าเป็นเพื่อนคนเดียวของเรานะ..."\n\nลุงผู้ดูแลโบสถ์กระโจนเข้าขวางหน้าผู้ไล่ล่าแห่งศาสนจักรจนได้รับบาดเจ็บสาหัสท่ามกลางแสงไฟที่ดับวูบ... แม้คุณจะดิ้นรนหนีออกมาได้เพียงชั่วครู่ แต่สุดท้ายก็ถูกจับกุมกลับสู่ความมืดด้วยความรู้สึกผิดที่ไม่มีวันลบเลือน (ลุง Oedon Chapel Dweller เสียชีวิต · HP -25, สติ -15)',
    eventTag: '💔 โศกนาฏกรรม ณ โบสถ์โอเดียน',
    badgeDelta: { hp: -25, sanity: -15, churchSuspicion: -25 } as Partial<GameStats>,
  },
  callCrow: {
    choiceText: '🦅 ส่งสัญญาณเรียก Bloody Crow ดักช่วยท่ามกลางความโกลาหล!',
    toast: 'อีกาโลหิตเข้าปะทะเปิดทางหนี — โบสถ์ตกอยู่ในความโกลาหล!',
    speaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
    text: 'ควันหมอกและประกายดาบ Chikage สีชาดฟาดตัดกลางแสงตะเกียง! อีกาโลหิตทะยานลงมาจากหลังคาโบสถ์ ปะทะกับคม Saw Cleaver ของนักล่าและอัลเฟรดจนเปิดช่องให้ลุงผู้ดูแลโบสถ์คลานหลบไปได้ ก่อนจะคว้าตัวคุณฝ่าเงามืดออกมา\n\n"หนีมาหลบอยู่ในรังใกล้ศาสนจักรเช่นนี้ เจ้าบ้าไปแล้วหรือไง หมอน้อย!"',
    eventTag: '🦅 อีกาโลหิตบุกชิงตัวกลางวงล้อมโบสถ์โอเดียน',
    badgeDelta: { crowObsession: 10, obsession: 8, sanity: -10 } as Partial<GameStats>,
  },
} as const;

export const ADELLA_AMBUSH_QTE_CONFIG = {
  title: '⚠️ Sister Adella คลุ้มคลั่งบุกแทงเล็งจุดสำคัญ!',
  warningLine:
    '"ระวังข้างหลัง!! แม่ชี Adella ถือมีดพุ่งเข้ามาแล้ว!!" — ดวงตาริษยาของ Adella เบิกกว้าง ขณะเงื้อคมมีดเปื้อนเลือดแทงตรงเข้าใส่คุณ!',
  actionLabel: 'เบี่ยงตัวหลบจุดสำคัญและผลัก Adella ออกไป!',
  durationMs: 4500,
  badEndCgSrc: '/assets/aistudio/badend_8ba22469.jpeg',
} as const;

export const ADELLA_AMBUSH_OUTCOMES = {
  failToast: 'พลาดท่าต่อคมมีดของ Sister Adella! เข้าสู่ Bad Ending ลับ...',
  failSpeaker: 'ซิสเตอร์อเดลลา (Sister Adella)',
  failText:
    'ฉึก!! ...ช้าเกินไป คมมีดเปื้อนเลือดของ Sister Adella พุ่งแทงเข้าสู่จุดตายอย่างจัง! ความเจ็บปวดแล่นพล่านเพียงชั่วพริบตาก่อนลมหายใจของคุณจะดับวูบลงกลางแอ่งเลือดเย็นเฉียบในโบสถ์โอเดียน... (HP 0/100)\n\nท่ามกลางเสียงกรีดร้องสุดสยองของ Arianna และผู้ดูแลโบสถ์ บานประตูไม้ก็ถูกกระแทกเปิดออกอย่างแรง ทว่า Male Hunter กลับมาถึงช้าไปเพียงก้าวเดียว — Sister Adella ยืนยิ้มอย่างนิ่งสงบและพึงพอใจ นางบรรจงประคองขวดแก้วที่บรรจุเลือดอุ่นๆ ของคุณยื่นส่งตรงหน้าเขาด้วยมือที่ยังเปรอะคราบโลหิต\n\n"นี่ไงคะ เลือดของหมอคนนั้นที่ท่านอยากได้ ข้าหามาให้ท่านแล้ว... ต่อไปนี้มองแค่ข้าก็พอค่ะ"',
  failNextChoiceText: '▶ ดูปฏิกิริยาของ Male Hunter...',
  failEventTag: '🩸 Bad Ending ลับ · โลหิตในขวดแก้วของแม่ชีผู้คลั่งรัก',
  hunterRageSpeaker: 'นักล่าปริศนา (Male Hunter)',
  hunterRageText:
    'ดวงตาสีแดงฉานใต้ปีกหมวกของ Male Hunter เบิกโพลงค้างเมื่อมองสลับระหว่างขวดแก้วสีชาดในมือแม่ชี... กับร่างไร้วิญญาณของคุณที่นอนจมกองเลือดอยู่แทบเท้า!\n\nวินาทีที่ตระหนักว่าโลหิตในขวดแก้วนั้นแลกมาด้วยชีวิตของคุณ สติสัมปชัญญะทั้งหมดของเขาก็ขาดผึงลงในความเงียบงัน ความช็อกแปรเปลี่ยนเป็นโทสะอันวิปลาสจนสั่นสะเทือนไปทั้งร่าง...\n\n"...แก... แกทำอะไรลงไป...!! อเดลลาาาา!!"\n\nเสียงเหล็กครูดพื้นหินดังแสบแก้วหูขณะที่ Male Hunter เงื้อซอว์คลีฟเวอร์อาบเลือดขึ้นสุดแขนเพื่อล้างแค้นให้คุณทันที!',
  hunterRageChoiceText: '💀 เข้าสู่ฉากจบลับ: โลหิตในขวดแก้วของแม่ชีผู้คลั่งรัก (Bad Ending)',
  hunterRageEventTag: '💀 Bad Ending ลับ · โทสะแห่งการล้างแค้น',
  successDmg: 18,
  successSanityLoss: 8,
  successToast: 'เบี่ยงตัวหลบจุดสำคัญได้! Male Hunter ตามรอยเลือดเข้ามาช่วยแล้ว!',
  successEventTag: '🩸 Adella บุกแทง — หลบจุดสำคัญทัน (Hunter เข้าช่วย)',
  successDecisionChoiceText: '▶ ดูการตัดสินใจของ Male Hunter หลังเหตุการณ์',
  getSuccessOutcomeText: (isHighBondBreakWithChurch: boolean) =>
    'ฉึก...! ในเสี้ยววินาทีสุดท้าย คุณเบี่ยงลำตัวหลบพ้นจุดสำคัญแล้วใช้แรงทั้งหมดผลัก Sister Adella กระเด็นไปกระแทกม้านั่งหินจนอาวุธร่วงกระดอน!\n\nทว่าปลายมีดยังคงกรีดเฉือนบริเวณหน้าท้องของคุณจนเกิดบาดแผลเลือดไหลซึมหยดตามพื้นหินโบสถ์... (HP -18, สติ -8)\n\n"แก... แกมันก็แค่หนูทดลองชั้นต่ำ กล้าดียังไงมาแย่งสายตาและความสำคัญไปจากท่านนักล่าของข้า...!" Adella กรีดร้องทั้งน้ำตาก่อนจะคว้ามีดเปื้อนเลือดขึ้นมาอีกครั้ง — ทว่าทันใดนั้น...\n\n💥 ตึง!! บานประตูโบสถ์ถูกกระแทกเปิดออกอย่างบ้าคลั่ง! Male Hunter ที่กำลังออกตามรอยคุณได้กลิ่นคาวเลือดสดและพุ่งทะยานเข้ามาถึงในชั่วพริบตา! เมื่อสายตาคมกริบเห็นคุณกุมแผลเลือดไหลอยู่ที่หน้าท้องและเห็น Adella ถืออาวุธเปื้อนเลือดอยู่ตรงหน้า ความโกรธจัดแผ่ซ่านออกมาจนทั้งโบสถ์เย็นยะเยือก!\n\n' +
    (isHighBondBreakWithChurch
      ? '"...บังอาจแตะต้องคนของข้า...!! ถอยไปซะก่อนข้าจะบดขยี้แกด้วยซอว์คลีฟเวอร์เดี๋ยวนี้!"'
      : '"หยุดมือเดี๋ยวนี้ Adella!! กล้าดียังไงมาลงมือกับ \'ภาชนะโลหิตสำคัญของศาสนจักร\' โดยพลการ!"'),
  betrayChurchToast: 'แตกหักกับศาสนจักร! ย้ายฐานหลบภัยไป "โรงฝึกนักล่าร้าง"',
  betrayChurchText:
    'ความคลั่งและสายสัมพันธ์ที่มีต่อคุณบดขยี้คำปฏิญาณต่อศาสนจักรจนสิ้นซาก Male Hunter ไม่กล้าพาคุณกลับลงไปในห้องขังใต้ดินของศาสนจักรอีกต่อไป — เขาอุ้มคุณฝ่าหมอกราตรีหนีออกจากเขตโบสถ์ตรงไปยัง **"โรงฝึกนักล่าร้าง (Abandoned Hunter\'s Safehouse)"** ที่ซ่อนตัวอยู่เงียบสงัด\n\nไร้ซึ่งซี่กรงเหล็ก มีเพียงแสงไฟอุ่นจากเตาผิง โต๊ะปรุงยาไม้เก่า และเตียงพักเล็กๆ ข้างกำแพงหิน เขาลงมือทำแผลให้คุณจนเลือดหยุดไหล ก่อนจะหยิบซอว์คลีฟเวอร์ออกไปจัดการ Sister Adella ในเงามืดเพียงลำพัง...\n\nค่อนคืนต่อมา กลิ่นคาวเหล็กสดใหม่ติดปลายเสื้อคลุมของเขายามกลับเข้ามาเฝ้าหน้าประตูไม้ของโรงฝึก:\n\n"...ไม่ต้องกลัวนังแม่ชีนั่นอีกแล้ว ข้าจัดการมันทิ้งเรียบร้อยแล้ว... นับแต่นี้เราไม่มีวันกลับไปอยู่ในกรงของศาสนจักรอีก พวกมันกำลังเริ่มออกไล่ล่าเราแล้ว แต่ตราบใดที่อยู่ที่โรงฝึกนี้ ข้าจะปกป้องเจ้าเอง"\n\n(ย้ายฐานที่อยู่หลัก → โรงฝึกนักล่าร้าง · ยกเลิกการเจาะเลือดหอวิจัย · เริ่มการไล่ล่าของศาสนจักร · ทำแผล +10 HP, ระแวงศาสนจักร +15)',
  betrayChurchEventTag: '🔥 แตกหักกับศาสนจักร · ย้ายสู่โรงฝึกนักล่าร้าง',
  returnCellToast: 'Male Hunter พากลับห้องขังเพื่อให้ทำแผลเอง (แผลหน้าท้องยังต้องการการรักษา)',
  returnCellText:
    'แม้โทสะจะพลุ่งพล่าน ทว่านักล่ากลับชะงักคมซอว์คลีฟเวอร์กลางอากาศ เขายังไม่อาจลงมือสังหารบุคลากรของศาสนจักรบำบัดได้ จึงทำเพียงกางแขนขวางหน้าคุณและเอ่ยเตือน Sister Adella ด้วยน้ำเสียงเย็นชาเป็นทางการ:\n\n"ถอยไปเสีย Adella... อย่าแตะต้อง \'ทรัพย์สินสำคัญของศาสนจักร\' ผู้นี้อีกเป็นอันขาด"\n\nจากนั้นเขาก็กึ่งประคองกึ่งคุมตัวคุณกลับลงห้องขังใต้ดิน ปล่อยให้คุณจัดการทำแผลที่หน้าท้องด้วยตนเองอย่างเงียบงัน ราวกับหน้าที่คุ้มกันจบลงเพียงเท่านี้...',
  returnCellEventTag: '🩸 หลังเหตุการณ์ Adella · กลับสู่ห้องขัง',
  angryChoiceText: '💢 โกรธแค้น Sister Adella ที่บุกแทงอย่างเลือดเย็น',
  angryOutcomeText:
    'คุณกัดฟันแน่นขณะกดมือลงบนบาดแผลที่หน้าท้อง ความริษยาและคมมีดอันวิปริตของ Sister Adella ฝังลึกอยู่ในความทรงจำอย่างไม่อาจให้อภัย\n\n(💡 คุณสามารถเปิด "คลังเสบียง" เพื่อใช้ผ้าพันแผลหรือขวดเลือดรักษาบาดแผลที่หน้าท้องได้ด้วยตนเอง)',
  angryEventTag: '🩸 บาดแผลที่หน้าท้อง · โทสะต่อ Adella',
  hurtChoiceText: '💔 น้อยใจและเจ็บปวดกับท่าทีเย็นชาของ Male Hunter ("ทรัพย์สินสำคัญของศาสนจักร")',
  hurtOutcomeText:
    'แววตาของคุณที่มองตรงไปยังเขาทำให้ไหล่กว้างของนักล่ากระตุกเกร็งเล็กน้อย เขายืนหลบสายตาอยู่หน้าลูกกรงเหล็ก ไม่อาจปฏิเสธหรืออธิบายคำพูดเย็นชาเมื่อครู่ได้ ก่อนจะยื่นห่อยาสมุนไพรกับผ้าพันแผลสะอาดลอดผ่านซี่กรงเข้ามาวางให้...\n\n"...ข้ารักษาชีวิตเจ้าไว้ได้ก็พอแล้วไม่ใช่หรือ... รีบทำแผลที่หน้าท้องนั่นเสียเถอะ หมอ"',
  hurtEventTag: '💔 คำว่า "ทรัพย์สินสำคัญของศาสนจักร"',
} as const;
