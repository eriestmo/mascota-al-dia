import type { Metadata } from "next";
import Link from "next/link";
import { Eliminar } from "@/components/eliminar";
import { TablaVacunas } from "@/components/tabla-vacunas";
import { Aviso, Icono, SelectorMascota, TarjetaVacuna, Vacio } from "@/components/ui";
import { sesion } from "@/lib/supabase";
import { fechaCorta } from "@/lib/vacunas";

export const metadata: Metadata = { title: "Vacunas" };

const FILTROS = { todas: "Todas", pendientes: "Pendientes", aplicadas: "Aplicadas" } as const;
type Filtro = keyof typeof FILTROS;

export default async function Vacunas({ searchParams }: { searchParams: Promise<{ m?: string; f?: string; ok?: string }> }) {
  const { supabase, perfil } = await sesion();
  const p = await searchParams;
  const { data: mascotas, error: errorMascotas } = await supabase.from("mascotas").select("id, nombre, clinicas(nombre, telefono, whatsapp)").order("created_at");
  if (errorMascotas) return <Aviso tipo="error">No se pudieron cargar tus mascotas. Recargá la página.</Aviso>;
  if (!mascotas?.length)
    return (
      <>
        <h1 className="text-2xl font-bold">Vacunas</h1>
        <Vacio icono="vacuna" titulo="Primero agregá una mascota">
          <p className="max-w-sm text-tenue">El carné de vacunas se lleva por mascota.</p>
          <Link href="/mascotas/nueva" className="boton">Agregar mascota</Link>
        </Vacio>
      </>
    );

  const m = mascotas.find((x) => x.id === p.m) ?? mascotas[0];
  const filtro: Filtro = p.f && p.f in FILTROS ? (p.f as Filtro) : "todas";
  // Ordenadas por próxima dosis: lo atrasado primero; las históricas al final.
  const { data, error } = await supabase.from("vacunas_estado").select("*").eq("mascota_id", m.id)
    .order("proxima_dosis", { nullsFirst: false }).order("aplicada", { ascending: false });
  const todas = (data ?? []).sort((a, b) => Number(a.estado === "historica") - Number(b.estado === "historica"));
  const pendiente = (e: string | null) => e === "atrasada" || e === "proxima";
  const vistas = todas.filter((v) => filtro === "todas" || (filtro === "pendientes" ? pendiente(v.estado) : !pendiente(v.estado)));
  const atrasada = todas.find((v) => v.estado === "atrasada");
  const c = m.clinicas;
  const cita = c?.whatsapp
    ? `https://wa.me/${c.whatsapp}?text=${encodeURIComponent(`Hola, quiero solicitar una cita para ${m.nombre}${atrasada ? ` (${atrasada.nombre})` : ""}.`)}`
    : c?.telefono ? `tel:${c.telefono}` : "/veterinarias";

  return (
    <>
      <h1 className="text-2xl font-bold">Vacunas</h1>
      <div className="space-y-6 md:grid md:grid-cols-[16rem_1fr] md:items-start md:gap-6 md:space-y-0">
      <SelectorMascota mascotas={mascotas} activa={m.id} base="/vacunas" vertical />
      <div className="space-y-6">
      {p.ok && <Aviso tipo="exito">Vacuna guardada en el carné de {m.nombre}.</Aviso>}

      {atrasada && (
        <section aria-labelledby="t-atrasada" className="flex gap-3 rounded-2xl bg-error-suave p-4">
          <Icono n="alerta" className="mt-0.5 size-6 text-error" />
          <div>
            <h2 id="t-atrasada" className="font-bold text-error">{atrasada.nombre} atrasada</h2>
            <p className="text-sm">La dosis de {m.nombre} venció el {fechaCorta(atrasada.proxima_dosis)}. Agendá una cita para ponerla al día.</p>
            <a href={cita} className="enlace mt-1 inline-block">Solicitar cita{c ? ` en ${c.nombre}` : ""}</a>
          </div>
        </section>
      )}

      {error ? (
        <Aviso tipo="error">No se pudo cargar el historial de {m.nombre}. Recargá la página antes de registrar algo, para no duplicar dosis.</Aviso>
      ) : todas.length === 0 ? (
        <Vacio icono="vacuna" titulo={`${m.nombre} aún no tiene vacunas registradas`}>
          <p className="max-w-sm text-tenue">Copiá las de su carné físico, o pedile a tu clínica que las registre con el código de {m.nombre}.</p>
          <Link href={`/vacunas/nueva?m=${m.id}`} className="boton"><Icono n="mas" /> Registrar vacuna</Link>
        </Vacio>
      ) : (
        <>
          <nav aria-label="Filtrar vacunas" className="flex rounded-xl bg-white p-1 ring-1 ring-borde md:max-w-md">
            {(Object.keys(FILTROS) as Filtro[]).map((f) => (
              <Link key={f} href={`/vacunas?m=${m.id}&f=${f}`} aria-current={f === filtro ? "true" : undefined}
                className={`flex min-h-11 flex-1 items-center justify-center rounded-lg text-sm font-semibold ${f === filtro ? "bg-carbon text-white" : "text-tenue"}`}>
                {FILTROS[f]} ({f === "todas" ? todas.length : todas.filter((v) => (f === "pendientes") === pendiente(v.estado)).length})
              </Link>
            ))}
          </nav>
          {vistas.length === 0 && <p className="tarjeta text-tenue">No hay vacunas en este filtro.</p>}
          <TablaVacunas vacunas={vistas} accion={(v) => !v.clinica_id && <Eliminar que="vacuna" id={v.id!} resumen="Eliminar" confirmacion="Sí, eliminar" />} />
          <div className="grid gap-3 md:hidden">
            {vistas.map((v) => (
              <TarjetaVacuna key={v.id} v={v} accion={!v.clinica_id && (
                <Eliminar que="vacuna" id={v.id!} resumen="Eliminar" confirmacion="Sí, eliminar este registro" />
              )} />
            ))}
          </div>
          <section aria-label="Recordatorios" className="tarjeta flex items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-fondo text-tenue"><Icono n="reloj" /></span>
            <p className="min-w-0 flex-1">
              <span className="block font-semibold">{perfil.avisos_correo ? "Avisos activados" : "Avisos desactivados"}</span>
              <span className="block text-sm text-tenue">{perfil.avisos_correo ? "7 días y 1 día antes · por correo" : "No te enviamos recordatorios por correo"}</span>
            </p>
            <Link href="/cuenta" className="enlace flex min-h-11 items-center">{perfil.avisos_correo ? "Editar" : "Activar"}</Link>
          </section>
          <Link href={`/vacunas/nueva?m=${m.id}`} className="boton w-full md:w-auto"><Icono n="mas" /> Registrar vacuna</Link>
        </>
      )}
      </div>
      </div>
    </>
  );
}
