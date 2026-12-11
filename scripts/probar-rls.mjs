// Self-check de seguridad por fila. Uso: node --env-file=.env.local scripts/probar-rls.mjs
import assert from "node:assert/strict";
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const admin = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY);

const CLAVE_PRUEBA = "prueba-123456"; // usuarios locales que se borran al final

async function usuario(nombre) {
  const email = `${nombre}-${Date.now()}@prueba.local`;
  const { data, error } = await admin.auth.admin.createUser({
    email, password: CLAVE_PRUEBA, email_confirm: true, user_metadata: { nombre },
  });
  assert.ifError(error);
  const c = createClient(url, anon);
  assert.ifError((await c.auth.signInWithPassword({ email, password: CLAVE_PRUEBA })).error);
  return { c, id: data.user.id };
}

const hoy = new Date(new Intl.DateTimeFormat("en-CA", { timeZone: "America/Costa_Rica" }).format(new Date()) + "T00:00:00Z"); // misma fecha que la base (hora CR)
const fecha = (dias) => new Date(hoy.getTime() + dias * 864e5).toISOString().slice(0, 10);

const carlos = await usuario("carlos");
const marta = await usuario("marta");
const vetSJ = await usuario("vet-sanjuan");
const vetPat = await usuario("vet-patitas");

const { data: clinicas } = await admin.from("clinicas").select("id, slug");
const sj = clinicas.find((c) => c.slug === "san-juan").id;
const pat = clinicas.find((c) => c.slug === "patitas").id;
assert.ifError((await admin.from("perfiles").update({ rol: "clinica", clinica_id: sj }).eq("id", vetSJ.id)).error);
assert.ifError((await admin.from("perfiles").update({ rol: "clinica", clinica_id: pat }).eq("id", vetPat.id)).error);

// Dueño crea mascota y vacuna propia.
const { data: rocky, error: e1 } = await carlos.c.from("mascotas")
  .insert({ dueno_id: carlos.id, nombre: "Rocky", especie: "perro" }).select().single();
assert.ifError(e1);
assert.equal(rocky.codigo.length, 8);
assert.ifError((await carlos.c.from("vacunas").insert([
  { mascota_id: rocky.id, nombre: "Desparasitación", aplicada: fecha(-120), proxima_dosis: fecha(-16) },
  { mascota_id: rocky.id, nombre: "Antirrábica", aplicada: fecha(-358), proxima_dosis: fecha(7) },
  { mascota_id: rocky.id, nombre: "Polivalente", aplicada: fecha(-30), proxima_dosis: fecha(335) },
])).error);

// Estados derivados.
const { data: est } = await carlos.c.from("vacunas_estado").select("nombre, estado").order("proxima_dosis");
assert.deepEqual(est.map((v) => v.estado), ["atrasada", "proxima", "al_dia"]);

// Una aplicación más reciente de la misma vacuna deja la anterior como histórica.
assert.ifError((await carlos.c.from("vacunas")
  .insert({ mascota_id: rocky.id, nombre: "desparasitación", aplicada: fecha(-1), proxima_dosis: fecha(89) })).error);
const { data: est2 } = await carlos.c.from("vacunas_estado").select("estado").ilike("nombre", "desparasitación").order("aplicada");
assert.deepEqual(est2.map((v) => v.estado), ["historica", "al_dia"]);
assert.ifError((await carlos.c.from("vacunas").delete().eq("mascota_id", rocky.id).eq("aplicada", fecha(-1))).error);

// Otro dueño no ve nada ni puede escribir en mascota ajena.
assert.equal((await marta.c.from("mascotas").select()).data.length, 0);
assert.equal((await marta.c.from("vacunas_estado").select()).data.length, 0);
assert.ok((await marta.c.from("vacunas").insert({ mascota_id: rocky.id, nombre: "X", aplicada: fecha(0) })).error);
assert.ok((await marta.c.from("mascotas").insert({ dueno_id: carlos.id, nombre: "Robo", especie: "gato" })).error);

// Nadie se sube el rol solo.
await marta.c.from("perfiles").update({ rol: "clinica", clinica_id: sj }).eq("id", marta.id);
assert.equal((await admin.from("perfiles").select("rol").eq("id", marta.id).single()).data.rol, "dueno");

// Un dueño no puede usar la búsqueda por código; la clínica sí.
assert.equal((await marta.c.rpc("buscar_mascota_por_codigo", { p_codigo: rocky.codigo })).data.length, 0);
const { data: hallada } = await vetSJ.c.rpc("buscar_mascota_por_codigo", { p_codigo: rocky.codigo.toLowerCase() });
assert.equal(hallada[0].nombre, "Rocky");

// Clínica registra vacuna; no puede hacerlo a nombre de otra clínica.
// (a) Inserción directa ahora falla
assert.ok((await vetSJ.c.from("vacunas")
  .insert({ mascota_id: rocky.id, clinica_id: sj, nombre: "Bordetella", aplicada: fecha(0), proxima_dosis: fecha(365) })).error);
