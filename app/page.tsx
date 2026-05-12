"use client";

import { useState, useEffect, useCallback } from "react";
import { useTheme } from "next-themes";
import { Moon, Sun, RefreshCw, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { MonthSelector } from "@/components/month-selector";
import { SummaryCards } from "@/components/summary-cards";
import { ApartmentGrid } from "@/components/apartment-grid";
import { PaymentSearch } from "@/components/payment-search";
import { ExpenseList } from "@/components/expense-list";
import { CategoryPie } from "@/components/category-pie";
import { FeedbackForm } from "@/components/feedback-form";
import { mevcutAy, sonGuncellemeMesaji } from "@/lib/utils";
import type { Aidat, Gider, Ayarlar } from "@/lib/types";

interface ApiYaniti<T> {
  data: T;
  guncelleme: string;
}

export default function Dashboard() {
  const { theme, setTheme } = useTheme();
  const [seciliAy, setSeciliAy] = useState(mevcutAy());

  const [aidatlar, setAidatlar] = useState<Aidat[]>([]);
  const [giderler, setGiderler] = useState<Gider[]>([]);
  const [ayarlar, setAyarlar] = useState<Ayarlar>({
    apartmanAdi: "Apartman Yönetim Paneli",
    katSayisi: 8,
    daireSayisi: 32,
    aylikAidatTutari: 300,
  });

  const [yukleniyor, setYukleniyor] = useState(true);
  const [hata, setHata] = useState<string | null>(null);
  const [sonGuncelleme, setSonGuncelleme] = useState<Date | null>(null);
  const [guncellemeMesaji, setGuncellemeMesaji] = useState("");

  const verileriGetir = useCallback(async () => {
    setYukleniyor(true);
    setHata(null);
    try {
      const [aidatRes, giderRes, ayarlarRes] = await Promise.all([
        fetch("/api/aidatlar"),
        fetch("/api/giderler"),
        fetch("/api/ayarlar"),
      ]);
      if (!aidatRes.ok || !giderRes.ok || !ayarlarRes.ok) throw new Error("Veriler alınamadı");

      const aidatJson: ApiYaniti<Aidat[]> = await aidatRes.json();
      const giderJson: ApiYaniti<Gider[]> = await giderRes.json();
      const ayarlarJson: ApiYaniti<Ayarlar> = await ayarlarRes.json();

      setAidatlar(aidatJson.data);
      setGiderler(giderJson.data);
      setAyarlar(ayarlarJson.data);
      setSonGuncelleme(new Date());
    } catch (err) {
      setHata(err instanceof Error ? err.message : "Bilinmeyen hata");
    } finally {
      setYukleniyor(false);
    }
  }, []);

  useEffect(() => { verileriGetir(); }, [verileriGetir]);

  useEffect(() => {
    if (!sonGuncelleme) return;
    const guncelle = () => setGuncellemeMesaji(sonGuncellemeMesaji(sonGuncelleme));
    guncelle();
    const id = setInterval(guncelle, 30000);
    return () => clearInterval(id);
  }, [sonGuncelleme]);

  return (
    <div className="min-h-screen bg-background">

      {/* ── Header ── */}
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <Building2 className="h-6 w-6 text-emerald-600" />
              <h1 className="text-base font-bold sm:text-lg">{ayarlar.apartmanAdi}</h1>
            </div>
            <MonthSelector seciliAy={seciliAy} onChange={setSeciliAy} />
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden text-xs text-muted-foreground sm:block">
              {sonGuncelleme ? guncellemeMesaji : ""}
            </span>
            <Button variant="ghost" size="icon" onClick={verileriGetir} disabled={yukleniyor} aria-label="Yenile">
              <RefreshCw className={`h-4 w-4 ${yukleniyor ? "animate-spin" : ""}`} />
            </Button>
            <Button
              variant="ghost" size="icon"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              aria-label="Tema"
            >
              <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
              <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            </Button>
          </div>
        </div>
      </header>

      {/* ── İçerik ── */}
      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">

        {hata && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-900/20 dark:text-red-400">
            Veri yüklenirken hata: {hata}. Örnek veriler gösteriliyor.
          </div>
        )}

        {/* 1 — Özet Kartlar */}
        <SummaryCards
          aidatlar={aidatlar}
          giderler={giderler}
          seciliAy={seciliAy}
          yukleniyor={yukleniyor}
        />

        {/* 2 — Aidat Sorgulama + Gider Listesi & Kategoriler */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">

          {/* Sol: Aidat Sorgulama */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Aidat Durumu Sorgula</CardTitle>
            </CardHeader>
            <CardContent>
              <PaymentSearch
                aidatlar={aidatlar}
                seciliAy={seciliAy}
              />
            </CardContent>
          </Card>

          {/* Sağ: Gider Listesi + Kategori Dağılımı */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Bu Ayın Giderleri</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <ExpenseList
                giderler={giderler}
                seciliAy={seciliAy}
                yukleniyor={yukleniyor}
              />
              <Separator />
              <div>
                <p className="mb-3 text-sm font-medium text-muted-foreground">Kategori Dağılımı</p>
                <CategoryPie
                  giderler={giderler}
                  seciliAy={seciliAy}
                  yukleniyor={yukleniyor}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* İstek & Dilek Formu — şimdilik gizli */}
        {/* <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Apartmanımızla İlgili İstek ve Dileklerinizi Yazabilirsiniz
            </CardTitle>
          </CardHeader>
          <CardContent>
            <FeedbackForm />
          </CardContent>
        </Card> */}

        {/* 3 — Apartman Haritası (en altta) */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Apartman Haritası</CardTitle>
          </CardHeader>
          <CardContent>
            <ApartmentGrid
              aidatlar={aidatlar}
              yukleniyor={yukleniyor}
            />
          </CardContent>
        </Card>

        {/* Footer */}
        <footer className="border-t pt-6 text-center text-xs text-muted-foreground">
          <p>
            Bu dashboard anonim okuma erişimine açıktır. Tüm veriler Google Sheets&apos;ten
            gerçek zamanlı çekilmektedir.
          </p>
          <p className="mt-1">
            Veriler her <span className="font-medium text-foreground">60 saniyede bir</span> güncellenir.
          </p>
        </footer>
      </main>
    </div>
  );
}
