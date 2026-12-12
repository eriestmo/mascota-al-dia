"use client";

import { enviarSinVaciar } from "@/lib/formulario";
import Link from "next/link";
import { useActionState } from "react";
import { guardarMascota, type Resultado } from "@/app/acciones";
import { Aviso } from "@/components/ui";
import type { Tables } from "@/lib/db";

export function FormularioMascota({ mascota: m, clinicas, hoy }: { mascota: Tables<"mascotas"> | null; clinicas: { id: string; nombre: string }[]; hoy: string }) {
  const [estado, accion, enviando] = useActionState<Resultado, FormData>(guardarMascota, null);
  return (
    <form onSubmit={enviarSinVaciar(accion)} className="tarjeta space-y-4">
      {m && <input type="hidden" name="id" value={m.id} />}
      <label className="etiqueta">Nombre
        <input name="nombre" required maxLength={40} defaultValue={m?.nombre} className="campo" />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="etiqueta">Especie
          <select name="especie" required defaultValue={m?.especie ?? ""} className="campo">
            <option value="" disabled>Elegí…</option>
            <option value="perro">Perro</option>
            <option value="gato">Gato</option>
            <option value="otro">Otro</option>
          </select>
        </label>
        <label className="etiqueta">Sexo
          <select name="sexo" defaultValue={m?.sexo ?? ""} className="campo">
            <option value="">Sin indicar</option>
            <option value="macho">Macho</option>
            <option value="hembra">Hembra</option>
          </select>
        </label>
      </div>
      <label className="etiqueta">Raza <span className="font-normal text-tenue">(opcional)</span>
        <input name="raza" defaultValue={m?.raza ?? ""} className="campo" />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="etiqueta">Nacimiento <span className="font-normal text-tenue">(opcional)</span>
          <input name="nacimiento" type="date" max={hoy} defaultValue={m?.nacimiento ?? ""} className="campo" />
        </label>
        <label className="etiqueta">Peso en kg <span className="font-normal text-tenue">(opcional)</span>
          <input name="peso_kg" type="number" inputMode="decimal" step="0.1" min="0.1" defaultValue={m?.peso_kg ?? ""} className="campo" />
        </label>
      </div>
      <label className="etiqueta">Número de microchip <span className="font-normal text-tenue">(opcional)</span>
        <input name="microchip" inputMode="numeric" defaultValue={m?.microchip ?? ""} className="campo" />
      </label>
      <label className="flex min-h-11 items-center justify-between gap-3 font-semibold">
        Castrado o esterilizada
        <input name="castrado" type="checkbox" role="switch" defaultChecked={m?.castrado} className="interruptor" />
      </label>
      <label className="etiqueta">Veterinaria de confianza <span className="font-normal text-tenue">(opcional)</span>
        <select name="clinica_id" defaultValue={m?.clinica_id ?? ""} className="campo">
          <option value="">Ninguna por ahora</option>
          {clinicas.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
        </select>
      </label>
      {estado?.error && <Aviso tipo="error">{estado.error}</Aviso>}
      <button className="boton w-full" disabled={enviando}>{enviando ? "Guardando…" : "Guardar mascota"}</button>
      <Link href="/mascotas" className="flex min-h-11 items-center justify-center font-semibold text-tenue">Cancelar</Link>
    </form>
  );
}
