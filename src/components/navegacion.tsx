"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icono, type NombreIcono } from "./ui";

type Pestana = { href: string; texto: string; icono: NombreIcono };

// 5 pestañas = secciones de nivel 1 del mapa de sitio.
const DUENO: Pestana[] = [
  { href: "/", texto: "Inicio", icono: "inicio" },
  { href: "/mascotas", texto: "Mascotas", icono: "huella" },
  { href: "/vacunas", texto: "Vacunas", icono: "vacuna" },
  { href: "/veterinarias", texto: "Veterinarias", icono: "mapa" },
  { href: "/cuenta", texto: "Cuenta", icono: "cuenta" },
];
const CLINICA: Pestana[] = [
  { href: "/clinica", texto: "Registrar", icono: "vacuna" },
  { href: "/veterinarias", texto: "Directorio", icono: "mapa" },
  { href: "/cuenta", texto: "Cuenta", icono: "cuenta" },
];

export function Navegacion({ rol, variante }: { rol: string; variante: "inferior" | "superior" }) {
  const ruta = usePathname();
  const pestanas = rol === "clinica" ? CLINICA : DUENO;
  const activa = (href: string) => (href === "/" ? ruta === "/" : ruta.startsWith(href));

  if (variante === "superior")
    return (
      <nav aria-label="Principal" className="hidden gap-1 md:flex">
        {pestanas.map((p) => (
          <Link key={p.href} href={p.href} aria-current={activa(p.href) ? "page" : undefined}
            className={`rounded-lg px-3 py-2 font-semibold ${activa(p.href) ? "bg-info-suave text-primario" : "text-tenue hover:text-carbon"}`}>
            {p.texto}
          </Link>
        ))}
      </nav>
    );

  // Los formularios no llevan navegación inferior para no distraer de la tarea (anotación M4 del Figma).
  if (ruta.endsWith("/nueva") || ruta.endsWith("/cita")) return null;

  return (
    <nav aria-label="Principal" className="fixed inset-x-0 bottom-0 z-10 flex border-t border-borde bg-white pb-[env(safe-area-inset-bottom)] md:hidden print:hidden">
      {pestanas.map((p) => (
        <Link key={p.href} href={p.href} aria-current={activa(p.href) ? "page" : undefined}
          className={`flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-xs ${activa(p.href) ? "font-bold text-primario" : "text-tenue"}`}>
          <span className={`rounded-full px-4 py-1 ${activa(p.href) ? "bg-info-suave" : ""}`}><Icono n={p.icono} /></span>
          {p.texto}
        </Link>
      ))}
    </nav>
  );
}
