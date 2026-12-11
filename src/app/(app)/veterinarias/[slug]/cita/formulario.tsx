"use client";

import Link from "next/link";
import { useActionState } from "react";
import { solicitarCita, type Resultado } from "@/app/acciones";
import { Aviso } from "@/components/ui";
import { enviarSinVaciar } from "@/lib/formulario";
import { MOTIVOS_CITA } from "@/lib/vacunas";

type Props = {
  clinica: { id: string; nombre: string; slug: string; horario: string | null };
  mascotas: { id: string; nombre: string }[];
  hoy: string;
  mascotaInicial?: string;
  motivoInicial?: string;
};

export function FormularioCita({ clinica, mascotas, hoy, mascotaInicial, motivoInicial }: Props) {
  const [estado, accion, enviando] = useActionState<Resultado, FormData>(solicitarCita, null);
  return (
    <form onSubmit={enviarSinVaciar(accion)} className="tarjeta space-y-4">
      <input type="hidden" name="clinica_id" value={clinica.id} />
      <input type="hidden" name="slug" value={clinica.slug} />
      <p className="text-sm">Veterinaria: <span className="font-semibold">{clinica.nombre}</span></p>
      <label className="etiqueta">Mascota
        <select name="mascota_id" required defaultValue={mascotas.some((m) => m.id === mascotaInicial) ? mascotaInicial : mascotas[0].id} className="campo">
          {mascotas.map((m) => <option key={m.id} value={m.id}>{m.nombre}</option>)}
        </select>
      </label>
      <label className="etiqueta">Motivo
        <select name="motivo" required defaultValue={MOTIVOS_CITA.includes(motivoInicial ?? "") ? motivoInicial : ""} className="campo">
          <option value="" disabled>Elegí…</option>
          {MOTIVOS_CITA.map((m) => <option key={m} value={m}>{m}</option>)}
        </select>
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="etiqueta">Fecha preferida
          <input name="fecha" type="date" required min={hoy} defaultValue={hoy} className="campo" />
        </label>
        <label className="etiqueta">Hora preferida
          <input name="hora" type="time" required step={900} className="campo" />
        </label>
      </div>
      {clinica.horario && <p className="text-sm text-tenue">Horario: {clinica.horario}</p>}
      <label className="etiqueta">Comentario <span className="font-normal text-tenue">(opcional)</span>
        <textarea name="comentario" rows={3} maxLength={500} placeholder="Ej. también necesita desparasitación" className="campo" />
      </label>
      <p className="text-sm text-tenue">La clínica te confirma la hora por WhatsApp. No se cobra nada por solicitarla.</p>
      {estado?.error && <Aviso tipo="error">{estado.error}</Aviso>}
      <button className="boton w-full" disabled={enviando}>{enviando ? "Enviando…" : "Enviar solicitud"}</button>
      <Link href={`/veterinarias/${clinica.slug}`} className="flex min-h-11 items-center justify-center font-semibold text-tenue">Cancelar</Link>
    </form>
  );
}
