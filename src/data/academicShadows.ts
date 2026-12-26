import type {
  CrowPortraitEmotion,
  CrowPose,
  GameStats,
  HunterPortraitEmotion,
  HunterPose,
} from '../types/game';

export interface CorridorWhisperEvent {
  id: 'whisper_byrgenwerth' | 'whisper_mensis_secret' | 'whisper_yurie_arrival';
  flagKey: string;
  eventTag: string;
  text: string;
  statDelta: Partial<GameStats>;
  sfx: 'heartbeat' | 'whisper';
  minDay: number;
}

export const CORRIDOR_WHISPER_EVENTS: CorridorWhisperEvent[] = [
  {
    id: 'whisper_byrgenwerth',
    flagKey: 'heard_byrgenwerth_whisper',
    eventTag: '👂 เสียงนอกประตู · ชื่อที่เอ่ยถึง Byrgenwerth',
    text: 'ขณะที่ห้องขังเงียบสนิท เสียงฝีเท้าคู่หนึ่งชะลอจังหวะลงหลังประตูเหล็ก น้ำเสียงทุ้มต่ำของชายในชุดคลุมศาสนจักรลอดผ่านช่องลมเข้ามาอย่างแผ่วเบา\n\n"...รายงานเลือดฉบับนี้มีกลิ่นอายแบบเดียวกับตำราเก่าของ Byrgenwerth\nหากความตั้งใจของ Master Willem ยังเหลืออยู่ในโลกนี้ ก็คงอยู่ไม่ไกลจากห้องริมสุดนี่แหละ"\n\nอีกเสียงตอบกลับมาอย่างเย็นเยียบ: "อย่าพูดชื่อนั้นดังนัก... พวกหอสูงไม่ชอบให้ใครนึกถึงอาจารย์เก่า"',
    statDelta: { insight: 1 },
    sfx: 'whisper',
    minDay: 1,
  },
  {
    id: 'whisper_mensis_secret',
    flagKey: 'heard_mensis_warning',
    eventTag: '👂 เสียงนอกประตู · "อย่าให้ Mensis รู้"',
    text: 'ลมหายใจเร่งรีบและเสียงกระดาษขยำดังอยู่ชิดหน้าประตูเหล็ก ตามมาด้วยเสียงกระซิบที่สั่นน้อยๆ จนผิดวิสัยของคนในศาสนจักร\n\n"...อย่าให้ Mensis รู้เรื่องตัวอย่างนี้เด็ดขาด\nถ้าพวก School of Mensis ได้กลิ่นจากหอบรรยายหรือรู้ว่าเลือดมันต้านความคลั่งได้ขนาดไหน มันจะไม่หยุดแค่เจาะเลือดใส่หลอดแก้วแน่"\n\nเสียงฝีเท้าเงียบหายไปชั่วครู่ก่อนจะกึ่งเดินกึ่งวิ่งจากไปอย่างรีบร้อน',
    statDelta: { insight: 2, sanity: -2 },
    sfx: 'heartbeat',
    minDay: 2,
  },
  {
    id: 'whisper_yurie_arrival',
    flagKey: 'heard_yurie_rumor',
    eventTag: '👂 เสียงนอกประตู · ข่าวการเดินทางของ Yurie',
    text: 'เสียงรองเท้าส้นเตี้ยกระทบพื้นหินต่างจากรองเท้าบูทของยามทั่วไปหยุดคุยกับผู้ดูแลกะกลางคืนอยู่ด้านนอก\n\n"...มีสาส์นจากแนวป่าเก่า แจ้งว่า Yurie นักวิชาการคนสุดท้ายที่ยังมีสติอาจเดินทางมาตรวจบันทึกที่นี่\nนางกำลังตามหาผู้ที่ทนรับ Insight สูงโดยไม่แตกสลาย... แค่รอให้ประตูมหาวิหารเปิดทางเท่านั้น"\n\nความเงียบกดทับห้องขังแน่นขึ้นเมื่อคุณตระหนักว่าไม่ได้มีแค่คนในตึกนี้ที่กำลังมองลงมา',
    statDelta: { insight: 2, sanity: -1 },
    sfx: 'whisper',
    minDay: 2,
  },
];

export function pickCorridorWhisper(stats: GameStats): CorridorWhisperEvent | null {
  const flags = stats.storyFlags || {};
  const eligible = CORRIDOR_WHISPER_EVENTS.filter((w) => stats.day >= w.minDay);
  if (eligible.length === 0) return null;
  const unheard = eligible.filter((w) => !flags[w.flagKey]);
  if (unheard.length > 0) {
    return unheard[0];
  }
  return eligible[Math.floor(Math.random() * eligible.length)];
}

