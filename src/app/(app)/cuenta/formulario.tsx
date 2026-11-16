"use client";

import { useActionState } from "react";
import { guardarPerfil, type Resultado } from "@/app/acciones";
import { Aviso } from "@/components/ui";

export function FormularioPerfil({ nombre, telefono, correo }: { nombre: string; telefono: string; correo: string }) {
  const [estado, accion, enviando] = useActionState<Resultado, FormData>(guardarPerfil, null);
  return (
    <form action={accion} className="tarjeta space-y-4">
      <h2 className="font-semibold">Datos personales</h2>
      <p className="text-sm text-tenue">Correo: <span className="font-semibold text-carbon">{correo}</span></p>
      <label className="etiqueta">Nombre
        <input name="nombre" required defaultValue={nombre} autoComplete="name" className="campo" />
      </label>
      <label className="etiqueta">Teléfono <span className="font-normal text-tenue">(opcional)</span>
        <input name="telefono" type="tel" defaultValue={telefono} autoComplete="tel" className="campo" />
      </label>
      {estado?.error && <Aviso tipo="error">{estado.error}</Aviso>}
      {estado?.mensaje && <Aviso tipo="exito">{estado.mensaje}</Aviso>}
      <button className="boton w-full" disabled={enviando}>{enviando ? "Guardando…" : "Guardar cambios"}</button>
    </form>
  );
}
