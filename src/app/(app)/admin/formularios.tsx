"use client";

import { enviarSinVaciar } from "@/lib/formulario";
import { useActionState } from "react";
import { Aviso } from "@/components/ui";
import { crearClinica, darAcceso, quitarAcceso, type Resultado } from "./acciones";

function Mensajes({ estado }: { estado: Resultado }) {
  if (estado?.error) return <Aviso tipo="error">{estado.error}</Aviso>;
  if (estado?.mensaje) return <Aviso tipo="exito">{estado.mensaje}</Aviso>;
  return null;
}

export function DarAcceso({ clinicas }: { clinicas: { id: string; nombre: string }[] }) {
  const [estado, accion, pendiente] = useActionState<Resultado, FormData>(darAcceso, null);
  return (
    <form onSubmit={enviarSinVaciar(accion)} className="tarjeta space-y-4">
      <h2 className="text-xl font-semibold">Dar acceso a personal de clínica</h2>
      <p className="text-sm text-tenue">La persona primero crea su cuenta en la app con su correo. Después la asignás acá.</p>
      <label className="etiqueta">Correo de la cuenta
        <input name="correo" type="email" required autoComplete="off" className="campo" />
      </label>
      <label className="etiqueta">Clínica
        <select name="clinica_id" required defaultValue="" className="campo">
          <option value="" disabled>Elegí…</option>
          {clinicas.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
        </select>
      </label>
      <Mensajes estado={estado} />
      <button className="boton w-full" disabled={pendiente}>{pendiente ? "Guardando…" : "Dar acceso"}</button>
    </form>
  );
}

export function QuitarAcceso({ id, nombre }: { id: string; nombre: string }) {
  const [estado, accion, pendiente] = useActionState<Resultado, FormData>(quitarAcceso, null);
  if (estado?.mensaje) return <span className="text-sm text-exito" role="status">{estado.mensaje}</span>;
  return (
    <form onSubmit={enviarSinVaciar(accion)} className="flex items-center gap-2">
      <input type="hidden" name="id" value={id} />
      {estado?.error && <span className="text-sm text-error" role="alert">{estado.error}</span>}
      <button disabled={pendiente} aria-label={`Quitar acceso a ${nombre}`} className="min-h-11 font-semibold text-error underline disabled:opacity-50">
        {pendiente ? "Quitando…" : "Quitar acceso"}
      </button>
    </form>
  );
}

export function NuevaClinica() {
  const [estado, accion, pendiente] = useActionState<Resultado, FormData>(crearClinica, null);
  const campo = (name: string, etiqueta: string, extra: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="etiqueta">{etiqueta}
      <input name={name} className="campo" {...extra} />
    </label>
  );
  return (
    <form onSubmit={enviarSinVaciar(accion)} className="tarjeta space-y-4">
      <h2 className="text-xl font-semibold">Agregar clínica al directorio</h2>
      {campo("nombre", "Nombre", { required: true, maxLength: 80 })}
      <div className="grid gap-3 sm:grid-cols-2">
        {campo("zona", "Zona (ej. Tres Ríos, La Unión)", { maxLength: 80 })}
        {campo("telefono", "Teléfono", { type: "tel", maxLength: 20 })}
        {campo("telefono_emergencia", "Teléfono de emergencias (opcional)", { type: "tel", maxLength: 20 })}
        {campo("whatsapp", "WhatsApp con código de país (opcional)", { inputMode: "numeric", placeholder: "50622780543", maxLength: 20 })}
      </div>
      {campo("direccion", "Dirección", { maxLength: 160 })}
      {campo("horario", "Horario", { maxLength: 160, placeholder: "Lunes a sábado, 8:00 a.m. – 6:00 p.m." })}
      <label className="flex min-h-11 items-center gap-3 font-semibold">
        <input name="atiende_24h" type="checkbox" className="size-5 accent-primario" /> Atiende emergencias 24/7
      </label>
      <label className="etiqueta">Servicios y precio desde (uno por línea)
        <textarea name="servicios" rows={4} className="campo py-2" placeholder={"Consulta general: 18000\nVacunas: 12000"} />
      </label>
      <Mensajes estado={estado} />
      <button className="boton w-full" disabled={pendiente}>{pendiente ? "Guardando…" : "Agregar clínica"}</button>
    </form>
  );
}
