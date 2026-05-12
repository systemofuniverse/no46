import { NextResponse } from "next/server";
import { ayarlariGetir } from "@/lib/sheets";

export const revalidate = 60;

export async function GET() {
  try {
    const ayarlar = await ayarlariGetir();
    return NextResponse.json({ data: ayarlar, guncelleme: new Date().toISOString() });
  } catch (err) {
    console.error("Ayarlar API hatası:", err);
    return NextResponse.json({ error: "Veriler alınamadı" }, { status: 500 });
  }
}
