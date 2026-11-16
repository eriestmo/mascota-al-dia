import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { clienteAdmin, esAdmin } from "@/lib/admin";
import { sesion } from "@/lib/supabase";
import { DarAcceso, NuevaClinica, QuitarAcceso } from "./formularios";

export const metadata: Metadata = { title: "Administración" };

/** Solo para los correos de ADMIN_CORREOS: alta de clínicas y acceso del personal. */
export default async function Admin() {
  const { user } = await sesion();
  if (!esAdmin(user.email)) notFound();
  const admin = clienteAdmin();
  const [{ data: clinicas }, { data: personal }, { data: usuarios }] = await Promise.all([
    admin.from("clinicas").select("id, nombre, zona, atiende_24h").order("nombre"),
    admin.from("perfiles").select("id, nombre, clinica_id").eq("rol", "clinica"),
    admin.auth.admin.listUsers({ perPage: 1000 }),
  ]);
  const correoDe = new Map(usuarios?.users.map((u) => [u.id, u.email ?? ""]) ?? []);
  const lista = clinicas ?? [];

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Administración</h1>
        <p className="text-tenue">Clínicas del directorio y personal que puede registrar vacunas.</p>
      </div>

      <section aria-labelledby="t-clinicas" className="space-y-3">
        <h2 id="t-clinicas" className="text-xl font-semibold">Clínicas ({lista.length})</h2>
        <ul className="space-y-3">
          {lista.map((c) => {
            const suyos = (personal ?? []).filter((p) => p.clinica_id === c.id);
            return (
              <li key={c.id} className="tarjeta space-y-2">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-semibold">{c.nombre}</h3>
                  <span className="text-sm text-tenue">{[c.zona, c.atiende_24h && "24/7"].filter(Boolean).join(" · ")}</span>
                </div>
                {suyos.length ? (
                  <ul className="divide-y divide-borde text-sm">
                    {suyos.map((p) => (
                      <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 py-1">
                        <span>{p.nombre || "Sin nombre"} · <span className="text-tenue">{correoDe.get(p.id)}</span></span>
                        <QuitarAcceso id={p.id} nombre={p.nombre || correoDe.get(p.id) || "esta persona"} />
                      </li>
                    ))}
                  </ul>
                ) : <p className="text-sm text-tenue">Todavía nadie puede registrar vacunas por esta clínica.</p>}
              </li>
            );
          })}
        </ul>
      </section>

      <DarAcceso clinicas={lista.map((c) => ({ id: c.id, nombre: c.nombre }))} />
      <NuevaClinica />
    </div>
  );
}
