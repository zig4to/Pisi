import { createClient } from "@/lib/supabase/server";
import { getPosojeno } from "@/lib/data/posojeno";
import PosojenoList from "@/components/posojeno/PosojenoList";

export default async function PosodilSemPage() {
  const supabase = await createClient();
  const items = await getPosojeno(supabase);

  return <PosojenoList items={items} />;
}
