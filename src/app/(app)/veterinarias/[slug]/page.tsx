import Link from "next/link";
import { notFound } from "next/navigation";
import { EstadoHorario, Icono } from "@/components/ui";
import { sesion } from "@/lib/supabase";
import { abiertaAhora, colones } from "@/lib/vacunas";
import { Mapa } from "@/components/mapa";

export default async function Ficha({ params }: { params: Promise<{ slug: string }> }) {
  const { supabase } = await sesion();
  const { data: c } = await supabase.from("clinicas").select("*").eq("slug", (await params).slug).maybeSingle();
  if (!c) notFound();
  const servicios = c.servicios as { nombre: string; desde: number }[];

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <Link href="/veterinarias" className="enlace">← Veterinarias</Link>
      <header className="tarjeta space-y-2">
        <h1 className="text-2xl font-bold">{c.nombre}</h1>
        <p className="flex items-center gap-1.5 text-tenue"><Icono n="mapa" className="size-4" />{c.direccion}</p>
        <p className="flex flex-wrap gap-2">
          <EstadoHorario abierta={abiertaAhora(c.horario)} />
          {c.atiende_24h && <span className="rounded-md bg-error-suave px-2 py-0.5 text-xs font-semibold text-error">Emergencias 24/7</span>}
        </p>
        <div className="grid grid-cols-2 gap-2 pt-2 sm:grid-cols-3">
          {c.telefono && <a href={`tel:${c.telefono}`} className="boton-2"><Icono n="telefono" className="size-4" /> Llamar</a>}
          {c.whatsapp && <a href={`https://wa.me/${c.whatsapp}`} className="boton-2">WhatsApp</a>}
          <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${c.nombre} ${c.direccion ?? ""}`)}`} className="boton-2"><Icono n="mapa" className="size-4" /> Cómo llegar</a>
        </div>
        <Link href={`/veterinarias/${c.slug}/cita`} className="boton w-full">Solicitar cita</Link>
      </header>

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
