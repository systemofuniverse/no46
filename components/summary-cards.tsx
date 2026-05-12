"use client";

import { TrendingUp, TrendingDown, Wallet, Percent } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { tlFormat } from "@/lib/utils";
import type { Aidat, Gider } from "@/lib/types";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";

interface SummaryCardsProps {
  aidatlar: Aidat[];
  giderler: Gider[];
  seciliAy: string;
  yukleniyor?: boolean;
}

export function SummaryCards({ aidatlar, giderler, seciliAy, yukleniyor }: SummaryCardsProps) {
  if (yukleniyor) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i}>
            <CardHeader className="pb-2">
              <Skeleton className="h-4 w-24" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-8 w-32" />
              <Skeleton className="mt-2 h-3 w-20" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const ayAidatlar = aidatlar.filter((a) => a.ay === seciliAy);
  const ayGiderler = giderler.filter((g) => g.ay === seciliAy);

  const toplamDaire = ayAidatlar.length;
  const odenenSayisi = ayAidatlar.filter((a) => a.durum === "Ödendi").length;
  const tahsilatOrani = toplamDaire > 0 ? Math.round((odenenSayisi / toplamDaire) * 100) : 0;

  // Bu ay tahsil edilen
  const buAyGelir = ayAidatlar
    .filter((a) => a.durum === "Ödendi")
    .reduce((t, a) => t + a.tutar, 0);

  // Bu ay giderler (tüm durum → göster, ödendi olanlar "gerçek" harcama)
  const buAyGider = ayGiderler.reduce((t, g) => t + g.tutar, 0);

  // Tüm zamanların kasa bakiyesi
  const toplamGelir = aidatlar
    .filter((a) => a.durum === "Ödendi")
    .reduce((t, a) => t + a.tutar, 0);
  const toplamGider = giderler.reduce((t, g) => t + g.tutar, 0);
  const kasaBakiyesi = toplamGelir - toplamGider;

  const donutVeri = [
    { name: "Ödendi", value: odenenSayisi, color: "#10b981" },
    { name: "Ödemedi", value: toplamDaire - odenenSayisi, color: "#e4e4e7" },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {/* Tahsilat Oranı */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <Percent className="h-4 w-4" />
            Aidat Ödenme Oranı
          </CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-between">
          <div>
            <p className="text-3xl font-bold">%{tahsilatOrani}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {odenenSayisi}/{toplamDaire} daire ödedi
            </p>
          </div>
          <div className="h-16 w-16 shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={donutVeri}
                  cx="50%"
                  cy="50%"
                  innerRadius={20}
                  outerRadius={30}
                  dataKey="value"
                  strokeWidth={0}
                >
                  {donutVeri.map((g, i) => (
                    <Cell key={i} fill={g.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Bu Ay Gelir */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <TrendingUp className="h-4 w-4 text-emerald-500" />
            Bu Ayın Gelirleri
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">
            {tlFormat(buAyGelir)}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">Tahsil edilen aidat</p>
        </CardContent>
      </Card>

      {/* Bu Ay Gider */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <TrendingDown className="h-4 w-4 text-red-500" />
            Bu Ayın Giderleri
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold text-red-600 dark:text-red-400">
            {tlFormat(buAyGider)}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">Toplam harcama</p>
        </CardContent>
      </Card>

      {/* Kasa Bakiyesi */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <Wallet className="h-4 w-4" />
            Anlık Kasa Bakiyesi
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p
            className={`text-3xl font-bold ${
              kasaBakiyesi >= 0
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-red-600 dark:text-red-400"
            }`}
          >
            {tlFormat(kasaBakiyesi)}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">Toplam net bakiye</p>
        </CardContent>
      </Card>
    </div>
  );
}
