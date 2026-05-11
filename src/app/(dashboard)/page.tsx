"use client";

import { useEffect, useState } from "react";
import { useExpenseStore } from "@/store/expenseStore";
import { useIncomeStore } from "@/store/incomeStore";
import { SummaryCards } from "@/components/dashboard/SummaryCards";
import { HealthScoreCard } from "@/components/dashboard/HealthScoreCard";
import { SpendingChart } from "@/components/dashboard/SpendingChart";
import { CategoryBreakdown } from "@/components/dashboard/CategoryBreakdown";
import { RecentTransactions } from "@/components/dashboard/RecentTransactions";
import { calculateHealthScore } from "@/utils/health";
import { getCurrentMonth } from "@/utils/date";
import { Plus, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { motion } from "framer-motion";

export default function DashboardPage() {
  const { 
    expenses, 
    getTodayTotal, 
    getMonthTotal, 
    getRecentExpenses, 
    getCategoryBreakdown, 
    getDailyTotals,
  } = useExpenseStore();
  
  const { getMonthlyBalance, getCurrentMonthIncome } = useIncomeStore();
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    // Simulate loading or wait for hydration
    setIsLoaded(true);
  }, []);

  const todayTotal = getTodayTotal();
  const monthTotal = getMonthTotal();
  const currentMonth = getCurrentMonth();
  const income = getCurrentMonthIncome();
  const balance = getMonthlyBalance(currentMonth, monthTotal);
  const health = calculateHealthScore(expenses, balance);
  const hasIncome = income > 0;

  if (!isLoaded) return null;

  return (
    <div className="space-y-6 md:space-y-8 pb-12 px-2 md:px-0">
      {/* Welcome Section */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <h2 className="text-2xl md:text-3xl font-black tracking-tight mb-1">Halo, Selamat Datang! 👋</h2>
          <p className="text-sm md:text-base text-muted-foreground font-medium">
            Berikut ringkasan kondisi keuanganmu untuk bulan ini.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 lg:flex lg:items-center gap-3">
          <Button asChild variant="outline" className="rounded-xl border-2 font-bold h-11">
            <Link href="/insights">
              <Sparkles className="h-4 w-4 mr-2 text-indigo-500" />
              AI Insight
            </Link>
          </Button>
          <Button asChild variant="outline" className="rounded-xl border-2 font-bold h-11">
            <Link href="/income">
              <Plus className="h-4 w-4 mr-2" />
              Pemasukan
            </Link>
          </Button>
          <Button asChild className="rounded-xl font-bold shadow-lg shadow-primary/20 h-11 bg-primary text-primary-foreground">
            <Link href="/add-expense">
              <Plus className="h-4 w-4 mr-2" />
              Pengeluaran
            </Link>
          </Button>
        </div>
      </div>

      {/* Summary Stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <SummaryCards 
          todayTotal={todayTotal} 
          monthTotal={monthTotal} 
          transactionCount={expenses.length}
          income={income}
        />
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left Column: Charts */}
        <div className="lg:col-span-2 space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <SpendingChart data={getDailyTotals(7)} />
          </motion.div>
          
          <div className="grid gap-6 md:grid-cols-2">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <CategoryBreakdown data={getCategoryBreakdown()} />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
            >
              <HealthScoreCard health={health} hasIncome={hasIncome} />
            </motion.div>
          </div>
        </div>

        {/* Right Column: Recent Transactions */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="h-full"
        >
          <RecentTransactions expenses={getRecentExpenses(8)} />
        </motion.div>
      </div>
    </div>
  );
}
