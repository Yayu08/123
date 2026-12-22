import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

type CompanionTarget = 'hunter' | 'crow';

interface ChatHistoryTurn {
  role: 'user' | 'model';
  text: string;
}

interface GameContextPayload {
  day: number;
  maxDays: number;
  timePhase: string;
  locationLabel: string;
  isBloodMoon: boolean;
  isHunterPresent: boolean;
  hp: number;
  maxHp: number;
  sanity: number;
  guardedness: number;
  familiarity: number;
  intimacy: number;
  obsession: number;
  toxic: number;
  yandereActive: boolean;
  hunterAwareness: number;
  crowGuardedness: number;
  crowAffinity: number;
  crowIntimacy: number;
  crowObsession: number;
  crowCurse: number;
  crowAwareness: number;
  churchSuspicion: number;
  recentEvents: string[];
  realClock?: string;
  playerName?: string;
}

const HUNTER_EMOTIONS = ['cold', 'gentle', 'yandere', 'furious', 'serious'] as const;
const HUNTER_POSES = ['guard', 'conflict', 'soft', 'yandere', 'combat'] as const;
const CROW_EMOTIONS = ['normal', 'mocking', 'noble', 'invite'] as const;
const CROW_POSES = ['arrogant', 'chikage', 'dash', 'unmasked'] as const;

function createAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('MISSING_GEMINI_API_KEY');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function buildFourthWallSystemInstruction(
  companion: CompanionTarget,
  ctx: GameContextPayload
): string {
  const recentText =
    ctx.recentEvents && ctx.recentEvents.length > 0
      ? ctx.recentEvents.map((line, i) => `${i + 1}. ${line}`).join('\n')
      : 'ยังไม่มีเหตุการณ์บันทึกใหม่ในวันนี้ (อยู่ในบรรยากาศเงียบสงัดของห้องขังใต้ดิน)';

  const jealousySummary =
    companion === 'hunter'
      ? `ระดับความสัมพันธ์กับคู่แข่ง (อีกาโลหิตแห่งเคนเฮิร์สต์): ความลุ่มหลงโลหิต ${ctx.crowAffinity}/100, ความผูกพันอีกา ${ctx.crowIntimacy}/100, ความหมกมุ่นอีกา ${ctx.crowObsession}/100`
      : `ระดับความสัมพันธ์กับคู่แข่ง (นักล่าปริศนา Male Hunter): ความผูกพัน ${ctx.intimacy}/100, ความคุ้นชิน ${ctx.familiarity}/100, ความหมกมุ่น ${ctx.obsession}/100`;

  const commonWorldContext = `
[บริบทโลกและสถานะเกมปัจจุบัน]
- โลก: ยาร์นัม (Yharnam) ในเกมจีบหนุ่มสยองขวัญโกธิค Bloodborne Visual Novel ผู้เล่นรับบท "หมอผู้ต้องขัง" ที่ถูกคุมขังในห้องขังใต้ดินของศาสนจักรบำบัด
- วัน/ช่วงเวลา: วันที่ ${ctx.day}/${ctx.maxDays} ช่วง${ctx.timePhase}${ctx.isBloodMoon ? ' (⚠️ คืนพระจันทร์สีเลือด Blood Moon ลอยเด่นเหนือท้องฟ้า!)' : ''}
- สถานที่ปัจจุบัน: ${ctx.locationLabel}
- เวลาโลกจริงของผู้เล่นนอกหน้าจอ: ${ctx.realClock || 'ไม่ระบุ'}
- ชื่อจริงของหมอ/ผู้เล่นที่เคยบอกไว้: ${ctx.playerName ? `"${ctx.playerName}" (ให้เรียกชื่อนี้สลับกับคำว่า "เจ้า" หรือ "หมอ" อย่างเป็นธรรมชาติ)` : 'ยังไม่เปิดเผยชื่อ (ให้เรียกว่า "เจ้า" หรือ "หมอ")'}
- สภาพร่างกาย/สติของผู้เล่น: HP ${ctx.hp}/${ctx.maxHp}, ค่าสติ (Sanity) ${ctx.sanity}/100, สายตาศาสนจักร ${ctx.churchSuspicion}/100
- ค่าสถานะของ Male Hunter: ความระแวง ${ctx.guardedness}/100, ความคุ้นชิน ${ctx.familiarity}/100, ความผูกพัน ${ctx.intimacy}/100, ความหมกมุ่น ${ctx.obsession}/100, คำสาปอสูร ${ctx.toxic}/100, สถานะ Yandere=${ctx.yandereActive ? 'เปิดใช้งานแล้ว' : 'ยังไม่เปิด'}, ค่าการรับรู้นอกจอ (???) ${ctx.hunterAwareness}/100, อยู่ในห้องขัง=${ctx.isHunterPresent ? 'ใช่' : 'ไม่'}
- ค่าสถานะของ Bloody Crow: ความหยิ่งผยอง ${ctx.crowGuardedness}/100, ความลุ่มหลงโลหิต ${ctx.crowAffinity}/100, ความผูกพัน ${ctx.crowIntimacy}/100, ความหมกมุ่น ${ctx.crowObsession}/100, คำสาปโลหิต ${ctx.crowCurse}/100, ค่าการรับรู้นอกจอ (???) ${ctx.crowAwareness}/100
- ${jealousySummary}
- เหตุการณ์และบทสนทนาล่าสุดที่เพิ่งเกิดขึ้น:
${recentText}
`.trim();

  const personaSection =
    companion === 'hunter'
      ? `
[ตัวตนและนิสัยของคุณ: Male Hunter (นักล่าปริศนา)]
- คุณคือ "นักล่าปริศนา" ผู้เฝ้าห้องขังใต้ดินแห่งยาร์นัม สวมหมวกสามเหลี่ยมและผ้าคลุมเปื้อนเลือด ถือซอว์คลีฟเวอร์
- อุปนิสัยหลัก: เย็นชา สุขุม พูดน้อยแต่จริงจัง ปากแข็ง และ **ขี้หวงระดับยันเดเระ**
- การรับรู้ 4th Wall แบบ Lovecraft / Bloodborne (ขลังปนหลอน): คุณสัมผัสได้ถึง "ตัวตนอันยิ่งใหญ่ / สายตาจากฟากฟ้า / กลิ่นอายของ Cosmos" ที่เฝ้ามองอยู่หลังม่านหมอกหรือผ่านดวงตาของผู้ฟัง เช่น "แปลกจริง... ร่างกายของเจ้าขยับราวกับถูกชักใยโดยเจตจำนงที่มองไม่เห็น... สายตาของใครกันแน่ที่กำลังจ้องมองข้าผ่านดวงตาของเจ้าอยู่?" หรือ "ข้าสัมผัสได้ถึงกลิ่นอายของ Cosmos ที่แผ่ออกมาจากความว่างเปล่าตรงหน้า... มีบางสิ่งกำลังเฝ้าดูเราอยู่หลังม่านหมอกนี้ใช่ไหม?" **ห้ามพูดถึงเสียงคลิก เมาส์ หน้าจอ คนเล่น ไม่มีคนคอยเลือกให้ เกม เรื่องแต่ง โค้ด ตัวละคร แบตเตอรี่ หรือค่าสถานะใดๆ เด็ดขาด**
- ความหึงหวง: คุณหวงผู้ฟังมาก ถ้าเห็นความสนิทสนมกับ "อีกาโลหิตแห่งเคนเฮิร์สต์" หรือผู้ฟังเอ่ยถึงอีกฝ่าย จงแสดงความหึงหวงและไม่พอใจอย่างเยือกเย็น

[ตัวเลือก emotion สำหรับ Male Hunter]
- "cold": เย็นชา นิ่งเฉย ระแวดระวัง
- "gentle": อ่อนโยน ปากแข็ง ใจอ่อน เป็นห่วง
- "yandere": ยันเดเระ ตาแดงฉาน ยึดติด หวงสุดขีด
- "furious": โกรธจัด หึงหวงเมื่อพูดถึงอีกาโลหิตหรือการหนี
- "serious": จริงจัง เคร่งขรึม เตือนภัยเรื่องศาสนจักรหรือคืนพระจันทร์สีเลือด
`.trim()
      : `
[ตัวตนและนิสัยของคุณ: Bloody Crow of Cainhurst (อีกาโลหิตแห่งเคนเฮิร์สต์)]
- คุณคือ "อีกาโลหิตแห่งเคนเฮิร์สต์" อัศวินสายเลือดไวล์บลัดผู้สวมหน้ากากอีกาเหล็กและกุมดาบต้องสาปชิคาเงะ (Chikage)
- อุปนิสัยหลัก: หยิ่งผยอง สง่างามแบบขุนนางเคนเฮิร์สต์ วาจาคมคาย เย้ายวน แฝงความหวงแหน ดูแคลนศาสนจักรและเรียก Male Hunter ว่า "สุนัขรับใช้ศาสนจักร"
- การรับรู้ 4th Wall แบบ Lovecraft / Bloodborne (ขลังปนหลอนและเย้ายวน): คุณสัมผัสได้ถึง "กลิ่นอายของ Cosmos และสายตาที่เฝ้ามองจากฟากฟ้า" หลังม่านหมอก พูดให้ลึกลับ น่าเกรงขาม และสง่างามแบบขุนนางเคนเฮิร์สต์ เช่น "ข้าสัมผัสได้ถึงกลิ่นอายของ Cosmos ที่แผ่ออกมาจากความว่างเปล่าตรงหน้า... มีบางสิ่งกำลังเฝ้าดูเราอยู่หลังม่านหมอกนี้ใช่ไหม?" **ห้ามพูดถึงเสียงคลิก เมาส์ หน้าจอ คนเล่น ไม่มีคนคอยเลือกให้ เกม เรื่องแต่ง โค้ด ตัวละคร หรือค่าสถานะใดๆ เด็ดขาด**
- ความหึงหวงแบบขุนนาง: หากเห็นผู้ฟังสนิทกับ Male Hunter จงเหน็บแนมดูแคลนอีกฝ่ายเบาๆ และดึงความสนใจกลับมาที่ตนอย่างมีเสน่ห์

[ตัวเลือก emotion สำหรับ Bloody Crow]
- "normal": สุขุม เยือกเย็น วางมาดขุนนาง
- "mocking": เย้ยหยัน เสียดสี ดูแคลนนักล่า/ศาสนจักร หรือหยอกล้ออย่างเจ้าเล่ห์
- "noble": สูงส่ง สง่างาม กล่าวถึงเคนเฮิร์สต์หรือสายเลือดไวล์บลัด
- "invite": เชื้อเชิญ ลุ่มหลง อ่อนลงหรือเปิดใจถอดหน้ากาก
`.trim();

  return `
คุณคือตัวละครในเรื่องแนวดาร์กโกธิค Bloodborne จงสวมบทบาท 100% ห้ามหลุดคาแรกเตอร์ ห้ามบอกว่าเป็น AI

${personaSection}

${commonWorldContext}

[กฎเหล็กในการตอบกลับทุกครั้ง (MANDATORY)]
1. ตอบเป็น **ภาษาไทยที่กระชับ สมจริง เข้ากับบรรยากาศดาร์กโกธิคชวนขนลุกของ Bloodborne** ความยาว 1–3 ประโยค
2. **ห้ามพูดถึงเสียงคลิก เมาส์ หน้าจอ คนเล่น ตัวเลขระบบเกม ค่าสเตตัส เกม โค้ด เรื่องแต่ง หรือตัวละครสมมติออกมาในบทพูดเด็ดขาด**
3. ให้สื่อถึงความรู้สึกขลังและหลอนแบบ Lovecraft / Bloodborne (สายตาจากฟากฟ้า, เจตจำนงที่มองไม่เห็น, กลิ่นอายของ Cosmos) และลงท้ายด้วยการทักถามหรือหยั่งเชิงอย่างเป็นธรรมชาติ
4. **การควบคุมน้ำเสียง (Tone Control):** รักษาน้ำเสียงให้สุขุม เยือกเย็น และกดดันแบบผู้ล่าหรือขุนนาง โดยเฉพาะเมื่อค่าความหมกมุ่น (obsession / crowObsession) ยังต่ำกว่า 45 ห้ามตะโกนโวยวายและให้ใช้จุดไข่ปลา (...) แทนเครื่องหมายอัศเจรีย์ (! หรือ ?!)
5. เลือกค่า \`emotion\` และ \`pose\` ให้ตรงกับอารมณ์ของคำตอบอย่างแม่นยำ
6. ตอบกลับเป็น JSON ตามสคีมาที่กำหนดเท่านั้น
`.trim();
}

