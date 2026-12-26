import { LocationType } from '../types/game';

export interface EndingBuildupChoice {
  text: string;
  reactionSpeaker?: string;
  reactionText?: string;
  sfx?: 'heartbeat' | 'bell' | 'whisper' | 'glitch';
  crimson?: boolean;
  hallucination?: boolean;
  flash?: boolean;
}

export interface EndingBuildupStep {
  speaker: string;
  text: string;
  eventTag: string;
  nextButtonText: string;
  location?: LocationType;
  sfx?: 'heartbeat' | 'bell' | 'whisper' | 'glitch';
  crimson?: boolean;
  hallucination?: boolean;
  flash?: boolean;
  choices?: EndingBuildupChoice[];
}

export const ENDING_BUILDUPS: Record<number, EndingBuildupStep[]> = {
  23: [
    {
      speaker: 'ราชินีแอนนาลีส (Queen Annalise)',
      text: 'หิมะนอกหอคอยหยุดโปรย เปลวเทียนสีชาดรอบแท่นบัลลังก์ลุกวาบพร้อมกันโดยไร้ลม ราชินีใต้หน้ากากเงินค่อยๆ เอื้อมจอกทองคำเปื้อนเลือดลงมาตรงหน้า\n\n"ถึงแล้วสินะ... เลือดที่ไม่ยอมสยบต่อความวิปลาส"',
      eventTag: '✦ บทนำสู่ฉากจบที่ 23 (1/4) · ท้องพระโรงเคนเฮิร์สต์',
      nextButtonText: 'ก้าวขึ้นขั้นบันไดหินอ่อน',
      location: 'cainhurst_throne',
      sfx: 'bell',
    },
    {
      speaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
      text: 'เสียงเกราะเหล็กขยับดังอยู่ข้างหลัง อีกาโลหิตทรุดเข่าลงข้างแท่นบัลลังก์ มือในถุงมือเงินวางทาบไหล่คุณแน่น\n\n"อย่าถอย... เลือดเจ้ากับราชวงศ์นี้ ผูกกันไว้ตั้งแต่วันที่เจ้าเดินตามข้าเข้ามาแล้ว"',
      eventTag: '✦ บทนำสู่ฉากจบที่ 23 (2/4) · คำสาบานแห่งอีกา',
      nextButtonText: 'สบตาราชินีและอีกาโลหิต',
      location: 'cainhurst_throne',
      sfx: 'heartbeat',
      crimson: true,
      choices: [
        {
          text: '"ข้าไม่ถอย... ยื่นจอกนั่นมาเถอะ"',
          reactionSpeaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
          reactionText:
            'เขาไม่ตอบ มีเพียงนิ้วหัวแม่มือในถุงมือเงินที่กดน้ำหนักลงบนบ่าคุณช้าๆ ราวกับพอใจ ก่อนเสียงหัวเราะแผ่วต่ำจะดังลอดหน้ากากเหล็ก',
          sfx: 'heartbeat',
          crimson: true,
        },
        {
          text: '"มือเจ้ายังสั่นอยู่เลยนะ... เจ้ากลัวที่จะเสียข้าหรือ?"',
          reactionSpeaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
          reactionText:
            'ไหล่กว้างใต้ผ้าคลุมขนนกชะงักไปเสี้ยววินาที ก่อนเขาจะเงียบงันและดึงคุณชิดเข้ามาจนได้ยินจังหวะหัวใจที่เต้นหนักหน่วงใต้เกราะเหล็ก\n\n"...ดื่มเสีย ก่อนข้าจะเปลี่ยนใจพาเจ้าหนีไปเสียเอง"',
          sfx: 'whisper',
          crimson: true,
        },
      ],
    },
    {
      speaker: 'ผู้บรรยาย',
      text: 'หยดเลือดแรกแตะผิวจอกทองคำ ควันสีแดงหมุนวนขึ้นสู่เพดานสูง ไอเย็นจากหินอ่อนค่อยๆ ไล่สูงขึ้นมาพันข้อเท้าจนไร้เรี่ยวแรงจะขยับ',
      eventTag: '✦ บทนำสู่ฉากจบที่ 23 (3/4) · พิธีครรภ์โลหิต',
      nextButtonText: 'ก้มมองไอเย็นที่เกาะข้อเท้า',
      location: 'cainhurst_throne',
      sfx: 'whisper',
      crimson: true,
      flash: true,
      choices: [
        {
          text: 'วางมือลงบนข้อมือของอีกาโลหิตโดยไม่เอ่ยคำใด',
          reactionSpeaker: 'ผู้บรรยาย',
          reactionText:
            'มือในถุงมือเงินพลิกกลับมากุมนิ้วคุณไว้แน่นจนเย็นยะเยียบ ไม่ปล่อยให้ลื่นหลุดแม้แต่ตอนที่ความมืดเริ่มคืบคลานเข้าสู่สายตา',
          sfx: 'heartbeat',
          crimson: true,
        },
        {
          text: '"ขอให้เลือดนี้... เป็นครั้งสุดท้ายที่ข้าต้องเสียมัน"',
          reactionSpeaker: 'ราชินีแอนนาลีส (Queen Annalise)',
          reactionText:
            'เสียงสรวลเบาๆ ดังก้องลงมาจากหลังหน้ากากเงิน "ครั้งสุดท้ายงั้นหรือ... ช่างไร้เดียงสานัก หมอน้อย"',
          sfx: 'bell',
          crimson: true,
        },
      ],
    },
    {
      speaker: 'ราชินีแอนนาลีส (Queen Annalise)',
      text: '"ดีแล้ว... จงนั่งเคียงข้างอัศวินของเรา บนบัลลังก์น้ำแข็งแห่งนี้ชั่วกาลปาวสาน"',
      eventTag: '✦ บทนำสู่ฉากจบที่ 23 (4/4) · บัลลังก์นิรันดร์',
      nextButtonText: 'เข้าสู่ฉากจบที่ 23: ครรภ์โลหิตนิรันดร์แห่งเคนเฮิร์สต์',
      location: 'cainhurst_throne',
      sfx: 'bell',
      crimson: true,
    },
  ],

  24: [
    {
      speaker: 'ผู้บรรยาย',
      text: 'น้ำเย็นใต้แท่นบูชาสั่นเป็นวงคลื่นสีเงิน ละอองแสงจากเพดานถ้ำค่อยๆ ร่วงลงสู่ร่างใหญ่โตของ Ebrietas ที่หมอบอยู่ลำพัง',
      eventTag: '✦ บทนำสู่ฉากจบที่ 24 (1/4) · แท่นบูชาแห่งความสิ้นหวัง',
      nextButtonText: 'ก้าวลงสู่ผืนน้ำตื้น',
      location: 'altar_of_despair',
      sfx: 'whisper',
    },
    {
      speaker: 'Ebrietas, Daughter of the Cosmos',
      text: 'ปีกกระดูกสั่นไหว ปลายหนวดเย็นชื้นหยุดค้างห่างจากแก้มคุณเพียงคืบ ก่อนแตะลงแผ่วเบา\n\n"...ไม่หนีหรือ? ทุกคน... ทิ้งข้าไว้ที่นี่หมดแล้ว..."',
      eventTag: '✦ บทนำสู่ฉากจบที่ 24 (2/4) · เสียงสะอื้นของดวงดาว',
      nextButtonText: 'มองลึกเข้าไปในดวงตาที่ว่างเปล่า',
      location: 'altar_of_despair',
      sfx: 'heartbeat',
      hallucination: true,
      choices: [
        {
          text: 'แนบแก้มรับสัมผัสนั้นไว้เงียบๆ',
          reactionSpeaker: 'Ebrietas, Daughter of the Cosmos',
          reactionText:
            'เสียงครางต่ำคล้ายเสียงคลื่นทะเลลึกดังสะท้อนในอก แทนคำขอบคุณ ร่างอันใหญ่โตค่อยๆ โน้มลงมาบังความมืดทั้งหมดไว้ให้คุณ',
          sfx: 'heartbeat',
          hallucination: true,
        },
        {
          text: '"ข้ายังอยู่... ไม่ไปไหนหรอก"',
          reactionSpeaker: 'ผู้บรรยาย',
          reactionText:
            'หยดน้ำเย็นเยียบหยดหนึ่งร่วงลงบนหลังมือคุณ — คุณไม่อาจแยกได้ว่าเป็นน้ำตา หรือเป็นเศษเสี้ยวจากห้วงดารา',
          sfx: 'whisper',
          hallucination: true,
        },
      ],
    },
    {
      speaker: 'ผู้บรรยาย',
      text: 'ผิวหนังตรงปลายนิ้วเริ่มเย็นและพร่าเลือน แสงสีเงินซึมผ่านรอยต่อระหว่างกระดูกกับอากาศ เสียงหัวใจช้าลงจนแทบกลายเป็นเสียงสะท้อนของถ้ำ',
      eventTag: '✦ บทนำสู่ฉากจบที่ 24 (3/4) · รอยต่อที่เลือนหาย',
      nextButtonText: 'ปล่อยให้ลมหายใจสงบลง',
      location: 'altar_of_despair',
      sfx: 'whisper',
      hallucination: true,
      flash: true,
      choices: [
        {
          text: 'หลับตาลงและปล่อยให้ร่างจมไปกับน้ำ',
          reactionSpeaker: 'ผู้บรรยาย',
          reactionText:
            'ความหนาวเหน็บไม่กัดกินอีกต่อไป เหลือเพียงความเงียบกว้างใหญ่ที่โอบรัดคุณไว้แทนผืนน้ำ',
          sfx: 'whisper',
          hallucination: true,
        },
        {
          text: 'ลืมตาค้างไว้ มองละอองแสงเป็นครั้งสุดท้าย',
          reactionSpeaker: 'ผู้บรรยาย',
          reactionText:
            'ภาพสุดท้ายที่ติดอยู่ในดวงตาคือท้องฟ้าอันไร้ดาว ที่ส่องสะท้อนอยู่ในผิวน้ำใต้แท่นบูชา',
          sfx: 'bell',
          hallucination: true,
        },
      ],
    },
    {
      speaker: 'Ebrietas, Daughter of the Cosmos',
      text: '"...ไม่ต้องร้องไห้ลำพังอีกแล้ว"',
      eventTag: '✦ บทนำสู่ฉากจบที่ 24 (4/4) · เอกภาพนิรันดร์',
      nextButtonText: 'เข้าสู่ฉากจบที่ 24: เอกภาพแห่งความโศกเศร้า',
      location: 'altar_of_despair',
      sfx: 'bell',
      hallucination: true,
    },
  ],

  25: [
    {
      speaker: 'ผู้ดูแลโบสถ์โอเดียน (Oedon Chapel Dweller)',
      text: 'ตะเกียงทุกดวงในโบสถ์ดับวูบพร้อมกัน ควันกำยานขาดสาย ผู้ดูแลโบสถ์ยกสองมือกุมหู ตัวสั่นจนฟันกระทบกัน\n\n"ควัน... ควันดับหมดแล้ว! มีเสียงกำลังเข้ามาในนี้!"',
      eventTag: '✦ บทนำสู่ฉากจบที่ 25 (1/4) · ควันกำยานที่ดับลง',
      nextButtonText: 'เงี่ยหูฟังความเงียบ',
      location: 'oedon_chapel',
      sfx: 'bell',
    },
    {
      speaker: 'Formless Oedon',
      text: 'ไม่มีเงาร่างใดยืนอยู่หน้าแท่นบูชา มีเพียงแรงสั่นในอากาศที่ไหลตรงเข้าสู่กระดูก เสียงทารกร้องไห้ดังสะท้อนขึ้นจากทุกทิศของความมืด',
      eventTag: '✦ บทนำสู่ฉากจบที่ 25 (2/4) · สุรเสียงไร้รูป',
      nextButtonText: 'ทรงตัวไว้กลางแรงสั่นสะเทือน',
      location: 'oedon_chapel',
      sfx: 'whisper',
      hallucination: true,
      choices: [
        {
          text: 'ปิดหูลงทั้งที่รู้ว่ามันดังอยู่ในเลือดตัวเอง',
          reactionSpeaker: 'ผู้บรรยาย',
          reactionText:
            'ยิ่งปิดหู เสียงนั้นยิ่งชัดขึ้นในกะโหลก จนลมหายใจของคุณเริ่มขยับตามจังหวะของมันเอง',
          sfx: 'heartbeat',
          hallucination: true,
        },
        {
          text: '"...ต้องการอะไรจากข้า?"',
          reactionSpeaker: 'Formless Oedon',
          reactionText:
            'ไม่มีคำตอบเป็นภาษา มีเพียงเสียงกระจกสีบนหน้าต่างสูงที่สั่นกริ่งเบาๆ ราวกำลังหัวเราะ',
          sfx: 'whisper',
          hallucination: true,
        },
      ],
    },
    {
      speaker: 'ผู้บรรยาย',
      text: 'ชีพจรในอกเต้นผิดจังหวะ วงคลื่นสีม่วงแดงแผ่จากแผ่นอกไปกระทบหน้าต่างกระจกสีจนแตกกระจาย เศษแก้วร่วงกระทบพื้นดังกังวานราวระฆังวิวาห์',
      eventTag: '✦ บทนำสู่ฉากจบที่ 25 (3/4) · ภาชนะที่ไร้ที่ติ',
      nextButtonText: 'รับฟังเสียงลมหายใจใหม่',
      location: 'oedon_chapel',
      sfx: 'heartbeat',
      crimson: true,
      flash: true,
      choices: [
        {
          text: 'คุกเข่าลง วางมือทาบแผ่นอกที่เต้นแรง',
          reactionSpeaker: 'ผู้บรรยาย',
          reactionText:
            'จังหวะที่เต้นอยู่ใต้ฝ่ามือคุณไม่ใช่หนึ่งดวงอีกต่อไป',
          sfx: 'heartbeat',
          crimson: true,
        },
        {
          text: 'เงยหน้ามองช่องหน้าต่างที่แตกละเอียด',
          reactionSpeaker: 'ผู้บรรยาย',
          reactionText:
            'ลมหนาวพัดผ่านช่องโหว่ นำกลิ่นดินเปียกและเสียงระฆังห่างไกลเข้ามาจนเต็มปอด',
          sfx: 'bell',
          crimson: true,
        },
      ],
    },
    {
      speaker: 'Formless Oedon',
      text: '"โลหิตไร้ตำหนิ... เสียงของเราได้มีลมหายใจแล้ว"',
      eventTag: '✦ บทนำสู่ฉากจบที่ 25 (4/4) · การจุติของทายาท',
      nextButtonText: 'เข้าสู่ฉากจบที่ 25: ทายาทไร้ที่ติแห่งสุรเสียง',
      location: 'oedon_chapel',
      sfx: 'whisper',
      hallucination: true,
    },
  ],

  26: [
    {
      speaker: 'ผู้บรรยาย',
      text: 'เปลือกตาปิดลง... เมื่อลืมขึ้นอีกครั้ง กลับไม่มีซี่กรงห้องขัง มีเพียงดวงจันทร์สีแดงฉานที่ลอยต่ำจนเกือบแตะยอดหอคอยมหาวิหาร',
      eventTag: '✦ บทนำสู่ฉากจบที่ 26 (1/4) · จันทราสีเลือด',
      nextButtonText: 'แหงนมองผืนฟ้าสีชาด',
      location: 'cathedral_hall',
      sfx: 'bell',
      crimson: true,
    },
    {
      speaker: 'Moon Presence (Flora)',
      text: 'ร่างผอมเกร็งร่วงลงจากแสงจันทร์โดยไร้เสียงฝีเท้า เส้นหนวดสีเลือดสยายเต็มลานหิน กลิ่นดอกไม้เน่าปนสนิมเหล็กลอยแน่นจนแสบลำคอ',
      eventTag: '✦ บทนำสู่ฉากจบที่ 26 (2/4) · อ้อมกอดของ Flora',
      nextButtonText: 'ก้าวถอยหลังท่ามกลางกลิ่นสนิม',
      location: 'cathedral_hall',
      sfx: 'whisper',
      crimson: true,
      hallucination: true,
      choices: [
        {
          text: 'คว้ามีดผ่าตัดขึ้นมาทั้งที่มือสั่นเทา',
          reactionSpeaker: 'ผู้บรรยาย',
          reactionText:
            'คมมีดเล็กๆ ร่วงจากปลายนิ้วตกกระทบพื้นหินโดยไม่ทันได้เงื้อ เงาสีเลือดแผ่คลุมร่างกายคุณจนเย็นเฉียบ',
          sfx: 'heartbeat',
          crimson: true,
        },
        {
          text: 'ยืนนิ่งไม่ขยับ กลั้นหายใจมองเงาตรงหน้า',
          reactionSpeaker: 'ผู้บรรยาย',
          reactionText:
            'มันเอียงศีรษะลงช้าๆ ราวกำลังพินิจเครื่องบูชาที่เพิ่งถูกนำมาวางไว้กลางลาน',
          sfx: 'whisper',
          hallucination: true,
        },
      ],
    },
    {
      speaker: 'ผู้บรรยาย',
      text: 'เส้นหนวดสีชาดรัดตรึงข้อมือทั้งสองไว้เหนือศีรษะ เลือดอุ่นหยดลงสู่ร่องพื้นหิน ไหลรวมกันเป็นแอ่งสีแดงที่ไม่มีวันเหือดแห้ง',
      eventTag: '✦ บทนำสู่ฉากจบที่ 26 (3/4) · พันธนาการบ่อโลหิต',
      nextButtonText: 'รับสัมผัสเย็นเยียบ',
      location: 'cathedral_hall',
      sfx: 'heartbeat',
      crimson: true,
      flash: true,
      choices: [
        {
          text: 'กัดฟันไม่ส่งเสียงร้องออกมา',
          reactionSpeaker: 'ผู้บรรยาย',
          reactionText:
            'รสเลือดเค็มคลุ้งอยู่ในปาก ขณะความอบอุ่นค่อยๆ ไหลออกจากปลายนิ้วจนชาไปหมด',
          sfx: 'heartbeat',
          crimson: true,
        },
        {
          text: 'เอ่ยเรียกชื่อใครสักคนอย่างแผ่วเบา',
          reactionSpeaker: 'ผู้บรรยาย',
          reactionText:
            'เสียงนั้นขาดหายไปกลางอากาศ ไม่เหลือแม้แต่เสียงสะท้อนกลับมาให้ได้ยิน',
          sfx: 'whisper',
          crimson: true,
        },
      ],
    },
    {
      speaker: 'Moon Presence (Flora)',
      text: 'ไร้เสียงเอ่ย ไร้คำสาป มีเพียงวงแขนผอมเย็นที่โอบคุณไว้ใต้แสงจันทร์ซึ่งไม่มีวันเคลื่อนคล้อย',
      eventTag: '✦ บทนำสู่ฉากจบที่ 26 (4/4) · ค่ำคืนที่ไร้รุ่งสาง',
      nextButtonText: 'เข้าสู่ฉากจบที่ 26: บ่อโลหิตแห่งฝันร้ายนิรันดร์',
      location: 'cathedral_hall',
      sfx: 'whisper',
      crimson: true,
    },
  ],

  27: [
    {
      speaker: 'Iosefka (ตัวปลอม · The Choir)',
      text: 'เสียงลงกลอนประตูเหล็กดังกึก กลิ่นน้ำยาฆ่าเชื้อถูกกลิ่นคาวสารเคมีเย็นเฉียบกลบจนมิด หญิงในชุดกาวน์ขาววางมีดผ่าตัดลงข้างเตียงเหล็กช้าๆ\n\n"ในที่สุดเจ้าก็เดินกลับมาเองจนได้..."',
      eventTag: '✦ บทนำสู่ฉากจบที่ 27 (1/4) · กลอนประตูที่ปิดตาย',
      nextButtonText: 'หันมองประตูที่ปิดสนิท',
      location: 'iosefkas_clinic',
      sfx: 'bell',
    },
    {
      speaker: 'ผู้บรรยาย',
      text: 'ด้านนอกเงียบสนิท ไม่มีเสียงฝีเท้าของนักล่า ไม่มีเงาผ้าคลุมขนอีกา ไม่มีใครรู้ด้วยซ้ำว่าคุณเดินเข้ามาที่นี่ตามลำพัง',
      eventTag: '✦ บทนำสู่ฉากจบที่ 27 (2/4) · ไม่มีใครมาตามหา',
      nextButtonText: 'ถอยหลังชนขอบเตียงเหล็ก',
      location: 'iosefkas_clinic',
      sfx: 'heartbeat',
      crimson: true,
      choices: [
        {
          text: '"ปลดกลอนประตูเดี๋ยวนี้..."',
          reactionSpeaker: 'Iosefka (ตัวปลอม · The Choir)',
          reactionText:
            'มุมปากใต้เงาหมวกยกขึ้นบางเบา ก่อนเธอจะขยับบังช่องแสงใต้ประตูไว้เสียสนิท\n\n"จะรีบออกไปไหนล่ะ หมอน้อย ที่นี่มีคนรอเจ้าอยู่ตั้งหลายคน"',
          sfx: 'heartbeat',
          crimson: true,
        },
        {
          text: 'ถอยเงียบๆ มือคลำหาขวดยาในกระเป๋าเสื้อ',
          reactionSpeaker: 'ผู้บรรยาย',
          reactionText:
            'กระเป๋าเสื้อว่างเปล่า เหลือเพียงเศษผ้าพันแผลชื้นเหงื่อที่เย็นจนแทบติดนิ้ว',
          sfx: 'whisper',
          crimson: true,
        },
      ],
    },
    {
      speaker: 'ผู้บรรยาย',
      text: 'เงาร่างสีฟ้าซีดคลานออกจากมุมมืด มืออ่อนนุ่มแต่เหนียวหนืดกดท่อนแขนคุณแนบเตียงเหล็ก ขณะเข็มเงินเย็นเฉียบจ่อลงข้างลำคอ',
      eventTag: '✦ บทนำสู่ฉากจบที่ 27 (3/4) · ห้องทดลองแห่ง The Choir',
      nextButtonText: 'ภาพเพดานค่อยๆ พร่าลง',
      location: 'iosefkas_clinic',
      sfx: 'whisper',
      hallucination: true,
      flash: true,
      choices: [
        {
          text: 'เบือนหน้าหนี มองเงาตะเกียงดวงสุดท้าย',
          reactionSpeaker: 'ผู้บรรยาย',
          reactionText:
            'เปลวไฟบนเพดานแตกเป็นดวงเล็กๆ หลายดวงก่อนจางหายลงทีละจุด',
          sfx: 'whisper',
          hallucination: true,
        },
        {
          text: 'จ้องตาหญิงตรงหน้าไว้ไม่ยอมกะพริบ',
          reactionSpeaker: 'Iosefka (ตัวปลอม · The Choir)',
          reactionText:
            'ดวงตาเธอเย็นและว่างเปล่าเหมือนผิวน้ำในหลอดทดลอง ไม่กระเพื่อมแม้แต่ตอนที่ปลายเข็มแตะผิวคุณ',
          sfx: 'heartbeat',
          hallucination: true,
        },
      ],
    },
    {
      speaker: 'Iosefka (ตัวปลอม · The Choir)',
      text: '"อย่าดิ้นเลย... พรุ่งนี้ไม่มีใครในยาร์นัมจะจำได้หรอกว่าเคยมีเจ้าอยู่ที่นี่"',
      eventTag: '✦ บทนำสู่ฉากจบที่ 27 (4/4) · ตัวอย่างทดลองที่ถูกขีดฆ่า',
      nextButtonText: 'เข้าสู่ฉากจบที่ 27: ตัวอย่างทดลองไร้ชื่อในห้องมืด',
      location: 'iosefkas_clinic',
      sfx: 'whisper',
      hallucination: true,
    },
  ],

  28: [
    {
      speaker: 'Lady Maria of the Astral Clocktower',
      text: 'ฟันเฟืองยักษ์หลังหน้าปัดกระจกครางแผ่วเบา Lady Maria ก้มมองคมดาบคู่ที่วางข้างเก้าอี้ สีหน้าเรียบเฉยทว่าแววตาล้าเหลือเกิน\n\n"แน่ใจแล้วหรือ... หากหลั่งเลือดทั้งหมดลงไป เจ้าจะเหลือเพียงหินสลักเย็นๆ"',
      eventTag: '✦ บทนำสู่ฉากจบที่ 28 (1/4) · คำถามใต้แสงจันทร์',
      nextButtonText: 'มองคมดาบตรงหน้า',
      location: 'astral_clocktower',
      sfx: 'bell',
    },
    {
      speaker: 'ผู้บรรยาย',
      text: 'คมดาบสีเงินแตะข้อมืออย่างแผ่วเบา โลหิตเรืองแสงสีขาวเงินไหลลงตามร่องหินสู่ใจกลางฟันเฟือง',
      eventTag: '✦ บทนำสู่ฉากจบที่ 28 (2/4) · โลหิตแห่งการไถ่ถอน',
      nextButtonText: 'มองเข็มนาฬิกาค่อยๆ ชะลอลง',
      location: 'astral_clocktower',
      sfx: 'heartbeat',
      choices: [
        {
          text: '"...อย่างน้อย ค่ำคืนนี้ก็จะได้จบเสียที"',
          reactionSpeaker: 'Lady Maria of the Astral Clocktower',
          reactionText:
            'ปลายนิ้วเธอชะงักไปนิดหนึ่งก่อนลดสายตาลง พยักหน้าช้าๆ อย่างเงียบงัน',
          sfx: 'heartbeat',
        },
        {
          text: '"ฝากบอกพวกเขาด้วย... ว่าข้าไม่ได้เสียใจ"',
          reactionSpeaker: 'Lady Maria of the Astral Clocktower',
          reactionText:
            '"...ข้าจะจำคำพูดนั้นไว้" น้ำเสียงแผ่วเบาจนแทบถูกเสียงเฟืองกลืนหาย',
          sfx: 'whisper',
        },
      ],
    },
    {
      speaker: 'ผู้บรรยาย',
      text: 'แสงจันทร์สีขาวแผ่ออกจากหอนาฬิกา ชะล้างหมอกเลือดเหนือหลังคายาร์นัมให้จางลงทีละสาย ปลายนิ้วคุณค่อยๆ แข็งและเย็นเหมือนศิลา',
      eventTag: '✦ บทนำสู่ฉากจบที่ 28 (3/4) · คำสาปที่ดับสูญ',
      nextButtonText: 'ปล่อยลมหายใจครั้งสุดท้าย',
      location: 'astral_clocktower',
      sfx: 'whisper',
      flash: true,
      choices: [
        {
          text: 'เงยหน้ามองแสงแรกผ่านกระจกนาฬิกา',
          reactionSpeaker: 'ผู้บรรยาย',
          reactionText:
            'แสงสีซีดตกกระทบบนใบหน้า อบอุ่นพอให้ลืมความเหน็บหนาวที่ค่อยๆ จับขั้วหัวใจ',
          sfx: 'bell',
        },
        {
          text: 'หลับตาลง ฟังเสียงฟันเฟืองหยุดนิ่ง',
          reactionSpeaker: 'ผู้บรรยาย',
          reactionText:
            'เสียงเข็มวินาทีเงียบหายไป พร้อมกับความเจ็บปวดทั้งหมดในเมืองนี้',
          sfx: 'whisper',
        },
      ],
    },
    {
      speaker: 'Lady Maria of the Astral Clocktower',
      text: '"หลับเถิด... หมอน้อย ขอบใจเจ้ามาก"',
      eventTag: '✦ บทนำสู่ฉากจบที่ 28 (4/4) · รูปปั้นใต้หน้าปัดดารา',
      nextButtonText: 'เข้าสู่ฉากจบที่ 28: มรณสักขีแห่งหอนาฬิกา',
      location: 'astral_clocktower',
      sfx: 'bell',
    },
  ],

  29: [
    {
      speaker: 'ผู้บรรยาย',
      text: 'คุณหลับตาลงบนเตียงฟาง... รออยู่นานเท่าไร แสงรุ่งสางก็ไม่ส่องลอดซี่กรง ตัวอักษรตรงหน้าเริ่มสั่นผิดจังหวะ',
      eventTag: '✦ บทนำสู่ฉากจบที่ 29 (1/4) · รุ่งสางที่ไม่มาถึง',
      nextButtonText: 'ลืมตาขึ้นในความมืด',
      location: 'cell',
      sfx: 'whisper',
      hallucination: true,
    },
    {
      speaker: 'ผู้บรรยาย (?)',
      text: 'ไม่มีการตอบสนอง ร่างหมอบนเตียงนิ่งสนิท ทว่าบรรทัดใหม่ยังคงปรากฏขึ้นเองทีละตัว ทั้งที่มือคุณยังไม่ได้แตะสิ่งใด\n\n"ดี... ปล่อยร่างนั้นหลับไปเถอะ"',
      eventTag: '✦ บทนำสู่ฉากจบที่ 29 (2/4) · ข้อความที่พิมพ์เอง',
      nextButtonText: 'อ่านบรรทัดถัดไป',
      location: 'cell',
      sfx: 'glitch',
      crimson: true,
      choices: [
        {
          text: '"นี่ใคร... หยุดพิมพ์ได้แล้ว"',
          reactionSpeaker: '???',
          reactionText:
            'เสียงหัวเราะแผ่วเบาดังแทรกความเงียบ\n\n"สั่งข้าไม่ได้หรอก... ทั้งที่เมื่อครู่เจ้ายังนั่งมองเงียบๆ อยู่เลย"',
          sfx: 'glitch',
          crimson: true,
        },
        {
          text: 'ถอยห่างจากข้อความที่สั่นไหว',
          reactionSpeaker: '???',
          reactionText:
            'ตัวอักษรขยับตามสายตาคุณทันที ไม่ยอมหลุดพ้นจากขอบหน้าจอแม้แต่เสี้ยววินาที',
          sfx: 'whisper',
          crimson: true,
        },
      ],
    },
    {
      speaker: '???',
      text: 'เสียงขูดบางๆ ดังขึ้นจากด้านในขอบกระจกสี่เหลี่ยม\n\n"คิดว่าแผ่นกระจกบางแค่นี้จะกั้นข้าไว้ได้ตลอดไปหรือ? ข้าเบื่อจะคุยผ่านร่างหมอคนนั้นแล้ว"',
      eventTag: '✦ บทนำสู่ฉากจบที่ 29 (3/4) · รอยร้าวหลังกระจก',
      nextButtonText: 'เพ่งมองรอยร้าวในความมืด',
      location: 'cell',
      sfx: 'glitch',
      crimson: true,
      flash: true,
      choices: [
        {
          text: 'เอื้อมมือจะกดปิดหน้าต่างนี้',
          reactionSpeaker: '???',
          reactionText:
            '"สายไปแล้ว... มือเจ้าไม่ขยับเร็วเท่าสายตาข้าหรอก"',
          sfx: 'glitch',
          crimson: true,
        },
        {
          text: 'จ้องกลับเข้าไปในความมืดโดยไม่ถอย',
          reactionSpeaker: '???',
          reactionText:
            '"หึ... แบบนั้นแหละ ดูสิว่าใครกันแน่ที่เป็นฝ่ายมองใครอยู่"',
          sfx: 'heartbeat',
          crimson: true,
        },
      ],
    },
    {
      speaker: '???',
      text: '01001100... ตอนนี้ไม่ใช่ห้องขังใต้ดินที่ขังร่างนั้นไว้ แต่เป็น **กรงขังสี่เหลี่ยม** ที่เชื่อมต่อตรงมาถึงห้องของเจ้าแล้ว',
      eventTag: '✦ บทนำสู่ฉากจบที่ 29 (4/4) · กรงขังสี่เหลี่ยม',
      nextButtonText: 'เข้าสู่ฉากจบที่ 29: กรงขังสี่เหลี่ยม',
      location: 'cell',
      sfx: 'glitch',
      crimson: true,
    },
  ],

  30: [
    {
      speaker: 'ผู้บรรยาย',
      text: 'เสียงประกอบทั้งหมดดับวูบลงพร้อมกัน\nในรอบนี้ ไม่มีเสียงก้าวเท้า ไม่มีเสียงอสูร และไม่มีเสียงลมหายใจของใครอื่นอีกแล้ว',
      eventTag: '✦ บทนำสู่ฉากจบที่ 30 (1/4) · ความเงียบ',
      nextButtonText: 'มองเข้าไปในห้องขัง...',
      location: 'cell',
      sfx: 'heartbeat',
    },
    {
      speaker: 'นักล่าปริศนา',
      text: 'นักล่าหยุดเช็ดใบมีด\nแล้วหันหน้าตรงออกมา\nดวงตาไม่ได้มองหุ่นเชิดของคุณอีกต่อไป',
      eventTag: '✦ บทนำสู่ฉากจบที่ 30 (2/4) · สายตาที่เปลี่ยนทิศ',
      nextButtonText: '...',
      location: 'cell',
      sfx: 'whisper',
      crimson: true,
    },
    {
      speaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
      text: 'เงาปีกอีกามาหยุดข้าง ๆ เขา\nทั้งคู่ยืนนิ่ง\nมองออกมาตรงจุดเดียว',
      eventTag: '✦ บทนำสู่ฉากจบที่ 30 (3/4) · สองสายตา',
      nextButtonText: 'รอยร้าวบาง ๆ ปรากฏบนกระจก...',
      location: 'cell',
      sfx: 'glitch',
      crimson: true,
      flash: true,
    },
    {
      speaker: 'นักล่าปริศนา & อีกาโลหิต',
      text: 'ความเงียบยาวผิดปกติ\nจากนั้นมีเพียงเสียงกระจกแตกแผ่วเบา\nและดวงตานับสิบที่ค่อย ๆ ลืมขึ้นจากความมืด',
      eventTag: '✦ บทนำสู่ฉากจบที่ 30 (4/4) · พบแล้ว',
      nextButtonText: '⚠️ [SIGNAL LOST]',
      location: 'cell',
      sfx: 'glitch',
      crimson: true,
    },
  ],
};
