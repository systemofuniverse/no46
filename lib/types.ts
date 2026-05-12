export type DurumTipi = "Ödendi" | "Bekliyor" | "Gecikmede";
export type SakinTipi = "Sahip" | "Kiracı";

// Gerçek sheet kategori adları (trim edilmiş hali)
export type GiderKategori =
  | "Asansör Bakım"
  | "Asansör Elektrik Faturası"
  | "Apt. İçi Elektrik Faturası"
  | "Su"
  | "Apt. Görevlisi"
  | "Temizlik Malzemesi"
  | "Diğer"
  | string; // genişletilebilirlik için

export interface Aidat {
  daire: number;
  kat: number;      // 0 = zemin (G), 1–7 = üst katlar
  adSoyad: string;
  tip: SakinTipi;   // sheet'te yok; varsayılan "Sahip"
  ay: string;       // YYYY-MM
  tutar: number;    // ödendiyse gerçek tutar, ödenmemişse beklenen (300)
  durum: DurumTipi;
  odemeTarihi: string | null;
  not: string;
}

export interface Gider {
  ay: string;       // YYYY-MM
  kategori: GiderKategori;
  aciklama: string;
  tutar: number;
  durum: DurumTipi;
  sonOdemeTarihi: string;
  odemeTarihi: string | null;
  not: string;
}

export interface Ayarlar {
  apartmanAdi: string;
  katSayisi: number;
  daireSayisi: number;
  aylikAidatTutari: number;
}

export interface AylikVeri {
  ay: string;
  gelir: number;
  gider: number;
}

export interface KategoriVeri {
  kategori: GiderKategori;
  tutar: number;
  yuzde: number;
}
