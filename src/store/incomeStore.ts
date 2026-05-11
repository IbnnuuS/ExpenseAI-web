import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { Income, MonthlyBalance } from '../types/expense';
import { getCurrentMonth } from '../utils/date';
import { createClient } from '@/lib/supabase';

interface IncomeState {
  incomes: Income[];
  isLoading: boolean;

  // Actions
  setIncome: (month: string, amount: number, label: string) => Promise<Income>;
  deleteIncome: (id: string) => Promise<void>;
  syncIncomes: () => Promise<void>;

  // Selectors
  getIncomeByMonth: (month: string) => Income | undefined;
  getCurrentMonthIncome: () => number;
  getMonthlyBalance: (month: string, totalExpenses: number) => MonthlyBalance;
}

export const useIncomeStore = create<IncomeState>()(
  persist(
    (set, get) => ({
      incomes: [],
      isLoading: false,

      setIncome: async (month: string, amount: number, label: string) => {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();

        const existing = get().incomes.find((i) => i.month === month);

        if (user) {
          if (existing) {
            const { data, error } = await supabase.from('incomes')
              .update({ amount, label, updated_at: new Date().toISOString() })
              .eq('id', existing.id)
              .select()
              .single();
            
            if (data) {
              set({ incomes: get().incomes.map((i) => (i.id === existing.id ? data : i)) });
              return data;
            }
          } else {
            const { data, error } = await supabase.from('incomes')
              .insert([{ 
                month, 
                amount, 
                label, 
                user_id: user.id,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
              }])
              .select()
              .single();
            
            if (data) {
              set({ incomes: [data, ...get().incomes] });
              return data;
            }
          }
        }

        // Fallback for local
        const entry = existing ? { ...existing, amount, label } : { id: `income_${Date.now()}`, month, amount, label };
        const updated = existing ? get().incomes.map(i => i.id === existing.id ? entry : i) : [entry, ...get().incomes];
        set({ incomes: updated as Income[] });
        return entry as Income;
      },

      deleteIncome: async (id: string) => {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();

        if (user) {
          const { error } = await supabase.from('incomes')
            .delete()
            .eq('id', id)
            .eq('user_id', user.id);
          
          if (!error) {
            set({ incomes: get().incomes.filter((i) => i.id !== id) });
          }
        } else {
          set({ incomes: get().incomes.filter((i) => i.id !== id) });
        }
      },

      syncIncomes: async () => {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const localIncomes = get().incomes;

        set({ isLoading: true });
        try {
          const { data, error } = await supabase.from('incomes').select('*').order('month', { ascending: false });
          
          if (data && data.length === 0 && localIncomes.length > 0) {
            // Upload local data to Supabase
            const toUpload = localIncomes.map(i => ({
              ...i,
              user_id: user.id,
              id: undefined, // Let DB generate ID
              created_at: i.createdAt,
              updated_at: i.updatedAt
            }));
            await supabase.from('incomes').insert(toUpload);
          } else if (data) {
            set({ incomes: data });
          }
        } catch (err) {
          console.error("Income Sync Error:", err);
        } finally {
          set({ isLoading: false });
        }
      },

      getIncomeByMonth: (month: string) => {
        return get().incomes.find((i) => i.month === month);
      },

      getCurrentMonthIncome: () => {
        const month = getCurrentMonth();
        return get().incomes.find((i) => i.month === month)?.amount ?? 0;
      },

      getMonthlyBalance: (month: string, totalExpenses: number): MonthlyBalance => {
        const income = get().incomes.find((i) => i.month === month)?.amount ?? 0;
        const remaining = income - totalExpenses;
        const usagePercent = income > 0 ? Math.min(Math.round((totalExpenses / income) * 100), 100) : 0;

        return { month, income, expenses: totalExpenses, remaining, usagePercent };
      },
    }),
    {
      name: 'income-ai-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
