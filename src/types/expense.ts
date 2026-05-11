// ExpenseAI - Core TypeScript Types

export type ExpenseCategory =
  | 'food'
  | 'transport'
  | 'shopping'
  | 'health'
  | 'entertainment'
  | 'bills'
  | 'other';

/** Income record – one entry per month */
export interface Income {
  id: string;
  month: string;        // YYYY-MM
  amount: number;
  label: string;        // e.g. "Gaji Mei 2026"
  createdAt: string;    // ISO string
  updatedAt: string;    // ISO string
}

/** Computed summary of income vs expenses for a month */
export interface MonthlyBalance {
  month: string;        // YYYY-MM
  income: number;
  expenses: number;
  remaining: number;    // income - expenses
  usagePercent: number; // expenses / income * 100
}

export interface BudgetGoal {
  id: string;
  month: string;
  category: ExpenseCategory;
  limit: number;
}

export interface ReceiptItem {
  name: string;
  price: number;
  quantity?: number;
}

export interface Expense {
  id: string;
  storeName: string;
  date: string;           // ISO string
  total: number;
  items: ReceiptItem[];
  category: ExpenseCategory;
  imageUri?: string;      // Image URL or base64 for web
  notes?: string;
  createdAt: string;      // ISO string
}

export interface OCRResult {
  store_name: string;
  date: string;
  total: number;
  items: ReceiptItem[];
  category: ExpenseCategory;
}

export interface DailySummary {
  date: string;           // YYYY-MM-DD
  total: number;
  count: number;
}

export interface CategorySummary {
  category: ExpenseCategory;
  total: number;
  percentage: number;
  count: number;
  budget?: number;
}

export interface WeeklyInsight {
  topCategory: ExpenseCategory;
  totalSpent: number;
  comparedToLastWeek: number; // percentage change
  mostActiveDay: string;
  tips: string[];
  insights: string[];
}

export interface MonthlyInsight {
  month: string;           // YYYY-MM
  totalSpent: number;
  budget?: number;
  categories: CategorySummary[];
  dailySummaries: DailySummary[];
  insights: string[];
}

export interface ExpenseFilter {
  startDate?: string;
  endDate?: string;
  category?: ExpenseCategory;
  minAmount?: number;
  maxAmount?: number;
}

export type AddExpenseMode = 'camera' | 'gallery' | 'manual';
