import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { sesion } from "@/lib/supabase";
import { hoyCR } from "@/lib/vacunas";
import { FormularioCita } from "./formulario";

export const metadata: Metadata = { title: "Solicitar cita" };

export default async function SolicitarCita({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ m?: string }> }) {
  const { supabase } = await sesion();
  const [{ slug }, { m }] = await Promise.all([params, searchParams]);
  const [{ data: c }, { data: mascotas }] = await Promise.all([
    supabase.from("clinicas").select("nombre, slug, whatsapp, telefono, horario").eq("slug", slug).maybeSingle(),
    supabase.from("mascotas").select("id, nombre").order("created_at"),
  ]);
  if (!c) notFound();
  if (!mascotas?.length) redirect("/mascotas/nueva");
  return <FormularioCita clinica={c} mascotas={mascotas.map((x) => x.nombre)} inicial={mascotas.find((x) => x.id === m)?.nombre ?? (mascotas.length === 1 ? mascotas[0].nombre : "")} hoy={hoyCR()} />;
}
