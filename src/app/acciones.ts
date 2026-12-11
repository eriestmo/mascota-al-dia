"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { validar, type Datos } from "@/lib/registro";
import { servidor, sesion } from "@/lib/supabase";
import { errorCita, esFecha, hoyCR } from "@/lib/vacunas";

export type Resultado = { error?: string; mensaje?: string } | null;

const texto = (f: FormData, campo: string) => String(f.get(campo) ?? "").trim();

export async function ingresar(_: Resultado, f: FormData): Promise<Resultado> {
  const supabase = await servidor();
  const { error } = await supabase.auth.signInWithPassword({ email: texto(f, "correo"), password: String(f.get("clave") ?? "") });
  if (error) return { error: "Correo o contraseña incorrectos." };
  redirect("/");
}

export async function registrarse(_: Resultado, f: FormData): Promise<Resultado> {
  const nombre = texto(f, "nombre");
  const clave = String(f.get("clave") ?? "");
  if (!nombre) return { error: "Decinos tu nombre." };
  if (clave.length < 8) return { error: "La contraseña debe tener al menos 8 caracteres." };
  const h = await headers();
  // Supabase solo acepta destinos de su lista permitida, así que un Host falso no sirve para redirigir afuera.
  const origen = h.get("origin") ?? `${h.get("x-forwarded-proto") ?? "https"}://${h.get("host")}`;
  const supabase = await servidor();
  const { data, error } = await supabase.auth.signUp({
    email: texto(f, "correo"),
    password: clave,
    options: { data: { nombre, telefono: texto(f, "telefono"), avisos: f.get("avisos") === "on" }, emailRedirectTo: `${origen}/auth/confirmar` },
  });
  if (error) return { error: error.code === "user_already_exists" ? "Ya existe una cuenta con ese correo." : "No se pudo crear la cuenta. Revisá el correo e intentá de nuevo." };
  if (!data.session) return { mensaje: "Te enviamos un correo para confirmar la cuenta. Abrilo y después ingresá." };
  redirect("/");
}

export async function salir() {
  const supabase = await servidor();
  await supabase.auth.signOut();
  redirect("/login");
}

export async function guardarPerfil(_: Resultado, f: FormData): Promise<Resultado> {
  const { supabase, user } = await sesion();
  const nombre = texto(f, "nombre");
  if (!nombre) return { error: "El nombre no puede quedar vacío." };
  const { error } = await supabase.from("perfiles")
    .update({ nombre, telefono: texto(f, "telefono") || null, avisos_correo: f.get("avisos_correo") === "on", avisos_whatsapp: f.get("avisos_whatsapp") === "on" })
    .eq("id", user.id);
  if (error) return { error: "No se pudieron guardar los cambios." };
  revalidatePath("/", "layout");
  return { mensaje: "Cambios guardados." };
}

export async function guardarMascota(_: Resultado, f: FormData): Promise<Resultado> {
  const { supabase, user } = await sesion();
  const nombre = texto(f, "nombre");
  const especie = texto(f, "especie");
  const nacimiento = texto(f, "nacimiento");
  const peso = texto(f, "peso_kg");
  if (!nombre) return { error: "Poné el nombre de tu mascota." };
  if (especie !== "perro" && especie !== "gato" && especie !== "otro") return { error: "Elegí la especie." };
  if (nacimiento && (!esFecha(nacimiento) || nacimiento > hoyCR())) return { error: "La fecha de nacimiento no es válida." };
  if (peso && !(Number(peso) > 0 && Number(peso) < 1000)) return { error: "El peso no es válido." };
  const sexo = texto(f, "sexo");
  const fila = {
    nombre, especie,
    raza: texto(f, "raza") || null,
    sexo: sexo === "macho" || sexo === "hembra" ? sexo : null,
    castrado: f.get("castrado") === "on",
    microchip: texto(f, "microchip") || null,
    peso_kg: peso ? Number(peso) : null,
    nacimiento: nacimiento || null,
    clinica_id: texto(f, "clinica_id") || null,
  };
  const id = texto(f, "id");
  const { data, error } = id
    ? await supabase.from("mascotas").update(fila).eq("id", id).select("id").maybeSingle()
    : await supabase.from("mascotas").insert({ ...fila, dueno_id: user.id }).select("id").single();
  if (error || !data) return { error: "No se pudo guardar la mascota. Intentá de nuevo." };
  revalidatePath("/", "layout");
  redirect(`/mascotas?m=${data.id}`);
}

export async function eliminarMascota(_: Resultado, f: FormData): Promise<Resultado> {
  const { supabase } = await sesion();
  const { data, error } = await supabase.from("mascotas").delete().eq("id", texto(f, "id")).select("id");
  if (error || !data?.length) return { error: "No se pudo eliminar. Intentá de nuevo." };
  revalidatePath("/", "layout");
  redirect("/mascotas");
}

/** Paso final del asistente. Devuelve a dónde ir o el error; no usa redirect() porque se llama fuera de un <form>. */
export async function guardarVacuna(d: Datos, codigo?: string): Promise<{ destino: string } | { error: string }> {
  const { supabase, perfil } = await sesion();
  if (Object.keys(validar(d, hoyCR())).length) return { error: "Hay datos inválidos. Volvé y revisalos." };
  if (perfil.rol === "clinica") {
    if (!codigo) return { error: "Falta el código de la mascota." };
    const { error } = await supabase.rpc("registrar_vacuna_clinica", {
      p_codigo: codigo,
      p_nombre: d.nombre.trim(),
      p_aplicada: d.aplicada,
      p_proxima: d.proxima || undefined,
      p_lote: d.lote.trim() || undefined,
    });
    if (error) return { error: "No se pudo guardar la vacuna. Revisá tu conexión e intentá de nuevo." };
  } else {
    const { error } = await supabase.from("vacunas").insert({
      mascota_id: d.mascotaId,
      nombre: d.nombre.trim(),
      aplicada: d.aplicada,
      proxima_dosis: d.proxima || null,
      lote: d.lote.trim() || null,
    });
    if (error) return { error: "No se pudo guardar la vacuna. Revisá tu conexión e intentá de nuevo." };
  }
  revalidatePath("/", "layout");
  return { destino: perfil.rol === "clinica" ? "/clinica?ok=1" : `/vacunas?m=${d.mascotaId}&ok=1` };
}

export async function eliminarVacuna(_: Resultado, f: FormData): Promise<Resultado> {
  const { supabase } = await sesion();
  const { data, error } = await supabase.from("vacunas").delete().eq("id", texto(f, "id")).select("id");
  if (error || !data?.length) return { error: "No se pudo eliminar. Intentá de nuevo." };
  revalidatePath("/", "layout");
  return { mensaje: "Registro eliminado." };
}

export async function solicitarCita(_: Resultado, f: FormData): Promise<Resultado> {
  const { supabase } = await sesion();
  const cita = { motivo: texto(f, "motivo"), fecha: texto(f, "fecha"), hora: texto(f, "hora"), comentario: texto(f, "comentario") };
  const error = errorCita(cita, hoyCR());
  if (error) return { error };
  const { error: fallo } = await supabase.from("citas").insert({
    ...cita, comentario: cita.comentario || null, mascota_id: texto(f, "mascota_id"), clinica_id: texto(f, "clinica_id"),
  });
  if (fallo) return { error: "No se pudo enviar la solicitud. Intentá de nuevo." };
  revalidatePath("/", "layout");
  redirect(`/veterinarias/${encodeURIComponent(texto(f, "slug"))}?cita=ok`);
}
