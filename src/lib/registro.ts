// Máquina de estados del flujo "Registrar vacuna" (M4 → M5 → guardado).
//
//   formulario --continuar (válido)--> confirmacion --guardar--> guardando --(redirect del servidor)--> fin
//        ^------------editar---------------'  ^                      |
//        '------------editar------------- error <-------fallo--------'
//                                           '--guardar--> guardando
import { esFecha, sugerirProxima } from "./vacunas.ts";

export type Datos = {
  mascotaId: string;
  nombre: string;
  aplicada: string;
  proxima: string;
  lote: string;
  /** true cuando el usuario escribió la próxima dosis a mano: se deja de sugerir. */
  proximaManual: boolean;
};
export type Errores = Partial<Record<"mascotaId" | "nombre" | "aplicada" | "proxima", string>>;

export type Estado =
  | { paso: "formulario"; datos: Datos; errores: Errores }
  | { paso: "confirmacion"; datos: Datos }
  | { paso: "guardando"; datos: Datos }
  | { paso: "error"; datos: Datos; mensaje: string };

export type Evento =
  | { tipo: "cambiar"; campo: "mascotaId" | "nombre" | "aplicada" | "proxima" | "lote"; valor: string }
  | { tipo: "continuar"; hoy: string }
  | { tipo: "editar" }
  | { tipo: "guardar" }
  | { tipo: "fallo"; mensaje: string };

export function validar(d: Datos, hoy: string): Errores {
  const e: Errores = {};
  if (!d.mascotaId) e.mascotaId = "Elegí la mascota.";
  if (!d.nombre.trim()) e.nombre = "Indicá qué vacuna se aplicó.";
  else if (d.nombre.trim().length > 80) e.nombre = "Máximo 80 caracteres.";
  if (!esFecha(d.aplicada)) e.aplicada = "Ingresá una fecha válida.";
  else if (d.aplicada > hoy) e.aplicada = "La fecha de aplicación no puede ser futura.";
  if (d.proxima && !esFecha(d.proxima)) e.proxima = "Ingresá una fecha válida.";
  else if (d.proxima && esFecha(d.aplicada) && d.proxima < d.aplicada)
    e.proxima = "La próxima dosis debe ser posterior a la aplicación.";
  return e;
}

export const inicial = (mascotaId: string, hoy: string): Estado => ({
  paso: "formulario",
  datos: { mascotaId, nombre: "", aplicada: hoy, proxima: "", lote: "", proximaManual: false },
  errores: {},
});

export function reducir(s: Estado, ev: Evento): Estado {
  switch (ev.tipo) {
    case "cambiar": {
      if (s.paso !== "formulario") return s;
      const datos = { ...s.datos, [ev.campo]: ev.valor };
      if (ev.campo === "proxima") datos.proximaManual = ev.valor !== "";
      if (!datos.proximaManual && (ev.campo === "nombre" || ev.campo === "aplicada" || ev.campo === "proxima"))
        datos.proxima = sugerirProxima(datos.nombre, datos.aplicada);
      const errores = { ...s.errores };
      delete errores[ev.campo as keyof Errores];
      return { paso: "formulario", datos, errores };
    }
    case "continuar": {
      if (s.paso !== "formulario") return s;
      const errores = validar(s.datos, ev.hoy);
      return Object.keys(errores).length ? { ...s, errores } : { paso: "confirmacion", datos: s.datos };
    }
    case "editar":
      return s.paso === "confirmacion" || s.paso === "error"
        ? { paso: "formulario", datos: s.datos, errores: {} }
        : s;
    case "guardar":
      return s.paso === "confirmacion" || s.paso === "error" ? { paso: "guardando", datos: s.datos } : s;
    case "fallo":
      return s.paso === "guardando" ? { paso: "error", datos: s.datos, mensaje: ev.mensaje } : s;
  }
}
