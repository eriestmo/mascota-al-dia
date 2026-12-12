import Link from "next/link";
import { fechaCorta, plazo, type EstadoVacuna } from "@/lib/vacunas";

// Íconos de línea 24 px (trazos de Lucide, licencia ISC), en línea para no sumar una dependencia.
const TRAZOS = {
  inicio: <><path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" /><path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /></>,
  huella: <><circle cx="11" cy="4" r="2" /><circle cx="18" cy="8" r="2" /><circle cx="20" cy="16" r="2" /><path d="M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.045Q6.52 17.48 4.46 16.84A3.5 3.5 0 0 1 5.5 10Z" /></>,
  vacuna: <><path d="m18 2 4 4" /><path d="m17 7 3-3" /><path d="M19 9 8.7 19.3c-1 1-2.5 1-3.4 0l-.6-.6c-1-1-1-2.5 0-3.4L15 5" /><path d="m9 11 4 4" /><path d="m5 19-3 3" /><path d="m14 4 6 6" /></>,
  mapa: <><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" /><circle cx="12" cy="10" r="3" /></>,
  cuenta: <><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></>,
  telefono: <path d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384" />,
  alerta: <><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" /><path d="M12 9v4" /><path d="M12 17h.01" /></>,
  reloj: <><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></>,
  check: <path d="M20 6 9 17l-5-5" />,
  mas: <><path d="M5 12h14" /><path d="M12 5v14" /></>,
  buscar: <><path d="m21 21-4.34-4.34" /><circle cx="11" cy="11" r="8" /></>,
  cerrar: <><path d="M18 6 6 18" /><path d="m6 6 12 12" /></>,
  escudo: <><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" /><path d="m9 12 2 2 4-4" /></>,
} as const;
export type NombreIcono = keyof typeof TRAZOS;

export function Icono({ n, className = "size-5" }: { n: NombreIcono; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`shrink-0 ${className}`}>
      {TRAZOS[n]}
    </svg>
  );
}

// Cada estado lleva ícono + texto + color (no solo color: WCAG 1.4.1).
export const ESTADOS: Record<EstadoVacuna, { texto: string; icono: NombreIcono; clase: string }> = {
  atrasada: { texto: "Atrasada", icono: "alerta", clase: "bg-error-suave text-error" },
  proxima: { texto: "Próxima", icono: "reloj", clase: "bg-aviso-suave text-aviso" },
  al_dia: { texto: "Al día", icono: "check", clase: "bg-exito-suave text-exito" },
  historica: { texto: "Aplicada", icono: "check", clase: "bg-fondo text-tenue" },
};

