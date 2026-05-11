// Gemini AI API integration for OCR and insights
import { GoogleGenerativeAI, GenerativeModel } from '@google/generative-ai';
import { OCRResult, Expense, ExpenseCategory } from '../types/expense';
import { useExpenseStore } from '../store/expenseStore';

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
}

const getGenAI = (): GoogleGenerativeAI => {
  const storeKey = useExpenseStore.getState().userApiKey;
  if (!storeKey || storeKey.trim() === '') {
    throw new Error('MISSING_API_KEY');
  }
  return new GoogleGenerativeAI(storeKey.trim());
};

// ─── Model Configuration ────────────────────────────────────────────────────

const PRIMARY_MODEL = 'gemini-2.5-flash';
const FALLBACK_MODEL = 'gemini-2.5-flash-lite';

/**
 * Determines whether an error should trigger a fallback to the lite model.
 */
const shouldFallback = (error: unknown): boolean => {
  if (!(error instanceof Error)) return true;
  if (error.message === 'MISSING_API_KEY') return false;

  const msg = error.message.toLowerCase();
  const fallbackTriggers = [
    'quota',
    'rate limit',
    'resource_exhausted',
    'overloaded',
    'unavailable',
    '429',
    '503',
    '500',
    'server error',
    'deadline',
    'timeout',
  ];

  return fallbackTriggers.some((trigger) => msg.includes(trigger));
};

/**
 * Core helper: runs a task on the primary model, automatically falling back
 */
const callWithFallback = async <T>(
  task: (model: GenerativeModel) => Promise<T>
): Promise<T> => {
  try {
    const genAI = getGenAI();
    const primaryModel = genAI.getGenerativeModel({ model: PRIMARY_MODEL });
    const result = await task(primaryModel);
    return result;
  } catch (primaryError) {
    if (!shouldFallback(primaryError)) {
      throw primaryError;
    }

    console.warn(
      `[GeminiAI] ${PRIMARY_MODEL} unavailable – switching to ${FALLBACK_MODEL}. Reason:`,
      primaryError instanceof Error ? primaryError.message : primaryError
    );
  }

  const genAI = getGenAI();
  const fallbackModel = genAI.getGenerativeModel({ model: FALLBACK_MODEL });
  return task(fallbackModel);
};

// ─── OCR ────────────────────────────────────────────────────────────────────

export const extractReceiptData = async (imageBase64: string): Promise<OCRResult> => {
  try {
    // Note: imageBase64 should be without the data:image/jpeg;base64, prefix
    const prompt = `You are an expert receipt/invoice OCR system. Analyze this receipt image carefully and extract all transaction information.

Return ONLY a valid JSON object (no markdown, no explanation) with this exact structure:
{
  "store_name": "name of the store or merchant",
  "date": "YYYY-MM-DDTHH:mm:ss.000Z (ISO format, use today if unclear)",
  "total": <total amount as number, no currency symbols>,
  "items": [
    { "name": "item name", "price": <price as number>, "quantity": <quantity as number> }
  ],
  "category": "one of: food, transport, shopping, health, entertainment, bills, other"
}

Category rules:
- food: restaurants, cafes, warung, fast food, beverages, groceries
- transport: grab, gojek, taxi, busway, parking, fuel/BBM
- shopping: clothing, electronics, tokopedia, shopee, marketplace
- health: pharmacy/apotek, hospital, clinic, supplements, medicine
- entertainment: cinema, games, streaming, sports, recreation
- bills: electricity/PLN, water, internet, phone credit, BPJS
- other: anything else

If you cannot read certain fields clearly, make a reasonable inference.`;

    const text = await callWithFallback(async (model) => {
      const result = await model.generateContent([
        prompt,
        {
          inlineData: {
            data: imageBase64,
            mimeType: 'image/jpeg',
          },
        },
      ]);
      return result.response.text().trim();
    });

    const jsonText = text.replace(/```json?\n?/g, '').replace(/```/g, '').trim();
    const parsed = JSON.parse(jsonText) as OCRResult;

    return {
      store_name: parsed.store_name || 'Toko Tidak Diketahui',
      date: parsed.date || new Date().toISOString(),
      total: Number(parsed.total) || 0,
      items: Array.isArray(parsed.items) ? parsed.items : [],
      category: (parsed.category as ExpenseCategory) || 'other',
    };
  } catch (error) {
    console.error('Gemini OCR error:', error);
    throw error;
  }
};

// ─── Insights ───────────────────────────────────────────────────────────────

