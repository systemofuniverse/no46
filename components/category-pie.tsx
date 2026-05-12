"use client";

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { Skeleton } from "@/components/ui/skeleton";
import { tlFormat, KATEGORI_RENKLER } from "@/lib/utils";
import type { Gider } from "@/lib/types";

interface CategoryPieProps {
  giderler: Gider[];
  seciliAy: string;
  yukleniyor?: boolean;
}

export function CategoryPie({ giderler, seciliAy, yukleniyor }: CategoryPieProps) {
  if (yukleniyor) {
    return <Skeleton className="h-64 w-full rounded-xl" />;
  }

  const ayGiderler = giderler.filter((g) => g.ay === seciliAy && g.tutar > 0);

  // Kategori bazında toplam
  const kategoriMap = new Map<string, number>();
  ayGiderler.forEach((g) => {
    kategoriMap.set(g.kategori, (kategoriMap.get(g.kategori) ?? 0) + g.tutar);
  });

  const veri = Array.from(kategoriMap.entries())
    .map(([kategori, tutar]) => ({ kategori, tutar }))
    .sort((a, b) => b.tutar - a.tutar);

  const toplam = veri.reduce((t, v) => t + v.tutar, 0);

  if (veri.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center rounded-xl border border-dashed text-sm text-muted-foreground">
        Bu ay için gider verisi yok
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="h-52">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={veri}
              cx="50%"
              cy="50%"
              outerRadius={85}
              innerRadius={38}
              dataKey="tutar"
              nameKey="kategori"
              paddingAngle={2}
            >
              {veri.map((giri, i) => (
                <Cell
                  key={i}
                  fill={KATEGORI_RENKLER[giri.kategori] ?? "#6b7280"}
                />
              ))}
            </Pie>
            <Tooltip
              formatter={(value: number) => [tlFormat(value), ""]}
              contentStyle={{
                borderRadius: "8px",
                fontSize: "12px",
                border: "1px solid hsl(var(--border))",
                backgroundColor: "hsl(var(--card))",
                color: "hsl(var(--card-foreground))",
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Kategori açıklaması */}
      <div className="space-y-1.5">
        {veri.map((giri) => (
          <div key={giri.kategori} className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <div
                className="h-2.5 w-2.5 shrink-0 rounded-sm"
                style={{ backgroundColor: KATEGORI_RENKLER[giri.kategori] ?? "#6b7280" }}
              />
              <span className="truncate text-muted-foreground">{giri.kategori}</span>
            </div>
            <div className="flex items-center gap-2 shrink-0 ml-2">
              <span className="font-medium">{tlFormat(giri.tutar)}</span>
              <span className="w-8 text-right text-muted-foreground">
                %{Math.round((giri.tutar / toplam) * 100)}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
