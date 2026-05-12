"use client";

import {
  Wrench, Zap, Lightbulb, User, Sparkles,
  MoreHorizontal, AlertCircle, Clock, Droplets,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { tlFormat, kalanGunHesapla, KATEGORI_RENKLER } from "@/lib/utils";
import type { Gider, DurumTipi } from "@/lib/types";

interface ExpenseListProps {
  giderler: Gider[];
  seciliAy: string;
  yukleniyor?: boolean;
}

// Gerçek sheet kategori adları → ikon bileşeni
const KATEGORI_IKON: Record<string, React.ComponentType<{ className?: string; style?: React.CSSProperties }>> = {
  "Asansör Bakım": Wrench,
  "Asansör Elektrik Faturası": Zap,
  "Apt. İçi Elektrik Faturası": Lightbulb,
  "Su": Droplets,
  "Apt. Görevlisi": User,
  "Temizlik Malzemesi": Sparkles,
  "Diğer": MoreHorizontal,
};

const BADGE_VARIANT: Record<DurumTipi, "success" | "warning" | "danger"> = {
  Ödendi: "success",
  Bekliyor: "warning",
  Gecikmede: "danger",
};

export function ExpenseList({ giderler, seciliAy, yukleniyor }: ExpenseListProps) {
  const ayGiderler = giderler
    .filter((g) => g.ay === seciliAy)
    .sort((a, b) => {
      const sira: DurumTipi[] = ["Gecikmede", "Bekliyor", "Ödendi"];
      return sira.indexOf(a.durum) - sira.indexOf(b.durum);
    });

  const toplamGider = ayGiderler.reduce((t, g) => t + g.tutar, 0);

  if (yukleniyor) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-16 rounded-xl" />
        ))}
      </div>
    );
  }

  if (ayGiderler.length === 0) {
    return (
      <div className="flex h-32 items-center justify-center rounded-xl border border-dashed text-sm text-muted-foreground">
        Bu ay için gider kaydı yok
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {ayGiderler.map((gider, i) => {
        const Icon = KATEGORI_IKON[gider.kategori] ?? MoreHorizontal;
        const renk = KATEGORI_RENKLER[gider.kategori] ?? "#6b7280";
        const kalanGun =
          gider.durum !== "Ödendi" ? kalanGunHesapla(gider.sonOdemeTarihi) : null;

        return (
          <div
            key={i}
            className="flex items-start gap-3 rounded-xl border bg-card p-3 transition-colors hover:bg-muted/30"
          >
            {/* Kategori ikonu */}
            <div
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
              style={{ backgroundColor: renk + "20" }}
            >
              <Icon className="h-4 w-4" style={{ color: renk }} />
            </div>

            {/* Detay */}
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-medium leading-tight">{gider.kategori}</p>
                <div className="shrink-0 text-right">
                  <p className="text-sm font-semibold">{tlFormat(gider.tutar)}</p>
                  <Badge variant={BADGE_VARIANT[gider.durum]} className="mt-0.5 text-[10px]">
                    {gider.durum}
                  </Badge>
                </div>
              </div>

              {/* Ödeme durumu / uyarı */}
              <div className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                {gider.durum === "Ödendi" ? (
                  <>
                    <Clock className="h-3 w-3 shrink-0" />
                    <span>Ödendi</span>
                  </>
                ) : kalanGun !== null && kalanGun < 0 ? (
                  <span className="flex items-center gap-1 text-red-600 dark:text-red-400">
                    <AlertCircle className="h-3 w-3" />
                    {Math.abs(kalanGun)} gün geçti
                  </span>
                ) : kalanGun !== null && kalanGun <= 7 ? (
                  <span className="flex items-center gap-1 text-amber-600 dark:text-amber-400">
                    <AlertCircle className="h-3 w-3" />
                    {kalanGun} gün kaldı
                  </span>
                ) : (
                  <span>Ödeme bekleniyor</span>
                )}
              </div>
            </div>
          </div>
        );
      })}

      {/* Toplam */}
      <div className="flex items-center justify-between rounded-xl bg-muted/50 px-3 py-2 text-sm">
        <span className="font-medium text-muted-foreground">Toplam Gider</span>
        <span className="font-bold">{tlFormat(toplamGider)}</span>
      </div>
    </div>
  );
}
