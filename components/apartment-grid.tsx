"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { katEtiketi } from "@/lib/utils";
import type { Aidat } from "@/lib/types";

interface ApartmentGridProps {
  aidatlar: Aidat[];
  yukleniyor?: boolean;
}

const KAT_SIRASI = [7, 6, 5, 4, 3, 2, 1, 0]; // üstten alta: 7 → G

export function ApartmentGrid({ aidatlar, yukleniyor }: ApartmentGridProps) {
  // Her daire için tek kayıt (en güncel/ilk ay baz alınır)
  const daireMap = new Map<number, Aidat>();
  aidatlar.forEach((a) => {
    if (!daireMap.has(a.daire)) daireMap.set(a.daire, a);
  });

  if (yukleniyor) {
    return (
      <div className="grid grid-cols-4 gap-2">
        {Array.from({ length: 32 }).map((_, i) => (
          <Skeleton key={i} className="h-20 rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <div className="min-w-[360px] space-y-2">
        {KAT_SIRASI.map((kat) => {
          const daireBaslangic = kat * 4 + 1;
          const katLabel = katEtiketi(kat);

          return (
            <div key={kat} className="flex items-stretch gap-2">
              {/* Kat etiketi */}
              <div className="flex w-7 shrink-0 items-center justify-center text-xs font-semibold text-muted-foreground">
                {katLabel}
              </div>

              {/* 4 daire */}
              <div className="grid flex-1 grid-cols-4 gap-2">
                {Array.from({ length: 4 }, (_, j) => {
                  const daireNo = daireBaslangic + j;
                  const aidat = daireMap.get(daireNo);

                  return (
                    <div
                      key={daireNo}
                      className="flex flex-col gap-0.5 rounded-xl border border-zinc-200 bg-zinc-50 px-2 py-2.5 dark:border-zinc-700 dark:bg-zinc-800/60"
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[10px] text-muted-foreground">Daire</span>
                        <span className="text-xs font-bold">{daireNo}</span>
                      </div>
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[10px] text-muted-foreground">Kat</span>
                        <span className="text-[11px] font-medium">{katLabel}</span>
                      </div>
                      <div className="mt-0.5 text-[9px] font-medium leading-tight text-foreground break-words hyphens-auto">
                        {aidat ? aidat.adSoyad : "—"}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
