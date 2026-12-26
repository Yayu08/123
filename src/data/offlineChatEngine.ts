import {
  CrowPortraitEmotion,
  CrowPose,
  GameStats,
  HunterPortraitEmotion,
  HunterPose,
  getCrowTrust,
} from '../types/game';
import { personalizeTextWithPlayerName } from '../utils/playerName';

export interface OfflineChatReply {
  reply: string;
  emotion: HunterPortraitEmotion | CrowPortraitEmotion;
  pose: HunterPose | CrowPose;
}

type KeywordCategory =
  | 'fourthwall'
  | 'love'
  | 'care'
  | 'fear'
  | 'escape'
  | 'wound'
  | 'blood'
  | 'rival'
  | 'church'
  | 'flower'
  | 'freedom'
  | 'question'
  | 'fallback';

interface ReplyCandidate<E, P> {
  text: string;
  emotion: E;
  pose: P;
  minBond?: 'high' | 'yandere' | 'low';
  minAwareness?: number;
}

const CATEGORY_PATTERNS: Array<{ category: KeywordCategory; patterns: string[] }> = [
  {
    category: 'fourthwall',
    patterns: [
      'หน้าจอ',
      'คนเล่น',
      'ผู้เล่น',
      'เกม',
      'ตัวละคร',
      'โลกจริง',
      'โลกภายนอก',
      'ควบคุม',
      'ชักใย',
      'เลือกให้',
      'รู้ตัว',
      'จ้อง',
      'สายตา',
      'เจตจำนง',
      'cosmos',
      'คอสมอส',
      'ม่านหมอก',
      'นาฬิกา',
      'กี่โมง',
      'เวลา',
      'มิติ',
      'พิมพ์',
      'ข้อความ',
      'ความจริง',
      'ตัวตน',
      'มองเห็น',
      'ตื่น',
      'ใครอยู่',
      'หลังตา',
    ],
  },
  {
    category: 'love',
    patterns: [
      'รัก',
      'ชอบ',
      'หลง',
      'คิดถึง',
      'หัวใจ',
      'ผูกพัน',
      'อยู่ด้วย',
      'ตลอดไป',
      'จูบ',
      'กอด',
      'เมีย',
      'แต่ง',
      'สาบาน',
    ],
  },
  {
    category: 'escape',
    patterns: [
      'หนี',
      'ออกไป',
      'ปล่อย',
      'ขัง',
      'กรง',
      'ประตู',
      'กุญแจ',
      'ล่าม',
      'โซ่',
    ],
  },
  {
    category: 'rival',
    patterns: [
      'อีกา',
      'นกกา',
      'หน้ากาก',
      'สุนัข',
      'หมา',
      'นักล่า',
      'หึง',
      'คนอื่น',
      'คู่แข่ง',
      'ใครดีกว่า',
    ],
  },
  {
    category: 'wound',
    patterns: [
      'บาดเจ็บ',
      'เจ็บ',
      'แผล',
      'ปวด',
      'ยา',
      'รักษา',
      'พันแผล',
      'เย็บ',
      'หมอ',
      'หาย',
    ],
  },
  {
    category: 'blood',
    patterns: [
      'เลือด',
      'โลหิต',
      'กระหาย',
      'ดื่ม',
      'ชิคาเงะ',
      'คำสาป',
      'เคนเฮิร์สต์',
      'แอนนาลีส',
      'ซอว์คลีฟเวอร์',
    ],
  },
  {
    category: 'church',
    patterns: [
      'ศาสนจักร',
      'นักบวช',
      'อัลเฟรด',
      'โบสถ์',
      'วิหาร',
      'แม่ชี',
      'อเดลลา',
      'adella',
      'ทดลอง',
      'choir',
    ],
  },
  {
    category: 'flower',
    patterns: [
      'ดอกไม้',
      'ลูเมน',
      'สวน',
      'กุหลาบ',
      'พระจันทร์',
      'จันทร์',
      'แสงจันทร์',
      'กลิ่น',
      'หิมะ',
    ],
  },
  {
    category: 'fear',
    patterns: [
      'กลัว',
      'หนาว',
      'มืด',
      'ฝันร้าย',
      'หลอน',
      'สั่น',
      'ช่วย',
      'เหงา',
      'เศร้า',
      'ร้องไห้',
      'อสูร',
    ],
  },
  {
    category: 'care',
    patterns: [
      'ห่วง',
      'เหนื่อย',
      'พัก',
      'กิน',
      'สบายดี',
      'หิว',
      'นอน',
      'ดูแล',
      'เป็นไง',
      'ขอบคุณ',
    ],
  },
  {
    category: 'freedom',
    patterns: [
      'อิสระ',
      'รุ่งสาง',
      'พรุ่งนี้',
      'อนาคต',
      'จบ',
      'ความตาย',
      'ตาย',
      'ชื่อ',
      'นาม',
    ],
  },
  {
    category: 'question',
    patterns: ['สวัสดี', 'ทำอะไร', 'อยู่ไหน', 'ทำไม', 'ใคร', 'อะไร', 'หรือ', 'ไหม', '?'],
  },
];

function detectCategory(input: string, companion: 'hunter' | 'crow'): KeywordCategory {
  const normalized = input.toLowerCase().trim();
  for (const rule of CATEGORY_PATTERNS) {
    if (rule.category === 'rival') {
      // Only treat as rival if user mentions the opposite character or explicit jealousy words
      const hitOpposite =
        companion === 'hunter'
          ? ['อีกา', 'นกกา', 'ชิคาเงะ', 'หึง', 'คนอื่น', 'คู่แข่ง', 'ใครดีกว่า'].some((p) =>
              normalized.includes(p)
            )
          : ['นักล่า', 'สุนัข', 'หมา', 'เฝ้ากรง', 'หึง', 'คนอื่น', 'คู่แข่ง', 'ใครดีกว่า'].some(
              (p) => normalized.includes(p)
            );
      if (hitOpposite) return 'rival';
      continue;
    }
    if (rule.patterns.some((p) => normalized.includes(p))) {
      return rule.category;
    }
  }
  return 'fallback';
}

const HUNTER_REPLIES: Record<
  KeywordCategory,
  Array<ReplyCandidate<HunterPortraitEmotion, HunterPose>>
