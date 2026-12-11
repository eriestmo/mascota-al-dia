// node --test src/lib/logica.test.ts
import assert from "node:assert/strict";
import { test } from "node:test";
import { inicial, reducir, type Estado, type Evento } from "./registro.ts";
import { armarCorreo } from "./correo.ts";
import { aSlug, esAdmin, parsearServicios } from "./admin-puro.ts";
import { abiertaAhora, colones, edad, plazo, sugerirProxima, sumarMeses, vacunasPara } from "./vacunas.ts";

const HOY = "2026-11-05";
const correr = (s: Estado, ...evs: Evento[]) => evs.reduce(reducir, s);
const cambiar = (campo: "nombre" | "aplicada" | "proxima" | "lote", valor: string): Evento => ({ tipo: "cambiar", campo, valor });

test("fechas", () => {
  assert.equal(sumarMeses("2026-11-05", 12), "2027-11-05");
  assert.equal(sumarMeses("2026-01-31", 1), "2026-02-28");
  assert.equal(sumarMeses("2026-11-30", 3), "2027-02-28");
  assert.equal(sugerirProxima(" antirrábica ", HOY), "2027-11-05");
  assert.equal(sugerirProxima("Desconocida", HOY), "");
  assert.equal(edad("2023-02-14", HOY), "3 años");
  assert.equal(edad("2026-06-06", HOY), "4 meses");
  assert.equal(plazo(-16), "venció hace 16 días");
  assert.equal(plazo(7), "faltan 7 días");
  assert.equal(plazo(1), "falta 1 día");
  assert.equal(colones(18000), "₡18 000");
  assert.equal(colones(900), "₡900");
  assert.equal(colones(1250000), "₡1 250 000");
  assert.ok(vacunasPara("gato").every((v) => !v.nombre.includes("Bordetella")));
});

test("no avanza con datos inválidos y muestra cada error", () => {
  const s = correr(inicial("", HOY), cambiar("aplicada", "2026-12-01"), { tipo: "continuar", hoy: HOY });
  assert.equal(s.paso, "formulario");
  assert.deepEqual(Object.keys(s.paso === "formulario" ? s.errores : {}).sort(), ["aplicada", "mascotaId", "nombre"]);
});

test("sugiere la próxima dosis hasta que el usuario la escribe", () => {
  let s = correr(inicial("m1", HOY), cambiar("nombre", "Antirrábica"));
  assert.equal(s.datos.proxima, "2027-11-05");
  s = correr(s, cambiar("proxima", "2027-06-01"), cambiar("aplicada", "2026-10-01"));
  assert.equal(s.datos.proxima, "2027-06-01");
  s = correr(s, cambiar("proxima", ""));
  assert.equal(s.datos.proxima, "2027-10-01");
});

test("camino completo, edición y reintento tras fallo", () => {
  const listo = correr(inicial("m1", HOY), cambiar("nombre", "Antirrábica"), { tipo: "continuar", hoy: HOY });
  assert.equal(listo.paso, "confirmacion");
  assert.equal(correr(listo, { tipo: "editar" }).paso, "formulario");
  const fallo = correr(listo, { tipo: "guardar" }, { tipo: "fallo", mensaje: "sin red" });
  assert.deepEqual([fallo.paso, fallo.paso === "error" && fallo.mensaje], ["error", "sin red"]);
  assert.equal(correr(fallo, { tipo: "guardar" }).paso, "guardando");
  assert.equal(correr(fallo, { tipo: "editar" }).datos.nombre, "Antirrábica");
});

test("transiciones imposibles se ignoran", () => {
  const form = inicial("m1", HOY);
  assert.equal(reducir(form, { tipo: "guardar" }), form);
  assert.equal(reducir(form, { tipo: "fallo", mensaje: "x" }), form);
  const guardando = correr(form, cambiar("nombre", "Antirrábica"), { tipo: "continuar", hoy: HOY }, { tipo: "guardar" });
  assert.equal(reducir(guardando, { tipo: "guardar" }), guardando); // sin doble envío
  assert.equal(reducir(guardando, cambiar("nombre", "Otra")), guardando);
  assert.equal(reducir(guardando, { tipo: "editar" }), guardando);
});

test("correo de recordatorio: asunto sin escapar, HTML escapado", () => {
  const r = { correo: "a@b.c", dueno: "Ana María", mascota: "Tom & <Jerry>", vacuna: "Antirrábica", proxima_dosis: "2026-11-22", dias: 7, clinica: null };
  const c = armarCorreo(r, "https://app.test");
  assert.equal(c.asunto, "En 7 días le toca a Tom & <Jerry>: Antirrábica");
  assert.ok(c.html.includes("Tom &amp; &lt;Jerry&gt;") && !c.html.includes("<Jerry>"));
  assert.ok(c.texto.includes("22/11/2026") && c.texto.includes("https://app.test/cuenta"));
  assert.ok(c.html.includes("Ana"));
  assert.equal(armarCorreo({ ...r, dias: 1 }, "x").asunto.startsWith("Mañana"), true);
  assert.equal(armarCorreo({ ...r, dias: 0 }, "x").asunto.startsWith("Hoy"), true);
});

test("admin: slug, servicios y lista de administradores", () => {
  assert.equal(aSlug("  Clínica Veterinaria Ñandú & Cía. "), "clinica-veterinaria-nandu-cia");
  assert.deepEqual(parsearServicios("Consulta general: ₡18 000\n\nVacunas: 12000"), [{ nombre: "Consulta general", desde: 18000 }, { nombre: "Vacunas", desde: 12000 }]);
  assert.throws(() => parsearServicios("Consulta 18000"));
  assert.throws(() => parsearServicios(": 100"));
  assert.throws(() => parsearServicios("Vacunas: gratis"));
  process.env.ADMIN_CORREOS = " Eric@Ejemplo.com , otra@x.com";
  assert.equal(esAdmin("eric@ejemplo.com "), true);
  assert.equal(esAdmin("nadie@x.com"), false);
  process.env.ADMIN_CORREOS = "";
  assert.equal(esAdmin("eric@ejemplo.com"), false);
});

test("abiertaAhora: horario de San Juan, 24 horas y texto libre (hora de Costa Rica, UTC-6)", () => {
  const sj = "Lunes a sábado, 8:00 a.m. – 8:30 p.m. Fuera de horario: solo emergencias";
  assert.equal(abiertaAhora(sj, new Date("2026-12-11T14:00:00Z")), true); // viernes 8:00
  assert.equal(abiertaAhora(sj, new Date("2026-12-12T02:29:00Z")), true); // viernes 20:29
  assert.equal(abiertaAhora(sj, new Date("2026-12-12T02:30:00Z")), false); // viernes 20:30
  assert.equal(abiertaAhora(sj, new Date("2026-12-13T16:00:00Z")), false); // domingo
  assert.equal(abiertaAhora("Lunes a viernes, 9:00 a.m. – 6:00 p.m.", new Date("2026-12-12T16:00:00Z")), false); // sábado
  assert.equal(abiertaAhora("Abierto 24 horas"), true);
  assert.equal(abiertaAhora("Llamar antes"), null);
  assert.equal(abiertaAhora(null), null);
});
