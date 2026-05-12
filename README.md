# Apartman Yönetim Dashboard'u

Google Sheets üzerinden beslenen, Vercel'de ücretsiz yayınlanabilen apartman yönetim paneli.

## Kurulum

### 1. Google Sheets Şablonu

Aşağıdaki üç sayfayı içeren bir Google Sheets dosyası oluşturun:

#### Sayfa 1: Aidatlar
| Daire | Kat | AdSoyad | Tip | Ay | Tutar | Durum | OdemeTarihi | Not |
|-------|-----|---------|-----|----|-------|-------|-------------|-----|
| 1 | 1 | Ahmet Yılmaz | Sahip | 2024-01 | 1500 | Ödendi | 2024-01-05 | |
| 2 | 1 | Fatma Kaya | Kiracı | 2024-01 | 1500 | Bekliyor | | |

- **Daire**: Daire numarası (1–32)
- **Kat**: Kat numarası (1–8)
- **AdSoyad**: Ad ve soyad
- **Tip**: `Sahip` veya `Kiracı`
- **Ay**: `YYYY-MM` formatında (örn. `2024-01`)
- **Tutar**: Sayısal değer
- **Durum**: `Ödendi`, `Bekliyor` veya `Gecikmede`
- **OdemeTarihi**: `YYYY-MM-DD` formatında veya boş

#### Sayfa 2: Giderler
| Ay | Kategori | Aciklama | Tutar | Durum | SonOdemeTarihi | OdemeTarihi | Not |
|----|----------|---------|-------|-------|----------------|-------------|-----|
| 2024-01 | Asansör Bakım | Periyodik bakım | 2500 | Ödendi | 2024-01-10 | 2024-01-08 | |

Geçerli kategoriler: `Asansör Bakım`, `Asansör Elektrik`, `Apartman Elektrik`, `Görevli Maaşı`, `Sarf Malzeme`, `Diğer`

#### Sayfa 3: Ayarlar
| Anahtar | Deger |
|---------|-------|
| ApartmanAdi | Örnek Apartmanı |
| KatSayisi | 8 |
| DaireSayisi | 32 |
| AylikAidatTutari | 1500 |

---

### 2. Google Sheets'i CSV Olarak Yayınlama

Her sayfa için aşağıdaki adımları tekrarlayın:

1. Google Sheets'i açın
2. **Dosya → Paylaş → Web'de yayınla** seçin
3. Açılan pencerede:
   - **"Bağlantı"** sekmesinde kalın
   - Soldaki açılır menüden ilgili sayfayı seçin (Aidatlar / Giderler / Ayarlar)
   - Sağdaki açılır menüden **"Virgülle ayrılmış değerler (.csv)"** seçin
4. **"Yayınla"** butonuna tıklayın
5. Çıkan linki kopyalayın

> **Not**: URL'de `gid=XXXXXXXXX` şeklinde bir sayfa ID'si bulunur. Her sayfa için ayrı link oluşturun.

---

### 3. Ortam Değişkenlerini Ayarlama

`.env.local.example` dosyasını `.env.local` olarak kopyalayın:

```bash
cp .env.local.example .env.local
```

`.env.local` içine CSV linklerini yapıştırın:

```env
NEXT_PUBLIC_SHEET_AIDATLAR=https://docs.google.com/spreadsheets/d/SPREADSHEET_ID/pub?gid=0&single=true&output=csv
NEXT_PUBLIC_SHEET_GIDERLER=https://docs.google.com/spreadsheets/d/SPREADSHEET_ID/pub?gid=XXXXXXXX&single=true&output=csv
NEXT_PUBLIC_SHEET_AYARLAR=https://docs.google.com/spreadsheets/d/SPREADSHEET_ID/pub?gid=YYYYYYYY&single=true&output=csv
```

---

### 4. Yerel Geliştirme

Node.js 18+ gereklidir.

```bash
# Bağımlılıkları yükle
npm install

# Geliştirme sunucusunu başlat
npm run dev
```

`http://localhost:3000` adresini açın.

---

### 5. Vercel'e Deploy Etme

#### Yöntem A — Vercel CLI

```bash
# Vercel CLI'ı global olarak yükle
npm install -g vercel

# Deploy et
vercel

# İlk soru: "Which scope?" → hesabınızı seçin
# "Link to existing project?" → No
# Proje adını girin (örn. apartman-dashboard)
```

#### Yöntem B — GitHub + Vercel Dashboard

1. Projeyi GitHub'a push edin:
   ```bash
   git init
   git add .
   git commit -m "initial commit"
   git remote add origin https://github.com/KULLANICI/REPO.git
   git push -u origin main
   ```
2. [vercel.com](https://vercel.com) adresine gidin → **New Project**
3. GitHub reponuzu import edin
4. **Environment Variables** bölümüne üç değişkeni girin
5. **Deploy** butonuna tıklayın

---

### 6. Vercel Dashboard'unda Ortam Değişkeni Ayarlama

1. [vercel.com/dashboard](https://vercel.com/dashboard) → Projenizi seçin
2. **Settings → Environment Variables**
3. Her değişken için:
   - **Key**: `NEXT_PUBLIC_SHEET_AIDATLAR` (veya diğerleri)
   - **Value**: Google Sheets CSV linkiniz
   - **Environment**: Production, Preview, Development hepsini seçin
4. **Save** → **Redeploy** gerekebilir

---

### 7. Canlı URL

Deploy tamamlandığında projeniz şu adreste yayında olur:

```
https://<proje-adı>.vercel.app
```

Örnek: `https://apartman-dashboard.vercel.app`

Bu linki sakinlerle paylaşabilirsiniz. Dashboard yalnızca görüntüleme amaçlıdır, herhangi bir yazma yetkisi gerektirmez.

---

## Teknik Detaylar

- **Framework**: Next.js 14 (App Router)
- **UI**: shadcn/ui + Tailwind CSS
- **Grafikler**: Recharts
- **Veri Kaynağı**: Google Sheets CSV (60 sn. cache)
- **Dark Mode**: next-themes (sistem tercihi veya manuel)
- **Dil**: Türkçe arayüz, İngilizce kod

## Dizin Yapısı

```
app/
  page.tsx              # Ana dashboard (client component)
  layout.tsx            # Root layout (font, theme provider)
  globals.css           # CSS değişkenleri ve base stiller
  api/
    aidatlar/route.ts   # /api/aidatlar → CSV fetch + parse
    giderler/route.ts   # /api/giderler → CSV fetch + parse
    ayarlar/route.ts    # /api/ayarlar  → CSV fetch + parse
components/
  summary-cards.tsx     # 4 özet kart (tahsilat, gelir, gider, bakiye)
  apartment-grid.tsx    # 8×4 daire haritası + dialog
  payment-table.tsx     # Aidat tablosu (filtre + arama)
  expense-list.tsx      # Gider listesi (ikonlar + uyarılar)
  category-pie.tsx      # Pasta grafiği
  trend-chart.tsx       # 12 aylık çizgi grafiği
  month-selector.tsx    # Ay ileri/geri seçici
  theme-provider.tsx    # next-themes wrapper
  ui/                   # shadcn/ui bileşenleri
lib/
  types.ts              # TypeScript tipleri
  sheets.ts             # CSV fetch + mock veri
  utils.ts              # Yardımcı fonksiyonlar (TL format, tarih, renkler)
```
