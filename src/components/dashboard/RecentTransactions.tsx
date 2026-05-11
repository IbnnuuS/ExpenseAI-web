"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Expense, ExpenseCategory } from "@/types/expense";
import { formatCurrency } from "@/utils/currency";
import { formatDateShort } from "@/utils/date";
import { 
  Coffee, 
  Car, 
  ShoppingBag, 
  HeartPulse, 
  Gamepad2, 
  FileText, 
  MoreHorizontal,
  ChevronRight
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

interface RecentTransactionsProps {
  expenses: Expense[];
}

const CATEGORY_ICONS: Record<ExpenseCategory, any> = {
  food: Coffee,
  transport: Car,
  shopping: ShoppingBag,
  health: HeartPulse,
  entertainment: Gamepad2,
  bills: FileText,
  other: MoreHorizontal,
};

const CATEGORY_COLORS: Record<ExpenseCategory, string> = {
  food: "text-orange-600 bg-orange-100",
  transport: "text-blue-600 bg-blue-100",
  shopping: "text-purple-600 bg-purple-100",
  health: "text-emerald-600 bg-emerald-100",
  entertainment: "text-amber-600 bg-amber-100",
  bills: "text-red-600 bg-red-100",
  other: "text-slate-600 bg-slate-100",
};

export function RecentTransactions({ expenses }: RecentTransactionsProps) {
  if (expenses.length === 0) {
    return (
      <Card className="border-none shadow-sm h-full">
        <CardHeader>
          <CardTitle className="text-base font-bold">Transaksi Terbaru</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <p className="text-sm text-muted-foreground italic">Belum ada transaksi.</p>
          <Button asChild variant="link" className="mt-2">
            <Link href="/add-expense">Catat sekarang</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-none shadow-sm h-full">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base font-bold">Transaksi Terbaru</CardTitle>
        <Button asChild variant="ghost" size="sm" className="text-xs text-primary font-bold">
          <Link href="/history">Lihat Semua</Link>
        </Button>
      </CardHeader>
      <CardContent>
        <div className="space-y-1">
          {expenses.map((expense) => {
            const Icon = CATEGORY_ICONS[expense.category] || MoreHorizontal;
            return (
              <Link 
                key={expense.id} 
                href={`/history/${expense.id}`}
                className="flex items-center justify-between p-3 rounded-xl hover:bg-muted/50 transition-colors group"
              >
                <div className="flex items-center gap-4">
                  <div className={`p-2.5 rounded-lg ${CATEGORY_COLORS[expense.category]}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h5 className="text-sm font-bold leading-none mb-1 group-hover:text-primary transition-colors">
                      {expense.storeName}
                    </h5>
                    <p className="text-xs text-muted-foreground font-medium">
                      {formatDateShort(expense.date)} • {expense.items.length} item
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-black text-right">
                    -{formatCurrency(expense.total)}
                  </span>
                  <ChevronRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </Link>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
