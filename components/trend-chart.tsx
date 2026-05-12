"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { Skeleton } from "@/components/ui/skeleton";
import { tlFormat, ayFormat } from "@/lib/utils";
import type { Aidat, Gider } from "@/lib/types";
import { subMonths, format } from "date-fns";

interface TrendChartProps {
  aidatlar: Aidat[];
  giderler: Gider[];
  yukleniyor?: boolean;
}

export function TrendChart({ aidatlar, giderler, yukleniyor }: TrendChartProps) {
  if (yukleniyor) {
    return <Skeleton className="h-64 w-full rounded-xl" />;
  }

  // Son 12 ay listesi
  const bugun = new Date();
  const aylar = Array.from({ length: 12 }, (_, i) =>
    format(subMonths(bugun, 11 - i), "yyyy-MM")
  );

  const veri = aylar.map((ay) => {
    const ayAidatlar = aidatlar.filter((a) => a.ay === ay && a.durum === "Ödendi");
    const ayGiderler = giderler.filter((g) => g.ay === ay && g.durum === "Ödendi");

    const gelir = ayAidatlar.reduce((t, a) => t + a.tutar, 0);
    const gider = ayGiderler.reduce((t, g) => t + g.tutar, 0);

    // Kısa ay ismi: "Oca", "Şub" vs.
    const ayKisa = ayFormat(ay).split(" ")[0].slice(0, 3);

    return { ay: ayKisa, gelir, gider };
  });

  const herIkisiSifir = veri.every((v) => v.gelir === 0 && v.gider === 0);

  if (herIkisiSifir) {
    return (
      <div className="flex h-64 items-center justify-center rounded-xl border border-dashed text-sm text-muted-foreground">
        Son 12 aya ait veri bulunamadı
      </div>
    );
  }

  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={veri} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-border" stroke="hsl(var(--border))" />
          <XAxis
            dataKey="ay"
            tick={{ fontSize: 11 }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            tick={{ fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v) => `₺${(v / 1000).toFixed(0)}B`}
          />
          <Tooltip
            formatter={(value: number, name: string) => [
              tlFormat(value),
              name === "gelir" ? "Gelir" : "Gider",
            ]}
            contentStyle={{
              borderRadius: "8px",
              fontSize: "12px",
              border: "1px solid hsl(var(--border))",
              backgroundColor: "hsl(var(--card))",
              color: "hsl(var(--card-foreground))",
            }}
          />
          <Legend
            formatter={(value) => (value === "gelir" ? "Gelir" : "Gider")}
            wrapperStyle={{ fontSize: "12px" }}
          />
          <Line
            type="monotone"
            dataKey="gelir"
            stroke="#10b981"
            strokeWidth={2}
            dot={{ r: 3 }}
            activeDot={{ r: 5 }}
          />
          <Line
            type="monotone"
            dataKey="gider"
            stroke="#ef4444"
            strokeWidth={2}
            dot={{ r: 3 }}
            activeDot={{ r: 5 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
