"use client";

import { useSearchParams } from "next/navigation";
import { useSyncExternalStore } from "react";
import { leerCitasCrudo, mensajeWhatsApp, parsearCitas, quitarCita, suscribirCitas } from "@/lib/citas";
import { fechaCorta } from "@/lib/vacunas";
import { Icono } from "./ui";

/** Citas que la persona solicitó desde M11. La recién enviada (?cita=id) se anuncia como éxito. */
export function CitasSolicitadas() {
  const citas = parsearCitas(useSyncExternalStore(suscribirCitas, leerCitasCrudo, () => "[]"));
  const nueva = useSearchParams().get("cita");
  if (!citas.length) return null;
  return (
    <section aria-labelledby="t-citas" className="space-y-2">
      {citas.some((c) => c.id === nueva) && (
        <p role="status" className="flex items-start gap-2 rounded-2xl bg-exito-suave p-4 font-semibold text-exito">
          <Icono n="check" className="mt-0.5 shrink-0" />Listo, enviaste la solicitud de cita. Mandala por WhatsApp para que la clínica la confirme.
        </p>
      )}
      <h2 id="t-citas" className="text-xl font-semibold">Citas solicitadas</h2>
      <ul className="tarjeta divide-y divide-borde py-1">
        {citas.map((c) => (
          <li key={c.id} className="space-y-2 py-3">
            <div className="flex items-start gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-info-suave text-primario"><Icono n="reloj" /></span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{c.motivo} · {c.mascota}</p>
                <p className="text-sm text-tenue">{c.clinica} · {fechaCorta(c.fecha)}, {c.hora.toLowerCase()}</p>
                <p className="mt-1 inline-flex items-center gap-1 rounded-md bg-aviso-suave px-2 py-0.5 text-xs font-semibold text-aviso"><Icono n="reloj" className="size-3.5" />Por confirmar</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 pl-13">
              {c.whatsapp
                ? <a href={`https://wa.me/${c.whatsapp}?text=${encodeURIComponent(mensajeWhatsApp(c))}`} target="_blank" rel="noreferrer" className="boton min-h-11">Enviar por WhatsApp</a>
                : c.telefono && <a href={`tel:${c.telefono}`} className="boton min-h-11"><Icono n="telefono" className="size-4" />Llamar</a>}
              <button type="button" onClick={() => quitarCita(c.id)} className="boton-2 min-h-11">Quitar<span className="sr-only"> la cita de {c.mascota}</span></button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
