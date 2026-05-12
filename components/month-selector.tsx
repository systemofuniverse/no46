"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ayFormat } from "@/lib/utils";
import { addMonths, format, parseISO } from "date-fns";

interface MonthSelectorProps {
  seciliAy: string; // YYYY-MM
  onChange: (ay: string) => void;
}

export function MonthSelector({ seciliAy, onChange }: MonthSelectorProps) {
  const tarih = parseISO(seciliAy + "-01");

  const oncekiAy = () => {
    onChange(format(addMonths(tarih, -1), "yyyy-MM"));
  };

  const sonrakiAy = () => {
    const sonraki = addMonths(tarih, 1);
    const bugun = new Date();
    if (sonraki <= bugun) {
      onChange(format(sonraki, "yyyy-MM"));
    }
  };

  const buAyMi = format(new Date(), "yyyy-MM") === seciliAy;

  return (
    <div className="flex items-center gap-2">
      <Button
        variant="outline"
        size="icon"
        onClick={oncekiAy}
        className="h-9 w-9"
        aria-label="Önceki ay"
      >
        <ChevronLeft className="h-4 w-4" />
      </Button>
      <span className="min-w-[140px] text-center text-sm font-semibold capitalize">
        {ayFormat(seciliAy)}
      </span>
      <Button
        variant="outline"
        size="icon"
        onClick={sonrakiAy}
        disabled={buAyMi}
        className="h-9 w-9"
        aria-label="Sonraki ay"
      >
        <ChevronRight className="h-4 w-4" />
      </Button>
    </div>
  );
}
