"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Aviso, Icono } from "@/components/ui";
import { guardarCita, type Cita } from "@/lib/citas";

const MOTIVOS = ["Vacunación", "Consulta general", "Desparasitación", "Control o chequeo", "Otro"];
const HORAS = ["En la mañana (8:00 a 12:00)", "En la tarde (12:00 a 5:00)", "En la noche (5:00 a 8:30)"];

type Props = {
  clinica: { nombre: string; slug: string; whatsapp: string | null; telefono: string | null; horario: string | null };
  mascotas: string[];
  inicial: string;
  hoy: string;
};

export function FormularioCita({ clinica: c, mascotas, inicial, hoy }: Props) {
  const router = useRouter();
  const [error, setError] = useState("");

  const enviar = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const t = (k: string) => String(f.get(k) ?? "").trim();
    if (!mascotas.includes(t("mascota"))) return setError("Elegí para cuál mascota es la cita.");
    if (!t("fecha") || t("fecha") < hoy) return setError("Elegí una fecha de hoy en adelante.");
    const cita: Cita = {
      id: crypto.randomUUID(), clinica: c.nombre, slug: c.slug, whatsapp: c.whatsapp, telefono: c.telefono,
      mascota: t("mascota"), motivo: t("motivo"), fecha: t("fecha"), hora: t("hora"), comentario: t("comentario").slice(0, 300),
    };
    guardarCita(cita);
    router.push(`/?cita=${cita.id}`);
  };

  return (
    <form onSubmit={enviar} className="mx-auto max-w-lg space-y-4">
      <div className="flex items-center gap-3">
        <Link href={`/veterinarias/${c.slug}`} aria-label="Cancelar y volver a la ficha" className="grid size-11 place-items-center rounded-full hover:bg-info-suave"><Icono n="cerrar" /></Link>
        <h1 className="text-2xl font-bold">Solicitar cita</h1>
      </div>
      <div className="tarjeta space-y-4">
        <div>
          <p className="etiqueta">Veterinaria</p>
          <p className="mt-1 font-semibold">{c.nombre}</p>
          {c.horario && <p className="flex items-start gap-1.5 text-sm text-tenue"><Icono n="reloj" className="mt-0.5 size-4" />{c.horario}</p>}
        </div>
        <label className="etiqueta">Mascota
          <select name="mascota" required defaultValue={inicial} className="campo">
            <option value="" disabled>Elegí…</option>
            {mascotas.map((m) => <option key={m}>{m}</option>)}
          </select>
        </label>
        <label className="etiqueta">Motivo
          <select name="motivo" required defaultValue="Vacunación" className="campo">
            {MOTIVOS.map((m) => <option key={m}>{m}</option>)}
          </select>
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="etiqueta">Fecha preferida
            <input name="fecha" type="date" required min={hoy} defaultValue={hoy} className="campo" />
          </label>
          <label className="etiqueta">Hora preferida
            <select name="hora" defaultValue={HORAS[0]} className="campo">
              {HORAS.map((h) => <option key={h}>{h}</option>)}
            </select>
          </label>
        </div>
        <label className="etiqueta">Comentario <span className="font-normal text-tenue">(opcional)</span>
          <textarea name="comentario" rows={3} maxLength={300} placeholder="Ej.: le toca la antirrábica" className="campo py-2" />
        </label>
        <p className="flex items-start gap-2 rounded-xl bg-info-suave p-3 text-sm"><Icono n="telefono" className="mt-0.5 size-4 shrink-0 text-primario" />La clínica te confirma la hora exacta por WhatsApp o teléfono.</p>
        {error && <Aviso tipo="error">{error}</Aviso>}
        <button className="boton w-full">Enviar solicitud</button>
        <Link href={`/veterinarias/${c.slug}`} className="flex min-h-11 items-center justify-center font-semibold text-tenue">Cancelar</Link>
      </div>
    </form>
  );
}