export interface ScholarReactionChoice {
  id: string;
  text: string;
  statDelta: Partial<GameStats>;
  outcomeSpeaker: string;
  outcomeText: string;
  hunterEmotion?: HunterPortraitEmotion;
  crowEmotion?: CrowPortraitEmotion;
  setFlag?: string;
}

export interface ScholarReactionEvent {
  speaker: string;
  eventTag: string;
  introText: string;
  hunterPose?: HunterPose;
  hunterEmotion?: HunterPortraitEmotion;
  crowPose?: CrowPose;
  crowEmotion?: CrowPortraitEmotion;
  choices: ScholarReactionChoice[];
}

export function getHunterScholarReaction(stats: GameStats): ScholarReactionEvent {
  const heardMensis = Boolean(stats.storyFlags?.heard_mensis_warning);
  const heardYurie = Boolean(stats.storyFlags?.heard_yurie_rumor);
  const topicText = heardMensis
    ? 'เรื่องที่คุณได้ยินข่าวของ School of Mensis'
    : heardYurie
    ? 'ข่าวว่า Yurie แห่ง Byrgenwerth อาจเดินทางมา'
    : 'ชื่อของ Byrgenwerth ที่ลอดเข้ามาจากทางเดิน';

  return {
    speaker: 'นักล่าปริศนา',
    eventTag: '⚠ ปฏิกิริยานักล่า · เงาของฝ่ายวิชาการ',
    hunterPose: stats.obsession >= 40 || stats.yandereActive ? 'yandere' : 'conflict',
    hunterEmotion: 'furious',
    introText: `คุณยังไม่ทันเอ่ยจบ นักล่าก็วาง Saw Cleaver ลงพิงซี่กรงด้วยแรงจนเกิดเสียงเหล็กกระแทกพื้นหินดังก้อง\n\nบรรยากาศในห้องขังหนักอึ้งลงทันทีเมื่อเขาได้ยิน${topicText}\n\n"ไอ้พวกโบสถ์... ส่งคนลงมาไม่หยุดไม่หย่อนยังไม่พอ ยังจะปล่อยให้พวกนักวิชาการสติเฟื่องอย่าง Byrgenwerth กับหมาบ้าจาก Mensis รู้เรื่องเจ้างั้นหรือ"\n\nเขาก้าวเข้ามาขวางหน้าซี่กรงจนเงาทาบทับตัวคุณ ดวงตาใต้ปีกหมวกเต็มไปด้วยความระแวงและแรงหวงแหนที่ปะทุขึ้น\n\n"ฟังข้าให้ดี... ไม่มีนักวิชาการคนไหน ไม่มีไอ้แก่หรือแม่มดจากสถาบันไหนจะก้าวข้ามประตูนี้เข้ามาได้ ถ้ามันกล้าลงมา ข้าจะสับมันให้จบตรงบันไดนั้นเอง"`,
    choices: [
      {
        id: 'h_scholar_reassure',
        text: 'บอกเขาว่าคุณไม่ได้ต้องการไปกับใคร และอยากฟังแค่สิ่งที่เขารู้',
        statDelta: {
          intimacy: 5,
          obsession: 8,
          guardedness: -4,
        },
        hunterEmotion: 'suspicious',
        outcomeSpeaker: 'นักล่าปริศนา',
        outcomeText:
          'นักล่าเงียบไปครู่หนึ่ง ลมหายใจที่เร่งแรงค่อยๆ สงบลงแต่ดวงตายังคงจ้องมองทางเดินมืดด้านนอกไม่วางตา\n\n"ดี... อย่าไปหลงคำพูดสวยหรูของพวกมัน Willem อาจเคยพูดเรื่องสติและดวงตา แต่สุดท้ายพวกมันก็เป็นแค่คนนอกที่อยากผ่าเปิดหัวเจ้าดูว่ามีอะไรอยู่ข้างในเท่านั้น"',
      },
      {
        id: 'h_scholar_ask_mensis',
        text: 'ถามเสียงต่ำว่า "พวก Mensis น่ากลัวกว่า The Choir แค่ไหน"',
        statDelta: {
          insight: 2,
          sanity: -3,
          obsession: 6,
          familiarity: 4,
        },
        hunterEmotion: 'serious',
        outcomeSpeaker: 'นักล่าปริศนา',
        outcomeText:
          'ขากรรไกรของเขาขบแน่นจนเห็นสันกรามชัดเจน\n\n"The Choir ยังกลัวเจ้าพัง... ยังคอยนับหยดเลือดไม่ให้เจ้าตาย แต่ Mensis ไม่สนหรอกว่าเจ้าจะเหลือชีวิตหรือเหลือแค่กะโหลกเปล่าๆ พวกมันแค่ต้องการใช้ทุกอย่างจนหมดเกลี้ยง แล้วโยนซากทิ้งลงฝันร้าย"\n\nเขาหันมาคว้าข้อมือคุณเบาๆ "จำไว้... ถ้าได้ยินชื่อพวกมันอีก รีบบอกข้าทันที"',
      },
    ],
  };
}

