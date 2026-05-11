"use client";

import { useState, useEffect } from "react";
import { useExpenseStore } from "@/store/expenseStore";
import { fetchInsights, InsightData } from "@/services/insightService";
import { formatCurrency } from "@/utils/currency";
import { 
  Sparkles, 
  RefreshCcw, 
  TrendingUp, 
  TrendingDown, 
  Lightbulb, 
  Calendar,
  BarChart3,
  Loader2,
  AlertTriangle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { motion, AnimatePresence } from "framer-motion";

export default function InsightsPage() {
  const { expenses } = useExpenseStore();
  const [insight, setInsight] = useState<Omit<InsightData, 'isLoading' | 'error'> | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadInsights = async () => {
    if (expenses.length === 0) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchInsights(expenses);
      setInsight(data);
    } catch (err: any) {
      setError("Gagal memuat insight. Periksa koneksi atau API Key Gemini Anda.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadInsights();
  }, []);

  const weekChange = insight?.weekChangePercent ?? 0;
  const isIncreased = weekChange > 0;

  return (
    <div className="space-y-8 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black tracking-tight mb-1 flex items-center gap-3">
            AI Insight 
            <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
            </div>
          </h2>
          <p className="text-muted-foreground font-medium">
            Analisis cerdas pola pengeluaranmu oleh Google Gemini AI.
          </p>
        </div>
        <Button 
          variant="outline" 
          onClick={loadInsights} 
          disabled={isLoading || expenses.length === 0}
          className="rounded-xl font-bold gap-2 border-2"
        >
          {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCcw className="h-4 w-4" />}
          Refresh Analisis
        </Button>
      </div>

      <AnimatePresence mode="wait">
        {isLoading && !insight ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center py-20 space-y-4"
          >
            <div className="relative">
              <div className="h-20 w-20 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
              <Sparkles className="absolute inset-0 m-auto h-8 w-8 text-primary animate-pulse" />
            </div>
            <div className="text-center">
              <p className="font-black text-lg">Menganalisis Data...</p>
              <p className="text-sm text-muted-foreground italic">Gemini AI sedang mempelajari pola pengeluaranmu.</p>
            </div>
          </motion.div>
        ) : error ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-md mx-auto"
          >
            <Card className="border-none shadow-lg bg-red-50">
              <CardContent className="p-8 text-center space-y-4">
                <div className="h-16 w-16 bg-red-100 rounded-full flex items-center justify-center mx-auto">
                  <AlertTriangle className="h-8 w-8 text-red-600" />
                </div>
                <div>
                  <h3 className="font-black text-red-900 text-lg">Ups, Terjadi Kesalahan</h3>
                  <p className="text-sm text-red-700 font-medium mt-1">{error}</p>
                </div>
                <Button onClick={loadInsights} className="bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl w-full">
                  Coba Lagi
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        ) : expenses.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-md mx-auto text-center space-y-6 pt-12"
          >
            <div className="h-24 w-24 bg-muted rounded-full flex items-center justify-center mx-auto">
              <BarChart3 className="h-10 w-10 text-muted-foreground" />
            </div>
            <div>
              <h3 className="font-black text-xl">Belum Ada Data</h3>
              <p className="text-muted-foreground mt-2 font-medium">
                Catat beberapa transaksi terlebih dahulu agar AI bisa memberikan analisis yang akurat.
              </p>
            </div>
            <Button asChild className="rounded-xl font-bold px-8">
              <a href="/add-expense">Catat Transaksi Pertama</a>
            </Button>
          </motion.div>
        ) : insight && (
          <div className="space-y-8">
            {/* Hero Insight Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <Card className="border-none shadow-2xl bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-800 text-white overflow-hidden relative">
                <div className="absolute top-0 right-0 p-8 opacity-10">
                  <Sparkles className="h-40 w-40" />
                </div>
                <CardContent className="p-8 md:p-12 relative z-10">
                  <div className="max-w-2xl">
                    <span className="text-xs font-black uppercase tracking-[0.2em] text-indigo-200">Rangkuman Minggu Ini</span>
                    <h3 className="text-5xl font-black mt-4 mb-6 leading-tight">
                      {formatCurrency(insight.weekTotal)}
                    </h3>
                    <div className="flex items-center gap-3 mb-8">
                      <div className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-black ${
                        isIncreased ? "bg-red-400/20 text-red-200" : "bg-emerald-400/20 text-emerald-200"
                      }`}>
                        {isIncreased ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                        {isIncreased ? "+" : ""}{weekChange}% vs Minggu Lalu
                      </div>
                      <span className="text-indigo-200 text-sm font-medium">Kategori Utama: <span className="text-white font-black uppercase tracking-wider underline decoration-indigo-400 underline-offset-4">{insight.topCategory}</span></span>
                    </div>
                    <p className="text-lg md:text-xl text-indigo-50 leading-relaxed font-medium italic">
                      "{insight.summary}"
                    </p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <div className="grid gap-8 lg:grid-cols-2">
              {/* Detailed Insights */}
              <div className="space-y-6">
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  <Card className="border-none shadow-sm h-full">
                    <CardHeader className="pb-4">
                      <CardTitle className="text-lg font-bold flex items-center gap-2">
                        <BarChart3 className="h-5 w-5 text-primary" />
                        Analisis Detail
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {insight.weeklyInsights.map((text, i) => (
                        <div key={i} className="flex gap-4 p-4 rounded-xl bg-muted/30 border border-transparent hover:border-primary/20 hover:bg-primary/5 transition-all group">
                          <div className="h-6 w-6 rounded-full bg-primary/10 text-primary text-[10px] font-black flex items-center justify-center shrink-0 mt-0.5 group-hover:scale-110 transition-transform">
                            {i + 1}
                          </div>
                          <p className="text-sm font-medium leading-relaxed text-muted-foreground group-hover:text-foreground transition-colors">
                            {text}
                          </p>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  <Card className="border-none shadow-sm h-full">
                    <CardHeader className="pb-4">
                      <CardTitle className="text-lg font-bold flex items-center gap-2">
                        <Calendar className="h-5 w-5 text-indigo-500" />
                        Proyeksi Bulanan
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {insight.monthlyInsights.map((text, i) => (
                        <div key={i} className="flex gap-4 p-4 rounded-xl bg-indigo-50/30 border border-transparent hover:border-indigo-200 hover:bg-indigo-50 transition-all group">
                          <div className="h-6 w-6 rounded-full bg-indigo-100 text-indigo-600 text-[10px] font-black flex items-center justify-center shrink-0 mt-0.5">
                            {i + 1}
                          </div>
                          <p className="text-sm font-medium leading-relaxed text-slate-600 group-hover:text-indigo-900 transition-colors">
                            {text}
                          </p>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                </motion.div>
              </div>

              {/* Tips & Recommendations */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 }}
              >
                <Card className="border-none shadow-sm bg-amber-50 h-full">
                  <CardHeader className="pb-4">
                    <CardTitle className="text-lg font-bold flex items-center gap-2 text-amber-800">
                      <Lightbulb className="h-5 w-5 text-amber-500" />
                      Rekomendasi Hemat
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {insight.tips.map((tip, i) => (
                      <div key={i} className="p-5 rounded-2xl bg-white border border-amber-100 shadow-sm relative overflow-hidden group hover:shadow-md transition-shadow">
                        <div className="absolute top-0 left-0 h-full w-1.5 bg-amber-400" />
                        <p className="text-sm font-bold text-amber-900 leading-relaxed">
                          {tip}
                        </p>
                      </div>
                    ))}
                    
                    <div className="mt-8 p-6 rounded-2xl bg-amber-100/50 border border-dashed border-amber-200">
                      <p className="text-xs text-amber-700 font-medium leading-relaxed italic">
                        "Konsistensi dalam mencatat adalah kunci kesuksesan finansial. Gemini AI akan memberikan tips yang lebih spesifik seiring bertambahnya data transaksimu."
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
