import type { Metadata } from "next";
import { salir } from "@/app/acciones";
import Link from "next/link";
import { esAdmin } from "@/lib/admin";
import { sesion } from "@/lib/supabase";
import { FormularioPerfil } from "./formulario";

export const metadata: Metadata = { title: "Mi cuenta" };

export default async function Cuenta() {
  const { user, perfil } = await sesion();
  return (
    <div className="mx-auto max-w-lg space-y-4">
      <h1 className="text-2xl font-bold">Mi cuenta</h1>
      <FormularioPerfil nombre={perfil.nombre} telefono={perfil.telefono ?? ""} correo={user.email ?? ""} avisos={perfil.rol === "clinica" ? null : { correo: perfil.avisos_correo, whatsapp: perfil.avisos_whatsapp }} />
      {esAdmin(user.email) && <Link href="/admin" className="boton-2 w-full">Administración de clínicas</Link>}
      <form action={salir}><button className="boton-2 w-full">Cerrar sesión</button></form>
    </div>
  );
}
