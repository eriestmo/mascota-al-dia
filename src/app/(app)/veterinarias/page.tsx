import type { Metadata } from "next";
import Link from "next/link";
import { EstadoHorario, Icono } from "@/components/ui";
import { sesion } from "@/lib/supabase";
import { abiertaAhora, colones } from "@/lib/vacunas";
import { Mapa } from "@/components/mapa";

export const metadata: Metadata = { title: "Veterinarias" };

type Servicio = { nombre: string; desde: number };

export default async function Veterinarias({ searchParams }: { searchParams: Promise<{ q?: string; e?: string; a?: string }> }) {
  const { supabase } = await sesion();
  const { q = "", e, a } = await searchParams;
  const { data, error } = await supabase.from("clinicas").select("*").order("nombre");
  const busca = q.trim().toLowerCase();
  const clinicas = (data ?? []).map((c) => ({ ...c, abierta: abiertaAhora(c.horario) })).filter((c) => {
    const servicios = c.servicios as Servicio[];
    const texto = [c.nombre, c.zona, c.direccion, ...servicios.map((s) => s.nombre)].join(" ").toLowerCase();
    return (!e || c.atiende_24h) && (!a || c.abierta) && (!busca || texto.includes(busca));
  });

  // Chip de filtro rápido: un enlace que prende o apaga su parámetro y conserva los demás.
  const filtro = (texto: string, clave: "a" | "e", activo: boolean) => {
    const p = new URLSearchParams({ ...(q && { q }), ...(e && { e }), ...(a && { a }) });
    if (activo) p.delete(clave); else p.set(clave, "1");
    return (
      <Link href={`/veterinarias?${p}`} aria-current={activo ? "true" : undefined}
        className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-4 font-semibold ${activo ? "border-primario bg-info-suave text-primario" : "border-borde bg-white"}`}>
        {activo && <Icono n="check" className="size-4" />} {texto}
      </Link>
    );
  };

  return (
    <>
      <h1 className="text-2xl font-bold">Veterinarias</h1>
      <form className="flex gap-2" role="search">
        <label className="relative flex-1">
          <span className="sr-only">Buscar por nombre, servicio o zona</span>
          <Icono n="buscar" className="pointer-events-none absolute top-3.5 left-3 size-5 text-tenue" />
          <input name="q" defaultValue={q} placeholder="Buscar por nombre, servicio o zona" className="campo mt-0 pl-10" />
        </label>
        {e && <input type="hidden" name="e" value="1" />}
        {a && <input type="hidden" name="a" value="1" />}
        <button className="boton">Buscar</button>
      </form>
      <div className="md:grid md:grid-cols-[16rem_1fr] md:items-start md:gap-6 xl:grid-cols-[16rem_1fr_22rem]">
        <aside className="space-y-3 md:rounded-2xl md:border md:border-borde md:bg-white md:p-4" aria-label="Filtros">
          <h2 className="hidden font-semibold md:block">Filtros</h2>
          <div className="flex flex-wrap gap-2 md:flex-col md:items-start">
            {filtro("Abierta ahora", "a", !!a)}
            {filtro("Emergencias 24/7", "e", !!e)}
          </div>
          {(q || e || a) && <Link href="/veterinarias" className="enlace flex min-h-11 items-center text-sm">Limpiar filtros</Link>}
        </aside>

        <div className="mt-4 space-y-3 md:mt-0">
          {error && <p role="alert" className="tarjeta text-error">No se pudo cargar el directorio. Recargá la página.</p>}
          <p className="text-sm text-tenue" role="status">{clinicas.length === 1 ? "1 resultado" : `${clinicas.length} resultados`}</p>
      <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-1">
        {clinicas.map((c) => {
          const consulta = (c.servicios as Servicio[]).find((s) => s.nombre.toLowerCase().startsWith("consulta"));
          return (
            <li key={c.id} className="tarjeta flex flex-col gap-2">
              <h2 className="text-lg font-semibold">{c.nombre}</h2>
              <p className="flex items-center gap-1.5 text-sm text-tenue"><Icono n="mapa" className="size-4" />{c.zona}</p>
              <p className="flex items-start gap-1.5 text-sm text-tenue"><Icono n="reloj" className="mt-0.5 size-4" />{c.horario}</p>
              <p className="flex flex-wrap items-center gap-2">
                <EstadoHorario abierta={c.abierta} />
                {c.atiende_24h && <span className="rounded-md bg-error-suave px-2 py-0.5 text-xs font-semibold text-error">Emergencias 24/7</span>}
                {consulta && <span className="text-sm font-semibold">Consulta general desde {colones(consulta.desde)}*</span>}
              </p>
              <div className="mt-auto grid grid-cols-2 gap-2 pt-2">
                {c.telefono ? <a href={`tel:${c.telefono}`} className="boton-2"><Icono n="telefono" className="size-4" /> Llamar<span className="sr-only"> a {c.nombre}</span></a> : <span />}
                <Link href={`/veterinarias/${c.slug}`} className="boton">Ver ficha<span className="sr-only"> de {c.nombre}</span></Link>
              </div>
            </li>
          );
        })}
      </ul>
      {clinicas.length === 0 && !error && <p className="tarjeta text-tenue">Ninguna veterinaria coincide. Probá con otra palabra o quitá el filtro.</p>}
      <p className="text-xs text-tenue">*Precios de referencia informados por cada clínica; pueden variar.</p>
        </div>
        {clinicas[0] && (
          <Mapa
            consulta={`${clinicas[0].nombre}, ${clinicas[0].direccion ?? clinicas[0].zona ?? ""}, Costa Rica`}
            titulo={`Mapa de ${clinicas[0].nombre}`}
            className="hidden xl:block xl:h-[32rem]"
          />
        )}
      </div>
    </>
  );
}
