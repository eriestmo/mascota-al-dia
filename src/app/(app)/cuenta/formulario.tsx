"use client";

import { enviarSinVaciar } from "@/lib/formulario";
import { useActionState, useSyncExternalStore } from "react";
import { guardarPerfil, type Resultado } from "@/app/acciones";
import { Aviso } from "@/components/ui";

// shortcut: la preferencia de WhatsApp vive en este navegador (localStorage) porque aún no se envían avisos por WhatsApp; pasarla a perfiles cuando exista el envío.
const CLAVE_WA = "avisos_whatsapp";
const suscribir = (cb: () => void) => { window.addEventListener("storage", cb); return () => window.removeEventListener("storage", cb); };
const leerWa = () => localStorage.getItem(CLAVE_WA) !== "no";

function Fila({ titulo, ayuda, ...input }: { titulo: string; ayuda: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="flex min-h-11 items-center justify-between gap-4 py-2">
      <span>
        <span className="block font-semibold">{titulo}</span>
        <span className="block text-sm text-tenue">{ayuda}</span>
      </span>
      <input type="checkbox" role="switch" className="interruptor" {...input} />
    </label>
  );
}

/** avisos = null oculta el interruptor (las clínicas no reciben recordatorios). */
export function FormularioPerfil({ nombre, telefono, correo, avisos }: { nombre: string; telefono: string; correo: string; avisos: boolean | null }) {
  const [estado, accion, enviando] = useActionState<Resultado, FormData>(guardarPerfil, null);
  const whatsapp = useSyncExternalStore(suscribir, leerWa, () => true);
  const cambiarWa = (on: boolean) => { localStorage.setItem(CLAVE_WA, on ? "si" : "no"); window.dispatchEvent(new Event("storage")); };
  return (
    <form onSubmit={enviarSinVaciar(accion)} className="tarjeta space-y-4">
      <h2 className="font-semibold">Datos personales</h2>
      <p className="text-sm text-tenue">Correo: <span className="font-semibold text-carbon">{correo}</span></p>
      <label className="etiqueta">Nombre
        <input name="nombre" required maxLength={80} defaultValue={nombre} autoComplete="name" className="campo" />
      </label>
      <label className="etiqueta">WhatsApp <span className="font-normal text-tenue">(opcional)</span>
        <input name="telefono" type="tel" defaultValue={telefono} autoComplete="tel" className="campo" />
      </label>
      {avisos !== null && (
        <fieldset className="divide-y divide-borde border-t border-borde pt-2">
          <legend className="font-semibold">Avisos de vacunas</legend>
          <Fila name="avisos" defaultChecked={avisos} titulo="Recordatorios por correo" ayuda="7 días y 1 día antes de cada próxima dosis." />
          <Fila checked={whatsapp} onChange={(e) => cambiarWa(e.target.checked)} titulo="Recordatorios por WhatsApp" ayuda="Al número de WhatsApp de arriba." />
        </fieldset>
      )}
      {estado?.error && <Aviso tipo="error">{estado.error}</Aviso>}
      {estado?.mensaje && <Aviso tipo="exito">{estado.mensaje}</Aviso>}
      <button className="boton w-full" disabled={enviando}>{enviando ? "Guardando…" : "Guardar cambios"}</button>
    </form>
  );
}
