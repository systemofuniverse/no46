import { NextResponse } from "next/server";
import { giderleriGetir } from "@/lib/sheets";

export const revalidate = 60;

export async function GET() {
  try {
    const giderler = await giderleriGetir();
    return NextResponse.json({ data: giderler, guncelleme: new Date().toISOString() });
  } catch (err) {
    console.error("Gider API hatası:", err);
    return NextResponse.json({ error: "Veriler alınamadı" }, { status: 500 });
  }
}
