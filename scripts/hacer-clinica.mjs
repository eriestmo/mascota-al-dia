// Da el rol de clínica a una cuenta ya registrada. Uso:
//   node --env-file=.env.produccion scripts/hacer-clinica.mjs correo@clinica.com san-juan
// Lee NEXT_PUBLIC_SUPABASE_URL de .env.produccion o del entorno; la clave service_role nunca va a la app.
import { createClient } from "@supabase/supabase-js";

const [correo, slug] = process.argv.slice(2);
if (!correo || !slug) throw new Error("Uso: hacer-clinica.mjs <correo> <slug-de-la-clinica>");
const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://vmmrfjtcabpvjlohukri.supabase.co";
const admin = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY);

const { data: c, error: e1 } = await admin.from("clinicas").select("id, nombre").eq("slug", slug).single();
if (e1) throw new Error(`No existe la clínica "${slug}".`);
const { data: lista } = await admin.auth.admin.listUsers({ perPage: 1000 });
const u = lista.users.find((x) => x.email?.toLowerCase() === correo.toLowerCase());
if (!u) throw new Error(`No hay ninguna cuenta con ${correo}. La persona debe registrarse primero.`);
const { error } = await admin.from("perfiles").update({ rol: "clinica", clinica_id: c.id }).eq("id", u.id);
if (error) throw error;
console.log(`${correo} ahora registra vacunas como ${c.nombre}.`);
