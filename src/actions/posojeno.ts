"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

type Result = { error?: string };

export type LentInput = {
  name: string;
  borrower: string;
  note: string;
  /** YYYY-MM-DD */
  lentOn: string;
};

function normalize(input: LentInput) {
  return {
    name: input.name.trim(),
    borrower: input.borrower.trim(),
    note: input.note.trim(),
    ...(/^\d{4}-\d{2}-\d{2}$/.test(input.lentOn) ? { lent_on: input.lentOn } : {}),
  };
}

function validate(row: ReturnType<typeof normalize>): string | null {
  if (!row.name) return "Vpiši, kaj si posodil.";
  if (!row.borrower) return "Vpiši, komu si posodil.";
  return null;
}

export async function createLentAction(input: LentInput): Promise<Result> {
  const row = normalize(input);
  const invalid = validate(row);
  if (invalid) return { error: invalid };
  const supabase = await createClient();
  const { error } = await supabase.from("pisi_posojeno").insert(row);
  if (error) return { error: "Napaka pri shranjevanju: " + error.message };
  revalidatePath("/posodil-sem");
  return {};
}

export async function updateLentAction(id: string, input: LentInput): Promise<Result> {
  const row = normalize(input);
  const invalid = validate(row);
  if (invalid) return { error: invalid };
  const supabase = await createClient();
  const { error } = await supabase.from("pisi_posojeno").update(row).eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/posodil-sem");
  return {};
}

export async function setReturnedAction(id: string, returned: boolean): Promise<Result> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("pisi_posojeno")
    .update({ returned_at: returned ? new Date().toISOString() : null })
    .eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/posodil-sem");
  return {};
}

export async function deleteLentAction(id: string): Promise<Result> {
  const supabase = await createClient();
  const { error } = await supabase.from("pisi_posojeno").delete().eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/posodil-sem");
  return {};
}
