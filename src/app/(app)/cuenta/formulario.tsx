"use client";

import { enviarSinVaciar } from "@/lib/formulario";
import { useActionState } from "react";
import { guardarPerfil, type Resultado } from "@/app/acciones";
import { Aviso, Interruptor } from "@/components/ui";

/** avisos = null oculta los interruptores (las clínicas no reciben recordatorios). */
export function FormularioPerfil({ nombre, telefono, correo, avisos }: { nombre: string; telefono: string; correo: string; avisos: { correo: boolean; whatsapp: boolean } | null }) {
  const [estado, accion, enviando] = useActionState<Resultado, FormData>(guardarPerfil, null);
  return (
    <form onSubmit={enviarSinVaciar(accion)} className="tarjeta space-y-4">
      <h2 className="font-semibold">Datos personales</h2>
      <p className="text-sm text-tenue">Correo: <span className="font-semibold text-carbon">{correo}</span></p>
      <label className="etiqueta">Nombre
        <input name="nombre" required maxLength={80} defaultValue={nombre} autoComplete="name" className="campo" />
      </label>
      <label className="etiqueta">Teléfono (WhatsApp) <span className="font-normal text-tenue">(opcional)</span>
        <input name="telefono" type="tel" defaultValue={telefono} autoComplete="tel" className="campo" />
      </label>
      {avisos !== null && (
        <fieldset className="space-y-2 border-t border-borde pt-4">
          <legend className="font-semibold">Notificaciones</legend>
          <Interruptor name="avisos_whatsapp" titulo="Avisos por WhatsApp" detalle={telefono ? `7 días y 1 día antes de cada fecha · ${telefono}` : "Agregá tu teléfono arriba"} defaultChecked={avisos.whatsapp} />
          <Interruptor name="avisos_correo" titulo="Avisos por correo" detalle={`7 días y 1 día antes de cada fecha · ${correo}`} defaultChecked={avisos.correo} />
        </fieldset>
      )}
      {estado?.error && <Aviso tipo="error">{estado.error}</Aviso>}
      {estado?.mensaje && <Aviso tipo="exito">{estado.mensaje}</Aviso>}
      <button className="boton w-full" disabled={enviando}>{enviando ? "Guardando…" : "Guardar cambios"}</button>
    </form>
  );
}