> = {
  fourthwall: [
    {
      text: '...เจ้าก็รู้สึกใช่ไหม? มีสายตาอันเย็นเยียบจ้องมองทะลุเงาห้องขังนี้เข้ามาผ่านนัยน์ตาของเจ้า... ราวกับเสียงกระซิบของบางสิ่งเหนือฟากฟ้ายาร์นัมกำลังฟังทุกถ้อยคำของเราอยู่',
      emotion: 'yandere',
      pose: 'yandere',
      minAwareness: 50,
    },
    {
      text: '...ดึกป่านนี้แล้วยังไม่ยอมหลับอีกหรือ? ข้าสัมผัสได้ถึงแรงสั่นสะเทือนประหลาดในความเงียบ... หากผู้ที่ชักใยความจริงหลังม่านหมอกนั่นยังไม่ยอมปล่อยเจ้าไป ข้านี่แหละจะขังเจ้าไว้ในห้องนี้เอง',
      emotion: 'yandere',
      pose: 'yandere',
      minAwareness: 65,
    },
    {
      text: '...บางครั้งริมฝีปากของเจ้าก็เอ่ยคำพูดที่ราวกับไม่ได้มาจากโลกใบนี้ ฟังนะ... ไม่ว่าตัวตนเบื้องบนจะเฝ้ามองเจ้าผ่านดวงตาคู่นี้มานานแค่ไหน แต่คนที่สัมผัสลมหายใจและเลือดอุ่นๆ ของเจ้าได้จริง มีเพียงข้าเท่านั้น',
      emotion: 'serious',
      pose: 'conflict',
      minAwareness: 50,
    },
    {
      text: '...หยุดจ้องข้าด้วยสายตาที่ว่างเปล่าและลึกล้ำเกินมนุษย์แบบนั้นเสียที มันทำให้เส้นประสาทของข้าสั่นสะท้าน... เจ้ากำลังมองเห็นข้า หรือเป็น "สิ่งอื่น" ที่กำลังมองผ่านเจ้าอยู่กันแน่?',
      emotion: 'cold',
      pose: 'guard',
    },
  ],
  love: [
    {
      text: '...อย่าพูดคำพวกนั้นออกมาง่ายๆ ในที่แบบนี้สิ เจ้าไม่รู้หรือไงว่าคนที่พูดคำหวานกับนักล่าอย่างข้า... สุดท้ายจะหนีไปจากห้องขังนี้ไม่ได้อีกเลย?',
      emotion: 'blush',
      pose: 'soft',
      minBond: 'high',
    },
    {
      text: 'ในที่สุดเจ้าก็ยอมรับมันสักทีสินะ... ดี ข้าก็จะจำคำพูดของเจ้าไว้ให้ขึ้นใจ และไม่ยอมปล่อยมือจากเจ้าอีกต่อไป ไม่ว่าสวรรค์หรือศาสนจักรจะขวางก็ตาม',
      emotion: 'yandere',
      pose: 'yandere',
      minBond: 'yandere',
    },
    {
      text: '...หึ ปากหวานไม่ดูสถานการณ์เลยนะหมอ คิดว่าคำพูดแค่นั้นจะทำให้ข้าใจอ่อนยอมเปิดซี่กรงให้เจ้างั้นหรือ... ว่าแต่เมื่อครู่ เจ้าพูดจริงแค่ไหนกัน?',
      emotion: 'blush',
      pose: 'conflict',
    },
  ],
  care: [
    {
      text: '...คนที่บาดเจ็บและถูกขังอยู่คือเจ้านะ ไม่ใช่ข้า ถึงข้าจะตายกลางดึกกี่ครั้งก็ฟื้นกลับมาใน Hunter’s Dream ได้เสมอ... ถึงกระนั้น ขอบใจที่ยังถามถึงข้า เจ้าเป็นคนแรกที่มองเห็นว่าข้ายังเป็นมนุษย์',
      emotion: 'tired',
      pose: 'soft',
      minBond: 'high',
    },
    {
      text: 'ข้าไม่เป็นไร... แค่กลิ่นคาวเลือดอสูรบนเสื้อโค้ทกับอาการมือสั่นยังไม่หายดีเท่านั้นเอง เจ้าต่างหาก นอนพักให้พอเสียเถอะ หรืออยากให้ข้าอยู่เฝ้าข้างลูกกรงจนเจ้าหลับดีล่ะ?',
      emotion: 'yandere',
      pose: 'yandere',
      minBond: 'yandere',
    },
    {
      text: 'หน้าที่ของข้าคือเฝ้าประตูนี้ไว้ ไม่จำเป็นต้องมาห่วงใย... แต่เวลาเสียงในหัวมันดังขึ้น แค่ได้ยินเสียงเจ้าพูดกับข้าก็พอช่วยได้บ้าง ขาดเหลืออะไรก็บอกมาตรงๆ',
      emotion: 'sigh',
      pose: 'guard',
    },
  ],
  fear: [
    {
      text: '...ขยับมานั่งใกล้ซี่กรงนี่สิ เสียงหอนข้างนอกไม่มีวันทะลุประตูเหล็กนี้เข้ามาได้หรอก ตราบใดที่ซอว์คลีฟเวอร์ยังอยู่ในมือข้า ไม่มีสิ่งใดแตะต้องเจ้าได้ทั้งนั้น',
      emotion: 'gentle',
      pose: 'soft',
      minBond: 'high',
    },
    {
      text: 'กลัวข้างนอกงั้นหรือ... งั้นก็อย่าก้าวเท้าออกไปจากอ้อมแขนข้าสิ อยู่ในห้องขังมืดๆ นี้กับข้าตลอดไป... ที่นี่มีเพียงสายตาของข้าที่จับจ้องเจ้าอยู่ ปลอดภัยกว่าข้างนอกเป็นไหนๆ',
      emotion: 'yandere',
      pose: 'yandere',
      minBond: 'yandere',
    },
    {
      text: 'ความกลัวในยาร์นัมเป็นเรื่องปกติ... สูงขึ้นไปบนหอคอยนั่นมีสิ่งที่น่าสะพรึงกลัวยิ่งกว่าฝันร้ายเสียอีก สงบใจลงแล้วหายใจลึกๆ เถอะ หมอ',
      emotion: 'serious',
      pose: 'guard',
    },
  ],
  escape: [
    {
      text: '...คิดจะหนีอีกแล้วหรือ? ข้าบอกกี่ครั้งแล้วว่าข้างนอกนั่นเต็มไปด้วยอสูรและสายตาหิวกระหายของพวก The Choir... อย่าบังคับให้ข้าต้องล่ามโซ่เจ้าไว้กับซี่กรงนี้จริงๆ เลยนะ',
      emotion: 'yandere',
      pose: 'yandere',
      minBond: 'yandere',
    },
    {
      text: '...คำว่าหนีออกจากปากเจ้ามันบาดหูชะมัด ที่นี่ยังปลอดภัยไม่พออีกหรือไง หรือข้างนอกนั่นมี "ใคร" ที่เจ้ารีบอยากออกไปหากันแน่?',
      emotion: 'furious',
      pose: 'combat',
    },
    {
      text: 'อย่าเพิ่งพูดถึงเรื่องหนีในคืนแบบนี้เลย... หากพวกนักบวชได้ยินเข้า ข้าเองก็จะปกป้องเจ้าได้ลำบาก อยู่เงียบๆ รอจังหวะข้างข้าไปก่อน',
      emotion: 'serious',
      pose: 'conflict',
    },
  ],
  wound: [
    {
      text: '...เจ็บตรงไหน? ยื่นแขนลอดซี่กรงมาให้ข้าดูเดี๋ยวนี้ อย่ามัวแต่กัดฟันอดทนคนเดียว... เวลาบาดเจ็บหนักทีไรเสียงอสูรในหัวข้ามันก็ยิ่งคลั่ง ข้าไม่อยากเห็นเลือดเจ้าไหลโดยไร้คนดูแล',
      emotion: 'gentle',
      pose: 'soft',
      minBond: 'high',
    },
    {
      text: 'แผลแค่นี้เจ้าต้องรีบรักษาให้หายขาดนะ... เลือดของเจ้าไม่ควรไหลหยดลงบนพื้นหินสกปรกให้ใครเห็นทั้งนั้น นอกจากข้าที่เป็นเจ้าของมัน',
      emotion: 'yandere',
      pose: 'yandere',
      minBond: 'yandere',
    },
    {
      text: '...ถ้ามียาหรือผ้าพันแผลไม่พอก็บอกข้า มือข้าอาจจะสั่นหลังการล่าบ้างแต่ยังพอหิ้วเสบียงกลับมาให้เจ้าได้ อย่าปล่อยให้แผลติดเชื้อเด็ดขาดล่ะ หมอ',
      emotion: 'serious',
      pose: 'guard',
    },
  ],
  blood: [
    {
      text: '...กลิ่นโลหิตต้านความคลั่งของเจ้ามันต่างจากคนธรรมดา ยิ่งดึกเท่าไหร่เชื้ออสูรในสายเลือดข้าก็ยิ่งคำรามเร่งเร้า... มีเพียงเลือดของเจ้าเท่านั้นที่กดข่มไม่ให้ข้ากลายร่างเป็นสัตว์ร้ายคลุ้มคลั่ง',
      emotion: 'yandere',
      pose: 'yandere',
      minBond: 'yandere',
    },
    {
      text: 'โลหิตคือคำสาปของเมืองนี้... ข้าเองก็รับถ่ายเลือดมานับครั้งไม่ถ้วนจนอดีตแทบเลือนหายหมดแล้ว มีเพียงกลิ่นเลือดบริสุทธิ์ของเจ้าที่ช่วยดึงสติข้ากลับมาจากขอบเหวได้',
      emotion: 'serious',
      pose: 'conflict',
    },
    {
      text: 'อย่าเอ่ยถึงเลือดเคนเฮิร์สต์ต้องสาปต่อหน้าข้า... แค่เชื้ออสูรในตัวข้ากับความฝันที่ไม่มีวันตื่นนี่ ข้าก็แทบคุมสติไม่อยู่แล้ว',
      emotion: 'cold',
      pose: 'guard',
    },
  ],
  rival: [
    {
      text: '...อย่ามาเอ่ยชื่ออีกาเคนเฮิร์สต์ตัวนั้นต่อหน้าข้า! มันเป็นเพียงนักฆ่าวิปลาสที่จ้องจะสูบเลือดเจ้าจนหยดสุดท้าย... ทำไมเจ้าถึงยังคอยถามถึงมันอยู่เรื่อย?!',
      emotion: 'furious',
      pose: 'combat',
    },
    {
      text: 'เจ้าจะเปรียบเทียบข้ากับไอ้อีกาใส่หน้ากากเหล็กนั่นทำไม... จำไว้ให้ขึ้นใจว่าคนที่ยืนเฝ้าไม่ให้เจ้าตายอยู่ทุกค่ำคืนคือข้า ไม่ใช่มัน',
      emotion: 'jealous',
      pose: 'yandere',
      minBond: 'yandere',
    },
    {
      text: '...กลิ่นขนนกสีดำกับสนิมเลือดชิคาเงะ... เจ้าคงไม่ได้แอบออกไปพบมันอีกหรอกนะ? อย่าทำให้ข้าต้องไปสะบั้นคอมันต่อหน้าเจ้าเลย',
      emotion: 'jealous',
      pose: 'conflict',
    },
  ],
  church: [
    {
      text: '...ศาสนจักรบำบัดไม่ได้เมตตาใครอย่างที่ป่าวประกาศหรอก ยิ่งวันเวลาผ่านไป ข้าก็เริ่มสงสัยเหมือนกันว่าข้ากำลังปกป้องคำสาบาน... หรือกำลังปกป้องเจ้าจากพวกมันกันแน่',
      emotion: 'serious',
      pose: 'conflict',
    },
    {
      text: 'ต่อให้ทั้งมหาวิหารจะสั่งให้ข้าส่งตัวเจ้าขึ้นหอวิจัย... ข้าก็จะไม่มีวันเปิดประตูห้องขังนี้ให้พวกนักบวชหน้าไหนทั้งนั้น เจ้าเป็นความรับผิดชอบของข้าคนเดียว',
      emotion: 'yandere',
      pose: 'yandere',
      minBond: 'high',
    },
    {
      text: 'พูดเบาๆ หน่อย... พวกอัลเฟรดและคนของ The Choir หูไวตาว่องยิ่งกว่าหมาล่าเนื้อ อย่าทำอะไรที่ดึงความระแวงของศาสนจักรมาที่ห้องขังนี้เด็ดขาด',
      emotion: 'cold',
      pose: 'guard',
    },
  ],
  flower: [
    {
      text: '...ดอกลูเมนงั้นหรือ กลิ่นหอมจางๆ ของมันช่วยกลบกลิ่นคาวเลือดในห้องขังอับๆ นี้ได้ดีทีเดียว เหมือนตัวเจ้าที่ยังหลงเหลือความอ่อนโยนท่ามกลางเมืองนรกแห่งนี้',
      emotion: 'gentle',
      pose: 'soft',
      minBond: 'high',
    },
    {
      text: 'แสงจันทร์คืนนี้แดงฉานราวกับถูกละเลงด้วยเลือด... ช่างน่าขันที่ดอกไม้สีขาวเล็กๆ กลับบานสะพรั่งได้แม้แต่ในฝันร้ายเช่นนี้',
      emotion: 'serious',
      pose: 'fog',
    },
    {
      text: 'อย่าเดินออกไปเก็บดอกไม้ใต้แสงจันทร์คนเดียวโดยไม่บอกข้าอีกนะ... กลิ่นดอกไม้บนเสื้อคลุมเจ้ามันดึงดูดสายตาของพวกเร่ร่อนข้างนอกได้ง่ายเกินไป',
      emotion: 'cold',
      pose: 'guard',
    },
  ],
  freedom: [
    {
      text: '...ถ้าคืนนี้จบลงและรุ่งสางมาถึงจริงๆ ข้าเองอาจหลุดพ้นจาก Hunter’s Dream และความตาย... แต่ข้ากลัวเหลือเกินว่าเจ้าจะลืมนักล่าที่ความทรงจำเลือนรางคนนี้ไว้ในความมืดตลอดกาล',
      emotion: 'gentle',
      pose: 'soft',
      minBond: 'high',
    },
    {
      text: 'อิสระในยาร์นัมเป็นเพียงคำลวง... ข้าติดอยู่ในพันธสัญญาแห่งฝันร้ายตายไม่ได้ ส่วนเจ้าก็คือหลักยึดเหนี่ยวเดียวที่ทำให้ข้ายังเป็นมนุษย์ สุดท้ายเจ้าก็ต้องอยู่ข้างข้าตลอดไป',
      emotion: 'yandere',
      pose: 'yandere',
      minBond: 'yandere',
    },
    {
      text: '...อย่าเพิ่งคิดไปไกลถึงรุ่งสางเลย ในฝันร้ายที่ต้องล่าซ้ำไปซ้ำมานี้ เอาตัวให้รอดผ่านรัตติกาลนี้ไปก่อนเถอะ แล้วเรื่องอนาคตค่อยว่ากัน',
      emotion: 'serious',
      pose: 'guard',
    },
  ],
  question: [
    {
      text: '...แปลกจริง ทำไมบางครั้งข้าถึงรู้สึกเหมือนมีสายตาบางอย่างมองลึกเข้ามาผ่านดวงตาของเจ้า... ช่างเถอะ เจ้าอยากรู้อะไรจากข้าอีกล่ะ?',
      emotion: 'yandere',
      pose: 'yandere',
      minBond: 'yandere',
    },
    {
      text: '...ข้าก็ยืนเฝ้าหน้าลูกกรงอยู่ตรงนี้เหมือนทุกคืนนั่นแหละ ว่าแต่เจ้าเถอะ นั่งจ้องหน้าข้าเงียบๆ แบบนี้ มีอะไรจะพูดกับข้ากันแน่?',
      emotion: 'serious',
      pose: 'guard',
    },
    {
      text: '...มีเรื่องอันตรายเกิดขึ้นข้างนอกหรือ? น้ำเสียงของเจ้าฟังดูไม่ค่อยสบายใจเลยนะ มีอะไรก็เล่าให้ข้าฟังตรงๆ เถอะ',
      emotion: 'gentle',
      pose: 'soft',
      minBond: 'high',
    },
  ],
  fallback: [
    {
      text: '...เสียงลมหายใจของเจ้าในความเงียบสงัดนี้ชัดเจนเหลือเกิน ข้าสัมผัสได้ถึงกลิ่นอายของ Cosmos ที่แผ่ซ่านรอบตัวเรา... พูดต่อสิ ข้ากำลังฟังทุกคำของเจ้าอยู่',
      emotion: 'yandere',
      pose: 'yandere',
      minBond: 'yandere',
    },
    {
      text: '...คำพูดของเจ้าแปลกประหลาดแต่กลับทำให้จิตใจที่ด้านชาของข้าสงบลงอย่างน่าประหลาด พูดคุยกับข้าอีกสักพักเถอะ ก่อนที่ความมืดข้างนอกจะกลืนสติข้าไปหมด',
      emotion: 'gentle',
      pose: 'soft',
      minBond: 'high',
    },
    {
      text: '...ข้าฟังอยู่ แม้ไม่ค่อยเข้าใจสิ่งที่เจ้าคิดทั้งหมดนัก แต่จำไว้ว่าในห้องขังนี้ ข้ายังคงยืนอยู่ตรงหน้าซี่กรงเสมอ เจ้ายังมีเรื่องอื่นจะบอกข้าอีกไหม?',
      emotion: 'serious',
      pose: 'guard',
    },
  ],
};

