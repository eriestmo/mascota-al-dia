// Crea las cuentas de demostración del Figma. Uso: npm run demo (repetible: borra y recrea).
// shortcut: claves fijas de demo, solo para la base local o un proyecto de prueba; nunca correr contra producción.
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const remoto = !/127\.0\.0\.1|localhost/.test(url);
if (remoto && process.argv[2] !== "--remoto")
  throw new Error(`Base remota (${url}). Si de verdad es un proyecto de prueba, agregá --remoto.`);
const admin = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY);
let CLAVE;
if (remoto) {
  CLAVE = process.env.DEMO_CLAVE;
  if (!CLAVE || CLAVE.length < 12) {
    throw new Error("En producción definí DEMO_CLAVE (12+ caracteres) en .env.produccion.");
  }
} else {
  CLAVE = "demo-2026";
}
const ok = ({ data, error }) => { if (error) throw error; return data; };

const hoy = new Date(new Intl.DateTimeFormat("en-CA", { timeZone: "America/Costa_Rica" }).format(new Date()) + "T00:00:00Z");
const dia = (n) => new Date(hoy.getTime() + n * 864e5).toISOString().slice(0, 10);

async function cuenta(email, nombre) {
  const { users } = ok(await admin.auth.admin.listUsers({ perPage: 1000 }));
  const viejo = users.find((u) => u.email === email);
  if (viejo) ok(await admin.auth.admin.deleteUser(viejo.id));
  return ok(await admin.auth.admin.createUser({ email, password: CLAVE, email_confirm: true, user_metadata: { nombre } })).user.id;
}

const sj = ok(await admin.from("clinicas").select("id").eq("slug", "san-juan").single()).id;

const carlos = await cuenta("carlos@demo.local", "Carlos Rodríguez");
const vet = await cuenta("clinica@demo.local", "Dra. Ana Mora");
ok(await admin.from("perfiles").update({ rol: "clinica", clinica_id: sj }).eq("id", vet));  
ok(await admin.from("perfiles").update({ avisos_correo: false }).in("id", [carlos, vet])); // desactivar avisos por correo

const creadas = ok(await admin.from("mascotas").insert([
  { dueno_id: carlos, nombre: "Rocky", especie: "perro", raza: "Labrador", sexo: "macho", castrado: true, microchip: "985112000456789", peso_kg: 28, nacimiento: "2023-02-14", clinica_id: sj },
  { dueno_id: carlos, nombre: "Canela", especie: "perro", raza: "Zaguate", sexo: "hembra", castrado: true, peso_kg: 14, microchip: null, nacimiento: dia(-5 * 365 - 40), clinica_id: sj },
  { dueno_id: carlos, nombre: "Michi", especie: "gato", sexo: "macho", castrado: false, raza: null, microchip: null, peso_kg: null, nacimiento: dia(-2 * 365 - 10), clinica_id: sj },
]).select("id, codigo, nombre"));
const [rocky, canela, michi] = ["Rocky", "Canela", "Michi"].map((n) => creadas.find((m) => m.nombre === n));

const v = (m, nombre, aplicada, proxima, clinica = true) =>
  ({ mascota_id: m.id, nombre, aplicada: dia(aplicada), proxima_dosis: proxima === null ? null : dia(proxima), clinica_id: clinica ? sj : null, registrada_por: clinica ? vet : carlos });
ok(await admin.from("vacunas").insert([
  v(rocky, "Desparasitación interna", -108, -16),
  v(rocky, "Antirrábica", -358, 7),
  v(rocky, "Polivalente (DHPPi + L)", -245, 120),
  v(rocky, "Bordetella (tos de las perreras)", -245, 120, false),
  v(canela, "Antirrábica", -200, 165),
  v(canela, "Desparasitación externa (pulgas y garrapatas)", -20, 10, false),
  v(michi, "Triple felina", -337, 28),
]));

console.log(`Listo. Contraseña de ambas cuentas: ${remoto ? 'la de DEMO_CLAVE en .env.produccion' : CLAVE}
  Dueño:   carlos@demo.local  (código de Rocky: ${rocky.codigo})
  Clínica: clinica@demo.local (Clínica Veterinaria San Juan)`);
