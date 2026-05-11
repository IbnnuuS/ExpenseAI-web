"use client";

import { useState, useEffect } from "react";
import { useIncomeStore } from "@/store/incomeStore";
import { useExpenseStore } from "@/store/expenseStore";
import { formatCurrency } from "@/utils/currency";
import { getCurrentMonth } from "@/utils/date";
import { 
  Plus, 
  CircleDollarSign, 
  Trash2, 
  Calendar, 
  TrendingUp, 
  TrendingDown,
  Briefcase,
  Wallet,
  ArrowRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";

const MONTH_LABELS: Record<string, string> = {
  '01': 'Januari', '02': 'Februari', '03': 'Maret', '04': 'April',
  '05': 'Mei', '06': 'Juni', '07': 'Juli', '08': 'Agustus',
  '09': 'September', '10': 'Oktober', '11': 'November', '12': 'Desember',
};

const formatMonthLabel = (month: string): string => {
  const [year, m] = month.split('-');
  return `${MONTH_LABELS[m] || m} ${year}`;
};

export default function IncomePage() {
  const { incomes, setIncome, deleteIncome, getMonthlyBalance } = useIncomeStore();
  const { getMonthTotal } = useExpenseStore();

  const currentMonth = getCurrentMonth();
  const currentIncome = incomes.find((i) => i.month === currentMonth);

  const [amount, setAmount] = useState(currentIncome ? String(currentIncome.amount) : "");
  const [label, setLabel] = useState(currentIncome?.label ?? `Pemasukan ${formatMonthLabel(currentMonth)}`);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (currentIncome) {
      setAmount(String(currentIncome.amount));
      setLabel(currentIncome.label);
    }
  }, [currentIncome?.id]);

  const monthTotal = getMonthTotal();
  const balance = getMonthlyBalance(currentMonth, monthTotal);

  const handleSave = async () => {
    const parsedAmount = parseInt(amount.replace(/[^0-9]/g, "")) || 0;
    if (parsedAmount <= 0) {
      toast.error("Input Tidak Valid", {
        description: "Masukkan jumlah pemasukan yang benar.",
      });
      return;
    }
    if (!label.trim()) {
      toast.error("Input Tidak Valid", {
        description: "Tambahkan label pemasukan.",
      });
      return;
    }

    setIsSaving(true);
    try {
      await setIncome(currentMonth, parsedAmount, label.trim());
      toast.success("Berhasil Disimpan", {
        description: `Pemasukan ${formatMonthLabel(currentMonth)} berhasil disimpan.`,
      });
    } catch (err) {
      toast.error("Gagal Menyimpan", {
        description: "Terjadi kesalahan saat menyimpan data.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string, monthLabel: string) => {
    if (confirm(`Hapus data pemasukan ${monthLabel}?`)) {
      await deleteIncome(id);
      toast.success("Berhasil Dihapus", {
        description: `Pemasukan ${monthLabel} telah dihapus.`,
      });
    }
  };

  if (!isLoaded) return null;

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black tracking-tight mb-1 flex items-center gap-3">
            Pemasukan
            <div className="h-6 w-6 rounded-full bg-emerald-100 flex items-center justify-center">
              <CircleDollarSign className="h-3.5 w-3.5 text-emerald-600" />
            </div>
          </h2>
          <p className="text-muted-foreground font-medium">
            Kelola pendapatan bulananmu untuk memantau sisa saldo yang tersedia.
          </p>
        </div>
      </div>

      {/* Monthly Balance Hero */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Card className={`border-none shadow-2xl overflow-hidden relative text-white ${
          balance.remaining >= 0 || balance.income === 0
            ? "bg-gradient-to-br from-emerald-500 via-emerald-600 to-teal-700"
            : "bg-gradient-to-br from-red-500 via-red-600 to-rose-700"
        }`}>
          <CardContent className="p-8 md:p-12 relative z-10">
            <div className="grid gap-8 md:grid-cols-2 items-center">
              <div>
                <span className="text-xs font-black uppercase tracking-[0.2em] opacity-80">{formatMonthLabel(currentMonth)}</span>
                <h3 className="text-sm font-bold mt-4 mb-1 opacity-90">Sisa Saldo Terkini</h3>
                <p className="text-4xl md:text-5xl font-black tracking-tight">
                  {balance.income === 0 ? "Belum ada pemasukan" : formatCurrency(balance.remaining)}
                </p>
                
                {balance.income > 0 && (
                  <div className="mt-8 space-y-4">
                    <div className="space-y-2">
                      <div className="flex justify-between text-[10px] font-black uppercase tracking-widest opacity-80">
                        <span>Pemakaian Anggaran</span>
                        <span>{balance.usagePercent}%</span>
                      </div>
                      <Progress 
                        value={balance.usagePercent} 
                        className="h-2 bg-white/20"
                        style={{ "--progress-foreground": "rgba(255,255,255,0.9)" } as any}
                      />
                    </div>
                    <div className="flex justify-between items-center bg-white/10 rounded-2xl p-4 backdrop-blur-sm border border-white/10">
                      <div>
                        <p className="text-[10px] font-bold uppercase opacity-70">Total Pemasukan</p>
                        <p className="text-sm font-black">{formatCurrency(balance.income)}</p>
                      </div>
                      <div className="h-8 w-[1px] bg-white/20" />
                      <div className="text-right">
                        <p className="text-[10px] font-bold uppercase opacity-70">Total Pengeluaran</p>
                        <p className="text-sm font-black text-white/90">{formatCurrency(balance.expenses)}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
              <div className="hidden md:flex justify-end">
                <div className="h-48 w-48 rounded-full bg-white/10 flex items-center justify-center backdrop-blur-md border border-white/20 relative">
                  <div className="absolute inset-0 m-auto h-32 w-32 rounded-full border-2 border-dashed border-white/20 animate-[spin_20s_linear_infinite]" />
                  <Wallet className="h-16 w-16 opacity-80" />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <div className="grid gap-8 lg:grid-cols-5">
        {/* Left: Setup Income */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-none shadow-sm overflow-hidden sticky top-24">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg font-bold">
                {currentIncome ? 'Edit Pemasukan' : 'Tambah Pemasukan'}
              </CardTitle>
              <CardDescription>Atur pemasukan untuk bulan {formatMonthLabel(currentMonth)}.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="label" className="text-xs font-bold uppercase tracking-tight">Sumber / Keterangan</Label>
                <div className="relative">
                  <Briefcase className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input 
                    id="label"
                    placeholder="Gaji, Freelance, Bonus..."
                    className="pl-10 h-12 rounded-xl bg-muted/30 border-none font-medium"
                    value={label}
                    onChange={(e) => setLabel(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="amount" className="text-xs font-bold uppercase tracking-tight">Jumlah (Rp)</Label>
                <div className="relative">
                  <span className="absolute left-3 top-3 text-sm font-bold text-muted-foreground">Rp</span>
                  <Input 
                    id="amount"
                    type="text"
                    placeholder="0"
                    className="pl-10 h-12 rounded-xl bg-muted/30 border-none font-bold text-lg"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value.replace(/[^0-9]/g, ""))}
                  />
                </div>
              </div>

              <Button 
                onClick={handleSave} 
                disabled={isSaving}
                className="w-full rounded-xl h-12 font-black shadow-lg shadow-primary/20 gap-2"
              >
                {isSaving ? <Plus className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                {currentIncome ? 'Update Pemasukan' : 'Simpan Pemasukan'}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Right: History */}
        <div className="lg:col-span-3 space-y-6">
          <h3 className="text-xs font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
            <Calendar className="h-3.5 w-3.5" />
            Riwayat Pemasukan
          </h3>
          
          <div className="grid gap-4">
            <AnimatePresence mode="popLayout">
              {incomes.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="py-20 text-center space-y-4 bg-muted/20 rounded-3xl border-2 border-dashed border-muted"
                >
                  <div className="h-16 w-16 bg-muted rounded-full flex items-center justify-center mx-auto text-muted-foreground">
                    <TrendingUp className="h-8 w-8" />
                  </div>
                  <div>
                    <p className="font-bold">Belum ada riwayat pemasukan</p>
                    <p className="text-xs text-muted-foreground">Catat pemasukan pertamamu hari ini.</p>
                  </div>
                </motion.div>
              ) : (
                incomes.map((income) => {
                  const expMonth = useExpenseStore.getState().expenses
                    .filter((e) => e.date.startsWith(income.month))
                    .reduce((sum, e) => sum + e.total, 0);
                  const bal = getMonthlyBalance(income.month, expMonth);
                  const isPositive = bal.remaining >= 0;

                  return (
                    <motion.div
                      key={income.id}
                      layout
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="group"
                    >
                      <Card className="border-none shadow-sm overflow-hidden hover:shadow-md transition-all">
                        <CardContent className="p-6">
                          <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-4">
                              <div className={`h-12 w-12 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110 ${
                                isPositive ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-600"
                              }`}>
                                {isPositive ? <TrendingUp className="h-6 w-6" /> : <TrendingDown className="h-6 w-6" />}
                              </div>
                              <div>
                                <h4 className="font-black text-base">{income.label}</h4>
                                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{formatMonthLabel(income.month)}</p>
                              </div>
                            </div>
                            <div className="text-right flex items-center gap-4">
                              <div>
                                <p className="text-lg font-black">{formatCurrency(income.amount)}</p>
                                <p className={`text-[10px] font-black uppercase tracking-tighter ${isPositive ? "text-emerald-600" : "text-destructive"}`}>
                                  Saldo: {isPositive ? "+" : ""}{formatCurrency(bal.remaining)}
                                </p>
                              </div>
                              {income.month !== currentMonth && (
                                <Button 
                                  variant="ghost" 
                                  size="icon" 
                                  className="h-9 w-9 text-muted-foreground hover:text-destructive rounded-full"
                                  onClick={() => handleDelete(income.id, formatMonthLabel(income.month))}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              )}
                            </div>
                          </div>

                          <div className="space-y-2">
                            <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest">
                              <span className="text-muted-foreground">{bal.usagePercent}% Terpakai</span>
                              <span className="text-muted-foreground">Pengeluaran: {formatCurrency(bal.expenses)}</span>
                            </div>
                            <Progress 
                              value={bal.usagePercent} 
                              className="h-1.5"
                              style={{ "--progress-foreground": bal.usagePercent >= 90 ? "var(--destructive)" : "var(--primary)" } as any}
                            />
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  );
                })
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
