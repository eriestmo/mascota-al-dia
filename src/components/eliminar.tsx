"use client";

import { useActionState } from "react";
import { eliminarMascota, eliminarVacuna, type Resultado } from "@/app/acciones";
import { Aviso } from "./ui";

const ACCIONES = { mascota: eliminarMascota, vacuna: eliminarVacuna };

/** Confirmación en dos pasos (details → botón), con estado de envío y error visibles. */
export function Eliminar({ que, id, resumen, confirmacion, detalle }: { que: keyof typeof ACCIONES; id: string; resumen: string; confirmacion: string; detalle?: string }) {
  const [estado, accion, pendiente] = useActionState<Resultado, FormData>(ACCIONES[que], null);
  if (estado?.mensaje) return <Aviso tipo="exito">{estado.mensaje}</Aviso>;
  return (
    <details className="text-sm">
      <summary className="inline-flex min-h-11 cursor-pointer items-center text-tenue">{resumen}</summary>
      <form action={accion} className="mt-2 space-y-2 text-left">
        <input type="hidden" name="id" value={id} />
        {detalle && <p>{detalle}</p>}
        {estado?.error && <Aviso tipo="error">{estado.error}</Aviso>}
        <button disabled={pendiente} className="min-h-11 font-semibold text-error underline disabled:opacity-50">{pendiente ? "Eliminando…" : confirmacion}</button>
      </form>
    </details>
  );
}