export function getCrowScholarReaction(stats: GameStats): ScholarReactionEvent {
  const highBond = (stats.crowIntimacy ?? 0) >= 35 || (stats.crowObsession ?? 0) >= 35;
  return {
    speaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
    eventTag: '⚠ ปฏิกิริยาอีกาโลหิต · พวกนักวิชาการจอมปลอม',
    crowPose: 'chikage',
    crowEmotion: 'disdain',
    introText:
      'เมื่อคุณเอ่ยชื่อ Byrgenwerth และ Mensis อีกาโลหิตก็หัวเราะหยันเบาๆ ทว่าแววตาสีแดงใต้หน้ากากกลับคมกริบและเย็นยะเยือกขึ้นกว่าทุกครั้ง\n\n"พวกหนอนหนังสือตาบอดที่เอาแต่คลานไล่จับเศษแสงบนเพดาน..." เขาพาดดาบชิคาเงะบนไหล่ช้าๆ\n\n"Willem อย่างน้อยก็ยังรู้ว่าความบ้ามันกัดกินคน แต่ศิษย์หลานของเขากับพวกโง่ใน Mensis น่ะหรือ? เป็นแค่เศษสวะที่อยากเล่นเป็นพระเจ้าทั้งที่มือเปื้อนโคลน"\n\nน้ำเสียงเย้ยหยันจางหายไปในพริบตา เหลือเพียงแรงหวงแหนเย็นเฉียบ\n\n"และถ้า Yurie หรือไอ้สุนัขตัวไหนจาก Mensis คิดจะแตะเลือดของเจ้าแม้แต่หยดเดียว... ข้าจะเชือดพวกมันให้เลือดกระเซ็นไปถึงบันไดหอคอยเสียเอง"',
    choices: [
      {
        id: 'c_scholar_agree',
        text: 'พยักหน้าอย่างเยือกเย็นและบอกว่าเลือดนี้ไม่ใช่ของพวกสถาบัน',
        statDelta: {
          crowObsession: 8,
          crowIntimacy: highBond ? 5 : 4,
          crowGuardedness: -4,
        },
        crowEmotion: 'amused',
        outcomeSpeaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
        outcomeText:
          '"ฉลาดดี..." เขาเอียงศีรษะมองคุณอย่างพึงพอใจ ทว่ายังคงกดเสียงต่ำลง\n\n"จงจำคำพูดนั้นไว้ให้มั่น เพราะคนที่คู่ควรจะถือครองเลือดระดับนี้ มีแค่สายเลือดสูงส่งอย่างเคนเฮิร์สต์... ไม่ใช่พวกนักวิชาการขี้ขลาดที่กลัวแม้กระทั่งเงาตัวเอง"',
      },
      {
        id: 'c_scholar_mention_yurie',
        text: 'ถามถึง Yurie — ว่านักวิชาการคนสุดท้ายที่ยังมีสติอันตรายแค่ไหน',
        statDelta: {
          insight: 2,
          crowObsession: 6,
          crowAffinity: 4,
        },
        crowEmotion: 'guarded',
        outcomeSpeaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
        outcomeText:
          '"คนที่ยังเหลือสติมักอันตรายกว่าคนบ้าเสียอีก" เขาตอบเรียบๆ\n\n"คนบ้าอย่างพวก Mensis แก้มือได้ด้วยคมดาบ... แต่คนที่มองทะลุแล้วไม่คลั่งอย่างนาง จะค่อยๆ โน้มน้าวให้เจ้าก้าวออกไปเอง โดยที่ข้าไม่ทันได้รู้ตัว"',
      },
    ],
  };
}

