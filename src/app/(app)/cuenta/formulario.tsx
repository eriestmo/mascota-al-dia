"use client";

import { enviarSinVaciar } from "@/lib/formulario";
import { useActionState } from "react";
import { guardarPerfil, type Resultado } from "@/app/acciones";
import { Aviso } from "@/components/ui";

/** avisos = null oculta el interruptor (las clínicas no reciben recordatorios). */
export function FormularioPerfil({ nombre, telefono, correo, avisos }: { nombre: string; telefono: string; correo: string; avisos: boolean | null }) {
  const [estado, accion, enviando] = useActionState<Resultado, FormData>(guardarPerfil, null);
  return (
    <form onSubmit={enviarSinVaciar(accion)} className="tarjeta space-y-4">
      <h2 className="font-semibold">Datos personales</h2>
      <p className="text-sm text-tenue">Correo: <span className="font-semibold text-carbon">{correo}</span></p>
      <label className="etiqueta">Nombre
        <input name="nombre" required maxLength={80} defaultValue={nombre} autoComplete="name" className="campo" />
      </label>
      <label className="etiqueta">Teléfono <span className="font-normal text-tenue">(opcional)</span>
        <input name="telefono" type="tel" defaultValue={telefono} autoComplete="tel" className="campo" />
      </label>
      {avisos !== null && (
        <label className="flex min-h-11 items-start gap-3">
          <input name="avisos" type="checkbox" defaultChecked={avisos} className="mt-1 size-5 shrink-0 accent-primario" />
          <span>
            <span className="block font-semibold">Recordatorios por correo</span>
            <span className="block text-sm text-tenue">Te avisamos 7 días y 1 día antes de cada próxima dosis.</span>
          </span>
        </label>
      )}
      {estado?.error && <Aviso tipo="error">{estado.error}</Aviso>}
      {estado?.mensaje && <Aviso tipo="exito">{estado.mensaje}</Aviso>}
      <button className="boton w-full" disabled={enviando}>{enviando ? "Guardando…" : "Guardar cambios"}</button>
    </form>
  );
}
