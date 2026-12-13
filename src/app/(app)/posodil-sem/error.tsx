"use client";

import Button from "@/components/ui/Button";

// Najpogostejši vzrok: migracija 0014_posojeno.sql še ni zagnana (PGRST205 / 42P01).
export default function PosodilSemError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const missingSchema = /PGRST205|42P01|pisi_posojeno/.test(error.message);

  return (
    <div className="space-y-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm dark:border-red-900 dark:bg-red-950/40">
      <p className="font-semibold text-red-800 dark:text-red-200">
        {missingSchema ? "Baza za Posodil sem še ni pripravljena." : "Prišlo je do napake."}
      </p>
      <p className="text-red-700 dark:text-red-300">
        {missingSchema
          ? "Zaženi migracijo supabase/migrations/0014_posojeno.sql, nato osveži stran."
          : error.message}
      </p>
      <Button variant="secondary" onClick={reset}>
        Poskusi znova
      </Button>
    </div>
  );
}
