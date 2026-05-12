"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { tlFormat, katEtiketi, tarihFormat } from "@/lib/utils";
import type { Aidat, DurumTipi } from "@/lib/types";

interface PaymentSearchProps {
  aidatlar: Aidat[];
  seciliAy: string;
}

const BADGE_VARIANT: Record<DurumTipi, "success" | "warning" | "danger"> = {
  Ödendi: "success",
  Bekliyor: "warning",
  Gecikmede: "danger",
};

export function PaymentSearch({ aidatlar, seciliAy }: PaymentSearchProps) {
  const [daireNo, setDaireNo] = useState("");
  const [sonuc, setSonuc] = useState<Aidat | null | "bulunamadi">(null);
  const [dialogAcik, setDialogAcik] = useState(false);

  const ara = () => {
    const no = parseInt(daireNo);
    if (!no) return;
    const kayit = aidatlar.find((a) => a.daire === no && a.ay === seciliAy);
    setSonuc(kayit ?? "bulunamadi");
    setDialogAcik(true);
  };

  const goster = sonuc && sonuc !== "bulunamadi" ? sonuc : null;

  return (
    <div className="space-y-4">
      {/* Arama alanı */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="number"
            min={1}
            max={32}
            placeholder="Daire No Yazınız"
            value={daireNo}
            onChange={(e) => setDaireNo(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && ara()}
            className="pl-9"
          />
        </div>
        <Button onClick={ara} className="bg-emerald-600 hover:bg-emerald-700 text-white">
          Görüntüle
        </Button>
      </div>

      <p className="text-xs text-muted-foreground">
        1–32 arası daire numarası girin ve &quot;Görüntüle&quot;ye basın.
      </p>

      {/* Sonuç Dialog */}
      <Dialog open={dialogAcik} onOpenChange={setDialogAcik}>
        <DialogContent className="sm:max-w-sm">
          {sonuc === "bulunamadi" ? (
            <>
              <DialogHeader>
                <DialogTitle>Kayıt Bulunamadı</DialogTitle>
                <DialogDescription>
                  Daire {daireNo} için bu aya ait ödeme kaydı bulunamadı.
                </DialogDescription>
              </DialogHeader>
            </>
          ) : goster ? (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  Daire {goster.daire}
                  <Badge variant={BADGE_VARIANT[goster.durum]}>{goster.durum}</Badge>
                </DialogTitle>
                <DialogDescription>
                  {goster.kat === 0 ? "Zemin Kat" : `${goster.kat}. Kat`}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-3">
                <Row label="Ad Soyad" deger={goster.adSoyad} />
                <Row
                  label="Kat"
                  deger={goster.kat === 0 ? "Zemin Kat (G)" : `${goster.kat}. Kat`}
                />
                <Row label="Aidat Tutarı" deger={tlFormat(goster.tutar)} />
                <Row label="Durum" deger={goster.durum} />
                {goster.odemeTarihi && (
                  <Row label="Ödeme Tarihi" deger={tarihFormat(goster.odemeTarihi)} />
                )}
                {goster.not && <Row label="Not" deger={goster.not} />}
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Row({ label, deger }: { label: string; deger: string }) {
  return (
    <div className="flex justify-between border-b border-border/50 pb-2 text-sm last:border-0">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{deger}</span>
    </div>
  );
}
