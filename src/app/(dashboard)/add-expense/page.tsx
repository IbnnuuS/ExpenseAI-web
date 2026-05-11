"use client";

import { useState, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useExpenseStore } from "@/store/expenseStore";
import { processReceiptImage } from "@/services/ocrService";
import { Expense, ExpenseCategory, ReceiptItem } from "@/types/expense";
import { ALL_CATEGORIES, getCategoryMeta } from "@/utils/category";
import { parseCurrency, formatCurrency } from "@/utils/currency";
import { 
  Camera, 
  Image as ImageIcon, 
  Store, 
  CreditCard, 
  StickyNote, 
  Check, 
  Loader2, 
  AlertCircle,
  X,
  Plus,
  Sparkles
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";

export default function AddExpensePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const expenseId = searchParams.get("id");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { addExpense, updateExpense, getExpenseById } = useExpenseStore();

  // Form state
  const [storeName, setStoreName] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<ExpenseCategory>("other");
  const [notes, setNotes] = useState("");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [items, setItems] = useState<ReceiptItem[]>([]);

  // UI state
  const [isOCRLoading, setIsOCRLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Initialize if editing
  useState(() => {
    if (expenseId) {
      const existing = getExpenseById(expenseId);
      if (existing) {
        setStoreName(existing.storeName);
        setAmount(String(existing.total));
        setCategory(existing.category);
        setNotes(existing.notes || "");
        setImagePreview(existing.imageUri || null);
        setItems(existing.items || []);
      }
    }
  });

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = reader.result as string;
      setImagePreview(base64);
      
      // Process OCR
      setIsOCRLoading(true);
      try {
        // Strip the data:image/jpeg;base64, prefix for the API
        const rawBase64 = base64.split(",")[1];
        const result = await processReceiptImage(rawBase64);
        
        if (result.success && result.data) {
          setStoreName(result.data.store_name);
          setAmount(String(result.data.total));
          setCategory(result.data.category);
          setItems(result.data.items);
          toast.success("Struk Berhasil Dibaca", {
            description: "Data telah otomatis terisi.",
          });
        } else {
          toast.error("Gagal Membaca Struk", {
            description: result.error || "Gunakan input manual jika struk tidak terbaca.",
          });
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsOCRLoading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    if (!storeName.trim() || !amount) {
      toast.error("Data Belum Lengkap", {
        description: "Nama toko dan jumlah pengeluaran wajib diisi.",
      });
      return;
    }

    setIsSaving(true);
    const totalAmount = parseCurrency(amount);

    try {
      if (expenseId) {
        const existing = getExpenseById(expenseId);
        if (existing) {
          await updateExpense({
            ...existing,
            storeName: storeName.trim(),
            total: totalAmount,
            category,
            notes,
            items,
            imageUri: imagePreview || undefined,
          });
        }
      } else {
        await addExpense({
          storeName: storeName.trim(),
          date: new Date().toISOString(),
          total: totalAmount,
          category,
          notes,
          items,
          imageUri: imagePreview || undefined,
          createdAt: new Date().toISOString(),
        });
      }
      toast.success("Berhasil Disimpan", {
        description: "Pengeluaran telah dicatat ke dalam sistem.",
      });
      router.push("/");
    } catch (err) {
      toast.error("Gagal Menyimpan", {
        description: "Terjadi kesalahan saat menyimpan data.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 md:space-y-8 pb-20 px-2 md:px-0">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-black tracking-tight mb-1">
            {expenseId ? "Edit Pengeluaran" : "Tambah Pengeluaran"}
          </h2>
          <p className="text-sm md:text-base text-muted-foreground font-medium">
            Catat transaksi manual atau gunakan AI Scan untuk otomatisasi.
          </p>
        </div>
        <div className="flex gap-2 sm:gap-3">
          <Button variant="outline" onClick={() => router.back()} className="flex-1 sm:flex-none rounded-xl font-bold h-11">
            Batal
          </Button>
          <Button onClick={handleSave} disabled={isSaving} className="flex-[2] sm:flex-none rounded-xl font-bold px-8 shadow-lg shadow-primary/20 h-11 bg-primary text-primary-foreground">
            {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Simpan
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:gap-8 grid-cols-1 lg:grid-cols-5">
        {/* AI Scanner Preview - Shown First on Mobile */}
        <div className="lg:col-span-2 order-first lg:order-last space-y-6">
          <Card className="border-none shadow-sm h-full flex flex-col">
            <CardContent className="p-4 md:p-6 flex flex-col h-full">
              <h3 className="font-bold text-sm mb-4 flex items-center gap-2 text-primary">
                <Sparkles className="h-4 w-4" />
                AI Receipt Scanner
              </h3>
              
              <div 
                className={`flex-1 min-h-[250px] md:min-h-[300px] rounded-2xl border-2 border-dashed flex flex-col items-center justify-center p-6 text-center transition-all ${
                  isOCRLoading ? "border-primary bg-primary/5" : "border-muted-foreground/20 bg-muted/20"
                }`}
              >
                {isOCRLoading ? (
                  <div className="space-y-4">
                    <Loader2 className="h-10 w-10 animate-spin text-primary mx-auto" />
                    <div>
                      <p className="font-bold text-primary">AI Memproses Struk...</p>
                      <p className="text-xs text-muted-foreground">Mohon tunggu sebentar</p>
                    </div>
                  </div>
                ) : imagePreview ? (
                  <div className="relative w-full h-full min-h-[250px] flex items-center justify-center">
                    <img 
                      src={imagePreview} 
                      alt="Receipt" 
                      className="max-h-[350px] w-auto object-contain rounded-xl shadow-md"
                    />
                    <button 
                      onClick={() => { setImagePreview(null); setItems([]); }}
                      className="absolute -top-2 -right-2 bg-destructive text-white rounded-full p-1.5 shadow-lg hover:scale-110 transition-transform"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4 md:space-y-6">
                    <div className="h-16 w-16 md:h-20 md:w-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                      <Camera className="h-7 w-7 md:h-8 md:w-8 text-primary" />
                    </div>
                    <div>
                      <p className="font-bold text-sm md:text-base">Unggah Foto Struk</p>
                      <p className="text-[11px] md:text-xs text-muted-foreground max-w-[200px] mx-auto mt-1 leading-relaxed">
                        Ambil foto struk untuk pengisian otomatis menggunakan AI.
                      </p>
                    </div>
                    <Button 
                      onClick={() => fileInputRef.current?.click()}
                      className="rounded-xl font-bold gap-2 w-full sm:w-auto"
                    >
                      <ImageIcon className="h-4 w-4" />
                      Pilih Gambar
                    </Button>
                  </div>
                )}
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  className="hidden" 
                  accept="image/*" 
                  onChange={handleFileSelect}
                />
              </div>

              <div className="mt-4 p-3 rounded-xl bg-blue-50 border border-blue-100 flex gap-3">
                <Sparkles className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" />
                <p className="text-[10px] md:text-[11px] text-blue-700 leading-normal">
                  Tips: Pastikan struk berada di tempat terang agar AI bisa membaca data lebih akurat.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Left: Form */}
        <div className="lg:col-span-3 space-y-6">
          <Card className="border-none shadow-sm overflow-hidden">
            <CardContent className="p-6 space-y-6">
              <div className="space-y-4">
                <div className="grid gap-2">
                  <Label htmlFor="store" className="font-bold text-xs uppercase tracking-wider text-muted-foreground">
                    Nama Toko / Merchant
                  </Label>
                  <div className="relative">
                    <Store className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input 
                      id="store"
                      placeholder="Contoh: Starbucks, Gojek, Tokopedia"
                      className="pl-10 h-12 rounded-xl bg-muted/30 border-none focus-visible:ring-1"
                      value={storeName}
                      onChange={(e) => setStoreName(e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="amount" className="font-bold text-xs uppercase tracking-wider text-muted-foreground">
                    Jumlah Pengeluaran
                  </Label>
                  <div className="relative">
                    <div className="absolute left-3 top-3 text-sm font-bold text-muted-foreground">Rp</div>
                    <Input 
                      id="amount"
                      type="text"
                      placeholder="0"
                      className="pl-10 h-12 rounded-xl bg-muted/30 border-none focus-visible:ring-1 text-lg font-black"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value.replace(/[^0-9]/g, ""))}
                    />
                  </div>
                  {amount && (
                    <p className="text-[10px] font-bold text-primary px-1 uppercase tracking-widest">
                      {formatCurrency(parseCurrency(amount))}
                    </p>
                  )}
                </div>

                <div className="grid gap-2">
                  <Label className="font-bold text-xs uppercase tracking-wider text-muted-foreground mb-1">
                    Kategori
                  </Label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {ALL_CATEGORIES.map((cat) => {
                      const meta = getCategoryMeta(cat);
                      const isSelected = category === cat;
                      return (
                        <button
                          key={cat}
                          onClick={() => setCategory(cat)}
                          className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all gap-1.5 ${
                            isSelected 
                              ? "bg-primary/5 border-primary" 
                              : "bg-muted/30 border-transparent hover:bg-muted/50"
                          }`}
                        >
                          <span className="text-xl">{meta.emoji}</span>
                          <span className={`text-[10px] font-bold uppercase tracking-tight ${
                            isSelected ? "text-primary" : "text-muted-foreground"
                          }`}>
                            {meta.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid gap-2 pt-2">
                  <Label htmlFor="notes" className="font-bold text-xs uppercase tracking-wider text-muted-foreground">
                    Catatan (Opsional)
                  </Label>
                  <div className="relative">
                    <StickyNote className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <textarea 
                      id="notes"
                      placeholder="Tambahkan detail transaksi..."
                      className="flex min-h-[100px] w-full rounded-xl bg-muted/30 border-none px-10 py-3 text-sm focus-visible:outline-none focus-visible:ring-1 disabled:cursor-not-allowed disabled:opacity-50"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {items.length > 0 && (
            <Card className="border-none shadow-sm overflow-hidden bg-indigo-50/50">
              <CardContent className="p-6">
                <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-600 mb-4 flex items-center gap-2">
                  <Sparkles className="h-3 w-3" />
                  Rincian Item (Hasil Scan)
                </h4>
                <div className="space-y-3">
                  {items.map((item, i) => (
                    <div key={i} className="flex justify-between items-center text-sm">
                      <span className="font-medium text-muted-foreground">
                        {item.quantity && <span className="text-primary font-bold mr-2">{item.quantity}x</span>}
                        {item.name}
                      </span>
                      <span className="font-black">{formatCurrency(item.price)}</span>
                    </div>
                  ))}
                  <div className="pt-3 border-t border-dashed border-indigo-200 flex justify-between items-center">
                    <span className="text-xs font-bold text-indigo-600">TOTAL TERDETEKSI</span>
                    <span className="text-base font-black text-indigo-700">{formatCurrency(parseCurrency(amount))}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
