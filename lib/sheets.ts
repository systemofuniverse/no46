import Papa from "papaparse";
import type { Aidat, Gider, Ayarlar } from "./types";

// Türkçe ay adı → iki haneli ay numarası
const AYLAR: Record<string, string> = {
  OCAK: "01", ŞUBAT: "02", MART: "03", NİSAN: "04",
  MAYIS: "05", HAZİRAN: "06", TEMMUZ: "07", AĞUSTOS: "08",
  EYLÜL: "09", EKİM: "10", KASIM: "11", ARALIK: "12",
};

const AY_SIRASI = Object.keys(AYLAR);

/** "6.500,00" veya "960,00" veya "3.840 TL" → sayı */
function trSayiParse(deger: string): number {
  if (!deger || deger.trim() === "") return 0;
  const temiz = deger
    .replace(/\s*TL\s*/gi, "")
    .replace(/\./g, "")       // binlik nokta ayracını kaldır
    .replace(",", ".")        // ondalık virgülü noktaya çevir
    .trim();
  return parseFloat(temiz) || 0;
}

/** CSV'yi fetch edip düz metin döndür */
async function csvFetch(url: string): Promise<string> {
  const res = await fetch(url, { next: { revalidate: 60 } });
  if (!res.ok) throw new Error(`CSV alınamadı: ${res.status}`);
  return res.text();
}

/** PapaParse ile parse et, başlıkları trim'le */
function csvParse<T>(csv: string): T[] {
  const { data } = Papa.parse<T>(csv, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (h) => h.trim(),
    transform: (v) => (typeof v === "string" ? v.trim() : v),
  });
  return data;
}

/** Başlık satırından yılı çıkar: "2026 TOPLAM" → 2026 */
function yilCikar(basliklar: string[]): number {
  for (const b of basliklar) {
    const eslesme = b.match(/(\d{4})/);
    if (eslesme) return parseInt(eslesme[1]);
  }
  return new Date().getFullYear();
}

// ─── Aidatlar ───────────────────────────────────────────────────────────────
// Sheet yapısı: Daire | Kat | AdSoyad | OCAK | ŞUBAT | ... | ARALIK | 2026 TOPLAM
// Hücrede 300 varsa → Ödendi, boşsa → ay geçtiyse Gecikmede, geçmediyse Bekliyor

export async function aidatlariGetir(): Promise<Aidat[]> {
  const url = process.env.NEXT_PUBLIC_SHEET_AIDATLAR;
  if (!url) return MOCK_AIDATLAR;

  try {
    const csv = await csvFetch(url);
    const satirlar = csvParse<Record<string, string>>(csv);
    if (satirlar.length === 0) return MOCK_AIDATLAR;

    const yil = yilCikar(Object.keys(satirlar[0]));
    const bugun = new Date();
    const buAyNo = bugun.getMonth() + 1; // 1-12

    const aidatlar: Aidat[] = [];

    for (const satir of satirlar) {
      const daireRaw = satir["Daire"];
      if (!daireRaw || isNaN(parseInt(daireRaw))) continue;

      const daire = parseInt(daireRaw);
      const katRaw = satir["Kat"]?.trim() || "0";
      // "G" → 0 (zemin kat), sayısal → olduğu gibi
      const kat = katRaw === "G" ? 0 : parseInt(katRaw) || 0;
      const adSoyad = satir["AdSoyad"] || "";

      for (const ayTR of AY_SIRASI) {
        const ayNo = AYLAR[ayTR];
        const ayNoSayi = parseInt(ayNo);
        const deger = satir[ayTR] ?? "";
        const tutar = trSayiParse(deger);

        let durum: Aidat["durum"];
        if (tutar > 0) {
          durum = "Ödendi";
        } else if (ayNoSayi < buAyNo) {
          durum = "Gecikmede";
        } else {
          durum = "Bekliyor";
        }

        aidatlar.push({
          daire,
          kat,
          adSoyad,
          tip: "Sahip", // sheet'te yok, varsayılan
          ay: `${yil}-${ayNo}`,
          tutar: tutar > 0 ? tutar : 300, // ödenmemişte beklenen tutar
          durum,
          odemeTarihi: null,
          not: "",
        });
      }
    }

    return aidatlar;
  } catch (err) {
    console.error("Aidat verisi alınamadı:", err);
    return MOCK_AIDATLAR;
  }
}

// ─── Giderler ────────────────────────────────────────────────────────────────
// Sheet yapısı: Giderler | OCAK | ŞUBAT | ... | ARALIK | Toplam
// Sıfır olan hücreler atlanır; geçmiş ay + değer → Ödendi, mevcut ay → Bekliyor

