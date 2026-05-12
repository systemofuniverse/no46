"use client";

import { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

const KATEGORILER = [
  "Arıza Bildirme",
  "Temizlik Konusu",
  "Komşu Uyarıları",
  "Peyzaj",
  "Genel Düzen",
] as const;

const MAX_KARAKTER = 200;

export function FeedbackForm() {
  const [kategori, setKategori] = useState("");
  const [metin, setMetin] = useState("");
  const [gonderildi, setGonderildi] = useState(false);
  const [hata, setHata] = useState("");

  const gonder = () => {
    if (!kategori) {
      setHata("Lütfen bir kategori seçin.");
      return;
    }
    if (!metin.trim()) {
      setHata("Lütfen mesajınızı yazın.");
      return;
    }
    setHata("");
    // Buraya gerçek gönderim bağlanabilir (Google Forms, e-posta API vb.)
    setGonderildi(true);
  };

  const sifirla = () => {
    setKategori("");
    setMetin("");
    setGonderildi(false);
    setHata("");
  };

  if (gonderildi) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-8 text-center">
        <CheckCircle2 className="h-12 w-12 text-emerald-500" />
        <h3 className="text-base font-semibold">Talebiniz Alındı</h3>
        <p className="text-sm text-muted-foreground">
          <span className="font-medium">{kategori}</span> kategorisindeki talebiniz iletildi.
          En kısa sürede değerlendireceğiz.
        </p>
        <Button variant="outline" size="sm" onClick={sifirla} className="mt-2">
          Yeni Talep Gönder
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Kategori Seçimi */}
      <div className="space-y-1.5">
        <label className="text-sm font-medium">Kategori</label>
        <Select value={kategori} onValueChange={(v) => { setKategori(v); setHata(""); }}>
          <SelectTrigger>
            <SelectValue placeholder="Kategori seçiniz..." />
          </SelectTrigger>
          <SelectContent>
            {KATEGORILER.map((k) => (
              <SelectItem key={k} value={k}>
                {k}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Mesaj Alanı */}
      <div className="space-y-1.5">
        <label className="text-sm font-medium">Mesajınız</label>
        <div className="relative">
          <textarea
            value={metin}
            onChange={(e) => {
              if (e.target.value.length <= MAX_KARAKTER) setMetin(e.target.value);
              setHata("");
            }}
            placeholder="İstek veya dileğinizi buraya yazınız..."
            rows={4}
            className={cn(
              "w-full resize-none rounded-lg border border-input bg-background px-3 py-2 text-sm",
              "ring-offset-background placeholder:text-muted-foreground",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            )}
          />
          <span
            className={cn(
              "absolute bottom-2 right-3 text-xs",
              metin.length >= MAX_KARAKTER
                ? "text-red-500"
                : "text-muted-foreground"
            )}
          >
            {metin.length}/{MAX_KARAKTER}
          </span>
        </div>
      </div>

      {/* Hata */}
      {hata && (
        <p className="text-xs text-red-600 dark:text-red-400">{hata}</p>
      )}

      {/* Gönder */}
      <Button
        onClick={gonder}
        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
      >
        <Send className="mr-2 h-4 w-4" />
        Gönder
      </Button>
    </div>
  );
}