// (b) RPC funciona con código válido
assert.ifError((await vetSJ.c.rpc("registrar_vacuna_clinica", {
  p_codigo: rocky.codigo,
  p_nombre: "Bordetella",
  p_aplicada: fecha(0),
  p_proxima: fecha(365),
  p_lote: null,
})).error);
// (c) Código inexistente da error
assert.ok((await vetSJ.c.rpc("registrar_vacuna_clinica", {
  p_codigo: "ZZZZZZZZ",
  p_nombre: "X",
  p_aplicada: fecha(0),
  p_proxima: null,
  p_lote: null,
})).error);
// (d) Dueño no puede usar la RPC
assert.ok((await marta.c.rpc("registrar_vacuna_clinica", {
  p_codigo: rocky.codigo,
  p_nombre: "Y",
  p_aplicada: fecha(0),
  p_proxima: null,
  p_lote: null,
})).error);

// Con el código, la clínica ve el historial completo; un dueño ajeno no.
assert.equal((await vetSJ.c.rpc("historial_por_codigo", { p_codigo: rocky.codigo })).data.length, 4);
assert.equal((await marta.c.rpc("historial_por_codigo", { p_codigo: rocky.codigo })).data.length, 0);

// La clínica ve solo lo suyo; la otra clínica no ve nada.
assert.deepEqual((await vetSJ.c.from("vacunas").select("nombre").eq("mascota_id", rocky.id)).data.map((v) => v.nombre), ["Bordetella"]);
assert.equal((await vetPat.c.from("vacunas").select().eq("mascota_id", rocky.id)).data.length, 0);

// El dueño ve la vacuna de la clínica pero no puede borrarla ni editarla.
const { data: todas } = await carlos.c.from("vacunas").select("id, nombre, clinica_id");
assert.equal(todas.length, 4);
const bord = todas.find((v) => v.nombre === "Bordetella");
await carlos.c.from("vacunas").delete().eq("id", bord.id);
await carlos.c.from("vacunas").update({ nombre: "Editada" }).eq("id", bord.id);
assert.equal((await admin.from("vacunas").select("nombre").eq("id", bord.id).single()).data.nombre, "Bordetella");

// Recordatorios: solo el servidor (service_role) puede pedir la lista; respeta avisos y no repite.
assert.ok((await carlos.c.rpc("recordatorios_pendientes")).error);
const deRocky = async () => (await admin.rpc("recordatorios_pendientes")).data.filter((x) => x.mascota === "Rocky" && x.correo.startsWith("carlos-"));
const rec = await deRocky();
assert.deepEqual(rec.map((x) => [x.vacuna, x.tipo, x.dias]), [["Antirrábica", "7d", 7]]);
assert.ifError((await admin.from("recordatorios_enviados").insert({ vacuna_id: rec[0].vacuna_id, tipo: "7d" })).error);
assert.equal((await deRocky()).length, 0);
assert.ifError((await admin.from("recordatorios_enviados").delete().eq("vacuna_id", rec[0].vacuna_id)).error);
assert.ifError((await carlos.c.from("perfiles").update({ avisos_correo: false }).eq("id", carlos.id)).error);
assert.equal((await deRocky()).length, 0);
assert.ok((await carlos.c.from("recordatorios_enviados").select()).data.length === 0);

// Citas: el dueño pide para su mascota; otro dueño no ve ni pide por él; la clínica ve solo las suyas y no el dueño confirma.
const cita = { mascota_id: rocky.id, clinica_id: sj, motivo: "Vacunación", fecha: fecha(1), hora: "10:30" };
assert.ifError((await carlos.c.from("citas").insert(cita)).error);
assert.ok((await carlos.c.from("citas").insert({ ...cita, fecha: fecha(-1) })).error);
assert.ok((await carlos.c.from("citas").insert({ ...cita, estado: "confirmada" })).error);
assert.ok((await marta.c.from("citas").insert(cita)).error);
assert.equal((await marta.c.from("citas").select()).data.length, 0);
assert.equal((await vetSJ.c.from("citas").select().eq("mascota_id", rocky.id)).data.length, 1);
assert.equal((await vetPat.c.from("citas").select()).data.length, 0);
assert.equal((await carlos.c.from("citas").update({ estado: "confirmada" }).eq("mascota_id", rocky.id).select()).data?.length ?? 0, 0);
assert.equal((await vetSJ.c.from("citas").update({ estado: "confirmada" }).eq("mascota_id", rocky.id).select()).data.length, 1);

// Sin sesión: directorio de clínicas sí, datos privados no.
const anonimo = createClient(url, anon);
const anonClinicas = await anonimo.from("clinicas").select();
const adminClinicasCnt = (await admin.from("clinicas").select("id", { count: "exact", head: true })).count;
assert.equal(anonClinicas.data.length, adminClinicasCnt);
assert.ok(adminClinicasCnt >= 1);
assert.equal((await anonimo.from("mascotas").select()).data.length, 0);
assert.equal((await anonimo.from("vacunas").select()).data.length, 0);
assert.equal((await anonimo.from("citas").select()).data?.length ?? 0, 0);

// Borrar al veterinario no borra el historial: la vacuna queda con registrada_por en null.
assert.ifError((await admin.auth.admin.deleteUser(vetSJ.id)).error);
const quedo = (await admin.from("vacunas").select("registrada_por").eq("id", bord.id).single()).data;
assert.equal(quedo.registrada_por, null);

for (const u of [carlos, marta, vetPat]) assert.ifError((await admin.auth.admin.deleteUser(u.id)).error);
console.log("OK: seguridad por fila verificada");
