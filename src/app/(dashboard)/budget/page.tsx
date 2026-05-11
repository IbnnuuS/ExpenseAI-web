"use client";

import { useState, useEffect } from "react";
import { useExpenseStore } from "@/store/expenseStore";
import { formatCurrency } from "@/utils/currency";
import { getCurrentMonth } from "@/utils/date";
import { getCategoryMeta, ALL_CATEGORIES } from "@/utils/category";
import { ExpenseCategory } from "@/types/expense";
import { 
  Wallet, 
  Target, 
  TrendingUp, 
  AlertCircle,
  Plus,
  ArrowRight,
  Info
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { motion } from "framer-motion";

export default function BudgetPage() {
  const { setBudget, getCategoryBreakdown } = useExpenseStore();
  
  const currentMonth = getCurrentMonth();
  const breakdown = getCategoryBreakdown(currentMonth);

  const [selectedCategory, setSelectedCategory] = useState<ExpenseCategory>("food");
  const [amount, setAmount] = useState("");
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  const handleSave = async () => {
    const limit = parseInt(amount.replace(/[^0-9]/g, "")) || 0;
    if (limit <= 0) {
      toast.error("Input Tidak Valid", {
        description: "Masukkan limit budget yang benar.",
      });
      return;
    }
    
    await setBudget(currentMonth, selectedCategory, limit);
    toast.success("Budget Disimpan", {
      description: `Limit budget untuk ${getCategoryMeta(selectedCategory).label} telah diperbarui.`,
    });
    setAmount("");
  };

  if (!isLoaded) return null;

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black tracking-tight mb-1 flex items-center gap-3">
            Budgeting 
            <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center">
              <Target className="h-3.5 w-3.5 text-primary" />
            </div>
          </h2>
          <p className="text-muted-foreground font-medium">
            Atur batas pengeluaran per kategori untuk kontrol finansial yang lebih baik.
          </p>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-5">
        {/* Left: Setup Budget */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-none shadow-sm overflow-hidden sticky top-24">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg font-bold">Atur Budget Baru</CardTitle>
              <CardDescription>Pilih kategori dan tentukan batas pengeluaranmu.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-tight">Kategori</Label>
                <div className="grid grid-cols-2 gap-2">
                  {ALL_CATEGORIES.map((cat) => {
                    const meta = getCategoryMeta(cat);
                    const isSelected = selectedCategory === cat;
                    return (
                      <button
                        key={cat}
                        onClick={() => setSelectedCategory(cat)}
                        className={`flex items-center gap-3 p-3 rounded-xl border-2 transition-all ${
                          isSelected 
                            ? "bg-primary/5 border-primary" 
                            : "bg-muted/30 border-transparent hover:bg-muted/50"
                        }`}
                      >
                        <span className="text-lg">{meta.emoji}</span>
                        <span className={`text-xs font-bold ${isSelected ? "text-primary" : "text-muted-foreground"}`}>
                          {meta.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="limit" className="text-xs font-bold uppercase tracking-tight">Batas Bulanan (Rp)</Label>
                <div className="relative">
                  <span className="absolute left-3 top-3 text-sm font-bold text-muted-foreground">Rp</span>
                  <Input 
                    id="limit"
                    type="text"
                    placeholder="0"
                    className="pl-10 h-12 rounded-xl bg-muted/30 border-none font-bold text-lg"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value.replace(/[^0-9]/g, ""))}
                  />
                </div>
              </div>

              <Button onClick={handleSave} className="w-full rounded-xl h-12 font-black shadow-lg shadow-primary/20 gap-2">
                <Plus className="h-4 w-4" />
                Simpan Budget
              </Button>

              <div className="p-4 rounded-xl bg-indigo-50 border border-indigo-100 flex gap-3">
                <Info className="h-5 w-5 text-indigo-500 shrink-0" />
                <p className="text-[11px] text-indigo-700 leading-normal">
                  Budget yang kamu buat akan otomatis dihitung setiap awal bulan berdasarkan kategori yang dipilih.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right: Active Budgets */}
        <div className="lg:col-span-3 space-y-6">
          <h3 className="text-xs font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
            <TrendingUp className="h-3.5 w-3.5" />
            Budget Aktif Bulan Ini
          </h3>
          
          <div className="grid gap-4">
            {breakdown.length === 0 ? (
              <div className="py-20 text-center space-y-4 bg-muted/20 rounded-3xl border-2 border-dashed border-muted">
                <div className="h-16 w-16 bg-muted rounded-full flex items-center justify-center mx-auto text-muted-foreground">
                  <Wallet className="h-8 w-8" />
                </div>
                <div>
                  <p className="font-bold">Belum ada budget aktif</p>
                  <p className="text-xs text-muted-foreground">Mulai buat budget kategori di sebelah kiri.</p>
                </div>
              </div>
            ) : (
              breakdown.map((item) => {
                const meta = getCategoryMeta(item.category);
                const hasBudget = item.budget && item.budget > 0;
                if (!hasBudget && item.total === 0) return null;

                const limit = item.budget || 0;
                const pct = limit > 0 ? Math.min((item.total / limit) * 100, 100) : 0;
                const isOver = limit > 0 && item.total > limit;
                const remaining = limit - item.total;

                return (
                  <motion.div
                    key={item.category}
                    layout
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                  >
                    <Card className="border-none shadow-sm overflow-hidden group">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-4">
                            <div className="h-12 w-12 rounded-2xl flex items-center justify-center text-2xl bg-muted/50 group-hover:scale-110 transition-transform duration-500">
                              {meta.emoji}
                            </div>
                            <div>
                              <h4 className="font-black text-base">{meta.label}</h4>
                              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Bulan Ini</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="flex items-baseline gap-1">
                              <span className={`text-lg font-black ${isOver ? "text-destructive" : ""}`}>
                                {formatCurrency(item.total)}
                              </span>
                              {hasBudget && (
                                <span className="text-xs font-bold text-muted-foreground italic">
                                  / {formatCurrency(limit)}
                                </span>
                              )}
                            </div>
                            {hasBudget && (
                              <p className={`text-[10px] font-black uppercase tracking-tighter ${remaining >= 0 ? "text-emerald-600" : "text-destructive"}`}>
                                {remaining >= 0 ? `Sisa: ${formatCurrency(remaining)}` : `Over: ${formatCurrency(Math.abs(remaining))}`}
                              </p>
                            )}
                          </div>
                        </div>

                        {hasBudget ? (
                          <div className="space-y-2">
                            <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest">
                              <span className="text-muted-foreground">Pemakaian</span>
                              <span className={isOver ? "text-destructive" : "text-primary"}>
                                {Math.round(pct)}%
                              </span>
                            </div>
                            <Progress 
                              value={pct} 
                              className={`h-2 bg-muted ${isOver ? "bg-red-100" : ""}`}
                              style={{ "--progress-foreground": isOver ? "var(--destructive)" : "var(--primary)" } as any}
                            />
                          </div>
                        ) : (
                          <div className="mt-4 p-3 rounded-xl bg-muted/50 border border-dashed flex items-center justify-between group-hover:bg-primary/5 group-hover:border-primary/20 transition-all">
                            <span className="text-xs font-medium text-muted-foreground">Belum ada budget limit</span>
                            <Button variant="ghost" size="sm" className="h-7 text-[10px] font-black uppercase tracking-widest gap-1" onClick={() => setSelectedCategory(item.category)}>
                              Set Sekarang <ArrowRight className="h-3 w-3" />
                            </Button>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
