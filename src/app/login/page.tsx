import type { Metadata } from "next";
import Link from "next/link";
import { Aviso } from "@/components/ui";
import { Formulario } from "./formulario";

export const metadata: Metadata = { title: "Ingresar" };

// Todo depende de la sesión (cookies): no hay carcasa estática que validar.
export const instant = false;

export default async function Login({ searchParams }: { searchParams: Promise<{ modo?: string; error?: string }> }) {
  const p = await searchParams;
  const crear = p.modo === "crear";
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-6 px-4 py-10">
      <div className="text-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/icono.svg" alt="" className="mx-auto size-16" />
        <h1 className="mt-3 text-3xl font-bold">Mascota al Día</h1>
        <p className="text-tenue">El carné de vacunas de tus mascotas, siempre a mano.</p>
      </div>
      {p.error === "confirmacion" && <Aviso tipo="error">El enlace de confirmación venció o ya se usó. Ingresá con tu correo y contraseña.</Aviso>}
      <Formulario key={crear ? "crear" : "ingresar"} crear={crear} />
      <p className="text-center text-sm">¿Tenés una clínica veterinaria? <Link href="/clinicas" className="enlace">Conocé el piloto gratis</Link></p>
    </main>
  );
}