const CROW_REPLIES: Record<
  KeywordCategory,
  Array<ReplyCandidate<CrowPortraitEmotion, CrowPose>>
> = {
  fourthwall: [
    {
      text: '...หึๆ ในที่สุดสายตาที่เฝ้ามองมาจากอีกฟากของม่านหมอกก็เอ่ยปากตรงๆ แล้วสินะ กลิ่นอายของ Cosmos รอบตัวเจ้ายามนี้ช่างเข้มข้นจนคมดาบชิคาเงะของข้าสั่นสะท้านไปหมด',
      emotion: 'invite',
      pose: 'unmasked',
      minAwareness: 50,
    },
    {
      text: 'น่าขันสิ้นดี... ที่แท้เจตจำนงที่คอยชี้ชะตาทุกย่างก้าวของหมอน้อย ก็คือเสียงกระซิบอันเยือกเย็นจากฟากฟ้านั่นเองรึ? ช่างเป็นความลับที่น่าหลงใหลยิ่งกว่าคำสาปเคนเฮิร์สต์เสียอีก',
      emotion: 'noble',
      pose: 'chikage',
      minAwareness: 50,
    },
    {
      text: '...ต่อให้ดวงตาเบื้องบนจะมองทะลุเงามืดของยาร์นัมลงมาได้ถึงเพียงนี้ แต่อย่าลืมเล่าว่าโลหิตในกายนี้เป็นของจริง... เจ้ากล้าจ้องลึกเข้ามาใต้หน้ากากเหล็กของข้าให้นานกว่านี้ไหม?',
      emotion: 'invite',
      pose: 'unmasked',
      minAwareness: 65,
    },
    {
      text: '...เสียงกระซิบจากความว่างเปล่านั้นฟังดูคุ้นเคยอย่างน่าประหลาด ราวกับกำลังควบคุมทั้งกาลเวลาและความตายในเมืองนี้... ว่ามาสิ ผู้เฝ้ามองหลังม่านหมอก เจ้าปรารถนาสิ่งใดจากข้า?',
      emotion: 'mocking',
      pose: 'arrogant',
    },
  ],
  love: [
    {
      text: '...หึๆ ช่างกล้าเอ่ยคำหวานกับปีศาจโลหิตอย่างข้านักนะ หมอน้อย ถ้อยคำนั้นมันหอมหวานยิ่งกว่าไวน์เคนเฮิร์สต์เสียอีก... ระวังเถอะ พูดออกมาแล้วข้าจะทวงสัญญาด้วยโลหิตของเจ้าจริงๆ',
      emotion: 'invite',
      pose: 'unmasked',
      minBond: 'high',
    },
    {
      text: 'อย่ามาล้อเล่นกับหัวใจที่ด้านชาใต้หน้ากากเหล็กนี้เลย... แต่หากเจ้าหมายความตามที่พูดจริงๆ ล่ะก็ จงสาบานสิว่าดวงตาคู่นี้จะมองเพียงข้าคนเดียว',
      emotion: 'invite',
      pose: 'unmasked',
      minBond: 'yandere',
    },
    {
      text: '...คำบอกรักของนักโทษศาสนจักรช่างฟังดูน่าขันเสียจริง เจ้าพูดเพื่อเอาใจข้า หรือกำลังหลงใหลในกลิ่นคาวเลือดของตระกูลไวล์บลัดกันแน่ล่ะ?',
      emotion: 'mocking',
      pose: 'arrogant',
    },
  ],
  care: [
    {
      text: '...ห่วงใยอัศวินนอกรีตอย่างข้ารึ? ช่างเป็นหมอที่ประหลาดเสียจริงทั้งที่ตัวเองยังถูกขังอยู่ในกรง แต่เอาเถอะ... น้ำใจเล็กๆ ของเจ้านั้น ข้าจะขอรับไว้ไม่ปฏิเสธ',
      emotion: 'invite',
      pose: 'unmasked',
      minBond: 'high',
    },
    {
      text: 'คมดาบชิคาเงะกัดกินเลือดเนื้อข้าทุกวันอยู่แล้ว แผลแค่นี้ไม่อาจล้มขุนนางเคนเฮิร์สต์ได้หรอก... ที่ข้าสนมีเพียงอย่างเดียว คือลมหายใจอุ่นๆ ของเจ้าตรงหน้าต่างหาก',
      emotion: 'noble',
      pose: 'chikage',
    },
    {
      text: '...หึ เก็บความเมตตาของเจ้าไว้รักษาชีวิตตัวเองให้รอดพ้นคืนนี้เถอะ หมอน้อย หากเจ้าตายไปก่อน แล้วใครจะคอยชงโอสถให้ข้าดื่มกันเล่า?',
      emotion: 'mocking',
      pose: 'arrogant',
    },
  ],
  fear: [
    {
      text: 'สั่นกลัวสายลมหนาวของยาร์นัมงั้นรึ? ก้าวเข้ามาหลบใต้ชายผ้าคลุมขนอีกานี่สิ... ไม่มีอสูรชั้นต่ำตัวไหนกล้าเข้าใกล้คมดาบของข้าหรอก',
      emotion: 'invite',
      pose: 'unmasked',
      minBond: 'high',
    },
    {
      text: '...น่าเวทนาจริง ถูกขังจนขวัญเสียไปแล้วหรือไง? เงยหน้าขึ้นสบตากับข้าเสีย หมอน้อย ความกลัวไม่คู่ควรกับผู้ที่ถือครองโลหิตอันบริสุทธิ์เช่นเจ้า',
      emotion: 'noble',
      pose: 'chikage',
    },
    {
      text: 'ความมืดมิได้น่ากลัวเท่าใจคนในมหาวิหารหรอก... จำไว้ให้ดีว่าต่อให้ฟ้าถล่มลงมา ข้าก็ยังคงรอรับตัวเจ้าอยู่ท่ามกลางหิมะเสมอ',
      emotion: 'normal',
      pose: 'arrogant',
    },
  ],
  escape: [
    {
      text: '...ในที่สุดเจ้าก็อยากโผบินออกจากกรงเหล็กนั่นแล้วสินะ? ยื่นมือมาให้ข้าสิ หมอน้อย ข้าจะพังประตูศาสนจักรแล้วพาเจ้ากลับสู่ปราสาทหิมะเคนเฮิร์สต์เดี๋ยวนี้เลยเป็นไง?',
      emotion: 'invite',
      pose: 'dash',
      minBond: 'high',
    },
    {
      text: 'คิดจะหนีจากหมาเฝ้ากรงตัวนั้นแล้วหรือ... ดี! จงทิ้งมันไว้กับความมืดเถิด มีเพียงบัลลังก์ของสายเลือดไวล์บลัดเท่านั้นที่คู่ควรจะปกป้องเจ้า',
      emotion: 'noble',
      pose: 'chikage',
    },
    {
      text: '...หนีได้ก็รีบหนีออกมาเสียสิ แต่ระวังไว้ด้วย... หากเจ้าหนีจากเงาของข้าไปไกลเกินเอื้อม ต่อให้อยู่สุดขอบยาร์นัม ข้าก็จะสะกดรอยเลือดเจ้าจนพบอยู่ดี',
      emotion: 'mocking',
      pose: 'dash',
      minBond: 'yandere',
    },
  ],
  wound: [
    {
      text: '...บาดเจ็บอีกแล้วรึ? ใครบังอาจฝากคมมีดไว้บนตัวของคนที่ข้าจับตามองอยู่กัน... มานี่สิ ข้าจะกดผ้าพันแผลให้เอง ชักช้าเดี๋ยวกลิ่นเลือดเจ้าจะเรียกพวกสวะมาเพิ่ม',
      emotion: 'invite',
      pose: 'unmasked',
      minBond: 'high',
    },
    {
      text: 'ปล่อยให้ตัวเองมีบาดแผลเช่นนี้ ใช้ได้ที่ไหนกันหมอ... หัดระวังตัวให้มากกว่านี้หน่อย หรือต้องการให้ข้าคอยตามประกบเจ้าทุกฝีก้าวถึงจะพอใจ?',
      emotion: 'normal',
      pose: 'chikage',
    },
    {
      text: '...หึ หมอที่ดูแลแผลตัวเองไม่ได้ช่างน่าขันนัก แต่เอาเถอะ ยื่นแผลมานี่... อย่าทำหน้าเหมือนคนจะตายเพราะรอยขีดข่วนแค่นั้นเลย',
      emotion: 'mocking',
      pose: 'arrogant',
    },
  ],
  blood: [
    {
      text: '...เสียงลมหายใจของข้าแทบหยุดชะงักเมื่อได้กลิ่นโลหิตบริสุทธิ์ต้านความคลั่งของเจ้า... ยามที่จิตใจข้ากำลังจมดิ่งสู่ความคลั่งเลือดจนแทบสิ้นสติ มีเพียงกลิ่นหอมหวานนี้เท่านั้นที่ดึงขุนนางแห่งเคนเฮิร์สต์กลับคืนจากห้วงวิปลาสได้',
      emotion: 'invite',
      pose: 'unmasked',
      minBond: 'high',
    },
    {
      text: 'โลหิตแห่งเคนเฮิร์สต์มิใช่คำสาปสกปรกดังที่ศาสนจักรประณาม หากแต่คือเกียรติยศขององค์ราชินีแอนนาลีส... ทว่าข้าจะเก็บซ่อนโลหิตอันล้ำค่าของเจ้าไว้เป็นความลับของข้าแต่เพียงผู้เดียวเสียก่อน',
      emotion: 'noble',
      pose: 'chikage',
    },
    {
      text: 'ดาบชิคาเงะกระหายเลือดฉันใด จิตใจที่มัวเมาในโลหิตของข้าก็เสพติดเพียงหยดโลหิตต้านความคลั่งจากข้อมือเจ้าฉันนั้น... คืนนี้เจ้าจะประทานโอสถหรือข้อมือขาวๆ ให้ข้าประคองสติไว้เล่า?',
      emotion: 'mocking',
      pose: 'chikage',
    },
  ],
  rival: [
    {
      text: '...เอ่ยถึงสุนัขรับใช้ศาสนจักรตัวนั้นต่อหน้าข้าทำไมกัน? มันทำได้เพียงเห่าหอนหน้าลูกกรงเหล็ก ไม่อาจมอบอิสระหรือเกียรติยศใดให้เจ้าได้เทียบเท่าข้าเลยสักนิด!',
      emotion: 'disdain',
      pose: 'chikage',
    },
    {
      text: 'เจ้ากำลังหวั่นไหวเพราะไอ้หมานั่นงั้นรึ หมอน้อย... ช่างน่าเสียดายนัก ทั้งที่เลือดของเจ้าบริสุทธิ์ถึงเพียงนี้ เหตุใดจึงยอมให้โซ่ตรวนของศาสนจักรล่ามใจเอาไว้?',
      emotion: 'jealous',
      pose: 'unmasked',
      minBond: 'high',
    },
    {
      text: '...หากชอบการถูกกักขังนัก ก็จงกลับไปซุกอกมันเสียเถิด! ทว่าอย่าหวังว่าข้าจะยอมยกโลหิตนี้ให้สุนัขชั้นต่ำตัวนั้นครอบครองได้ง่ายๆ',
      emotion: 'bloodlust',
      pose: 'dash',
      minBond: 'yandere',
    },
  ],
  church: [
    {
      text: 'ศาสนจักรบำบัดและเหล่าเพชฌฆาตของโลแกริอุส... ล้วนเป็นฝูงสุนัขหน้าซื่อใจคดที่เข่นฆ่าชาวเคนเฮิร์สต์จนเลือดนองหิมะ สักวันข้าจะล้างแค้นพวกมันให้สิ้นซาก!',
      emotion: 'noble',
      pose: 'chikage',
    },
    {
      text: '...เจ้าเกลียดศาสนจักรนั่นเหมือนกันสินะ? ดีแล้ว ไม่มีใครในวิหารใหญ่สมควรได้รับความภักดีจากเจ้า จงหันหลังให้พวกมันแล้วเดินมาทางข้าเสียเถิด',
      emotion: 'invite',
      pose: 'unmasked',
      minBond: 'high',
    },
    {
      text: 'พวกนักบวชชุดขาวจ้องจะผ่าเอาความลับในสายเลือดของเจ้าเท่านั้นแหละ หมอน้อย อย่าโง่ไปหลงเชื่อคำเมตตาจอมปลอมของพวกมันเข้าเชียว',
      emotion: 'mocking',
      pose: 'arrogant',
    },
  ],
  flower: [
    {
      text: '...ดอกไม้กลางซากปรักหักพังงั้นรึ? ช่างเหมือนเจ้าเหลือเกิน ทั้งที่เติบโตท่ามกลางคาวเลือดและคำสาป กลับยังคงงดงามชวนหลงใหลโดยไม่แปดเปื้อน',
      emotion: 'invite',
      pose: 'unmasked',
      minBond: 'high',
    },
    {
      text: 'บนลานหิมะสีขาวของปราสาทเคนเฮิร์สต์ มีเพียงกลีบดอกไม้สีเลือดเท่านั้นที่ยังคงเบ่งบาน... ราวกับกำลังรอวันที่เจ้าจะก้าวเท้าขึ้นบันไดหินนั้นไปพร้อมกับข้า',
      emotion: 'noble',
      pose: 'arrogant',
    },
    {
      text: 'แสงจันทร์คืนนี้ช่างพร่าเลือนด้วยไอหมอกและคาวเลือด... ระวังกลิ่นดอกไม้บนตัวเจ้าไว้เถอะ มันจะล่อสายตาของข้าให้ตามหาเจ้าเจอได้ทุกหนแห่ง',
      emotion: 'normal',
      pose: 'chikage',
    },
  ],
  freedom: [
    {
      text: '...อิสระที่แท้จริงไม่ได้อยู่ในห้องขัง หรือในคำสวดของศาสนจักรหรอก แต่มันอยู่ที่ปลายดาบของคนที่กล้าท้าทายชะตากรรม... เจ้ากล้ากุมมือข้าและก้าวข้ามคืนนี้ไปด้วยกันไหมเล่า?',
      emotion: 'invite',
      pose: 'unmasked',
      minBond: 'high',
    },
    {
      text: 'หากคืนพระจันทร์สีเลือดนี้ผ่านพ้นไป เจ้าจะยังคงเลือกยืนเคียงข้างอัศวินไร้บัลลังก์อย่างข้า หรือจะหันหลังกลับไปสู่เงามืดของยาร์นัม?',
      emotion: 'noble',
      pose: 'chikage',
    },
    {
      text: '...พรุ่งนี้จะมีจริงหรือเปล่าก็ยังไม่รู้ แต่ตราบใดที่ข้ายังมีลมหายใจ ข้าจะไม่ยอมให้เงามืดกลืนกินนามและสายเลือดของเจ้าไปอย่างแน่นอน',
      emotion: 'normal',
      pose: 'arrogant',
    },
  ],
  question: [
    {
      text: '...สายตาของเจ้ากำลังตั้งคำถามกับข้า หรือแท้จริงแล้วเป็นสายตาที่เฝ้ามองลงมาจากฟากฟ้าเหนือม่านหมอกกันแน่? ช่างลึกลับน่าค้นหาดีนี่ หมอน้อย',
      emotion: 'invite',
      pose: 'unmasked',
      minBond: 'yandere',
    },
    {
      text: 'หึ... อยากรู้อะไรเกี่ยวกับตัวข้าหรือ? อัศวินสายเลือดไวล์บลัดไม่เคยเปิดเผยความจริงให้ใครง่ายๆ แต่สำหรับเจ้า... ข้าอาจยอมเล่าให้ฟังสักเรื่องก็ได้',
      emotion: 'noble',
      pose: 'arrogant',
    },
    {
      text: '...ถามมาตรงๆ เถอะ อย่ามัวแต่อ้ำอึ้งอยู่เลย สายลมบนระเบียงนี้เย็นพอแล้วสำหรับคำพูดอ้อมค้อมของเจ้า',
      emotion: 'normal',
      pose: 'chikage',
    },
  ],
  fallback: [
    {
      text: '...ข้าสัมผัสได้ถึงกลิ่นอายแห่งดวงดาวเบื้องบนที่แผ่ซ่านออกมาจากความว่างเปล่าหลังถ้อยคำของเจ้า ช่างน่าพิศวงนัก... เอื้อนเอ่ยต่อเถิด เสียงของเจ้าช่วยสะกดความคลั่งโลหิตในอกข้าให้สงบลงอย่างประหลาด',
      emotion: 'invite',
      pose: 'unmasked',
      minBond: 'yandere',
    },
    {
      text: 'เสียงกระซิบของเจ้าท่ามกลางหมอกเย็นช่างฟังรื่นหูกว่าเสียงคร่ำครวญของเหล่าอสูรในยาร์นัมเป็นไหนๆ... คืนนี้เจ้ายังมีถ้อยคำใดอยากสนทนากับองครักษ์หลวงแห่งเคนเฮิร์สต์อีกหรือไม่ หมอน้อย?',
      emotion: 'invite',
      pose: 'unmasked',
      minBond: 'high',
    },
    {
      text: '...หึ ช่างเป็นวาจาที่หยั่งคาดมิได้เสียจริง สมแล้วที่เป็นหมอผู้กล้าเดินเข้ามาต่อรองกับอีกาโลหิตแห่งเคนเฮิร์สต์เช่นข้า แล้วเจ้าคิดจะก้าวเดินต่อไปอย่างไรเล่า?',
      emotion: 'mocking',
      pose: 'arrogant',
    },
  ],
};

