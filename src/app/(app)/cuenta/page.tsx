import type { Metadata } from "next";
import { salir } from "@/app/acciones";
import { sesion } from "@/lib/supabase";
import { FormularioPerfil } from "./formulario";

export const metadata: Metadata = { title: "Mi cuenta" };

export default async function Cuenta() {
  const { user, perfil } = await sesion();
  return (
    <div className="mx-auto max-w-lg space-y-4">
      <h1 className="text-2xl font-bold">Mi cuenta</h1>
      <FormularioPerfil nombre={perfil.nombre} telefono={perfil.telefono ?? ""} correo={user.email ?? ""} avisos={perfil.rol === "clinica" ? null : perfil.avisos_correo} />
      <form action={salir}><button className="boton-2 w-full">Cerrar sesión</button></form>
    </div>
  );
}
