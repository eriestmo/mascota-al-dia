import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { sesion } from "@/lib/supabase";
import { hoyCR } from "@/lib/vacunas";
import { FormularioMascota } from "./formulario";

export const metadata: Metadata = { title: "Mascota" };

export default async function NuevaMascota({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  const { supabase } = await sesion();
  const { id } = await searchParams;
  const [{ data: clinicas }, { data: mascota }] = await Promise.all([
    supabase.from("clinicas").select("id, nombre").order("nombre"),
    id ? supabase.from("mascotas").select("*").eq("id", id).maybeSingle() : Promise.resolve({ data: null }),
  ]);
  if (id && !mascota) notFound();
  return (
    <div className="mx-auto max-w-lg space-y-4">
      <h1 className="text-2xl font-bold">{mascota ? `Editar a ${mascota.nombre}` : "Agregar mascota"}</h1>
      <FormularioMascota mascota={mascota} clinicas={clinicas ?? []} hoy={hoyCR()} />
    </div>
  );
}