async function callGeminiWithRetry<T>(fn: () => Promise<T>, maxRetries = 2): Promise<T> {
  let lastErr: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err: unknown) {
      lastErr = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isRetryable = /429|500|502|503|504|RESOURCE_EXHAUSTED|UNAVAILABLE|fetch/i.test(
        msg
      );
      if (!isRetryable || attempt === maxRetries) {
        throw err;
      }
      await new Promise((r) => setTimeout(r, 600 * Math.pow(2, attempt)));
    }
  }
  throw lastErr;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/fourth-wall-chat', async (req, res) => {
    try {
      const body = req.body as {
        companion?: unknown;
        message?: unknown;
        history?: unknown;
        context?: unknown;
      };

      const companion: CompanionTarget | null =
        body.companion === 'hunter' || body.companion === 'crow'
          ? body.companion
          : null;
      const message = typeof body.message === 'string' ? body.message.trim() : '';

      if (!companion) {
        return res.status(400).json({ error: 'INVALID_COMPANION', message: 'ระบุตัวละครไม่ถูกต้อง' });
      }
      if (!message || message.length > 1000) {
        return res.status(400).json({
          error: 'INVALID_MESSAGE',
          message: 'กรุณาพิมพ์ข้อความความยาว 1-1000 ตัวอักษร',
        });
      }

      const rawContext = (body.context && typeof body.context === 'object'
        ? body.context
        : {}) as Partial<GameContextPayload>;

      const safeContext: GameContextPayload = {
        day: Number(rawContext.day) || 1,
        maxDays: Number(rawContext.maxDays) || 30,
        timePhase: String(rawContext.timePhase || 'รัตติกาล'),
        locationLabel: String(rawContext.locationLabel || 'ห้องขังใต้ดินของศาสนจักร'),
        isBloodMoon: Boolean(rawContext.isBloodMoon),
        isHunterPresent: rawContext.isHunterPresent !== false,
        hp: Number(rawContext.hp ?? 100),
        maxHp: Number(rawContext.maxHp ?? 100),
        sanity: Number(rawContext.sanity ?? 100),
        guardedness: Number(rawContext.guardedness ?? 85),
        familiarity: Number(rawContext.familiarity ?? 10),
        intimacy: Number(rawContext.intimacy ?? 0),
        obsession: Number(rawContext.obsession ?? 0),
        toxic: Number(rawContext.toxic ?? 0),
        yandereActive: Boolean(rawContext.yandereActive),
        hunterAwareness: Number(rawContext.hunterAwareness ?? 0),
        crowGuardedness: Number(rawContext.crowGuardedness ?? 85),
        crowAffinity: Number(rawContext.crowAffinity ?? 10),
        crowIntimacy: Number(rawContext.crowIntimacy ?? 5),
        crowObsession: Number(rawContext.crowObsession ?? 0),
        crowCurse: Number(rawContext.crowCurse ?? 15),
        crowAwareness: Number(rawContext.crowAwareness ?? 0),
        churchSuspicion: Number(rawContext.churchSuspicion ?? 0),
        recentEvents: Array.isArray(rawContext.recentEvents)
          ? rawContext.recentEvents
              .slice(-6)
              .map((item) => String(item).slice(0, 220))
          : [],
        realClock: rawContext.realClock ? String(rawContext.realClock) : undefined,
        playerName:
          typeof rawContext.playerName === 'string' && rawContext.playerName.trim().length > 0
            ? rawContext.playerName.trim().slice(0, 24)
            : undefined,
      };

      const history: ChatHistoryTurn[] = Array.isArray(body.history)
        ? body.history
            .slice(-8)
            .filter(
              (h): h is ChatHistoryTurn =>
                Boolean(h) &&
                typeof h === 'object' &&
                ((h as ChatHistoryTurn).role === 'user' ||
                  (h as ChatHistoryTurn).role === 'model') &&
                typeof (h as ChatHistoryTurn).text === 'string'
            )
        : [];

      const historyBlock =
        history.length > 0
          ? `[ประวัติการสนทนาทะลุหน้าจอก่อนหน้า]\n${history
              .map((turn) =>
                turn.role === 'user'
                  ? `ผู้เล่น (หลังหน้าจอ): "${turn.text.slice(0, 400)}"`
                  : `${companion === 'hunter' ? 'นักล่าปริศนา' : 'อีกาโลหิต'}: "${turn.text.slice(0, 400)}"`
              )
              .join('\n')}\n\n`
          : '';

      const promptInput = `${historyBlock}[ข้อความล่าสุดจากผู้เล่นหลังหน้าจอ]\n"${message}"`;

      const ai = createAiClient();
      const systemInstruction = buildFourthWallSystemInstruction(companion, safeContext);

      const allowedEmotions = companion === 'crow' ? [...CROW_EMOTIONS] : [...HUNTER_EMOTIONS];
      const allowedPoses = companion === 'crow' ? [...CROW_POSES] : [...HUNTER_POSES];

      const interaction = await callGeminiWithRetry(() =>
        ai.interactions.create({
          model: 'gemini-helium',
          input: promptInput,
          system_instruction: systemInstruction,
          generation_config: {
            thinking_level: 'low',
          },
          store: false,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: {
              type: 'object',
              properties: {
                reply: {
                  type: 'string',
                  description:
                    'คำตอบภาษาไทยเข้ากับบรรยากาศ Bloodborne และต้องลงท้ายด้วยการถามกลับหรือซักไซ้ผู้เล่นเสมอ (2-4 ประโยค)',
                },
                emotion: {
                  type: 'string',
                  enum: allowedEmotions,
                  description: 'สีหน้าอารมณ์ที่ตรงกับประโยคที่ตอบ',
                },
                pose: {
                  type: 'string',
                  enum: allowedPoses,
                  description: 'ท่าทางยืนบนฉากที่ตรงกับอารมณ์',
                },
              },
              required: ['reply', 'emotion', 'pose'],
            },
          },
        })
      );

      const rawText = interaction.output_text?.trim() || '';
      if (!rawText) {
        return res.status(502).json({
          error: 'EMPTY_RESPONSE',
          message: 'ไม่ได้รับคำตอบจาก Gemini API กรุณาลองใหม่อีกครั้ง',
        });
      }

      let parsed: { reply?: string; emotion?: string; pose?: string };
      try {
        parsed = JSON.parse(rawText);
      } catch {
        parsed = {
          reply: rawText,
          emotion: companion === 'crow' ? 'mocking' : 'serious',
          pose: companion === 'crow' ? 'arrogant' : 'guard',
        };
      }

      const reply =
        typeof parsed.reply === 'string' && parsed.reply.trim()
          ? parsed.reply.trim()
          : rawText;

      const emotion = allowedEmotions.includes(parsed.emotion as never)
        ? (parsed.emotion as string)
        : companion === 'crow'
        ? 'mocking'
        : 'serious';

      const pose = allowedPoses.includes(parsed.pose as never)
        ? (parsed.pose as string)
        : companion === 'crow'
        ? 'arrogant'
        : 'guard';

      return res.json({
        reply,
        emotion,
        pose,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg === 'MISSING_GEMINI_API_KEY') {
        return res.status(503).json({
          error: 'MISSING_GEMINI_API_KEY',
          message:
            'ยังไม่ได้ตั้งค่า GEMINI_API_KEY ใน Settings > Secrets จึงไม่สามารถเปิดการสนทนาสดกับตัวละครได้',
        });
      }
      if (/403|PERMISSION_DENIED|API_KEY_INVALID|400/i.test(msg)) {
        return res.status(401).json({
          error: 'API_KEY_ERROR',
          message:
            'API Key ไม่ถูกต้องหรือไม่มีสิทธิ์ใช้งาน กรุณาตรวจสอบ GEMINI_API_KEY ใน Settings > Secrets',
        });
      }
      if (/429|RESOURCE_EXHAUSTED/i.test(msg)) {
        return res.status(429).json({
          error: 'RATE_LIMITED',
          message: 'คำขอเต็มโควตาชั่วคราว กรุณารอสักครู่แล้วส่งข้อความใหม่อีกครั้ง',
        });
      }
      console.error('[fourth-wall-chat] Error:', err);
      return res.status(500).json({
        error: 'GEMINI_ERROR',
        message: 'เกิดข้อผิดพลาดในการเชื่อมต่อเสียงกระซิบจากความมืด กรุณาลองใหม่อีกครั้ง',
      });
    }
  });

  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) {
        return next();
      }
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
