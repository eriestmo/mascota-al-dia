import Link from "next/link";
import { notFound } from "next/navigation";
import { Aviso, Icono } from "@/components/ui";
import { sesion } from "@/lib/supabase";
import { colones, fechaCorta, hoyCR } from "@/lib/vacunas";
import { Mapa } from "@/components/mapa";

export default async function Ficha({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ cita?: string }> }) {
  const { supabase, perfil } = await sesion();
  const [{ slug }, p] = await Promise.all([params, searchParams]);
  const { data: c } = await supabase.from("clinicas").select("*").eq("slug", slug).maybeSingle();
  if (!c) notFound();
  const { data: citas } = perfil.rol === "clinica" ? { data: [] } : await supabase.from("citas")
    .select("id, motivo, fecha, hora, estado, mascotas(nombre)").eq("clinica_id", c.id).gte("fecha", hoyCR()).order("fecha").order("hora");
  const servicios = c.servicios as { nombre: string; desde: number }[];

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <Link href="/veterinarias" className="enlace">← Veterinarias</Link>
      {p.cita && <Aviso tipo="exito">Solicitud enviada. {c.nombre} te confirma la hora por WhatsApp.</Aviso>}
      <header className="tarjeta space-y-2">
        <h1 className="text-2xl font-bold">{c.nombre}</h1>
        <p className="flex items-center gap-1.5 text-tenue"><Icono n="mapa" className="size-4" />{c.direccion}</p>
        {c.atiende_24h && <p><span className="rounded-md bg-error-suave px-2 py-0.5 text-xs font-semibold text-error">Emergencias 24/7</span></p>}
        <div className="grid grid-cols-2 gap-2 pt-2 sm:grid-cols-3">
          {c.telefono && <a href={`tel:${c.telefono}`} className="boton-2"><Icono n="telefono" className="size-4" /> Llamar</a>}
          {c.whatsapp && <a href={`https://wa.me/${c.whatsapp}`} className="boton-2">WhatsApp</a>}
          <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${c.nombre} ${c.direccion ?? ""}`)}`} className="boton-2"><Icono n="mapa" className="size-4" /> Cómo llegar</a>
        </div>
        {perfil.rol !== "clinica" && <Link href={`/veterinarias/${c.slug}/cita`} className="boton w-full">Solicitar cita</Link>}
      </header>

      {!!citas?.length && (
        <section aria-labelledby="t-citas" className="tarjeta">
          <h2 id="t-citas" className="font-semibold">Tus solicitudes de cita</h2>
          <ul className="mt-1 divide-y divide-borde">
            {citas.map((x) => (
              <li key={x.id} className="flex items-center justify-between gap-3 py-2.5">
                <span><span className="block font-semibold">{x.mascotas?.nombre} · {x.motivo}</span>
                  <span className="block text-sm text-tenue">{fechaCorta(x.fecha)} a las {x.hora.slice(0, 5)}</span></span>
                <span className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${x.estado === "confirmada" ? "bg-exito-suave text-exito" : x.estado === "cancelada" ? "bg-error-suave text-error" : "bg-aviso-suave text-aviso"}`}>
                  <Icono n={x.estado === "confirmada" ? "check" : x.estado === "cancelada" ? "cerrar" : "reloj"} className="size-3.5" />
                  {x.estado === "confirmada" ? "Confirmada" : x.estado === "cancelada" ? "Cancelada" : "Por confirmar"}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="t-mapa" className="tarjeta space-y-2">
        <h2 id="t-mapa" className="font-semibold">Ubicación</h2>
        <Mapa
          consulta={`${c.nombre}, ${c.direccion ?? c.zona ?? ""}, Costa Rica`}
          titulo={`Mapa de ${c.nombre}`}
        />
      </section>

      <section className="tarjeta" aria-labelledby="t-horario">
        <h2 id="t-horario" className="font-semibold">Horario de atención</h2>
        <p className="mt-1 text-tenue">{c.horario}</p>
      </section>

      {servicios.length > 0 && (
        <section className="tarjeta" aria-labelledby="t-servicios">
          <h2 id="t-servicios" className="font-semibold">Servicios y precios de referencia</h2>
          <dl className="mt-1 divide-y divide-borde">
            {servicios.map((s) => (
              <div key={s.nombre} className="flex justify-between gap-4 py-2.5"><dt>{s.nombre}</dt><dd className="font-semibold">desde {colones(s.desde)}</dd></div>
            ))}
          </dl>
          <p className="mt-2 text-xs text-tenue">Precios de referencia informados por la clínica; pueden variar.</p>
        </section>
      )}

      {c.telefono_emergencia && (
        <section className="tarjeta" aria-labelledby="t-contacto">
          <h2 id="t-contacto" className="font-semibold">Contacto</h2>
          <dl className="mt-1 divide-y divide-borde">
            {c.telefono && <div className="flex justify-between gap-4 py-2.5"><dt className="text-tenue">Teléfono</dt><dd><a className="enlace" href={`tel:${c.telefono}`}>{c.telefono}</a></dd></div>}
            <div className="flex justify-between gap-4 py-2.5"><dt className="text-tenue">Emergencias</dt><dd><a className="enlace" href={`tel:${c.telefono_emergencia}`}>{c.telefono_emergencia}</a></dd></div>
          </dl>
        </section>
      )}
    </div>
  );
}
