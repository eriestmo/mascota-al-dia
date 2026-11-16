import Link from "next/link";
import { Navegacion } from "@/components/navegacion";
import { sesion } from "@/lib/supabase";

// Todo depende de la sesión (cookies): no hay carcasa estática que validar.
export const instant = false;

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { perfil } = await sesion();
  return (
    <>
      <a href="#contenido" className="sr-only focus:not-sr-only focus:absolute focus:z-20 focus:bg-white focus:p-3">Saltar al contenido</a>
      <header className="sticky top-0 z-10 border-b border-borde bg-white">
        <div className="mx-auto flex h-14 max-w-5xl items-center gap-4 px-4">
          <Link href={perfil.rol === "clinica" ? "/clinica" : "/"} className="flex items-center gap-2 text-lg font-bold">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icono.svg" alt="" className="size-8" />
            Mascota al Día
          </Link>
          <div className="ml-auto"><Navegacion rol={perfil.rol} variante="superior" /></div>
        </div>
      </header>
      <main id="contenido" className="mx-auto max-w-5xl space-y-6 px-4 pt-5 pb-28 md:pb-10">{children}</main>
      <Navegacion rol={perfil.rol} variante="inferior" />
    </>
  );
}
