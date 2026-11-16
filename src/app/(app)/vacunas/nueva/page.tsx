import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Asistente } from "@/components/asistente";
import { sesion } from "@/lib/supabase";
import { hoyCR } from "@/lib/vacunas";

export const metadata: Metadata = { title: "Registrar vacuna" };

export default async function NuevaVacuna({ searchParams }: { searchParams: Promise<{ m?: string }> }) {
  const { supabase } = await sesion();
  const { data: mascotas } = await supabase.from("mascotas").select("id, nombre, especie").order("created_at");
  if (!mascotas?.length) redirect("/mascotas/nueva");
  const { m } = await searchParams;
  const inicial = mascotas.find((x) => x.id === m)?.id ?? (mascotas.length === 1 ? mascotas[0].id : "");
  return <Asistente mascotas={mascotas} mascotaInicial={inicial} hoy={hoyCR()} cancelar={inicial ? `/vacunas?m=${inicial}` : "/vacunas"} />;
}
