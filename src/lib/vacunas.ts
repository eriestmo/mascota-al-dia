// Fechas como texto ISO "AAAA-MM-DD", igual que las entrega Postgres.

export type Especie = "perro" | "gato" | "otro";
export type EstadoVacuna = "atrasada" | "proxima" | "al_dia" | "historica";

// Intervalos habituales; la próxima dosis es una sugerencia que el usuario puede cambiar.
export const CATALOGO: { nombre: string; especies: Especie[]; meses: number }[] = [
  { nombre: "Antirrábica", especies: ["perro", "gato"], meses: 12 },
  { nombre: "Polivalente (DHPPi + L)", especies: ["perro"], meses: 12 },
  { nombre: "Bordetella (tos de las perreras)", especies: ["perro"], meses: 12 },
  { nombre: "Triple felina", especies: ["gato"], meses: 12 },
  { nombre: "Leucemia felina", especies: ["gato"], meses: 12 },
  { nombre: "Desparasitación interna", especies: ["perro", "gato", "otro"], meses: 3 },
  { nombre: "Desparasitación externa (pulgas y garrapatas)", especies: ["perro", "gato", "otro"], meses: 1 },
];

export const vacunasPara = (especie: Especie) => CATALOGO.filter((v) => v.especies.includes(especie));

export const esFecha = (s: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(s) && new Date(s + "T00:00:00Z").toISOString().slice(0, 10) === s;

export function sumarMeses(iso: string, meses: number): string {
  const [a, m, d] = iso.split("-").map(Number);
  const ultimoDia = new Date(Date.UTC(a, m - 1 + meses + 1, 0)).getUTCDate();
  return new Date(Date.UTC(a, m - 1 + meses, Math.min(d, ultimoDia))).toISOString().slice(0, 10);
}

/** Próxima dosis sugerida, o "" si la vacuna no está en el catálogo. */
export function sugerirProxima(nombre: string, aplicada: string): string {
  const v = CATALOGO.find((c) => c.nombre.toLowerCase() === nombre.trim().toLowerCase());
  return v && esFecha(aplicada) ? sumarMeses(aplicada, v.meses) : "";
}

export const hoyCR = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "America/Costa_Rica" }).format(new Date());

export const fechaCorta = (iso: string | null) => (iso ? iso.split("-").reverse().join("/") : "—");

export function edad(nacimiento: string | null, hoy = hoyCR()): string {
  if (!nacimiento) return "";
  const [a1, m1, d1] = nacimiento.split("-").map(Number);
  const [a2, m2, d2] = hoy.split("-").map(Number);
  const meses = (a2 - a1) * 12 + (m2 - m1) - (d2 < d1 ? 1 : 0);
  if (meses < 12) return meses === 1 ? "1 mes" : `${Math.max(meses, 0)} meses`;
  const anios = Math.floor(meses / 12);
  return anios === 1 ? "1 año" : `${anios} años`;
}

export function plazo(dias: number | null): string {
  if (dias === null) return "";
  if (dias === 0) return "es hoy";
  const n = Math.abs(dias);
  const unidad = n === 1 ? "día" : "días";
  return dias < 0 ? `venció hace ${n} ${unidad}` : `${n === 1 ? "falta" : "faltan"} ${n} ${unidad}`;
}

const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const minutos = (h: string, m: string, ap: string) => (Number(h) % 12 + (ap === "p" ? 12 : 0)) * 60 + Number(m);

/**
 * ¿Abre ahora según el horario en texto? Entiende "Abierto 24 horas" y "Lunes a sábado, 8:00 a.m. – 8:30 p.m.".
 * Devuelve el estado y el texto del Figma ("Abierto · cierra 8:30 p.m.", "Cerrado · abre 8:00 a.m.").
 * null si el texto no sigue ese formato (no se muestra estado en lugar de adivinar).
 */
export function estadoHorario(horario: string | null, ahora = new Date()): { abierta: boolean; texto: string } | null {
  const t = (horario ?? "").toLowerCase();
  if (t.includes("24 horas")) return { abierta: true, texto: "Abierto 24 horas" };
  const m = t.match(new RegExp(`(${DIAS.join("|")}) a (${DIAS.join("|")})\\D*(\\d{1,2}):(\\d{2})\\s*([ap])\\.?\\s*m\\.?\\s*[–-]\\s*(\\d{1,2}):(\\d{2})\\s*([ap])`));
  if (!m) return null;
  const p = Object.fromEntries(new Intl.DateTimeFormat("es-CR", { timeZone: "America/Costa_Rica", weekday: "long", hour: "numeric", minute: "numeric", hourCycle: "h23" })
    .formatToParts(ahora).map((x) => [x.type, x.value]));
  const [d, desde, hasta] = [DIAS.indexOf(p.weekday), DIAS.indexOf(m[1]), DIAS.indexOf(m[2])];
  const enDia = desde <= hasta ? d >= desde && d <= hasta : d >= desde || d <= hasta;
  const ya = Number(p.hour) * 60 + Number(p.minute);
  const abierta = enDia && ya >= minutos(m[3], m[4], m[5]) && ya < minutos(m[6], m[7], m[8]);
  return abierta
    ? { abierta, texto: `Abierto · cierra ${m[6]}:${m[7]} ${m[8]}.m.` }
    : { abierta, texto: `Cerrado · abre ${m[3]}:${m[4]} ${m[5]}.m.` };
}
export const abiertaAhora = (horario: string | null, ahora = new Date()) => estadoHorario(horario, ahora)?.abierta ?? null;
