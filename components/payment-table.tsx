"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { tlFormat, katEtiketi } from "@/lib/utils";
import type { Aidat, DurumTipi } from "@/lib/types";

interface PaymentTableProps {
  aidatlar: Aidat[];
  seciliAy: string;
  yukleniyor?: boolean;
}

type Filtre = "tumu" | "odeyenler" | "odemeyenler";

const BADGE_VARIANT: Record<DurumTipi, "success" | "warning" | "danger"> = {
  Ödendi: "success",
  Bekliyor: "warning",
  Gecikmede: "danger",
};

export function PaymentTable({ aidatlar, seciliAy, yukleniyor }: PaymentTableProps) {
  const [filtre, setFiltre] = useState<Filtre>("tumu");
  const [arama, setArama] = useState("");

  const ayAidatlar = aidatlar.filter((a) => a.ay === seciliAy);

  const filtrelenmis = ayAidatlar
    .filter((a) => {
      if (filtre === "odeyenler") return a.durum === "Ödendi";
      if (filtre === "odemeyenler") return a.durum !== "Ödendi";
      return true;
    })
    .filter(
      (a) =>
        arama === "" ||
        a.adSoyad.toLowerCase().includes(arama.toLowerCase()) ||
        String(a.daire).includes(arama)
    )
    .sort((a, b) => a.daire - b.daire);

  if (yukleniyor) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-9 w-full" />
        <Skeleton className="h-9 w-full" />
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-12 w-full" />
        ))}
      </div>
    );
  }

  const odeyenSayisi = ayAidatlar.filter((a) => a.durum === "Ödendi").length;
  const odemeyenSayisi = ayAidatlar.filter((a) => a.durum !== "Ödendi").length;

  return (
    <div className="space-y-3">
      {/* Filtreler */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <Tabs value={filtre} onValueChange={(v) => setFiltre(v as Filtre)}>
          <TabsList>
            <TabsTrigger value="tumu">Tümü ({ayAidatlar.length})</TabsTrigger>
            <TabsTrigger value="odeyenler">Ödeyenler ({odeyenSayisi})</TabsTrigger>
            <TabsTrigger value="odemeyenler">Ödemeyenler ({odemeyenSayisi})</TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Daire no / isim ara..."
            value={arama}
            onChange={(e) => setArama(e.target.value)}
            className="pl-8"
          />
        </div>
      </div>

      {/* Tablo */}
      {filtrelenmis.length === 0 ? (
        <div className="flex h-32 items-center justify-center rounded-xl border border-dashed text-sm text-muted-foreground">
          Sonuç bulunamadı
        </div>
      ) : (
        <div className="rounded-xl border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-14">Daire</TableHead>
                <TableHead className="w-10 hidden sm:table-cell">Kat</TableHead>
                <TableHead>Ad Soyad</TableHead>
                <TableHead>Tutar</TableHead>
                <TableHead>Durum</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtrelenmis.map((a) => (
                <TableRow key={`${a.daire}-${a.ay}`}>
                  <TableCell className="font-bold">{a.daire}</TableCell>
                  <TableCell className="hidden sm:table-cell text-xs text-muted-foreground">
                    {katEtiketi(a.kat)}
                  </TableCell>
                  <TableCell>
                    <p className="font-medium leading-tight">{a.adSoyad}</p>
                    <p className="text-xs text-muted-foreground sm:hidden">
                      Kat {katEtiketi(a.kat)}
                    </p>
                  </TableCell>
                  <TableCell>{tlFormat(a.tutar)}</TableCell>
                  <TableCell>
                    <Badge variant={BADGE_VARIANT[a.durum]}>{a.durum}</Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
