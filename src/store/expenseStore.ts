import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { Expense, ExpenseCategory, CategorySummary, BudgetGoal } from '../types/expense';
import { getTodayString, getCurrentMonth } from '../utils/date';
import { createClient } from '@/lib/supabase';

interface ExpenseState {
  expenses: Expense[];
  budgets: BudgetGoal[];
  userApiKey: string | null;
  isLoading: boolean;
  isInitialized: boolean;

  // Actions
  addExpense: (expense: Omit<Expense, 'id'>) => Promise<void>;
  updateExpense: (expense: Expense) => Promise<void>;
  deleteExpense: (id: string) => Promise<void>;
  
  // Budget Actions
  setBudget: (month: string, category: ExpenseCategory, limit: number) => Promise<void>;

  // Settings
  setUserApiKey: (key: string | null) => Promise<void>;

  // Sync
  syncExpenses: () => Promise<void>;
  getTodayTotal: () => number;
  getMonthTotal: () => number;
  getTodayExpenses: () => Expense[];
  getRecentExpenses: (limit?: number) => Expense[];
  getCategoryBreakdown: (month?: string) => CategorySummary[];
  getExpenseById: (id: string) => Expense | undefined;
  getDailyTotals: (days?: number) => { date: string; total: number }[];
}

export const useExpenseStore = create<ExpenseState>()(
  persist(
    (set, get) => ({
      expenses: [],
      budgets: [],
      userApiKey: null,
      isLoading: false,
      isInitialized: true,

      addExpense: async (expense: Omit<Expense, 'id'>) => {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        
        if (user) {
          const { data, error } = await supabase.from('expenses').insert([{
            category: expense.category,
            amount: expense.total,
            store_name: expense.storeName,
            label: expense.storeName, // Salin ke label untuk kompatibilitas
            date: expense.date,
            notes: expense.notes,
            items: expense.items,
            image_url: expense.imageUri,
            user_id: user.id,
          }]).select().single();

          if (error) {
            console.error("Supabase Insert Error:", error);
            throw error;
          }

          if (data) {
            const formatted: Expense = {
              id: data.id,
              category: data.category as ExpenseCategory,
              total: Number(data.amount),
              storeName: data.store_name || data.label,
              date: data.date,
              notes: data.notes,
              items: data.items,
              imageUri: data.image_url,
              createdAt: data.created_at || new Date().toISOString(),
            };
            set({ expenses: [formatted, ...get().expenses] });
          }
        } else {
          // Fallback for non-logged in users (local only)
          const newExpense = { ...expense, id: `expense_${Date.now()}` };
          set({ expenses: [newExpense, ...get().expenses] });
        }
      },

      updateExpense: async (expense: Expense) => {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();

        if (user) {
          const { error } = await supabase.from('expenses')
            .update({
              category: expense.category,
              amount: expense.total,
              store_name: expense.storeName,
              label: expense.storeName,
              date: expense.date,
              notes: expense.notes,
              items: expense.items,
              image_url: expense.imageUri
            })
            .eq('id', expense.id)
            .eq('user_id', user.id);
          
          if (error) {
            console.error("Update Error:", error);
            throw error;
          }
          
          if (!error) {
            set({ expenses: get().expenses.map((e) => (e.id === expense.id ? expense : e)) });
          }
        } else {
          set({ expenses: get().expenses.map((e) => (e.id === expense.id ? expense : e)) });
        }
      },

      deleteExpense: async (id: string) => {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();

        if (user) {
          const { error } = await supabase.from('expenses')
            .delete()
            .eq('id', id)
            .eq('user_id', user.id);
          
          if (!error) {
            set({ expenses: get().expenses.filter((e) => e.id !== id) });
          }
        } else {
          set({ expenses: get().expenses.filter((e) => e.id !== id) });
        }
      },

      setBudget: async (month: string, category: ExpenseCategory, limit: number) => {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();

        const existing = get().budgets.find(b => b.month === month && b.category === category);
        
        if (user) {
          if (existing) {
            const { error } = await supabase.from('budgets').update({ limit }).eq('id', existing.id);
            if (!error) {
              set({ budgets: get().budgets.map(b => b.id === existing.id ? { ...b, limit } : b) });
            }
          } else {
            const { data, error } = await supabase.from('budgets').insert([{ 
              month, 
              category, 
              limit, 
              user_id: user.id 
            }]).select().single();
            if (data) {
              set({ budgets: [...get().budgets, data] });
            }
          }
        } else {
          // Local logic
          if (existing) {
            set({ budgets: get().budgets.map(b => b.id === existing.id ? { ...b, limit } : b) });
          } else {
            set({ budgets: [...get().budgets, { id: `budget_${Date.now()}`, month, category, limit }] });
          }
        }
      },

      setUserApiKey: async (key: string | null) => {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();

        set({ userApiKey: key });

        if (user) {
          await supabase.from('user_settings')
            .upsert({ user_id: user.id, gemini_api_key: key }, { onConflict: 'user_id' });
        }
      },

      syncExpenses: async () => {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const currentExpenses = get().expenses;
        const currentBudgets = get().budgets;

        set({ isLoading: true });
        
        try {
          const [expensesRes, budgetsRes, settingsRes] = await Promise.all([
            supabase.from('expenses').select('*').order('date', { ascending: false }),
            supabase.from('budgets').select('*'),
            supabase.from('user_settings').select('gemini_api_key').single()
          ]);

          if (expensesRes.data?.length === 0 && currentExpenses.length > 0) {
            const toUpload = currentExpenses.map(e => ({
              category: e.category,
              amount: e.total,
              store_name: e.storeName,
              date: e.date,
              notes: e.notes,
              items: e.items,
              image_url: e.imageUri,
              user_id: user.id,
            }));
            await supabase.from('expenses').insert(toUpload);
          } else if (expensesRes.data) {
            const formatted: Expense[] = expensesRes.data.map(d => ({
              id: d.id,
              category: d.category as ExpenseCategory,
              total: Number(d.amount),
              storeName: d.store_name,
              date: d.date,
              notes: d.notes,
              items: d.items,
              imageUri: d.image_url,
              createdAt: d.created_at
            }));
            set({ expenses: formatted });
          }

          if (budgetsRes.data?.length === 0 && currentBudgets.length > 0) {
            const toUpload = currentBudgets.map(b => ({
              ...b,
              user_id: user.id,
              id: undefined
            }));
            await supabase.from('budgets').insert(toUpload);
          } else if (budgetsRes.data) {
            set({ budgets: budgetsRes.data });
          }

          if (settingsRes.data) {
            set({ userApiKey: settingsRes.data.gemini_api_key });
          } else if (get().userApiKey) {
            await supabase.from('user_settings').upsert({ 
              user_id: user.id, 
              gemini_api_key: get().userApiKey 
            });
          }
        } catch (error) {
          console.error("Sync Error:", error);
        } finally {
          set({ isLoading: false });
        }
      },

      // ─── Selectors ─────────────────────────────────────────────────────
      getTodayTotal: () => {
        const today = getTodayString();
        return get()
          .expenses.filter((e) => e.date.startsWith(today))
          .reduce((sum, e) => sum + e.total, 0);
      },

      getMonthTotal: () => {
        const month = getCurrentMonth();
        return get()
          .expenses.filter((e) => e.date.startsWith(month))
          .reduce((sum, e) => sum + e.total, 0);
      },

      getTodayExpenses: () => {
        const today = getTodayString();
        return get().expenses.filter((e) => e.date.startsWith(today));
      },

      getRecentExpenses: (limit = 10) => {
        return [...get().expenses]
          .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
          .slice(0, limit);
      },

      getCategoryBreakdown: (month?: string) => {
        const targetMonth = month || getCurrentMonth();
        const monthExpenses = get().expenses.filter((e) => e.date.startsWith(targetMonth));
        const total = monthExpenses.reduce((sum, e) => sum + e.total, 0);
        const monthBudgets = get().budgets.filter(b => b.month === targetMonth);

        const breakdown = monthExpenses.reduce((acc, e) => {
          acc[e.category] = (acc[e.category] || 0) + e.total;
          return acc;
        }, {} as Record<string, number>);

        return Object.entries(breakdown)
          .map(([category, amount]) => {
            const budget = monthBudgets.find(b => b.category === category)?.limit || 0;
            return {
              category: category as ExpenseCategory,
              total: amount,
              percentage: total > 0 ? (amount / total) * 100 : 0,
              budget: budget > 0 ? budget : undefined,
              count: monthExpenses.filter((e) => e.category === category).length,
            };
          })
          .sort((a, b) => b.total - a.total);
      },

      getExpenseById: (id: string) => {
        return get().expenses.find((e) => e.id === id);
      },

      getDailyTotals: (days = 7) => {
        const result: { date: string; total: number }[] = [];
        for (let i = days - 1; i >= 0; i--) {
          const d = new Date();
          d.setDate(d.getDate() - i);
          const dateStr = d.toISOString().split('T')[0];
          const total = get()
            .expenses.filter((e) => e.date.startsWith(dateStr))
            .reduce((sum, e) => sum + e.total, 0);
          result.push({ date: dateStr, total });
        }
        return result;
      },
    }),
    {
      name: 'expense-ai-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