export function getChoirMensisReactionEvent(): ScholarReactionEvent {
  return {
    speaker: 'ผู้ส่งสารแห่ง The Choir',
    eventTag: '✦ The Choir · ความหวาดระแวงต่อ School of Mensis',
    introText:
      'ทันทีที่ชื่อ "School of Mensis" ถูกเอ่ยขึ้นมาในความเงียบของห้องขัง มือที่กำลังจัดหลอดแก้วของชายชุดคลุมขาวหยุดค้างอยู่กลางอากาศ\n\nเป็นครั้งแรกที่คุณไม่ได้ยินความเย่อหยิ่งในน้ำเสียงที่เคยสุภาพและมั่นใจนั้นเลย\n\n"...คุณได้ยินชื่อนั้นมาจากใครครับ"\n\nปลายนิ้วของเขาเคาะขอบกระเป๋าโลหะช้าๆ อย่างควบคุมไม่ได้นัก ก่อนจะพยายามปรับน้ำเสียงให้ราบเรียบดังเดิม\n\n"Willem สร้างรากฐานจากความระมัดระวัง... Yurie ยังพอเจรจาด้วยเหตุผลได้... แต่ Mensis ไม่ได้ต้องการคำตอบ พวกเขาต้องการแค่เปิดประตูที่ปิดไว้และใช้ทุกอย่างที่ขวางหน้าจนไม่เหลือแม้แต่เถ้า"\n\nเขาขยับเข้ามาใกล้ซี่กรงขึ้นอีกครึ่งก้าว\n\n"หากพวกเขาส่งคนลงมา... อย่าตอบคำถาม อย่าบอกปริมาณเลือด และอย่าเปิดเผยว่าคุณทนรับ Insight ได้มากแค่ไหนครับ"',
    choices: [
      {
        id: 'ch_mensis_silent',
        text: 'รับปากเงียบๆ ว่าจะไม่เอ่ยชื่อ Mensis กับใครอีก',
        statDelta: {
          choirAffinity: 10,
          choirControl: 10,
          choirInsightDependence: 12,
          insight: 2,
          sanity: -3,
        },
        setFlag: 'choir_mensis_anxiety_seen',
        outcomeSpeaker: 'ผู้ส่งสารแห่ง The Choir',
        outcomeText:
          'เขาผ่อนลมหายใจออกเบาๆ จนแทบไม่ได้ยิน ท่าทีเย็นชาค่อยๆ กลับคืนมา\n\n"ขอบคุณที่เข้าใจสถานการณ์ครับ... อย่างน้อยในความดูแลของเรา คุณจะยังคงมีตัวตนให้สังเกตต่อไป ไม่ใช่ถูกเผาผลาญจนสูญสลายอยู่ในฝันร้ายของ Mensis"',
      },
      {
        id: 'ch_mensis_probe',
        text: 'จ้องตรงไปยังผ้าคาดตาเขา: "ดูเหมือน The Choir เองก็กลัว Mensis สินะ"',
        statDelta: {
          choirAffinity: 6,
          choirControl: 12,
          choirInsightDependence: 10,
          insight: 4,
          sanity: -5,
        },
        setFlag: 'choir_mensis_anxiety_seen',
        outcomeSpeaker: 'ผู้ส่งสารแห่ง The Choir',
        outcomeText:
          'ความเงียบตกลงบนพื้นหินนานจนได้ยินเสียงหยดน้ำด้านหลังเขา\n\n"...การกลัวไฟที่เผาทุกอย่างไม่เลือกหน้า ไม่ถือเป็นความอ่อนแอครับ" เขาเก็บหลอดเลือดเปล่าเข้ากระเป๋าอย่างรีบร้อน\n\n"และนั่นยิ่งยืนยันว่า เราต้องย้ายคุณขึ้นสู่ Upper Cathedral Ward ก่อนที่เงาจาก Lecture Building จะทอดมาถึงที่นี่"',
      },
    ],
  };
}

export interface WorldLocationLoreEntry {
  id: string;
  name: string;
  subtitle: string;
  roleLabel: string;
  status: 'active' | 'shadow' | 'restricted';
  atmosphere: string;
  notesHint: string;
}

