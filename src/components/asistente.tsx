"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useReducer, useRef } from "react";
import { guardarVacuna } from "@/app/acciones";
import { inicial, reducir } from "@/lib/registro";
import { fechaCorta, vacunasPara, type Especie } from "@/lib/vacunas";
import { Aviso, Icono } from "./ui";

type Mascota = { id: string; nombre: string; especie: string };

/** Registrar vacuna en dos pasos (M4 formulario → M5 confirmación). Los pasos viven en lib/registro.ts. */
export function Asistente({ mascotas, mascotaInicial, hoy, cancelar, codigo }: { mascotas: Mascota[]; mascotaInicial: string; hoy: string; cancelar: string; codigo?: string }) {
  const [s, enviar] = useReducer(reducir, inicial(mascotaInicial, hoy));
  const id = useId();
  const titulo = useRef<HTMLHeadingElement>(null);
  const aviso = useRef<HTMLDivElement>(null);
  const d = s.datos;
  const mascota = mascotas.find((m) => m.id === d.mascotaId);
  const errores = s.paso === "formulario" ? s.errores : {};

  // Al cambiar de paso, el foco va al título para que el lector de pantalla lo anuncie.
  const paso = s.paso === "formulario" ? 1 : 2;
  useEffect(() => { titulo.current?.focus(); }, [paso]);
  // El botón se deshabilita al guardar y el foco se pierde: si falla, se lleva al mensaje.
  useEffect(() => { if (s.paso === "error") aviso.current?.focus(); }, [s.paso]);

  const router = useRouter();
  // Se llama desde el clic (no desde un efecto) para que nunca haya dos envíos; el ref cubre el doble clic previo al re-render.
  const enviando = useRef(false);
  async function guardar() {
    if (enviando.current || (s.paso !== "confirmacion" && s.paso !== "error")) return;
    enviando.current = true;
    enviar({ tipo: "guardar" });
    try {
      const r = await guardarVacuna(s.datos, codigo);
      if ("destino" in r) return router.push(r.destino); // queda en "guardando" hasta que cambie la página
      enviar({ tipo: "fallo", mensaje: r.error });
    } catch {
      enviar({ tipo: "fallo", mensaje: "No se pudo guardar. Revisá tu conexión e intentá de nuevo." });
    }
    enviando.current = false;
  }

  const campo = (c: "mascotaId" | "nombre" | "aplicada" | "proxima" | "lote") => ({
    id: `${id}-${c}`,
    value: d[c],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => enviar({ tipo: "cambiar", campo: c, valor: e.target.value }),
    className: "campo",
    ...(c !== "lote" && errores[c] ? { "aria-invalid": true, "aria-describedby": `${id}-${c}-error` } : {}),
  });
  const error = (c: "mascotaId" | "nombre" | "aplicada" | "proxima") =>
    errores[c] && <p id={`${id}-${c}-error`} className="mt-1 flex items-center gap-1 text-sm font-medium text-error"><Icono n="alerta" className="size-4" />{errores[c]}</p>;

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <div className="flex items-center gap-3">
        {s.paso === "guardando"
          ? <span className="size-11" aria-hidden="true" />
          : <Link href={cancelar} aria-label="Cancelar y salir" className="grid size-11 place-items-center rounded-full hover:bg-white"><Icono n="cerrar" /></Link>}
        <h1 ref={titulo} tabIndex={-1} className="flex-1 text-xl font-semibold outline-none">{paso === 1 ? "Registrar vacuna" : "Revisá los datos antes de guardar"}</h1>
        <span className="text-sm font-semibold text-tenue">Paso {paso} de 2</span>
      </div>
      <div className="flex gap-1.5" aria-hidden="true">
        <span className="h-1.5 flex-1 rounded-full bg-primario" />
        <span className={`h-1.5 flex-1 rounded-full ${paso === 2 ? "bg-primario" : "bg-borde"}`} />
      </div>

      {s.paso === "formulario" ? (
        <form noValidate className="tarjeta space-y-4" onSubmit={(e) => { e.preventDefault(); enviar({ tipo: "continuar", hoy }); }}>
          <div>
            <label htmlFor={`${id}-mascotaId`} className="etiqueta">Mascota</label>
            <select {...campo("mascotaId")}>
              {!d.mascotaId && <option value="">Elegí…</option>}
              {mascotas.map((m) => <option key={m.id} value={m.id}>{m.nombre}</option>)}
            </select>
            {error("mascotaId")}
          </div>
          <div>
            <label htmlFor={`${id}-nombre`} className="etiqueta">Vacuna</label>
            <input {...campo("nombre")} maxLength={80} list={`${id}-catalogo`} autoComplete="off" placeholder="Elegí de la lista o escribila" />
            <datalist id={`${id}-catalogo`}>
              {vacunasPara((mascota?.especie ?? "otro") as Especie).map((v) => <option key={v.nombre} value={v.nombre} />)}
            </datalist>
            <p className="mt-1 text-sm text-tenue">Sugerencias para {mascota?.especie === "gato" ? "gatos" : mascota?.especie === "perro" ? "perros" : "tu mascota"}: {vacunasPara((mascota?.especie ?? "otro") as Especie).slice(0, 3).map((v) => v.nombre.split(" (")[0]).join(", ")}.</p>
            {error("nombre")}
          </div>
          <div>
            <label htmlFor={`${id}-aplicada`} className="etiqueta">Fecha de aplicación</label>
            <input {...campo("aplicada")} type="date" max={hoy} />
            {error("aplicada")}
          </div>
          <div>
            <label htmlFor={`${id}-proxima`} className="etiqueta">Próxima dosis <span className="font-normal text-tenue">(opcional)</span></label>
            <input {...campo("proxima")} type="date" min={d.aplicada} />
            {error("proxima")}
            {d.proxima && !d.proximaManual && <p className="mt-1 flex items-start gap-1.5 text-sm text-tenue"><Icono n="reloj" className="mt-0.5 size-4 shrink-0" />Calculada automáticamente según el intervalo habitual. Cambiala si tu veterinario indicó otra fecha.</p>}
          </div>
          <div>
            <label htmlFor={`${id}-lote`} className="etiqueta">Número de lote <span className="font-normal text-tenue">(opcional)</span></label>
            <input {...campo("lote")} maxLength={40} placeholder="Ej. RB-2291" />
          </div>
          <button className="boton w-full">Continuar</button>
          <Link href={cancelar} className="flex min-h-11 items-center justify-center font-semibold text-primario">Cancelar</Link>
        </form>
      ) : (
        <section className="tarjeta space-y-4" aria-busy={s.paso === "guardando"}>
          <dl className="divide-y divide-borde">
            {[["Mascota", mascota?.nombre], ["Vacuna", d.nombre], ["Aplicada", fechaCorta(d.aplicada)], ["Próxima dosis", d.proxima ? fechaCorta(d.proxima) : "Sin próxima dosis"], ...(d.lote ? [["Lote", d.lote]] : [])].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 py-2.5"><dt className="text-tenue">{k}</dt><dd className="text-right font-semibold">{v}</dd></div>
            ))}
          </dl>
          <p className="flex items-start gap-2 rounded-xl bg-info-suave p-3 text-sm">
            <Icono n="escudo" className="mt-0.5 size-5 shrink-0 text-primario" />
            <span><span className="block font-semibold text-primario">Podés cambiarlo después</span>El registro se puede editar o eliminar desde el historial de {mascota?.nombre}.</span>
          </p>
          {s.paso === "error" && <div ref={aviso} tabIndex={-1} className="outline-none"><Aviso tipo="error">{s.mensaje}</Aviso></div>}
          <button className="boton w-full" disabled={s.paso === "guardando"} onClick={guardar}>
            {s.paso === "guardando" ? "Guardando…" : s.paso === "error" ? "Reintentar" : <><Icono n="check" />Guardar vacuna</>}
          </button>
          <button className="boton-2 w-full" disabled={s.paso === "guardando"} onClick={() => enviar({ tipo: "editar" })}>Volver y editar</button>
        </section>
      )}
    </div>
  );
}
