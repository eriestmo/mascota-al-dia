import type { Metadata } from "next";
import Link from "next/link";
import { Eliminar } from "@/components/eliminar";
import { Aviso, Icono, Insignia, SelectorMascota, Vacio } from "@/components/ui";
import { sesion } from "@/lib/supabase";
import { edad, fechaCorta, type EstadoVacuna } from "@/lib/vacunas";

export const metadata: Metadata = { title: "Mis mascotas" };

export default async function Mascotas({ searchParams }: { searchParams: Promise<{ m?: string }> }) {
  const { supabase } = await sesion();
  const { m: elegida } = await searchParams;
  const { data: mascotas, error } = await supabase.from("mascotas").select("*, clinicas(nombre, slug)").order("created_at");
  if (error) return <Aviso tipo="error">No se pudieron cargar tus mascotas. Recargá la página.</Aviso>;
  if (!mascotas?.length)
    return (
      <>
        <h1 className="text-2xl font-bold">Mis mascotas</h1>
        <Vacio icono="huella" titulo="Todavía no hay mascotas">
          <p className="max-w-sm text-tenue">Agregá a tu perro o gato para empezar su carné de vacunas.</p>
          <Link href="/mascotas/nueva" className="boton">Agregar mascota</Link>
        </Vacio>
      </>
    );

  const m = mascotas.find((x) => x.id === elegida) ?? mascotas[0];
  const { data: vacunas, error: errorVacunas } = await supabase.from("vacunas_estado").select("estado").eq("mascota_id", m.id).neq("estado", "historica");
  const cuenta = (e: EstadoVacuna) => vacunas?.filter((v) => v.estado === e).length ?? 0;
  const total = vacunas?.length ?? 0;
  const datos: [string, string | null][] = [
    ["Fecha de nacimiento", m.nacimiento && `${fechaCorta(m.nacimiento)} (${edad(m.nacimiento)})`],
    ["Peso", m.peso_kg ? `${m.peso_kg} kg` : null],
    ["Microchip", m.microchip],
    ["Veterinaria de confianza", m.clinicas?.nombre ?? null],
  ];

  return (
    <>
      <h1 className="text-2xl font-bold">Mis mascotas</h1>
      <SelectorMascota mascotas={mascotas} activa={m.id} base="/mascotas" />

      <div className="grid gap-4 md:grid-cols-2">
        <section className="tarjeta" aria-label={`Datos de ${m.nombre}`}>
          <div className="flex items-start gap-4">
            <span className="grid size-16 shrink-0 place-items-center rounded-full bg-info-suave text-primario"><Icono n="huella" className="size-8" /></span>
            <div className="min-w-0 flex-1">
              <h2 className="text-2xl font-bold">{m.nombre}</h2>
              <p className="text-tenue first-letter:uppercase">{[m.especie, m.raza, m.sexo].filter(Boolean).join(" · ")}</p>
              <p className="mt-1 flex flex-wrap gap-1.5 text-xs font-semibold">
                {m.castrado && <span className="rounded-md bg-info-suave px-2 py-0.5 text-primario-oscuro">Castrado</span>}
                {m.microchip && <span className="rounded-md bg-exito-suave px-2 py-0.5 text-exito">Microchip</span>}
              </p>
            </div>
            <Link href={`/mascotas/nueva?id=${m.id}`} className="enlace -m-2 inline-flex min-h-11 items-center p-2 text-sm">Editar <span className="sr-only">a {m.nombre}</span></Link>
          </div>
          <dl className="mt-3 divide-y divide-borde">
            {datos.filter(([, v]) => v).map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 py-2.5"><dt className="text-tenue">{k}</dt><dd className="text-right font-semibold">{v}</dd></div>
            ))}
          </dl>
        </section>

        <div className="space-y-4">
          <section className="tarjeta" aria-labelledby="t-estado">
            <div className="flex items-baseline justify-between">
              <h2 id="t-estado" className="font-semibold">Estado de vacunación</h2>
              {total > 0 && <span className="text-sm text-tenue">{cuenta("al_dia")} de {total} al día</span>}
            </div>
            {errorVacunas ? (
              <p className="mt-2 text-error">No se pudo cargar el estado de vacunación.</p>
            ) : total === 0 ? (
              <p className="mt-2 text-tenue">Aún no hay vacunas registradas.</p>
            ) : (
              <>
                <progress value={cuenta("al_dia")} max={total} className="mt-2 h-2 w-full accent-exito" aria-label="Vacunas al día" />
                <p className="mt-2 flex flex-wrap gap-2">
                  {(["al_dia", "proxima", "atrasada"] as const).filter((e) => cuenta(e) > 0).map((e) => (
                    <Insignia key={e} estado={e} texto={`${cuenta(e)} ${e === "al_dia" ? "al día" : e === "proxima" ? (cuenta(e) === 1 ? "próxima" : "próximas") : cuenta(e) === 1 ? "atrasada" : "atrasadas"}`} />
                  ))}
                </p>
              </>
            )}
            <Link href={`/vacunas?m=${m.id}`} className="boton-2 mt-3 w-full">Ver vacunas de {m.nombre}</Link>
          </section>

          <section className="tarjeta" aria-labelledby="t-compartir">
            <h2 id="t-compartir" className="flex items-center gap-2 font-semibold"><Icono n="escudo" className="text-primario" /> Compartir historial con el veterinario</h2>
            <Link href={`/mascotas/${m.id}/historial`} className="boton-2 mt-3 w-full"><Icono n="escudo" className="size-4" /> Carné en PDF para el veterinario</Link>
            <p className="mt-3 text-sm text-tenue">O dictale este código a la clínica. Con él puede ver el historial de {m.nombre} y registrar las vacunas que le aplique.</p>
            <p className="mt-3 rounded-xl bg-fondo py-3 text-center font-mono text-3xl font-bold tracking-[0.3em]">
              <span className="sr-only">Código: {m.codigo.split("").join(" ")}</span>
              <span aria-hidden="true">{m.codigo}</span>
            </p>
          </section>
        </div>
      </div>

      <Eliminar key={m.id} que="mascota" id={m.id} resumen={`Eliminar a ${m.nombre}`} confirmacion={`Sí, eliminar a ${m.nombre}`}
        detalle={`Se borran ${m.nombre} y todo su historial de vacunas. No se puede deshacer.`} />
    </>
  );
}
