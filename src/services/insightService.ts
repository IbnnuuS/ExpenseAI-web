import { generateInsights } from '../api/gemini';
import { Expense, CategorySummary } from '../types/expense';
import { getStartOfWeek, getStartOfLastWeek } from '../utils/date';

export interface InsightData {
  weeklyInsights: string[];
  monthlyInsights: string[];
  tips: string[];
  summary: string;
  weekTotal: number;
  lastWeekTotal: number;
  weekChangePercent: number;
  topCategory: string;
  isLoading: boolean;
  error?: string;
}

/**
 * Calculate week-over-week spending change
 */
export const calculateWeekChange = (expenses: Expense[]): {
  thisWeek: number;
  lastWeek: number;
  changePercent: number;
} => {
  const startOfWeek = getStartOfWeek();
  const startOfLastWeek = getStartOfLastWeek();

  const thisWeekExpenses = expenses.filter(
    (e) => new Date(e.date) >= startOfWeek
  );
  const lastWeekExpenses = expenses.filter(
    (e) =>
      new Date(e.date) >= startOfLastWeek && new Date(e.date) < startOfWeek
  );

  const thisWeek = thisWeekExpenses.reduce((sum, e) => sum + e.total, 0);
  const lastWeek = lastWeekExpenses.reduce((sum, e) => sum + e.total, 0);
  const changePercent =
    lastWeek > 0 ? Math.round(((thisWeek - lastWeek) / lastWeek) * 100) : 0;

  return { thisWeek, lastWeek, changePercent };
};

/**
 * Get top spending category for current month
 */
export const getTopCategory = (breakdown: CategorySummary[]): string => {
  if (breakdown.length === 0) return 'Belum ada data';
  const top = breakdown[0];
  const labels: Record<string, string> = {
    food: 'Makanan',
    transport: 'Transportasi',
    shopping: 'Belanja',
    health: 'Kesehatan',
    entertainment: 'Hiburan',
    bills: 'Tagihan',
    other: 'Lainnya',
  };
  return labels[top.category] || 'Lainnya';
};

/**
 * Fetch AI-powered insights for the given expenses
 */
export const fetchInsights = async (
  expenses: Expense[]
): Promise<Omit<InsightData, 'isLoading'>> => {
  const { thisWeek, lastWeek, changePercent } = calculateWeekChange(expenses);

  const monthExpenses = expenses.filter((e) => {
    const month = new Date().toISOString().substring(0, 7);
    return e.date.startsWith(month);
  });

  const categoryBreakdown: Record<string, number> = {};
  for (const e of monthExpenses) {
    categoryBreakdown[e.category] = (categoryBreakdown[e.category] || 0) + e.total;
  }
  const sorted = Object.entries(categoryBreakdown).sort(([, a], [, b]) => b - a);
  const topCategory = sorted.length > 0 ? sorted[0][0] : 'other';

  const categoryLabels: Record<string, string> = {
    food: 'Makanan',
    transport: 'Transportasi',
    shopping: 'Belanja',
    health: 'Kesehatan',
    entertainment: 'Hiburan',
    bills: 'Tagihan',
    other: 'Lainnya',
  };

  const aiResult = await generateInsights(expenses);

  return {
    weeklyInsights: aiResult.weeklyInsights,
    monthlyInsights: aiResult.monthlyInsights,
    tips: aiResult.tips,
    summary: aiResult.summary,
    weekTotal: thisWeek,
    lastWeekTotal: lastWeek,
    weekChangePercent: changePercent,
    topCategory: categoryLabels[topCategory] || 'Lainnya',
  };
};
