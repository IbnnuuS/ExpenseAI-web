import { extractReceiptData, autoCategorize } from '../api/gemini';
import { OCRResult, ExpenseCategory } from '../types/expense';

export interface OCRServiceResult {
  success: boolean;
  data?: OCRResult;
  error?: string;
}

/**
 * Process a receipt image and extract structured data
 * imageBase64 should be a base64 string without data:image/jpeg;base64, prefix
 */
export const processReceiptImage = async (imageBase64: string): Promise<OCRServiceResult> => {
  try {
    const data = await extractReceiptData(imageBase64);

    if (!data.store_name && data.total === 0) {
      return {
        success: false,
        error: 'Tidak dapat membaca struk. Pastikan gambar jelas dan cukup pencahayaan.',
      };
    }

    return { success: true, data };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || 'Gagal memproses gambar. Coba lagi.',
    };
  }
};

/**
 * Smart categorization based on store name
 */
export const smartCategorize = async (storeName: string): Promise<ExpenseCategory> => {
  const lower = storeName.toLowerCase();

  const rules: { keywords: string[]; category: ExpenseCategory }[] = [
    {
      keywords: ['mcdonald', 'kfc', 'burger', 'pizza', 'nasi', 'warung', 'resto', 'cafe', 'kopi', 'indomaret', 'alfamart', 'superindo', 'hypermart'],
      category: 'food',
    },
    {
      keywords: ['grab', 'gojek', 'taxi', 'transjakarta', 'busway', 'parkir', 'shell', 'pertamina', 'bp '],
      category: 'transport',
    },
    {
      keywords: ['apotek', 'apotik', 'farmasi', 'klinik', 'rumah sakit', 'rs ', 'bpjs'],
      category: 'health',
    },
    {
      keywords: ['bioskop', 'cinema', 'xxi', 'cgv', 'imax', 'game', 'karaoke', 'gym'],
      category: 'entertainment',
    },
    {
      keywords: ['pln', 'token', 'pulsa', 'internet', 'indihome', 'telkom', 'air pdam'],
      category: 'bills',
    },
    {
      keywords: ['tokopedia', 'shopee', 'lazada', 'blibli', 'toko', 'butik', 'distro'],
      category: 'shopping',
    },
  ];

  for (const rule of rules) {
    if (rule.keywords.some((kw) => lower.includes(kw))) {
      return rule.category;
    }
  }

  return autoCategorize(storeName);
};