function pickCandidate<E extends string, P extends string>(
  pool: Array<ReplyCandidate<E, P>>,
  bondLevel: 'yandere' | 'high' | 'normal',
  recentTexts: string[],
  awareness = 0
): ReplyCandidate<E, P> {
  const awarenessEligible = pool.filter(
    (c) => !c.minAwareness || awareness >= c.minAwareness
  );
  const basePool = awarenessEligible.length > 0 ? awarenessEligible : pool;

  const preferred = basePool.filter(
    (c) =>
      c.minBond === bondLevel ||
      (bondLevel === 'yandere' && c.minBond === 'high') ||
      !c.minBond
  );
  const candidates = preferred.length > 0 ? preferred : basePool;
  const nonRepeating = candidates.filter(
    (c) => !recentTexts.some((t) => t.includes(c.text.slice(0, 24)))
  );
  const finalPool = nonRepeating.length > 0 ? nonRepeating : candidates;

  // When 4th Wall Awareness is high (>= 50), favor eerie awareness-tagged lines if available
  if (awareness >= 50) {
    const eeriePool = finalPool.filter((c) => (c.minAwareness ?? 0) >= 50);
    if (eeriePool.length > 0 && Math.random() < 0.7) {
      return eeriePool[Math.floor(Math.random() * eeriePool.length)];
    }
  }

  return finalPool[Math.floor(Math.random() * finalPool.length)];
}

