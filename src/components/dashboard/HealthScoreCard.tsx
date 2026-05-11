"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { HealthScoreResult } from "@/utils/health";
import { Heart, Info } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { motion } from "framer-motion";

interface HealthScoreCardProps {
  health: HealthScoreResult;
  hasIncome: boolean;
}

export function HealthScoreCard({ health, hasIncome }: HealthScoreCardProps) {
  return (
    <Card className="border-none shadow-sm overflow-hidden h-full">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-bold flex items-center gap-2">
          <Heart className="h-4 w-4 text-red-500 fill-red-500" />
          Kesehatan Finansial
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col md:flex-row items-center gap-6 py-4">
          <div className="relative flex items-center justify-center">
            <svg className="h-32 w-32 transform -rotate-90">
              <circle
                cx="64"
                cy="64"
                r="58"
                stroke="currentColor"
                strokeWidth="10"
                fill="transparent"
                className="text-muted/30"
              />
              <motion.circle
                cx="64"
                cy="64"
                r="58"
                stroke="currentColor"
                strokeWidth="10"
                fill="transparent"
                strokeDasharray="364.42"
                initial={{ strokeDashoffset: 364.42 }}
                animate={{ strokeDashoffset: 364.42 - (364.42 * (hasIncome ? health.score : 0)) / 100 }}
                transition={{ duration: 1.5, ease: "easeOut" }}
                style={{ color: health.color }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-black tabular-nums">
                {hasIncome ? health.score : "-"}
              </span>
              <span className="text-[10px] font-bold text-muted-foreground uppercase">Skor</span>
            </div>
          </div>

          <div className="flex-1 space-y-3 text-center md:text-left">
            <div>
              <h4 className="text-lg font-bold" style={{ color: health.color }}>
                {health.label}
              </h4>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {health.message}
              </p>
            </div>
            
            {hasIncome && (
              <div className="space-y-1.5 pt-2">
                <div className="flex justify-between text-[11px] font-bold uppercase tracking-wider">
                  <span className="text-muted-foreground">Saving Rate</span>
                  <span style={{ color: health.color }}>{Math.round(health.savingRate)}%</span>
                </div>
                <Progress 
                  value={health.savingRate} 
                  className="h-1.5 bg-muted" 
                  style={{ "--progress-foreground": health.color } as any}
                />
              </div>
            )}
          </div>
        </div>

        <div className="mt-4 p-3 rounded-lg bg-muted/50 flex gap-3 items-start border border-dashed border-muted-foreground/20">
          <Info className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
          <p className="text-xs text-muted-foreground italic">
            Skor dihitung berdasarkan rasio tabungan, konsistensi pencatatan, dan kepatuhan terhadap anggaran bulanan.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
