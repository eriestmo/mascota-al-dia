import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Calendario } from "@/components/calendario";
import { CitasSolicitadas } from "@/components/citas-solicitadas";
import { Avatar, Icono, Insignia, Vacio, type NombreIcono } from "@/components/ui";
import { sesion } from "@/lib/supabase";
import { edad, hoyCR, plazo, sumarMeses, type EstadoVacuna } from "@/lib/vacunas";

const ACCESOS: { href: string; texto: string; icono: NombreIcono }[] = [
  { href: "/vacunas/nueva", texto: "Registrar vacuna", icono: "vacuna" },
  { href: "/veterinarias", texto: "Buscar veterinaria", icono: "buscar" },
  { href: "/veterinarias", texto: "Solicitar cita", icono: "reloj" },
  { href: "/mascotas", texto: "Compartir historial", icono: "escudo" },
];

export default async function Inicio() {
  const { supabase, perfil } = await sesion();
  if (perfil.rol === "clinica") redirect("/clinica");

  const hoy = hoyCR();
  const mes = hoy.slice(0, 7);
  const [{ data: mascotas }, { data: pendientes }, { data: clinicas }, { data: delMes }] = await Promise.all([
    supabase.from("mascotas").select("id, nombre, especie, nacimiento, clinica_id").order("created_at"),
    supabase.from("vacunas_estado").select("id, nombre, estado, dias_restantes, mascota_id")
      .in("estado", ["atrasada", "proxima"]).order("proxima_dosis").limit(6),
    supabase.from("clinicas").select("id, nombre, telefono_emergencia").not("telefono_emergencia", "is", null).order("nombre"),
    supabase.from("vacunas_estado").select("nombre, proxima_dosis, estado, mascota_id")
      .gte("proxima_dosis", `${mes}-01`).lt("proxima_dosis", sumarMeses(`${mes}-01`, 1)).neq("estado", "historica"),
  ]);
  const lista = mascotas ?? [];
  const nombreDe = new Map(lista.map((m) => [m.id, m.nombre]));
  // Emergencias: la clínica de confianza de alguna mascota; si no, la primera con línea 24/7.
  const emergencia = clinicas?.find((c) => lista.some((m) => m.clinica_id === c.id)) ?? clinicas?.[0];
  const atrasada = pendientes?.find((v) => v.estado === "atrasada");
  const eventos = (delMes ?? []).map((v) => ({
    fecha: v.proxima_dosis!, texto: `${v.nombre} · ${nombreDe.get(v.mascota_id!) ?? ""}`, estado: v.estado as EstadoVacuna,
  }));
  const fecha = new Intl.DateTimeFormat("es-CR", { dateStyle: "full", timeZone: "America/Costa_Rica" }).format(new Date());

  // Se dibuja dos veces: arriba en celular (M1) y en la columna derecha en escritorio (D1).
  const bannerEmergencia = (clase: string) => emergencia && (
    <section aria-label="Emergencias" className={`items-center gap-3 rounded-2xl bg-error-suave p-4 ${clase}`}>
      <Icono n="telefono" className="size-6 text-error" />
      <div className="min-w-0 flex-1">
        <h2 className="font-bold text-error">Emergencias 24/7</h2>
        <p className="text-sm">{emergencia.nombre} · {emergencia.telefono_emergencia}</p>
      </div>
      <a href={`tel:${emergencia.telefono_emergencia}`} className="boton bg-error hover:bg-error">Llamar</a>
    </section>
  );

  return (
    <>
      <div>
        <h1 className="text-3xl font-bold">Hola, {perfil.nombre.split(" ")[0] || "bienvenido"}</h1>
        <p className="text-tenue first-letter:uppercase">{fecha}</p>
      </div>

      {bannerEmergencia("flex md:hidden")}

      {lista.length === 0 ? (
        <Vacio icono="huella" titulo="Empecemos por tu mascota">
          <p className="max-w-sm text-tenue">Agregala para llevar su carné de vacunas y ver qué le toca y cuándo.</p>
          <Link href="/mascotas/nueva" className="boton">Agregar mascota</Link>
        </Vacio>
      ) : (
        <div className="grid gap-6 md:grid-cols-[1fr_22rem] md:items-start">
          <div className="min-w-0 space-y-6">
            {atrasada && (
              <section aria-labelledby="t-aviso" className="flex items-start gap-3 rounded-2xl bg-error-suave p-4">
                <Icono n="alerta" className="mt-0.5 size-6 text-error" />
                <div>
                  <h2 id="t-aviso" className="font-bold text-error">{atrasada.nombre} de {nombreDe.get(atrasada.mascota_id!)} atrasada</h2>
                  <p className="text-sm first-letter:uppercase">{plazo(atrasada.dias_restantes)}. Agendá una cita para ponerla al día.</p>
                  <Link href={`/vacunas?m=${atrasada.mascota_id}`} className="enlace mt-1 inline-block">Ver vacunas</Link>
                </div>
              </section>
            )}

            <Suspense><CitasSolicitadas /></Suspense>

            <section aria-labelledby="t-proximas">
              <div className="mb-2 flex items-baseline justify-between">
                <h2 id="t-proximas" className="text-xl font-semibold">Próximas fechas</h2>
                <Link href="/vacunas" className="enlace text-sm">Ver calendario</Link>
              </div>
              {pendientes?.length ? (
                <ul className="tarjeta divide-y divide-borde py-1">
                  {pendientes.map((v) => (
                    <li key={v.id}>
                      <Link href={`/vacunas?m=${v.mascota_id}`} className="flex items-center gap-3 py-3">
                        <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${v.estado === "atrasada" ? "bg-error-suave text-error" : "bg-aviso-suave text-aviso"}`}><Icono n="vacuna" /></span>
                        <span className="min-w-0 flex-1">
                          <span className="block font-semibold">{v.nombre} · {nombreDe.get(v.mascota_id!)}</span>
                          <span className="block text-sm text-tenue first-letter:uppercase">{plazo(v.dias_restantes)}</span>
                        </span>
                        <Insignia estado={v.estado as EstadoVacuna} />
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="tarjeta flex items-center gap-2 text-exito"><Icono n="check" /> Todo al día. No hay vacunas pendientes en los próximos 30 días.</p>
              )}
            </section>

            <section aria-labelledby="t-mascotas">
              <div className="mb-2 flex items-baseline justify-between">
                <h2 id="t-mascotas" className="text-xl font-semibold">Mis mascotas</h2>
                <Link href="/mascotas" className="enlace text-sm">Ver todas</Link>
              </div>
              <ul className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-1 md:mx-0 md:grid md:grid-cols-3 md:px-0">
                {lista.map((m, i) => (
                  <li key={m.id} className="shrink-0">
                    <Link href={`/mascotas?m=${m.id}`} className="tarjeta flex w-28 flex-col items-center gap-1 text-center md:w-auto">
                      <Avatar nombre={m.nombre} i={i} />
                      <span className="block font-semibold">{m.nombre}</span>
                      <span className="block text-xs text-tenue first-letter:uppercase">{[m.especie, edad(m.nacimiento)].filter(Boolean).join(" · ")}</span>
                    </Link>
                  </li>
                ))}
                <li className="shrink-0">
                  <Link href="/mascotas/nueva" className="flex h-full w-28 flex-col items-center justify-center gap-1 rounded-2xl border border-dashed border-primario p-4 font-semibold text-primario md:w-auto">
                    <Icono n="mas" className="size-6" />Agregar
                  </Link>
                </li>
              </ul>
            </section>
          </div>

          <div className="space-y-6">
            {bannerEmergencia("hidden md:flex")}
            <div className="hidden md:block"><Calendario mes={mes} hoy={hoy} eventos={eventos} /></div>
            <section aria-labelledby="t-accesos">
              <h2 id="t-accesos" className="mb-2 text-xl font-semibold">Accesos rápidos</h2>
              <ul className="grid grid-cols-2 gap-3">
                {ACCESOS.map((a) => (
                  <li key={a.texto}>
                    <Link href={a.href} className="flex h-full min-h-20 flex-col justify-between gap-2 rounded-2xl bg-info-suave p-3 font-semibold hover:ring-2 hover:ring-primario">
                      <Icono n={a.icono} className="size-6 text-primario" />
                      {a.texto}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      )}
    </>
  );
}
