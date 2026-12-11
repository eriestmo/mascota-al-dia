// shortcut: las solicitudes de cita se guardan solo en este navegador (localStorage) y se envían a la clínica por WhatsApp;
// pasar a una tabla en Supabase cuando la clínica tenga una bandeja para recibirlas.
export type Cita = {
  id: string; clinica: string; slug: string; whatsapp: string | null; telefono: string | null;
  mascota: string; motivo: string; fecha: string; hora: string; comentario: string;
};

const CLAVE = "citas";
export const leerCitasCrudo = () => localStorage.getItem(CLAVE) ?? "[]";
export const suscribirCitas = (cb: () => void) => { window.addEventListener("storage", cb); return () => window.removeEventListener("storage", cb); };

export function parsearCitas(crudo: string): Cita[] {
  try { const v = JSON.parse(crudo); return Array.isArray(v) ? v : []; } catch { return []; }
}

function escribir(citas: Cita[]) {
  localStorage.setItem(CLAVE, JSON.stringify(citas));
  window.dispatchEvent(new Event("storage"));
}
export const guardarCita = (c: Cita) => escribir([c, ...parsearCitas(leerCitasCrudo())].slice(0, 20));
export const quitarCita = (id: string) => escribir(parsearCitas(leerCitasCrudo()).filter((c) => c.id !== id));

export const mensajeWhatsApp = (c: Cita) =>
  `Hola, quiero solicitar una cita para ${c.mascota} (${c.motivo.toLowerCase()}) el ${c.fecha.split("-").reverse().join("/")}, ${c.hora.toLowerCase()}.${c.comentario ? ` ${c.comentario}` : ""}`;