export function Insignia({ estado, texto }: { estado: EstadoVacuna; texto?: string }) {
  const e = ESTADOS[estado];
  return (
    <span className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${e.clase}`}>
      <Icono n={e.icono} className="size-3.5" />
      {texto ?? e.texto}
    </span>
  );
}

export function Aviso({ tipo, children }: { tipo: "error" | "exito"; children: React.ReactNode }) {
  const error = tipo === "error";
  return (
    <p role={error ? "alert" : "status"} className={`flex items-start gap-2 rounded-xl p-3 text-sm font-medium ${error ? "bg-error-suave text-error" : "bg-exito-suave text-exito"}`}>
      <Icono n={error ? "alerta" : "check"} className="mt-0.5 size-4" />
      <span>{children}</span>
    </p>
  );
}

export function Vacio({ icono, titulo, children }: { icono: NombreIcono; titulo: string; children: React.ReactNode }) {
  return (
    <div className="tarjeta flex flex-col items-center gap-3 py-10 text-center">
      <span className="grid size-14 place-items-center rounded-full bg-info-suave text-primario"><Icono n={icono} className="size-7" /></span>
      <h2 className="text-lg font-semibold">{titulo}</h2>
      {children}
    </div>
  );
}

type MascotaChip = { id: string; nombre: string };

// Avatar con la inicial, en el color de cada mascota del Figma (azul, ámbar, verde, en orden).
const COLORES_AVATAR = ["bg-info-suave text-primario", "bg-aviso-suave text-aviso", "bg-exito-suave text-exito"];
export function Avatar({ nombre, i, className = "size-12 text-xl" }: { nombre: string; i: number; className?: string }) {
  return <span aria-hidden="true" className={`grid shrink-0 place-items-center rounded-full font-bold ${COLORES_AVATAR[i % 3]} ${className}`}>{nombre.charAt(0).toUpperCase()}</span>;
}

/** Selector siempre visible para no confundir mascotas (M2 y M3). */
export function SelectorMascota({ mascotas, activa, base, vertical }: { mascotas: MascotaChip[]; activa: string; base: string; vertical?: boolean }) {
  // En escritorio puede ser la lista lateral del Figma (D2) en vez de chips.
  const v = vertical ? " md:w-full md:justify-start md:rounded-xl" : "";
  return (
    <nav aria-label="Elegir mascota" className={`-mx-4 flex gap-2 overflow-x-auto px-4 pb-1${vertical ? " md:mx-0 md:flex-col md:overflow-visible md:px-0 md:pb-0" : ""}`}>
      {mascotas.map((m, i) => (
        <Link key={m.id} href={`${base}?m=${m.id}`} aria-current={m.id === activa ? "true" : undefined}
          className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-4 font-semibold ${m.id === activa ? "border-primario bg-primario text-white" : "border-borde bg-white"}${v}`}>
          <Avatar nombre={m.nombre} i={i} className="-ml-2 size-7 text-xs" />
          {m.nombre}
        </Link>
      ))}
      <Link href="/mascotas/nueva" className={`inline-flex min-h-11 shrink-0 items-center gap-1 rounded-full border border-dashed border-primario px-4 font-semibold text-primario${v}`}>
        <Icono n="mas" className="size-4" /> Agregar
      </Link>
    </nav>
  );
}

export type VacunaVista = {
  id: string | null; nombre: string | null; aplicada: string | null; proxima_dosis: string | null;
  estado: string | null; dias_restantes: number | null; clinica: string | null; clinica_id: string | null;
};

export function TarjetaVacuna({ v, accion }: { v: VacunaVista; accion?: React.ReactNode }) {
  const estado = (v.estado ?? "historica") as EstadoVacuna;
  const pendiente = estado === "atrasada" || estado === "proxima";
  return (
    <article className="tarjeta">
      <div className="flex items-start gap-3">
        <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${ESTADOS[estado].clase}`}><Icono n="vacuna" /></span>
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold">{v.nombre}</h3>
          <p className="flex items-center gap-1 text-sm text-tenue">
            {v.clinica_id ? <><Icono n="escudo" className="size-4 text-exito" />Registrada por {v.clinica}</> : "Registrada por vos"}
          </p>
        </div>
        <Insignia estado={estado} />
      </div>
      <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
        <div><dt className="text-tenue">Aplicada</dt><dd className="font-semibold">{fechaCorta(v.aplicada)}</dd></div>
        <div>
          <dt className="text-tenue">Próxima dosis</dt>
          <dd className={`font-semibold ${estado === "atrasada" ? "text-error" : ""}`}>{fechaCorta(v.proxima_dosis)}</dd>
          {pendiente && <dd className="text-xs text-tenue">{plazo(v.dias_restantes)}</dd>}
        </div>
      </dl>
      {accion && <div className="mt-3 border-t border-borde pt-2 text-right">{accion}</div>}
    </article>
  );
}

/** Abierto / Cerrado con ícono y texto (nunca solo color). null = horario no reconocido: no se muestra. */
export function EstadoHorario({ estado }: { estado: { abierta: boolean; texto: string } | null }) {
  if (!estado) return null;
  return estado.abierta
    ? <span className="inline-flex items-center gap-1 rounded-full bg-exito-suave px-2.5 py-0.5 text-xs font-semibold text-exito"><Icono n="check" className="size-3.5" />{estado.texto}</span>
    : <span className="inline-flex items-center gap-1 rounded-full bg-fondo px-2.5 py-0.5 text-xs font-semibold text-tenue ring-1 ring-borde"><Icono n="reloj" className="size-3.5" />{estado.texto}</span>;
}