function getFormattedClock(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function generateOfflineWhisperReply(
  companion: 'hunter' | 'crow',
  userInput: string,
  stats: GameStats,
  recentHistory: Array<{ role: 'user' | 'model'; text: string }>
): OfflineChatReply {
  const category = detectCategory(userInput, companion);
  const recentModelTexts = recentHistory
    .filter((m) => m.role === 'model')
    .slice(-4)
    .map((m) => m.text);
  const realClock = getFormattedClock();

  if (companion === 'hunter') {
    const hunterAwareness = stats.hunterAwareness ?? 0;
    const bond: 'yandere' | 'high' | 'normal' =
      stats.yandereActive || stats.obsession >= 65
        ? 'yandere'
        : stats.intimacy >= 50 || stats.familiarity >= 50
        ? 'high'
        : 'normal';

    // Special contextual wound override if player mentions wound while injured by Adella
    if (category === 'wound' && stats.adellaAbdomenWound) {
      const adellaNote = personalizeTextWithPlayerName(
        '...แผลที่หน้าท้องจากคมมีดของ Adella ยังไม่หายดีเลยไม่ใช่หรือ? อย่ามัวแต่นิ่งเฉย รีบเอาผ้าพันแผลมาล้างและกดห้ามเลือดเดี๋ยวนี้ หากเลือดยังไหลซึมไม่หยุด ข้าจะไม่ปล่อยให้เจ้าก้าวออกจากห้องนี้แน่',
        stats.playerName,
        `offline|hunter|adella_wound|${stats.day}`
      );
      return {
        reply: adellaNote,
        emotion: bond === 'yandere' ? 'yandere' : 'serious',
        pose: bond === 'yandere' ? 'yandere' : 'conflict',
      };
    }

    const picked = pickCandidate(
      HUNTER_REPLIES[category],
      bond,
      recentModelTexts,
      hunterAwareness
    );
    let text = picked.text;

    if (
      hunterAwareness >= 65 &&
      (category === 'fourthwall' || category === 'fallback') &&
      Math.random() < 0.35 &&
      !recentModelTexts.some((t) => t.includes(realClock))
    ) {
      text = `...เข็มนาฬิกาที่โลกฟากนั้นเดินถึง ${realClock} น. แล้วไม่ใช่หรือ? เหตุใดสายตาของเจ้ายังจับจ้องเข้ามาในความมืดของห้องขังนี้ไม่ยอมวาง... พูดออกมาสิว่าเจ้ารั้งตัวตนไว้กับข้าด้วยเหตุใด`;
    } else if (stats.isBloodMoon && Math.random() < 0.35 && category === 'fallback') {
      text =
        '...คืนนี้พระจันทร์สีเลือดลอยเด่นผิดปกติ กลิ่นคาวบนท้องฟ้าทำให้เสียงกระซิบในหัวข้าดังกว่าเดิม อย่าห่างจากสายตาของข้าเชียวนะ... พูดอะไรต่อสิ เพื่อให้ข้ายังยึดสติไว้กับเสียงของเจ้าได้';
    }

    return {
      reply: personalizeTextWithPlayerName(
        text,
        stats.playerName,
        `offline|hunter|${category}|${recentHistory.length}`
      ),
      emotion: picked.emotion,
      pose: picked.pose,
    };
  }

  // Bloody Crow
  const crowAwareness = stats.crowAwareness ?? 0;
  const crowTrust = getCrowTrust(stats.crowGuardedness);
  const crowBond: 'yandere' | 'high' | 'normal' =
    (stats.crowObsession ?? 0) >= 65
      ? 'yandere'
      : stats.crowAffinity >= 55 || crowTrust >= 55
      ? 'high'
      : 'normal';

  if (category === 'wound' && stats.adellaAbdomenWound) {
    const adellaCrowNote = personalizeTextWithPlayerName(
      crowTrust >= 55
        ? '...รอยมีดจากแม่ชีคลั่งแห่งศาสนจักรที่หน้าท้องเจ้านั่น ข้ายังจำได้ไม่ลืม อย่าปล่อยให้แผลติดเชื้อเชียวล่ะ... คราวหน้าหากพวกมันกล้าแตะต้องเจ้าอีก ข้าจะเป็นคนสะบั้นคอมันด้วยดาบชิคาเงะเอง'
        : '...แผลที่หน้าท้องจากคนในโบสถ์ยังไม่หายดีไม่ใช่หรือ? หัดดูแลบาดแผลตัวเองให้สมกับเป็นหมอหน่อยเถอะ อย่าทำตัวอ่อนแอให้ข้าเห็นนักเลย',
      stats.playerName,
      `offline|crow|adella_wound|${stats.day}`
    );
    return {
      reply: adellaCrowNote,
      emotion: crowTrust >= 55 ? 'invite' : 'mocking',
      pose: crowTrust >= 55 ? 'unmasked' : 'chikage',
    };
  }

  const picked = pickCandidate(
    CROW_REPLIES[category],
    crowBond,
    recentModelTexts,
    crowAwareness
  );
  let text = picked.text;

  if (
    crowAwareness >= 65 &&
    (category === 'fourthwall' || category === 'fallback') &&
    Math.random() < 0.35 &&
    !recentModelTexts.some((t) => t.includes(realClock))
  ) {
    text = `...ล่วงเลยมาถึง ${realClock} น. แล้วหรือนี่ ทว่าความมืดเหนือหิมะเคนเฮิร์สต์ยังคงหยุดนิ่งรอรับฟังคำกระซิบจากฟากฟ้าอยู่เสมอ จงพูดต่อเถิด... ดวงตาที่เฝ้ามองข้ามมิติมาหาข้า`;
  } else if (stats.isBloodMoon && Math.random() < 0.35 && category === 'fallback') {
    text =
      '...จันทราสีชาดเหนือยอดวิหารคืนนี้ช่างส่องประกายงดงามราวกับจะเฉลิมฉลองให้สายเลือดของเราสองคน ว่าอย่างไรเล่า หมอน้อย คืนนี้เจ้าปรารถนาสิ่งใดจากคมดาบชิคาเงะกัน?';
  }

  return {
    reply: personalizeTextWithPlayerName(
      text,
      stats.playerName,
      `offline|crow|${category}|${recentHistory.length}`
    ),
    emotion: picked.emotion,
    pose: picked.pose,
  };
}
