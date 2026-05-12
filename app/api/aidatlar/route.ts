import { NextResponse } from "next/server";
import { aidatlariGetir } from "@/lib/sheets";

export const revalidate = 60;

export async function GET() {
  try {
    const aidatlar = await aidatlariGetir();
    return NextResponse.json({ data: aidatlar, guncelleme: new Date().toISOString() });
  } catch (err) {
    console.error("Aidat API hatası:", err);
    return NextResponse.json({ error: "Veriler alınamadı" }, { status: 500 });
  }
}