export const WORLD_LOCATION_LORE: WorldLocationLoreEntry[] = [
  {
    id: 'subterranean_cell',
    name: 'ห้องขังใต้ดิน',
    subtitle: 'Subterranean Cell',
    roleLabel: 'Hub หลัก',
    status: 'active',
    atmosphere:
      'ผนังหินชื้นเย็น กลิ่นสนิมเหล็กและหยดน้ำที่ตกลงเป็นจังหวะ เป็นจุดศูนย์กลางของความเงียบ บันทึกเก่า และการเฝ้าจับตาจากทั้งนักล่า อีกาโลหิต และผู้ส่งสารของ The Choir',
    notesHint: 'เปิดใช้งานเต็มรูปแบบ — พักผ่อน ปรุงยา อ่านบันทึก และพบผู้มาเยือน',
  },
  {
    id: 'oedon_chapel',
    name: 'Oedon Chapel',
    subtitle: 'โบสถ์โอเดียน',
    roleLabel: 'มีอยู่แล้ว',
    status: 'active',
    atmosphere:
      'โถงศิลาเก่าแก่ที่เต็มไปด้วยกลิ่นกำยานกันอสูร แสงเทียนอ่อนโยนและเงียบสงบ เป็นที่พึ่งพิงของชาวเมืองที่ยังคงเหลือสติ และเป็นจุดที่มีความระแวงจากศาสนจักรคอยจับจ้อง',
    notesHint: 'เดินทางถึงได้ผ่านระบบสำรวจเมื่อปลดล็อควันที่ 3',
  },
  {
    id: 'iosefkas_clinic',
    name: "Iosefka's Clinic",
    subtitle: 'คลินิกของไอโอเซฟกา',
    roleLabel: 'Ending / event',
    status: 'active',
    atmosphere:
      'กลิ่นยาสมุนไพรสะอาดสะอ้านที่แฝงความผิดปกติอยู่หลังประตูไม้สีขาว แหล่งรวมข่าวลือเรื่องผู้ป่วยที่หายไปอย่างไร้ร่องรอยและขวดทดลองสีฟ้าซีด',
    notesHint: 'มีอีเวนต์พิเศษและฉากจบเฉพาะทางภายในเกมแล้ว',
  },
  {
    id: 'research_hall',
    name: 'Research Hall',
    subtitle: 'หอวิจัยศาสนจักร',
    roleLabel: 'มี escort บางส่วนอยู่แล้ว',
    status: 'restricted',
    atmosphere:
      'โถงสูงกลิ่นน้ำยาฆ่าเชื้อและโลหิตเก่า ห้องกักขังเรียงรายขึ้นสู่ด้านบนพร้อมเสียงพึมพำของผู้ถูกทดลองที่พยายามฟังเสียงแห่งห้วงน้ำ',
    notesHint: 'เข้าถึงได้เฉพาะเหตุการณ์คุมตัวสกัดเลือด (ยังไม่เปิดเดินสำรวจอิสระ)',
  },
  {
    id: 'upper_cathedral_ward',
    name: 'Upper Cathedral Ward',
    subtitle: 'เขตรับใช้ชั้นสูง (The Choir)',
    roleLabel: 'เงาของ Choir',
    status: 'shadow',
    atmosphere:
      'ยอดวิหารเหนือม่านหมอกที่เงียบสงัดจนน่าขนลุก ห้องกระจกขุ่นและสายลมเย็นจัดที่ The Choir ใช้ซุ่มมองขึ้นไปบนท้องฟ้า โดยหวังพึ่งเลือดของตัวอย่างที่กันคลั่งได้',
    notesHint: 'ยังไม่เปิดเดินสำรวจ — ปรากฏผ่านเงา บันทึก ผู้ส่งสาร และฉากจบที่ 32',
  },
  {
    id: 'byrgenwerth',
    name: 'Byrgenwerth',
    subtitle: 'สถาบันวิชาการเก่าแก่',
    roleLabel: 'บันทึก + ชื่อ',
    status: 'shadow',
    atmosphere:
      'เรือนไม้และหอสังเกตการณ์ริมทะเลสาบที่ Master Willem เคยฝากคำสอนเรื่อง "ต้องการดวงตา ไม่ใช่ความบ้า" เอาไว้ บัดนี้เหลือเพียงชื่อและ Yurie นักวิชาการคนสุดท้ายที่ยังมีสติ',
    notesHint: 'ยังไม่เปิดเดินสำรวจ — ปรากฏผ่านบันทึกเก่า เสียงกระซิบนอกประตู และจดหมาย',
  },
  {
    id: 'nightmare_of_mensis',
    name: 'Nightmare of Mensis / Lecture Building',
    subtitle: 'ฝันร้ายแห่ง Mensis และอาคารบรรยาย',
    roleLabel: 'แค่ถูกเอ่ยถึงด้วยความกลัว',
    status: 'shadow',
    atmosphere:
      'ดินแดนและห้องเรียนอันมืดบอดที่แม้แต่คนใน The Choir ยังหยุดนิ่งเมื่อเอ่ยชื่อ กล่าวกันว่า School of Mensis จะไม่ศึกษาใครอย่างอ่อนโยน พวกเขาจะใช้จนไม่เหลืออะไรแม้แต่เศษเถ้า',
    notesHint: 'ยังไม่เปิดเดินสำรวจ — ถูกเอ่ยถึงด้วยความหวาดกลัวเท่านั้น',
  },
];
