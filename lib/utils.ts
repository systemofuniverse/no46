import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, parseISO, differenceInDays } from "date-fns";
import { tr } from "date-fns/locale";
import type { DurumTipi } from "./types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function tlFormat(tutar: number): string {
  return new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: "TRY",
    minimumFractionDigits: 2,
  }).format(tutar);
}

export function ayFormat(ay: string): string {
  try {
    return format(parseISO(ay + "-01"), "MMMM yyyy", { locale: tr });
  } catch {
    return ay;
  }
}

export function tarihFormat(tarih: string | null): string {
  if (!tarih) return "—";
  try {
    return format(parseISO(tarih), "d MMM yyyy", { locale: tr });
  } catch {
    return tarih;
  }
}

export function kalanGunHesapla(sonOdemeTarihi: string): number {
  try {
    return differenceInDays(parseISO(sonOdemeTarihi), new Date());
  } catch {
    return 0;
  }
}

export function durumRengi(durum: DurumTipi): string {
  switch (durum) {
    case "Ödendi":
      return "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400";
    case "Bekliyor":
      return "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400";
    case "Gecikmede":
      return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400";
  }
}

export function durumDaireRengi(durum: DurumTipi): string {
  switch (durum) {
    case "Ödendi":
      return "bg-emerald-100 border-emerald-300 text-emerald-900 dark:bg-emerald-900/20 dark:border-emerald-700 dark:text-emerald-300";
    case "Bekliyor":
      return "bg-amber-100 border-amber-300 text-amber-900 dark:bg-amber-900/20 dark:border-amber-700 dark:text-amber-300";
    case "Gecikmede":
      return "bg-red-100 border-red-300 text-red-900 dark:bg-red-900/20 dark:border-red-700 dark:text-red-300";
  }
}

export function isimBasHarfleri(adSoyad: string): string {
  return adSoyad
    .split(" ")
    .filter(Boolean)
    .map((s) => s[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function mevcutAy(): string {
  return format(new Date(), "yyyy-MM");
}

export function sonGuncellemeMesaji(tarih: Date): string {
  const dakika = Math.floor((Date.now() - tarih.getTime()) / 60000);
  if (dakika < 1) return "Az önce güncellendi";
  if (dakika === 1) return "1 dk önce";
  if (dakika < 60) return `${dakika} dk önce`;
  const saat = Math.floor(dakika / 60);
  return saat === 1 ? "1 sa önce" : `${saat} sa önce`;
}

// Gerçek sheet'teki kategori adlarıyla eşleşen renk/ikon haritaları
export const KATEGORI_RENKLER: Record<string, string> = {
  "Asansör Bakım": "#6366f1",
  "Asansör Elektrik Faturası": "#8b5cf6",
  "Apt. İçi Elektrik Faturası": "#f59e0b",
  "Su": "#3b82f6",
  "Apt. Görevlisi": "#10b981",
  "Temizlik Malzemesi": "#06b6d4",
  "Diğer": "#6b7280",
};

// İkon adları: lucide-react'teki bileşen ismine karşılık gelir
export const KATEGORI_IKON_ADI: Record<string, string> = {
  "Asansör Bakım": "wrench",
  "Asansör Elektrik Faturası": "zap",
  "Apt. İçi Elektrik Faturası": "lightbulb",
  "Su": "droplets",
  "Apt. Görevlisi": "user",
  "Temizlik Malzemesi": "sparkles",
  "Diğer": "more-horizontal",
};

/** Kat numarasını gösterim etiketine çevirir: 0 → "G", 1-7 → "1"-"7" */
export function katEtiketi(kat: number): string {
  return kat === 0 ? "G" : String(kat);
}