export const generateInsights = async (
  expenses: Expense[]
): Promise<{
  weeklyInsights: string[];
  monthlyInsights: string[];
  tips: string[];
  summary: string;
}> => {
  try {
    const expenseSummary = expenses.slice(0, 30).map((e) => ({
      store: e.storeName,
      date: e.date.split('T')[0],
      total: e.total,
      category: e.category,
    }));

    const totalSpent = expenses.reduce((sum, e) => sum + e.total, 0);
    const categoryBreakdown = expenses.reduce(
      (acc, e) => {
        acc[e.category] = (acc[e.category] || 0) + e.total;
        return acc;
      },
      {} as Record<string, number>
    );

    const prompt = `You are a personal finance AI advisor for an Indonesian user. Analyze these expense records and provide insights in BAHASA INDONESIA.

Expense data (last 30 transactions):
${JSON.stringify(expenseSummary, null, 2)}

Total spent: Rp ${totalSpent.toLocaleString('id-ID')}
Category breakdown: ${JSON.stringify(categoryBreakdown)}

Return ONLY a valid JSON object (no markdown):
{
  "weeklyInsights": ["insight 1", "insight 2", "insight 3"],
  "monthlyInsights": ["insight 1", "insight 2"],
  "tips": ["tip 1", "tip 2", "tip 3"],
  "summary": "1-2 sentence overall financial health summary"
}

Rules:
- Insights MUST include specific monetary values (e.g., "Kamu menghabiskan Rp 500.000 untuk makanan")
- Insights should be specific, data-driven, and actionable
- Tips should be practical and relevant to Indonesian context
- Use friendly, conversational tone
- Be encouraging, not judgmental
- Include percentage changes, comparisons when relevant
- Each insight/tip should be 1-2 sentences max`;

    const text = await callWithFallback(async (model) => {
      const result = await model.generateContent(prompt);
      return result.response.text().trim();
    });

    const jsonText = text.replace(/```json?\n?/g, '').replace(/```/g, '').trim();
    return JSON.parse(jsonText);
  } catch (error) {
    console.error('Gemini insight error:', error);
    return {
      weeklyInsights: [
        'Pengeluaran makanan menjadi kategori terbesar minggu ini.',
        'Kamu sudah berhasil mencatat semua transaksi dengan baik!',
        'Coba pantau pengeluaran harian untuk kontrol keuangan lebih baik.',
      ],
      monthlyInsights: [
        'Total pengeluaran bulan ini sudah tercatat lengkap.',
        'Pertahankan kebiasaan mencatat pengeluaran setiap hari.',
      ],
      tips: [
        '💡 Batasi makan di luar maksimal 3x seminggu untuk hemat 30%.',
        '🚌 Gunakan transportasi umum untuk menghemat biaya transportasi.',
        '🛒 Buat daftar belanja sebelum ke supermarket agar tidak impulsif.',
      ],
      summary: 'Keuangan kamu dalam kondisi terpantau. Terus semangat mencatat pengeluaran!',
    };
  }
};

// ─── Auto Categorize ────────────────────────────────────────────────────────

export const autoCategorize = async (
  storeName: string,
  description?: string
): Promise<ExpenseCategory> => {
  try {
    const prompt = `Categorize this expense into ONE of these categories: food, transport, shopping, health, entertainment, bills, other

Store: "${storeName}"
${description ? `Description: "${description}"` : ''}

Return ONLY the category word, nothing else. No explanation.`;

    const category = await callWithFallback(async (model) => {
      const result = await model.generateContent(prompt);
      return result.response.text().trim().toLowerCase() as ExpenseCategory;
    });

    const valid: ExpenseCategory[] = [
      'food', 'transport', 'shopping', 'health', 'entertainment', 'bills', 'other',
    ];

    return valid.includes(category) ? category : 'other';
  } catch (error) {
    console.warn('Gemini autoCategorize error:', error);
    return 'other';
  }
};

// ─── Financial Chat ─────────────────────────────────────────────────────────

export const chatWithFinancialAssistant = async (
  expenses: Expense[],
  history: ChatMessage[],
  newMessage: string
): Promise<string> => {
  try {
    const expenseSummary = expenses.slice(0, 50).map((e) => ({
      date: e.date.split('T')[0],
      store: e.storeName,
      category: e.category,
      amount: e.total,
    }));

    const systemPrompt = `You are "ExpenseAI", a smart, friendly, and concise personal finance assistant for an Indonesian user.
    
Here is the user's recent expense data (last 50 transactions):
${JSON.stringify(expenseSummary, null, 2)}

Total expenses logged: ${expenses.length}

RULES:
1. Answer in BAHASA INDONESIA.
2. Be conversational, friendly, and use emojis occasionally.
3. Be CONCISE. Keep answers short (2-4 sentences max) unless the user asks for a detailed breakdown.
4. Analyze the data provided to answer questions about their spending habits, biggest expenses, or remaining budget (if you can infer it).
5. Use Markdown for formatting: use **bold** for numbers and categories, and use tables or lists if the user asks for comparisons or breakdowns.
6. If the user asks something unrelated to finance or their data, politely steer the conversation back to their expenses.`;

    const formattedHistory = history.map((msg) => ({
      role: msg.role === 'model' ? 'model' : 'user',
      parts: [{ text: msg.text }],
    }));

    const text = await callWithFallback(async (model) => {
      const chatSession = model.startChat({
        history: [
          { role: 'user', parts: [{ text: systemPrompt }] },
          { role: 'model', parts: [{ text: 'Baik, saya mengerti. Saya siap membantu!' }] },
          ...formattedHistory,
        ],
      });

      const result = await chatSession.sendMessage(newMessage);
      return result.response.text().trim();
    });

    return text;
  } catch (error) {
    console.error('Gemini chat error:', error);
    return 'Maaf, saya sedang mengalami kendala teknis saat ini. Bisa coba tanyakan lagi nanti?';
  }
};
