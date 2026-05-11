"use client";

import { useState, useEffect } from "react";
import { useExpenseStore } from "@/store/expenseStore";
import { useIncomeStore } from "@/store/incomeStore";
import {
  Key,
  Wallet,
  ChevronRight,
  Info,
  Trash2,
  Globe,
  ShieldCheck,
  Smartphone,
  Save,
  Loader2,
  User as UserIcon
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { toast } from "sonner";
import { formatCurrency } from "@/utils/currency";
import { getCurrentMonth } from "@/utils/date";
import { useAuth } from "@/hooks/useAuth";
import { createClient } from "@/lib/supabase";

export default function SettingsPage() {
  const { userApiKey, setUserApiKey, expenses } = useExpenseStore();
  const { setIncome, getCurrentMonthIncome } = useIncomeStore();
  const { user } = useAuth();
  const supabase = createClient();

  const [apiKey, setApiKey] = useState(userApiKey || "");
  const [monthlyIncome, setMonthlyIncome] = useState(String(getCurrentMonthIncome()));
  const [isSaving, setIsSaving] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  // Profile States
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  useEffect(() => {
    if (user) {
      setFullName(user.user_metadata?.full_name || "");
      setEmail(user.email || "");
    }
    setIsLoaded(true);
  }, [user]);

  const handleUpdateProfile = async () => {
    setIsSavingProfile(true);
    try {
      const updates: any = {
        data: { full_name: fullName }
      };

      if (email !== user?.email) {
        updates.email = email;
      }

      if (password) {
        updates.password = password;
      }

      const { error } = await supabase.auth.updateUser(updates);

      if (error) throw error;

      toast.success("Profil Diperbarui", {
        description: "Data profil Anda telah berhasil disimpan.",
      });
      setPassword(""); // Reset password field
    } catch (error: any) {
      toast.error("Gagal Memperbarui Profil", {
        description: error.message,
      });
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      // Save API Key
      const keyToSave = apiKey.trim() === "" ? null : apiKey.trim();
      await setUserApiKey(keyToSave);

      // Save Income
      const incomeValue = parseInt(monthlyIncome.replace(/[^0-9]/g, "")) || 0;
      await setIncome(getCurrentMonth(), incomeValue, `Gaji ${new Intl.DateTimeFormat('id-ID', { month: 'long' }).format(new Date())}`);

      toast.success("Pengaturan Disimpan", {
        description: "Preferensi kamu telah diperbarui.",
      });
    } catch (err) {
      toast.error("Gagal Menyimpan", {
        description: "Terjadi kesalahan saat menyimpan pengaturan.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (!isLoaded) return null;

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20">
      <div>
        <h2 className="text-3xl font-black tracking-tight mb-1">Pengaturan</h2>
        <p className="text-muted-foreground font-medium">
          Konfigurasi asisten AI dan kelola data keuanganmu.
        </p>
      </div>

      <div className="grid gap-8">
        {/* Section: AI Configuration */}
        <section className="space-y-4">
          <h3 className="text-xs font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
            <Key className="h-3.5 w-3.5" />
            Konfigurasi AI
          </h3>
          <Card className="border-none shadow-sm overflow-hidden">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg font-bold">Gemini API Key</CardTitle>
              <CardDescription className="text-sm leading-relaxed">
                Gunakan kunci API milikmu sendiri agar asisten AI selalu responsif tanpa antrean.
                Kunci ini aman dan hanya tersimpan secara lokal di browsermu.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="api-key" className="text-xs font-bold uppercase tracking-tight">API Key (Google AI Studio)</Label>
                <div className="relative">
                  <Key className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="api-key"
                    type="password"
                    placeholder="AIzaSy..."
                    className="pl-10 h-11 rounded-xl bg-muted/30 border-none"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                  />
                </div>
              </div>
              <div className="p-3 rounded-xl bg-blue-50 border border-blue-100 flex gap-3">
                <Info className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" />
                <p className="text-[11px] text-blue-700 leading-normal">
                  Dapatkan kunci gratis di <a href="https://aistudio.google.com/" target="_blank" className="underline font-black">Google AI Studio</a>.
                </p>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Section: Profile */}
        <section className="space-y-4">
          <h3 className="text-xs font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
            <UserIcon className="h-3.5 w-3.5" />
            Profil Saya
          </h3>
          <Card className="border-none shadow-sm overflow-hidden">
            <CardContent className="p-6 space-y-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="fullname" className="text-xs font-bold uppercase tracking-tight">Nama Lengkap</Label>
                  <Input
                    id="fullname"
                    placeholder="Masukkan nama lengkap"
                    className="h-11 rounded-xl bg-muted/30 border-none font-bold"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-xs font-bold uppercase tracking-tight">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="nama@email.com"
                    className="h-11 rounded-xl bg-muted/30 border-none font-bold"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password" className="text-xs font-bold uppercase tracking-tight">Kata Sandi Baru</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="Kosongkan jika tidak ingin ganti"
                    className="h-11 rounded-xl bg-muted/30 border-none font-bold"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <p className="text-[10px] text-muted-foreground px-1 italic">
                    *Biarkan kosong jika tidak ingin mengubah kata sandi.
                  </p>
                </div>
              </div>
              <Button
                onClick={handleUpdateProfile}
                disabled={isSavingProfile}
                className="w-full rounded-xl font-bold gap-2 bg-primary text-primary-foreground shadow-lg shadow-primary/20"
              >
                {isSavingProfile ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                Perbarui Profil
              </Button>
            </CardContent>
          </Card>
        </section>

        {/* Section: App Info */}
        <section className="space-y-4">
          <h3 className="text-xs font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
            <Info className="h-3.5 w-3.5" />
            Tentang Aplikasi
          </h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <Card
              className="border-none shadow-sm cursor-pointer hover:bg-muted/50 transition-colors"
              onClick={() => window.open("https://github.com/IbnnuuS", "_blank")}
            >
              <CardContent className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-600">
                    <Globe className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold">GitHub Repository</p>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-widest">Open Source</p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Action Buttons */}
        <div className="pt-4 flex flex-col sm:flex-row gap-4">
          <Button
            onClick={handleSave}
            disabled={isSaving}
            className="flex-1 rounded-xl h-14 font-black text-lg shadow-xl shadow-primary/20 gap-2"
          >
            {isSaving ? <Loader2 className="h-5 w-5 animate-spin" /> : <Save className="h-5 w-5" />}
            Simpan Perubahan
          </Button>
          <Button variant="outline" className="flex-1 rounded-xl h-14 font-black text-lg border-2 text-destructive hover:bg-red-50 hover:text-destructive hover:border-destructive/20 gap-2">
            <Trash2 className="h-5 w-5" />
            Reset Semua Data
          </Button>
        </div>
      </div>
    </div>
  );
}
