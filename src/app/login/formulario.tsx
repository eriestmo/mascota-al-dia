"use client";

import { enviarSinVaciar } from "@/lib/formulario";
import Link from "next/link";
import { useActionState } from "react";
import { ingresar, registrarse, type Resultado } from "@/app/acciones";
import { Aviso } from "@/components/ui";

export function Formulario({ crear }: { crear: boolean }) {
  const [estado, accion, enviando] = useActionState<Resultado, FormData>(crear ? registrarse : ingresar, null);
  return (
    <form onSubmit={enviarSinVaciar(accion)} className="tarjeta space-y-4">
      <h2 className="text-xl font-semibold">{crear ? "Crear cuenta" : "Iniciar sesión"}</h2>
      {crear && (
        <label className="etiqueta">Tu nombre
          <input name="nombre" required maxLength={80} autoComplete="name" className="campo" />
        </label>
      )}
      <label className="etiqueta">Correo
        <input name="correo" type="email" required autoComplete="email" className="campo" />
      </label>
      {crear && (
        <label className="etiqueta">WhatsApp <span className="font-normal text-tenue">(opcional)</span>
          <input name="telefono" type="tel" inputMode="tel" maxLength={20} autoComplete="tel" placeholder="8888-1234" className="campo" />
          <span className="mt-1 block text-sm font-normal text-tenue">Por ahí te avisamos de las próximas vacunas.</span>
        </label>
      )}
      <label className="etiqueta">Contraseña
        <input name="clave" type="password" required minLength={crear ? 8 : undefined} autoComplete={`${crear ? "new" : "current"}-password`} className="campo" />
        {crear && <span className="mt-1 block text-sm font-normal text-tenue">Mínimo 8 caracteres.</span>}
      </label>
      {crear && (
        <label className="flex min-h-11 items-center justify-between gap-4">
          <span>
            <span className="block font-semibold">Recordatorios de vacunas</span>
            <span className="block text-sm text-tenue">Podés apagarlos cuando quieras en Mi cuenta.</span>
          </span>
          <input name="avisos" type="checkbox" role="switch" defaultChecked className="interruptor" />
        </label>
      )}
      {estado?.error && <Aviso tipo="error">{estado.error}</Aviso>}
      {estado?.mensaje && <Aviso tipo="exito">{estado.mensaje}</Aviso>}
      <button className="boton w-full" disabled={enviando}>{enviando ? "Un momento…" : crear ? "Crear cuenta" : "Ingresar"}</button>
      <p className="text-center text-sm">
        {crear ? <>¿Ya tenés cuenta? <Link href="/login" className="enlace">Ingresá</Link></> : <>¿Primera vez? <Link href="/login?modo=crear" className="enlace">Creá tu cuenta</Link></>}
      </p>
    </form>
  );
}