export async function giderleriGetir(): Promise<Gider[]> {
  const url = process.env.NEXT_PUBLIC_SHEET_GIDERLER;
  if (!url) return MOCK_GIDERLER;

  try {
    const csv = await csvFetch(url);
    const satirlar = csvParse<Record<string, string>>(csv);
    if (satirlar.length === 0) return MOCK_GIDERLER;

    const yil = yilCikar(Object.keys(satirlar[0]));
    const bugun = new Date();
    const buAyNo = bugun.getMonth() + 1;

    const giderler: Gider[] = [];

    for (const satir of satirlar) {
      // İlk sütun başlığı "Giderler"
      const kategori = (satir["Giderler"] || "").trim();
      if (!kategori) continue;

      for (const ayTR of AY_SIRASI) {
        const ayNo = AYLAR[ayTR];
        const ayNoSayi = parseInt(ayNo);
        const deger = satir[ayTR] ?? "";
        const tutar = trSayiParse(deger);

        if (tutar <= 0) continue; // o ay harcama yoksa satır oluşturma

        const durum: Gider["durum"] = ayNoSayi < buAyNo ? "Ödendi" : "Bekliyor";

        giderler.push({
          ay: `${yil}-${ayNo}`,
          kategori: kategori as Gider["kategori"],
          aciklama: kategori,
          tutar,
          durum,
          sonOdemeTarihi: `${yil}-${ayNo}-28`,
          odemeTarihi: durum === "Ödendi" ? `${yil}-${ayNo}-28` : null,
          not: "",
        });
      }
    }

    return giderler;
  } catch (err) {
    console.error("Gider verisi alınamadı:", err);
    return MOCK_GIDERLER;
  }
}

// ─── Ayarlar ─────────────────────────────────────────────────────────────────
// Sheet'te ayrı sayfa yok; veriler sabit.
export async function ayarlariGetir(): Promise<Ayarlar> {
  return {
    apartmanAdi: "Apartman Yönetim Paneli",
    katSayisi: 8,    // G + 1-7
    daireSayisi: 32,
    aylikAidatTutari: 300,
  };
}

// ─── Mock veriler ─────────────────────────────────────────────────────────────
const BUGUN = new Date();
const YIL = BUGUN.getFullYear();
const BU_AY_NO = BUGUN.getMonth() + 1;
const BU_AY = `${YIL}-${String(BU_AY_NO).padStart(2, "0")}`;

export const MOCK_AIDATLAR: Aidat[] = (() => {
  const liste: Aidat[] = [];
  for (let daire = 1; daire <= 32; daire++) {
    const kat = Math.floor((daire - 1) / 4); // 0=G, 1-7
    for (let ay = 1; ay <= 12; ay++) {
      const ayStr = `${YIL}-${String(ay).padStart(2, "0")}`;
      const odedi = daire % 5 !== 0 && ay <= BU_AY_NO - 1;
      const buAyOdedi = daire % 3 !== 0 && ay === BU_AY_NO;
      const odendi = odedi || buAyOdedi;
      let durum: Aidat["durum"];
      if (odendi) durum = "Ödendi";
      else if (ay < BU_AY_NO) durum = "Gecikmede";
      else durum = "Bekliyor";

      liste.push({
        daire, kat, adSoyad: `Daire ${daire} Sakini`,
        tip: "Sahip", ay: ayStr, tutar: 300,
        durum, odemeTarihi: null, not: "",
      });
    }
  }
  return liste;
})();

export const MOCK_GIDERLER: Gider[] = [
  { ay: BU_AY, kategori: "Asansör Bakım", aciklama: "Asansör Bakım", tutar: 960, durum: "Bekliyor", sonOdemeTarihi: `${BU_AY}-28`, odemeTarihi: null, not: "" },
  { ay: BU_AY, kategori: "Asansör Elektrik Faturası", aciklama: "Asansör Elektrik Faturası", tutar: 635, durum: "Bekliyor", sonOdemeTarihi: `${BU_AY}-28`, odemeTarihi: null, not: "" },
  { ay: BU_AY, kategori: "Apt. İçi Elektrik Faturası", aciklama: "Apt. İçi Elektrik Faturası", tutar: 355, durum: "Bekliyor", sonOdemeTarihi: `${BU_AY}-28`, odemeTarihi: null, not: "" },
  { ay: BU_AY, kategori: "Apt. Görevlisi", aciklama: "Apt. Görevlisi", tutar: 6500, durum: "Bekliyor", sonOdemeTarihi: `${BU_AY}-28`, odemeTarihi: null, not: "" },
  { ay: BU_AY, kategori: "Temizlik Malzemesi", aciklama: "Temizlik Malzemesi", tutar: 0, durum: "Bekliyor", sonOdemeTarihi: `${BU_AY}-28`, odemeTarihi: null, not: "" },
  { ay: BU_AY, kategori: "Diğer", aciklama: "Diğer", tutar: 800, durum: "Bekliyor", sonOdemeTarihi: `${BU_AY}-28`, odemeTarihi: null, not: "" },
];
