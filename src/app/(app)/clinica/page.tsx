import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Asistente } from "@/components/asistente";
import { Aviso, Icono } from "@/components/ui";
import { sesion } from "@/lib/supabase";
import { fechaCorta, hoyCR } from "@/lib/vacunas";

export const metadata: Metadata = { title: "Panel de la clínica" };

export default async function Clinica({ searchParams }: { searchParams: Promise<{ codigo?: string; registrar?: string; ok?: string }> }) {
  const { supabase, perfil } = await sesion();
  if (perfil.rol !== "clinica" || !perfil.clinica_id) redirect("/");
  const { codigo = "", registrar, ok } = await searchParams;
  const limpio = codigo.trim().toUpperCase();

  const [{ data: clinica }, { data: halladas, error: errorBusqueda }, { data: historial, error: errorHistorial }] = await Promise.all([
    supabase.from("clinicas").select("nombre").eq("id", perfil.clinica_id).single(),
    limpio ? supabase.rpc("buscar_mascota_por_codigo", { p_codigo: limpio }) : Promise.resolve({ data: null, error: null }),
    limpio ? supabase.rpc("historial_por_codigo", { p_codigo: limpio }) : Promise.resolve({ data: null, error: null }),
  ]);
  const mascota = halladas?.[0];

  if (mascota && registrar)
    return <Asistente mascotas={[mascota]} mascotaInicial={mascota.id} hoy={hoyCR()} cancelar={`/clinica?codigo=${limpio}`} codigo={limpio} />;

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Registrar vacunas</h1>
        <p className="text-tenue">{clinica?.nombre}</p>
      </div>
      {ok && <Aviso tipo="exito">Vacuna registrada. Ya aparece en el carné del dueño.</Aviso>}

      <form className="tarjeta space-y-3" role="search">
        <label className="etiqueta" htmlFor="codigo">Código de la mascota</label>
        <p className="text-sm text-tenue">El dueño lo ve en su app, en el perfil de la mascota.</p>
        <div className="flex gap-2">
          <input id="codigo" name="codigo" required defaultValue={limpio} maxLength={8} autoComplete="off" autoCapitalize="characters" className="campo mt-0 font-mono text-xl tracking-widest uppercase" />
          <button className="boton"><Icono n="buscar" /> Buscar</button>
        </div>
      </form>

      {errorBusqueda && <Aviso tipo="error">No se pudo hacer la búsqueda. Intentá de nuevo.</Aviso>}
      {limpio && !errorBusqueda && !mascota && <Aviso tipo="error">No hay ninguna mascota con el código {limpio}. Revisalo con el dueño.</Aviso>}

      {mascota && (
        <>
          <section className="tarjeta flex items-center gap-4">
            <span className="grid size-14 shrink-0 place-items-center rounded-full bg-info-suave text-primario"><Icono n="huella" className="size-7" /></span>
            <div className="min-w-0 flex-1">
              <h2 className="text-xl font-bold">{mascota.nombre}</h2>
              <p className="text-tenue first-letter:uppercase">{[mascota.especie, mascota.raza].filter(Boolean).join(" · ")}</p>
            </div>
            <Link href={`/clinica?codigo=${limpio}&registrar=1`} className="boton"><Icono n="mas" /> Registrar vacuna</Link>
          </section>
          <section className="tarjeta" aria-labelledby="t-historial">
            <h2 id="t-historial" className="font-semibold">Historial de vacunas</h2>
            {errorHistorial ? (
              <p className="mt-1 text-error">No se pudo cargar el historial. Recargá antes de registrar, para no duplicar dosis.</p>
            ) : historial?.length ? (
              <div className="overflow-x-auto">
                <table className="mt-2 w-full text-left text-sm">
                  <thead className="text-tenue"><tr><th className="py-2 pr-3 font-medium">Vacuna</th><th className="py-2 pr-3 font-medium">Aplicada</th><th className="py-2 pr-3 font-medium">Próxima</th><th className="py-2 font-medium">Registró</th></tr></thead>
                  <tbody className="divide-y divide-borde">
                    {historial.map((v, i) => (
                      <tr key={i}><td className="py-2 pr-3 font-semibold">{v.nombre}</td><td className="py-2 pr-3">{fechaCorta(v.aplicada)}</td><td className="py-2 pr-3">{fechaCorta(v.proxima_dosis)}</td><td className="py-2">{v.clinica ?? "El dueño"}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : <p className="mt-1 text-tenue">Todavía no tiene vacunas registradas.</p>}
          </section>
        </>
      )}
    </div>
  );
}
