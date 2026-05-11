"use client";
import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CategorySummary, ExpenseCategory } from "@/types/expense";
import { formatCurrency } from "@/utils/currency";
import { 
  Cell, 
  Pie, 
  PieChart, 
  ResponsiveContainer, 
  Tooltip,
  Legend
} from "recharts";

interface CategoryBreakdownProps {
  data: CategorySummary[];
}

const CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  food: "Makanan",
  transport: "Transportasi",
  shopping: "Belanja",
  health: "Kesehatan",
  entertainment: "Hiburan",
  bills: "Tagihan",
  other: "Lainnya",
};

const CATEGORY_COLORS: Record<string, string> = {
  food: "#3b82f6", // blue-500
  transport: "#0ea5e9", // sky-500
  shopping: "#7c3aed", // violet-600
  health: "#10b981", // emerald-500
  entertainment: "#f59e0b", // amber-500
  bills: "#ef4444", // red-500
  other: "#64748b", // slate-500
};

export function CategoryBreakdown({ data }: CategoryBreakdownProps) {
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 150);
    return () => clearTimeout(timer);
  }, []);

  const chartData = data.map(item => ({
    name: CATEGORY_LABELS[item.category] || item.category,
    value: item.total,
    category: item.category,
    percentage: Math.round(item.percentage)
  }));

  if (!mounted) {
    return (
      <Card className="border-none shadow-sm h-full">
        <CardHeader>
          <CardTitle className="text-base font-bold">Kategori Pengeluaran</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-center h-[280px]">
          <div className="h-[200px] w-[200px] rounded-full border-8 border-muted/20 animate-pulse" />
        </CardContent>
      </Card>
    );
  }

  if (data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full py-12 text-muted-foreground italic text-sm">
        Belum ada data pengeluaran.
      </div>
    );
  }

  return (
    <Card className="border-none shadow-sm h-full">
      <CardHeader>
        <CardTitle className="text-base font-bold">Kategori Pengeluaran</CardTitle>
      </CardHeader>
      <CardContent className="pb-8">
        <div className="h-[280px] w-full">
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={65}
                outerRadius={90}
                paddingAngle={5}
                dataKey="value"
                animationDuration={1500}
              >
                {chartData.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={CATEGORY_COLORS[entry.category] || "#cbd5e1"} 
                    className="hover:opacity-80 transition-opacity outline-none"
                  />
                ))}
              </Pie>
              <Tooltip 
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="bg-background border rounded-lg shadow-lg p-3">
                        <p className="text-xs font-bold text-muted-foreground mb-1">
                          {data.name}
                        </p>
                        <p className="text-sm font-black">
                          {formatCurrency(data.value)} ({data.percentage}%)
                        </p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Legend 
                verticalAlign="bottom" 
                align="center"
                iconType="circle"
                wrapperStyle={{ paddingTop: "20px" }}
                formatter={(value) => <span className="text-[11px] font-semibold text-muted-foreground">{value}</span>}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        
        <div className="mt-4 space-y-2">
          {data.slice(0, 3).map((item) => (
            <div key={item.category} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div 
                  className="h-2 w-2 rounded-full" 
                  style={{ backgroundColor: CATEGORY_COLORS[item.category] }} 
                />
                <span className="text-xs font-medium">{CATEGORY_LABELS[item.category]}</span>
              </div>
              <span className="text-xs font-bold">{Math.round(item.percentage)}%</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
