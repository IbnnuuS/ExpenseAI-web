"use client";

import { useState, useEffect, useMemo } from "react";
import { useExpenseStore } from "@/store/expenseStore";
import { formatCurrency } from "@/utils/currency";
import { formatDate, formatDateShort } from "@/utils/date";
import { getCategoryMeta } from "@/utils/category";
import {
  Search,
  Filter,
  Trash2,
  Edit,
  MoreHorizontal,
  ChevronRight,
  ArrowUpDown,
  Download,
  Calendar,
  Eye
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

export default function HistoryPage() {
  const { expenses, deleteExpense } = useExpenseStore();
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoaded, setIsLoaded] = useState(false);
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [filterType, setFilterType] = useState<"all" | "this-month">("all");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  // Gunakan useMemo agar sortir dan filter lebih responsif dan akurat
  const filteredExpenses = useMemo(() => {
    return expenses
      .filter(e => {
        const matchesSearch = e.storeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          e.category.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCategory = selectedCategory === "all" || e.category === selectedCategory;
        const matchesMonth = filterType === "all" || e.date.startsWith(new Date().toISOString().substring(0, 7));
        return matchesSearch && matchesCategory && matchesMonth;
      })
      .sort((a, b) => {
        // Sortir berdasarkan Nominal Uang (Termahal <-> Termurah)
        return sortOrder === "desc" ? b.total - a.total : a.total - b.total;
      });
  }, [expenses, searchQuery, selectedCategory, filterType, sortOrder]);

  const exportCSV = () => {
    // Format headers
    let csvContent = "Tanggal,Merchant,Kategori,Nominal,Catatan\n";

    // Format rows dengan standar YYYY-MM-DD agar Excel tidak error ####
    filteredExpenses.forEach(e => {
      const dateOnly = e.date.split('T')[0];
      const row = `${dateOnly},"${e.storeName.replace(/"/g, '""')}",${e.category},${e.total},"${(e.notes || "").replace(/"/g, '""')}"\n`;
      csvContent += row;
    });

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Laporan_ExpenseAI_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Export Berhasil", { description: "Data berhasil disimpan sebagai CSV." });
  };

  const handleDelete = async (id: string) => {
    if (confirm("Apakah kamu yakin ingin menghapus transaksi ini?")) {
      await deleteExpense(id);
      toast.success("Transaksi Dihapus", {
        description: "Data telah dihapus dari catatan.",
      });
    }
  };

  if (!isLoaded) return null;

  return (
    <div className="space-y-8 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black tracking-tight mb-1">Riwayat Transaksi</h2>
          <p className="text-muted-foreground font-medium">
            Kelola dan pantau semua pengeluaran yang telah dicatat.
          </p>
        </div>
        <div className="flex gap-3">
          <Button
            variant="outline"
            className="rounded-xl font-bold gap-2"
            onClick={exportCSV}
            disabled={filteredExpenses.length === 0}
          >
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
          <Button asChild className="rounded-xl font-bold shadow-lg shadow-primary/20 bg-primary text-primary-foreground">
            <Link href="/add-expense">Tambah Baru</Link>
          </Button>
        </div>
      </div>

      {/* Filters & Search */}
      <Card className="border-none shadow-sm overflow-hidden">
        <CardContent className="p-4 flex flex-col lg:flex-row gap-4 items-center">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Cari merchant atau kategori..."
              className="pl-10 h-11 rounded-xl bg-muted/50 border-none"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="flex flex-wrap lg:flex-nowrap gap-2 w-full lg:w-auto">
            <Button
              variant={filterType === "this-month" ? "default" : "outline"}
              className="rounded-xl h-11 font-bold gap-2 flex-1 min-w-[120px]"
              onClick={() => setFilterType(filterType === "this-month" ? "all" : "this-month")}
            >
              <Calendar className="h-4 w-4" />
              Bulan Ini
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger className="flex-1 min-w-[110px] outline-none">
                <div className="flex items-center justify-center gap-2 h-11 px-4 rounded-xl border-2 border-input bg-background hover:bg-accent hover:text-accent-foreground font-bold transition-colors cursor-pointer text-sm">
                  <Filter className="h-4 w-4" />
                  {selectedCategory === "all" ? "Kategori" : selectedCategory}
                </div>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="rounded-xl p-2 w-48">
                <DropdownMenuItem onClick={() => setSelectedCategory("all")} className="font-bold">Semua Kategori</DropdownMenuItem>
                <DropdownMenuItem onClick={() => setSelectedCategory("food")}>Makanan</DropdownMenuItem>
                <DropdownMenuItem onClick={() => setSelectedCategory("transport")}>Transportasi</DropdownMenuItem>
                <DropdownMenuItem onClick={() => setSelectedCategory("shopping")}>Belanja</DropdownMenuItem>
                <DropdownMenuItem onClick={() => setSelectedCategory("health")}>Kesehatan</DropdownMenuItem>
                <DropdownMenuItem onClick={() => setSelectedCategory("entertainment")}>Hiburan</DropdownMenuItem>
                <DropdownMenuItem onClick={() => setSelectedCategory("bills")}>Tagihan</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <Button
              variant="outline"
              className="rounded-xl h-11 px-3"
              onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
            >
              <ArrowUpDown className={`h-4 w-4 transition-transform duration-300 ${sortOrder === "asc" ? "rotate-180" : ""}`} />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Transactions List */}
      <div className="space-y-4">
        {filteredExpenses.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
            <div className="h-20 w-20 bg-muted rounded-full flex items-center justify-center">
              <Search className="h-8 w-8 text-muted-foreground" />
            </div>
            <div>
              <p className="font-bold">Tidak ada transaksi ditemukan</p>
              <p className="text-sm text-muted-foreground">Coba ubah kata kunci atau filter pencarian.</p>
            </div>
          </div>
        ) : (
          <div className="grid gap-2">
            <AnimatePresence mode="popLayout">
              {filteredExpenses.map((expense) => {
                const meta = getCategoryMeta(expense.category);
                return (
                  <motion.div
                    key={expense.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="group"
                  >
                    <Card className="border-none shadow-sm hover:shadow-md transition-all group-hover:translate-x-1 duration-300 overflow-hidden">
                      <CardContent className="p-0">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 md:p-5 gap-4">
                          <div className="flex items-center gap-3 md:gap-4 flex-1">
                            <div className="h-10 w-10 md:h-12 md:w-12 rounded-xl md:rounded-2xl flex items-center justify-center text-xl md:text-2xl bg-muted/50 group-hover:scale-110 transition-transform duration-500 shrink-0">
                              {meta.emoji}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-0.5">
                                <h4 className="font-black text-sm md:text-base truncate group-hover:text-primary transition-colors">
                                  {expense.storeName}
                                </h4>
                                <Badge variant="secondary" className="hidden xs:inline-flex text-[9px] font-bold uppercase tracking-widest h-4 bg-muted text-muted-foreground shrink-0">
                                  {meta.label}
                                </Badge>
                              </div>
                              <p className="text-[10px] md:text-xs text-muted-foreground font-medium flex items-center gap-1.5">
                                {formatDateShort(expense.date)}
                                {expense.items && expense.items.length > 0 && (
                                  <>
                                    <span className="h-1 w-1 rounded-full bg-muted-foreground/30" />
                                    {expense.items.length} item
                                  </>
                                )}
                              </p>
                            </div>
                            {/* Mobile Price */}
                            <div className="sm:hidden text-right shrink-0">
                              <p className="text-sm font-black text-foreground">
                                -{formatCurrency(expense.total)}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center justify-between sm:justify-end gap-6 border-t sm:border-none pt-3 sm:pt-0">
                            <div className="text-right hidden sm:block">
                              <p className="text-base font-black text-foreground">
                                -{formatCurrency(expense.total)}
                              </p>
                              {expense.notes && (
                                <p className="text-[10px] text-muted-foreground truncate max-w-[150px] font-medium italic">
                                  "{expense.notes}"
                                </p>
                              )}
                            </div>

                            <div className="flex items-center gap-1 w-full sm:w-auto justify-end">
                              <Button asChild variant="ghost" size="icon" className="rounded-full h-9 w-9 text-muted-foreground hover:text-primary">
                                <Link href={`/add-expense?id=${expense.id}`}>
                                  <Edit className="h-4 w-4" />
                                </Link>
                              </Button>
                              <Button asChild variant="ghost" size="icon" className="rounded-full h-9 w-9 text-muted-foreground hover:text-indigo-600">
                                <Link href={`/history/${expense.id}`}>
                                  <Eye className="h-4 w-4" />
                                </Link>
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="rounded-full h-9 w-9 text-muted-foreground hover:text-destructive"
                                onClick={() => handleDelete(expense.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
