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
      <h2 className="text-2xl font-semibold">{crear ? "Crear cuenta" : "¡Hola de nuevo!"}</h2>
      {!crear && <p className="text-sm text-tenue">Ingresá para ver las vacunas y próximas fechas de tus mascotas.</p>}
      {crear && (
        <label className="etiqueta">Nombre completo
          <input name="nombre" required maxLength={80} autoComplete="name" className="campo" />
        </label>
      )}
      <label className="etiqueta">Correo electrónico
        <input name="correo" type="email" required autoComplete="email" className="campo" />
      </label>
      {crear && (
        <label className="etiqueta">Teléfono (WhatsApp) <span className="font-normal text-tenue">(opcional)</span>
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
            <span className="block font-semibold">Recibir recordatorios</span>
            <span className="block text-sm text-tenue">Te avisamos 7 días antes. Podés apagarlos en Mi cuenta.</span>
          </span>
          <input name="avisos" type="checkbox" role="switch" defaultChecked className="interruptor" />
        </label>
      )}
      {estado?.error && <Aviso tipo="error">{estado.error}</Aviso>}
      {estado?.mensaje && <Aviso tipo="exito">{estado.mensaje}</Aviso>}
      <button className="boton w-full" disabled={enviando}>{enviando ? "Un momento…" : crear ? "Crear cuenta" : "Ingresar"}</button>
      <p className="text-center text-sm">
        {crear ? <Link href="/login" className="enlace">Ya tengo cuenta</Link> : <>¿Todavía no tenés cuenta? <Link href="/login?modo=crear" className="enlace">Crear cuenta</Link></>}
      </p>
    </form>
  );
}
