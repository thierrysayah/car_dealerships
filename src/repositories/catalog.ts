import { createServerSupabase } from "@/lib/supabase/server";

/*
  Vehicle catalog (makes + models) used by the listing wizard's selects.
  Reads from Supabase; the makes/models are public reference data.
*/

export interface Make {
  id: string;
  name: string;
  slug: string;
}

export interface Model {
  id: string;
  makeId: string;
  name: string;
  slug: string;
}

export async function listMakes(): Promise<Make[]> {
  const supabase = await createServerSupabase();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("vehicle_makes")
    .select("id, name, slug")
    .eq("is_active", true)
    .order("sort_order")
    .order("name");
  if (error) throw new Error(`Failed to load makes: ${error.message}`);
  return (data ?? []).map((m) => ({ id: m.id, name: m.name, slug: m.slug }));
}

export async function listModels(makeId: string): Promise<Model[]> {
  const supabase = await createServerSupabase();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("vehicle_models")
    .select("id, make_id, name, slug")
    .eq("make_id", makeId)
    .eq("is_active", true)
    .order("sort_order")
    .order("name");
  if (error) throw new Error(`Failed to load models: ${error.message}`);
  return (data ?? []).map((m) => ({
    id: m.id,
    makeId: m.make_id,
    name: m.name,
    slug: m.slug,
  }));
}
