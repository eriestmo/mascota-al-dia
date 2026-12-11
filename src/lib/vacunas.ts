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

/** ₡18 000 (espacio fino como separador de miles, uso de Costa Rica). */
export const colones = (n: number) => `₡${Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ")}`;

export const MOTIVOS_CITA = ["Vacunación", "Consulta general", "Desparasitación", "Control o chequeo", "Limpieza dental", "Castración", "Otro"];

/** Error de la solicitud de cita (M11), o "" si se puede guardar. */
export function errorCita(c: { motivo: string; fecha: string; hora: string; comentario: string }, hoy: string): string {
  if (!MOTIVOS_CITA.includes(c.motivo)) return "Elegí el motivo de la cita.";
  if (!esFecha(c.fecha) || c.fecha < hoy) return "Elegí una fecha de hoy en adelante.";
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(c.hora)) return "Elegí una hora.";
  if (c.comentario.length > 500) return "El comentario puede tener hasta 500 caracteres.";
  return "";
}
