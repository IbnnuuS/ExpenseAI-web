"use client";

import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "./AppSidebar";
import { Bell, Search, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { useExpenseStore } from "@/store/expenseStore";
import { useIncomeStore } from "@/store/incomeStore";
import { useAuth } from "@/hooks/useAuth";
import { useEffect } from "react";

export function AppLayout({ children }: { children: React.ReactNode }) {
  const { syncExpenses } = useExpenseStore();
  const { syncIncomes } = useIncomeStore();
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      syncExpenses();
      syncIncomes();
    }
  }, [user]);

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className="bg-background">
        <header className="flex h-16 shrink-0 items-center justify-between gap-2 px-4 border-b">
          <div className="flex items-center gap-2">
            <SidebarTrigger className="-ml-1" />
            <div className="h-4 w-[1px] bg-border mx-2 hidden sm:block" />
          </div>
        </header>
        <main className="flex-1 overflow-auto">
          <div className="p-4 md:p-6 lg:p-8 max-w-[1600px] mx-auto">
            {children}
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
