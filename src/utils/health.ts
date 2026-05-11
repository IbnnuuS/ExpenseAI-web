import { Expense, MonthlyBalance } from '../types/expense';
import { getCurrentMonth } from './date';

export interface HealthScoreResult {
  score: number;
  label: string;
  message: string;
  color: string;
  savingRate: number;
}

export const calculateHealthScore = (
  expenses: Expense[],
  monthlyBalance: MonthlyBalance
): HealthScoreResult => {
  if (monthlyBalance.income === 0) {
    return {
      score: 0,
      label: 'Belum Ada Pemasukan',
      message: 'Atur pemasukan bulan ini untuk melihat skor kesehatan keuanganmu.',
      color: '#9CA3AF',
      savingRate: 0,
    };
  }

  const savingRate = Math.max(0, monthlyBalance.remaining) / monthlyBalance.income;
  let savingScore = 0;
  if (savingRate >= 0.20) savingScore = 40;
  else if (savingRate >= 0.10) savingScore = 30;
  else if (savingRate > 0) savingScore = 15;
  else savingScore = 0;

  let usageScore = 0;
  if (monthlyBalance.usagePercent <= 50) usageScore = 40;
  else if (monthlyBalance.usagePercent <= 75) usageScore = 30;
  else if (monthlyBalance.usagePercent <= 90) usageScore = 15;
  else if (monthlyBalance.usagePercent <= 100) usageScore = 5;
  else usageScore = 0;

  const currentMonth = getCurrentMonth();
  const monthExpenses = expenses.filter(e => e.date.startsWith(currentMonth));
  const distinctDays = new Set(monthExpenses.map(e => e.date.split('T')[0])).size;
  
  let consistencyScore = Math.min((distinctDays / 5) * 20, 20);

  const totalScore = Math.round(savingScore + usageScore + consistencyScore);

  let label = '';
  let message = '';
  let color = '';

  if (totalScore >= 80) {
    label = 'Sangat Baik';
    message = `Luar biasa! Kamu berhasil mengamankan ${Math.round(savingRate * 100)}% pemasukan.`;
    color = '#10B981';
  } else if (totalScore >= 60) {
    label = 'Cukup Baik';
    message = 'Keuanganmu cukup stabil, tapi masih bisa lebih hemat lagi.';
    color = '#3B82F6';
  } else if (totalScore >= 40) {
    label = 'Hati-hati';
    message = 'Pengeluaranmu lumayan tinggi. Perhatikan sisa budget bulan ini!';
    color = '#F59E0B';
  } else {
    label = 'Bahaya';
    message = 'Pengeluaran melebihi batas aman. Segera kurangi pengeluaran tidak penting!';
    color = '#EF4444';
  }

  return {
    score: totalScore,
    label,
    message,
    color,
    savingRate: savingRate * 100,
  };
};
