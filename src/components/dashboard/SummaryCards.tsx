"use client";

import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency } from "@/utils/currency";
import { ArrowDownRight, ArrowUpRight, Receipt, Wallet } from "lucide-react";

interface SummaryCardsProps {
  todayTotal: number;
  monthTotal: number;
  transactionCount: number;
  income: number;
}

export function SummaryCards({ todayTotal, monthTotal, transactionCount, income }: SummaryCardsProps) {
  const cards = [
    {
      title: "Pengeluaran Hari Ini",
      value: formatCurrency(todayTotal),
      icon: Receipt,
      color: "text-blue-600",
      bg: "bg-blue-50",
      trend: "Total hari ini",
    },
    {
      title: "Pengeluaran Bulan Ini",
      value: formatCurrency(monthTotal),
      icon: ArrowDownRight,
      color: "text-red-600",
      bg: "bg-red-50",
      trend: "Total bulan ini",
    },
    {
      title: "Total Pemasukan",
      value: formatCurrency(income),
      icon: ArrowUpRight,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
      trend: "Bulan ini",
    },
    {
      title: "Jumlah Transaksi",
      value: transactionCount.toString(),
      icon: Wallet,
      color: "text-purple-600",
      bg: "bg-purple-50",
      trend: "Total transaksi",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-8">
      {cards.map((card) => (
        <Card key={card.title} className="border-none shadow-sm hover:shadow-md transition-shadow">
          <CardContent className="p-4 md:p-6">
            <div className="flex items-center justify-between mb-3 md:mb-4">
              <div className={`p-2 rounded-lg md:p-2.5 md:rounded-xl ${card.bg}`}>
                <card.icon className={`h-4 w-4 md:h-5 md:w-5 ${card.color}`} />
              </div>
              <span className="hidden sm:inline-block text-[10px] font-bold uppercase tracking-wider text-muted-foreground bg-muted px-2 py-0.5 rounded">
                {card.trend}
              </span>
            </div>
            <div>
              <p className="text-[10px] md:text-sm font-medium text-muted-foreground mb-1">{card.title}</p>
              <h3 className="text-sm md:text-2xl font-bold tracking-tight truncate">{card.value}</h3>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
