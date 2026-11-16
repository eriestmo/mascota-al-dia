import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/db";

export { aSlug, esAdmin, parsearServicios } from "./admin-puro";

export function clienteAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) {
    throw new Error("Falta SUPABASE_SERVICE_ROLE_KEY.");
  }
  return createClient<Database>(url, key, {
    auth: { persistSession: false },
  });
}
