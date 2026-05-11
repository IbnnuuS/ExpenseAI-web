"use client";

import * as React from "react";
import {
  LayoutDashboard,
  PlusCircle,
  BarChart3,
  BrainCircuit,
  History,
  Settings,
  Wallet,
  MessageSquare,
  Sparkles,
  CircleDollarSign,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";

const navItems = [
  {
    title: "Dashboard",
    url: "/",
    icon: LayoutDashboard,
  },
  {
    title: "Tambah Pengeluaran",
    url: "/add-expense",
    icon: PlusCircle,
  },
  {
    title: "Pemasukan",
    url: "/income",
    icon: CircleDollarSign,
  },
  {
    title: "History Transaksi",
    url: "/history",
    icon: History,
  },
  {
    title: "Anggaran",
    url: "/budget",
    icon: Wallet,
  },
  {
    title: "AI Insights",
    url: "/insights",
    icon: BarChart3,
  },
  {
    title: "Asisten AI",
    url: "/chat",
    icon: MessageSquare,
  },
  {
    title: "Pengaturan",
    url: "/settings",
    icon: Settings,
  },
];

import { useAuth } from "@/hooks/useAuth";
import { createClient } from "@/lib/supabase";
import { LogOut, User as UserIcon } from "lucide-react";

export function AppSidebar() {
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();
  const { user } = useAuth();
  const supabase = createClient();

  const handleLinkClick = () => {
    setOpenMobile(false);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.href = "/login";
  };

  return (
    <Sidebar collapsible="icon" className="border-r-0">
      <SidebarHeader className="py-8 px-4">
        <div className="flex items-center gap-3 px-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-lg shadow-primary/20">
            <BrainCircuit className="h-6 w-6" />
          </div>
          <div className="flex flex-col gap-0.5 leading-none group-data-[collapsible=icon]:hidden">
            <span className="font-black text-xl tracking-tight">ExpenseAI</span>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent className="px-4 py-4">
        <SidebarMenu className="gap-1.5">
          {navItems.map((item) => {
            const isActive = pathname === item.url;
            return (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton
                  asChild
                  tooltip={item.title}
                  isActive={isActive}
                  className={`
                    h-11 rounded-xl transition-all duration-200
                    ${isActive
                      ? "bg-primary text-primary-foreground shadow-md shadow-primary/20"
                      : "hover:bg-muted/80 text-muted-foreground hover:text-foreground"
                    }
                  `}
                >
                  <Link href={item.url} onClick={handleLinkClick} className="flex items-center gap-3 px-3 w-full">
                    <item.icon className="h-5 w-5 shrink-0" />
                    <span className="font-bold">{item.title}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarContent>

      <SidebarFooter className="p-4 mt-auto group-data-[collapsible=icon]:hidden space-y-4">
        {user && (
          <div className="flex items-center justify-between p-2 rounded-xl bg-muted/50 border mb-2">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                <UserIcon className="h-4 w-4" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">User</span>
                <span className="text-xs font-bold truncate max-w-[100px]">{user.user_metadata?.full_name || user.email}</span>
              </div>
            </div>
            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={handleLogout}>
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        )}

      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
