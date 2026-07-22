import { createServerSupabase } from "@/lib/supabase/server";

export interface Branch {
  id: string;
  dealerId: string;
  name: string;
  phone: string | null;
  whatsappNumber: string | null;
  city: string | null;
  address: string | null;
  isPrimary: boolean;
  status: string;
}

/* eslint-disable @typescript-eslint/no-explicit-any */
function map(b: any): Branch {
  return {
    id: b.id,
    dealerId: b.dealer_id,
    name: b.name,
    phone: b.phone ?? null,
    whatsappNumber: b.whatsapp_number ?? null,
    city: b.city ?? null,
    address: b.address ?? null,
    isPrimary: b.is_primary ?? false,
    status: b.status,
  };
}
/* eslint-enable @typescript-eslint/no-explicit-any */

export async function listBranches(dealerId: string): Promise<Branch[]> {
  const supabase = await createServerSupabase();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("branches")
    .select("id, dealer_id, name, phone, whatsapp_number, city, address, is_primary, status")
    .eq("dealer_id", dealerId)
    .order("is_primary", { ascending: false })
    .order("name");
  if (error) throw new Error(`Failed to load branches: ${error.message}`);
  return (data ?? []).map(map);
}
