import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Vacio } from "@/components/ui";
import { sesion } from "@/lib/supabase";
import { hoyCR } from "@/lib/vacunas";
import { FormularioCita } from "./formulario";

export const metadata: Metadata = { title: "Solicitar cita" };

export default async function SolicitarCita({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ m?: string; motivo?: string }> }) {
  const { supabase } = await sesion();
  const [{ slug }, p] = await Promise.all([params, searchParams]);
  const [{ data: c }, { data: mascotas }] = await Promise.all([
    supabase.from("clinicas").select("id, nombre, slug, horario").eq("slug", slug).maybeSingle(),
    supabase.from("mascotas").select("id, nombre").order("created_at"),
  ]);
  if (!c) notFound();

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <Link href={`/veterinarias/${c.slug}`} className="enlace">← {c.nombre}</Link>
      <h1 className="text-2xl font-bold">Solicitar cita</h1>
      {mascotas?.length ? (
        <FormularioCita clinica={c} mascotas={mascotas} hoy={hoyCR()} mascotaInicial={p.m} motivoInicial={p.motivo} />
      ) : (
        <Vacio icono="huella" titulo="Primero agregá una mascota">
          <p className="text-tenue">La cita se pide para una mascota de tu cuenta.</p>
          <Link href="/mascotas/nueva" className="boton">Agregar mascota</Link>
        </Vacio>
      )}
    </div>
  );
}
