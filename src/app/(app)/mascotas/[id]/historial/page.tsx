import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BotonImprimir } from "@/components/boton-imprimir";
import { ESTADOS } from "@/components/ui";
import { sesion } from "@/lib/supabase";
import { edad, fechaCorta, type EstadoVacuna } from "@/lib/vacunas";

export const metadata: Metadata = { title: "Carné de vacunas" };

/** Carné imprimible: el navegador lo guarda como PDF para mandarlo al veterinario. */
export default async function Historial({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, perfil } = await sesion();
  const [{ data: m }, { data: vacunas, error }] = await Promise.all([
    supabase.from("mascotas").select("*, clinicas(nombre, telefono)").eq("id", id).maybeSingle(),
    supabase.from("vacunas_estado").select("id, nombre, aplicada, proxima_dosis, estado, clinica, lote")
      .eq("mascota_id", id).order("aplicada", { ascending: false }),
  ]);
  if (!m) notFound();
  const emision = new Intl.DateTimeFormat("es-CR", { dateStyle: "long", timeZone: "America/Costa_Rica" }).format(new Date());
  const datos: [string, string | null][] = [
    ["Especie", [m.especie, m.raza, m.sexo].filter(Boolean).join(" · ")],
    ["Nacimiento", m.nacimiento && `${fechaCorta(m.nacimiento)} (${edad(m.nacimiento)})`],
    ["Peso", m.peso_kg ? `${m.peso_kg} kg` : null],
    ["Castrado", m.castrado ? "Sí" : "No"],
    ["Microchip", m.microchip],
    ["Veterinaria de confianza", m.clinicas ? `${m.clinicas.nombre}${m.clinicas.telefono ? ` · ${m.clinicas.telefono}` : ""}` : null],
    ["Dueño", perfil.nombre || null],
  ];

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="space-y-2 print:hidden">
        <Link href={`/mascotas?m=${id}`} className="enlace inline-flex min-h-11 items-center">← Volver</Link>
        <BotonImprimir />
      </div>

      <article className="tarjeta space-y-5 print:border-0 print:p-0">
        <header className="flex items-start justify-between gap-4 border-b border-borde pb-3">
          <div>
            <p className="text-sm font-semibold text-primario">Mascota al Día · Carné de vacunas</p>
            <h1 className="text-3xl font-bold">{m.nombre}</h1>
          </div>
          <p className="text-right text-sm text-tenue">Emitido el<br />{emision}</p>
        </header>

        <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
          {datos.filter(([, v]) => v).map(([k, v]) => (
            <div key={k} className="flex justify-between gap-3 border-b border-borde py-1.5">
              <dt className="text-tenue">{k}</dt><dd className="text-right font-semibold first-letter:uppercase">{v}</dd>
            </div>
          ))}
        </dl>

        <section aria-labelledby="t-vacunas">
          <h2 id="t-vacunas" className="mb-2 text-lg font-semibold">Vacunas y tratamientos</h2>
          {error ? (
            <p className="text-error">No se pudo cargar el historial. Recargá la página antes de imprimir.</p>
          ) : !vacunas?.length ? (
            <p className="text-tenue">Sin vacunas registradas.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b-2 border-carbon">
                  <tr>{["Vacuna", "Aplicada", "Próxima dosis", "Estado", "Registró", "Lote"].map((c) => <th key={c} scope="col" className="py-2 pr-3 font-semibold">{c}</th>)}</tr>
                </thead>
                <tbody className="divide-y divide-borde">
                  {vacunas.map((v) => (
                    <tr key={v.id} className="break-inside-avoid">
                      <td className="py-2 pr-3 font-semibold">{v.nombre}</td>
                      <td className="py-2 pr-3 tabular-nums">{fechaCorta(v.aplicada)}</td>
                      <td className="py-2 pr-3 tabular-nums">{fechaCorta(v.proxima_dosis)}</td>
                      <td className="py-2 pr-3">{ESTADOS[(v.estado ?? "historica") as EstadoVacuna].texto}</td>
                      <td className="py-2 pr-3">{v.clinica ?? "Dueño"}</td>
                      <td className="py-2">{v.lote ?? "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <footer className="border-t border-borde pt-3 text-xs text-tenue">
          Los registros con nombre de clínica los ingresó la clínica veterinaria; los marcados &quot;Dueño&quot; los ingresó el dueño de la mascota.
        </footer>
      </article>
    </div>
  );
}
