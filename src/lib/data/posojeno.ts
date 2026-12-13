import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, LentItem } from "@/lib/types/database.types";

/** Vse posojene stvari uporabnika (RLS omeji na lastne), najnovejše najprej. */
export async function getPosojeno(supabase: SupabaseClient<Database>): Promise<LentItem[]> {
  const { data, error } = await supabase
    .from("pisi_posojeno")
    .select("*")
    .order("lent_on", { ascending: false })
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}
