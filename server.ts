import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

app.use(express.json());

// In-memory store for OTPs and sessions
const otpStore: Record<string, { code: string; expiresAt: number }> = {};

// 1. Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    platform: 'Frz Deo Educational Gaming Platform',
    timestamp: new Date().toISOString(),
  });
});

// 2. Authentication: Send OTP
app.post('/api/auth/send-otp', (req, res) => {
  const { phone } = req.body;
  if (!phone || typeof phone !== 'string') {
    return res.status(400).json({ error: 'شماره تلفن الزامی است' });
  }

  const cleanPhone = phone.trim().replace(/^(\+98)/, '0');
  const isValidIranPhone = /^09\d{9}$/.test(cleanPhone);

  if (!isValidIranPhone) {
    return res.status(400).json({ error: 'فرمت شماره موبایل نامعتبر است (مثال: ۰۹۱۲۳۴۵۶۷۸۹)' });
  }

  const isDevelopment = process.env.NODE_ENV !== 'production' && process.env.DEV_AUTH_ENABLED === 'true';
  if (!isDevelopment) {
    return res.status(503).json({ error: 'سرویس ارسال پیامک هنوز پیکربندی نشده است. متغیرهای سرویس پیامک را تنظیم کنید.' });
  }
  const code = Math.floor(10000 + Math.random() * 90000).toString();
  otpStore[cleanPhone] = {
    code,
    expiresAt: Date.now() + 5 * 60 * 1000, // 5 min
  };

  console.log(`[DEV OTP] Generated one-time code for ${cleanPhone}`);

  return res.json({ success: true, message: 'کد آزمایشی تولید شد', devCode: code, expiresInSec: 300 });
});

// 3. Authentication: Verify OTP
app.post('/api/auth/verify-otp', (req, res) => {
  const { phone, code } = req.body;
  if (!phone || !code) {
    return res.status(400).json({ error: 'شماره و کد الزامی هستند' });
  }

  const cleanPhone = phone.trim().replace(/^(\+98)/, '0');
  const record = otpStore[cleanPhone];

  const isMatch = Boolean(record && record.code === String(code) && record.expiresAt > Date.now());

  if (!isMatch) {
    return res.status(400).json({ error: 'کد تأیید اشتباه است یا منقضی شده است' });
  }

  delete otpStore[cleanPhone];

  const isOwner = Boolean(process.env.OWNER_PHONE && cleanPhone === process.env.OWNER_PHONE.trim());

  return res.json({
    success: true,
    user: {
      id: isOwner ? 'usr_owner_admin' : `usr_${cleanPhone.slice(-4)}`,
      phone: cleanPhone,
      role: isOwner ? 'owner' : 'student',
      username: isOwner ? 'admin_master' : `student_${cleanPhone.slice(-4)}`,
      displayName: isOwner ? 'مدیریت ارشد فرز دئو' : `دانش‌آموز ${cleanPhone.slice(-4)}`,
      avatar: isOwner ? '👑' : '👩🏻‍🎓',
    },
  });
});

// 4. AI-Powered Weekly Challenge Generator (Admin Planner)
app.post('/api/admin/generate-weekly-challenges', async (req, res) => {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(503).json({
        error: 'کلید GEMINI_API_KEY پیکربندی نشده است',
      });
    }

    const ai = new GoogleGenAI();
    const prompt = `
تو یک طراح بازی‌های آموزشی برای دانش‌آموزان پایه‌های هفتم تا نهم (۱۳ تا ۱۵ سال) در ایران هستی.
برنامه‌ریز هفتگی چالش روزانه به ۷ چالش خلاقانه، متنوع، کاملاً مناسب سن نوجوان، بدون خشونت و دارای جنبه علمی-سرگرمی نیاز دارد.
فرمت‌های مورد نظر شامل ترکیبی از:
- video_guess (حدس سوژه زوم‌شده یا دوردست)
- image_reveal (حدس از روی سایه یا برش)
- unscramble_word (حروف درهم‌ریخته علمی/جغرافیایی)
- number_pattern (الگوی عددی هوش)
- fast_trivia (اطلاعات عمومی سریع ۱۰ ثانیه‌ای)
- odd_one_out (پیدا کردن گزینه نامربوط)

لطفاً دقیقاً یک JSON معتبر آرایه‌ای شامل ۷ شیء با فیلدهای زیر تولید کن (هیچ متن یا کد مارک‌داونی غیر از JSON خروجی نده):
[
  {
    "id": "ai_gen_1",
    "titleFa": "عنوان چالش به فارسی",
    "titleEn": "English Title",
    "descriptionFa": "توضیح کوتاه چالش",
    "descriptionEn": "Short description",
    "format": "video_guess",
    "difficulty": "medium",
    "expectedDurationSec": 10,
    "baseXp": 15,
    "speedScoring": true,
    "revealEffect": "zoom_out",
    "task": {
      "question": "متن سوال",
      "correctAnswer": "پاسخ صحیح",
      "options": ["گزینه ۱", "گزینه ۲", "گزینه ۳", "گزینه ۴"],
      "explanation": "توضیح علمی پاسخ"
    },
    "status": "pending_review",
    "source": "ai_generated"
  }
]
`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const jsonText = response.text?.trim() || '[]';
    const parsed = JSON.parse(jsonText);

    return res.json({
      success: true,
      challenges: parsed,
    });
  } catch (err: unknown) {
    console.error('Error generating AI challenges:', err);
    return res.status(500).json({
      error: 'خطا در ارتباط با هوش مصنوعی برای تولید چالش‌ها',
      details: err instanceof Error ? err.message : String(err),
    });
  }
});

// 5. AI-Powered Educational Stage Questions Generator
app.post('/api/admin/generate-stage-questions', async (req, res) => {
  try {
    const { category, topic, count = 5 } = req.body;
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(503).json({ error: 'کلید هوش مصنوعی موجود نیست' });
    }

    const ai = new GoogleGenAI();
    const prompt = `
برای یک پلتفرم مسابقات دانش‌آموزی مقطع راهنمایی (متوسطه اول، سن ۱۳ تا ۱۵ سال)، تعداد ${count} سوال چهارگزینه‌ای پیرامون موضوع "${topic || 'شگفتی‌های علمی و نجوم'}" به زبان فارسی طراحی کن.
خروجی فقط یک آرایه معتبر JSON با فرمت زیر باشد:
[
  {
    "id": "q_ai_1",
    "question": "متن سوال",
    "correctAnswer": "گزینه درست",
    "options": ["گزینه ۱", "گزینه ۲", "گزینه ۳", "گزینه ۴"],
    "explanation": "توضیح آموزشی"
  }
]
`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const jsonText = response.text?.trim() || '[]';
    const parsed = JSON.parse(jsonText);

    return res.json({
      success: true,
      questions: parsed,
    });
  } catch (err: unknown) {
    console.error('Error generating questions:', err);
    return res.status(500).json({ error: 'خطا در طراحی سوالات با هوش مصنوعی' });
  }
});

async function startServer() {
  const isProduction = process.env.NODE_ENV === 'production';

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        host: '0.0.0.0',
        port: port,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`🚀 Frz Deo Server running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
