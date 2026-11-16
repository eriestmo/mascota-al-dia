"use server";

import { revalidatePath } from "next/cache";
import { sesion } from "@/lib/supabase";
import { esAdmin, clienteAdmin, aSlug, parsearServicios } from "@/lib/admin";

export type Resultado = { error?: string; mensaje?: string } | null;

async function exigirAdmin() {
  const { user } = await sesion();
  if (!esAdmin(user.email)) throw new Error("No autorizado");
  return clienteAdmin();
}

const texto = (f: FormData, c: string) => String(f.get(c) ?? "").trim();

export async function crearClinica(
  _: Resultado,
  f: FormData
): Promise<Resultado> {
  try {
    const admin = await exigirAdmin();

    const nombre = texto(f, "nombre");
    const zona = texto(f, "zona") || null;
    const direccion = texto(f, "direccion") || null;
    const telefono = texto(f, "telefono") || null;
    const telefono_emergencia = texto(f, "telefono_emergencia") || null;
    let whatsapp: string | null = texto(f, "whatsapp");
    const horario = texto(f, "horario") || null;
    const atiende_24h = f.get("atiende_24h") === "on";
    
    if (!nombre || nombre.length > 80) {
      return { error: "El nombre es obligatorio y no debe pasar de 80 caracteres." };
    }

    if (whatsapp) {
      whatsapp = whatsapp.replace(/\D/g, "");
      if (whatsapp.length < 8 || whatsapp.length > 15) {
        return { error: "El WhatsApp debe tener entre 8 y 15 dígitos." };
      }
    } else {
      whatsapp = null;
    }

    let servicios;
    try {
      servicios = parsearServicios(texto(f, "servicios"));
    } catch (e: unknown) {
      return { error: e instanceof Error ? e.message : "Servicios inválidos." };
    }

    const slug = aSlug(nombre);
    if (!slug) return { error: "Nombre inválido." };

    const { error } = await admin
      .from("clinicas")
      .insert({
        nombre,
        slug,
        zona,
        direccion,
        telefono,
        telefono_emergencia,
        whatsapp,
        horario,
        atiende_24h,
        servicios,
      });

    if (error) {
      if (error.code === "23505") {
        return { error: "Ya existe una clínica con ese nombre." };
      }
      return { error: "No se pudo crear la clínica." };
    }

    revalidatePath("/admin");
    return { mensaje: `Clínica creada: ${nombre}.` };
  } catch (error: unknown) {
    return { error: error instanceof Error ? error.message : "Ocurrió un error." };
  }
}

export async function darAcceso(
  _: Resultado,
  f: FormData
): Promise<Resultado> {
  try {
    const admin = await exigirAdmin();

    const correo = texto(f, "correo").toLowerCase();
    const clinica_id = texto(f, "clinica_id");

    if (!correo || !clinica_id) {
      return { error: "Correo y clínica son obligatorios." };
    }

    const { data, error: listError } = await admin.auth.admin.listUsers({
      perPage: 1000,
    });

    if (listError) throw listError;

    const usuario = data.users.find(
      (x) => x.email?.toLowerCase() === correo
    );

    if (!usuario) {
      return {
        error:
          "No hay ninguna cuenta con ese correo. La persona debe registrarse primero en la app.",
      };
    }

    const { error: updateError } = await admin
      .from("perfiles")
      .update({
        rol: "clinica",
        clinica_id,
      })
      .eq("id", usuario.id);

    if (updateError) {
      return { error: "No se pudo dar el acceso." };
    }

    revalidatePath("/admin");
    return { mensaje: `${correo} ya puede registrar vacunas.` };
  } catch (error: unknown) {
    return { error: error instanceof Error ? error.message : "Ocurrió un error." };
  }
}

export async function quitarAcceso(
  _: Resultado,
  f: FormData
): Promise<Resultado> {
  try {
    const admin = await exigirAdmin();

    const id = texto(f, "id");
    if (!id) return { error: "Falta la persona." };
    const { error } = await admin.from("perfiles").update({ rol: "dueno", clinica_id: null }).eq("id", id);
    if (error) return { error: "No se pudo quitar el acceso." };
    revalidatePath("/admin");
    return { mensaje: "Acceso quitado." };
  } catch (error: unknown) {
    return { error: error instanceof Error ? error.message : "Ocurrió un error." };
  }
}
