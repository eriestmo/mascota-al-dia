import type { Metadata } from "next";
import Link from "next/link";
import { Icono, type NombreIcono } from "@/components/ui";

export const metadata: Metadata = {
  title: "Para clínicas veterinarias",
  description: "Registrá vacunas en segundos y que tus clientes vuelvan a tiempo: carné digital, recordatorios por correo y tu clínica en el directorio. Piloto gratis 3 meses.",
};

// shortcut: texto fijo en la página; si se suman más idiomas o versiones, moverlo a un archivo de contenido.
const BENEFICIOS: { icono: NombreIcono; titulo: string; texto: string }[] = [
  { icono: "vacuna", titulo: "Registro en segundos", texto: "El dueño te dicta el código de su mascota y registrás la vacuna aplicada. Sin papeles ni hojas de cálculo." },
  { icono: "reloj", titulo: "Recordatorios automáticos", texto: "Cada dueño recibe un correo 7 días y 1 día antes de la próxima dosis. Menos vacunas atrasadas, más citas de vuelta." },
  { icono: "escudo", titulo: "Carné digital para tus clientes", texto: "Ven el historial de cada mascota con su estado (al día, próxima, atrasada) y lo guardan en PDF cuando lo necesitan." },
  { icono: "mapa", titulo: "Tu clínica en el directorio", texto: "Horario, servicios, precios de referencia, mapa, WhatsApp y botón de emergencias 24/7 para que te encuentren." },
];
const PASOS = [
  { titulo: "Te damos de alta", texto: "Cargamos los datos de tu clínica y tu personal crea su cuenta. Le damos acceso para registrar vacunas." },
  { titulo: "Registrás las vacunas", texto: "En cada consulta, con el código que te dicta el dueño. La vacuna aparece al instante en su carné." },
  { titulo: "Tus clientes vuelven a tiempo", texto: "Los recordatorios llegan solos y el dueño ve en qué clínica le toca la próxima dosis." },
];
const PILOTO = ["Acceso completo a la app", "Tu clínica en el directorio", "Acompañamiento por WhatsApp", "Sin compromiso al terminar"];
const PREGUNTAS = [
  { p: "¿Cuánto cuesta después del piloto?", r: "Lo conversamos al final de los 3 meses según el uso de tu clínica. No hay compromiso: si no te sirve, no seguís." },
  { p: "¿Qué necesito para usarla?", r: "Solo un celular o una computadora con internet. Es una app web: no se instala nada ni hace falta equipo especial." },
  { p: "¿Cómo se protegen los datos de mis clientes?", r: "Cada clínica ve únicamente lo que ella registró, y cada dueño solo ve sus mascotas. La conexión va cifrada y nadie puede darse permisos solo." },
  { p: "¿Y si el dueño no usa la app?", r: "Igual te sirve: tu clínica lleva el registro de lo aplicado y el dueño puede sumarse después; su historial lo va a estar esperando." },
  { p: "¿Cuánto tarda empezar?", r: "Escribinos por WhatsApp, coordinamos una llamada corta para mostrártela y te damos de alta ese mismo día." },
];

function Cta({ href, clase = "" }: { href: string | null; clase?: string }) {
  return href
    ? <a href={href} className={`boton ${clase}`}>Quiero el piloto gratis</a>
    : <span className={`boton opacity-60 ${clase}`} aria-disabled="true">Contacto disponible pronto</span>;
}

export default function ParaClinicas() {
  const numero = (process.env.NEXT_PUBLIC_WHATSAPP_VENTAS ?? "").replace(/\D/g, "");
  const texto = "Hola, quiero inscribir mi clínica en el piloto gratuito de Mascota al Día. ¿Cómo empezamos?";
  const whatsapp = numero ? `https://wa.me/${numero.length === 8 ? `506${numero}` : numero}?text=${encodeURIComponent(texto)}` : null;

  return (
    <div className="min-h-dvh bg-fondo">
      <header className="border-b border-borde bg-white">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-4">
          <Link href="/clinicas" className="flex items-center gap-2 text-lg font-bold">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icono.svg" alt="" className="size-8" /> Mascota al Día
          </Link>
          <Link href="/login" className="enlace flex min-h-11 items-center">Ingresar</Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-16 px-4 py-12">
        <section className="max-w-2xl space-y-5">
          <p className="font-semibold text-primario">Para clínicas veterinarias</p>
          <h1 className="text-4xl font-bold text-balance sm:text-5xl">Que tus clientes vuelvan a tiempo para cada vacuna</h1>
          <p className="text-lg text-tenue">Registrás cada vacuna en segundos y Mascota al Día le recuerda al dueño cuándo le toca la próxima, con el nombre de tu clínica. Sin instalar nada.</p>
          <div className="flex flex-wrap items-center gap-3">
            <Cta href={whatsapp} />
            <span className="text-sm text-tenue">Piloto gratis por 3 meses para las primeras clínicas.</span>
          </div>
        </section>

        <section aria-labelledby="t-beneficios" className="space-y-5">
          <h2 id="t-beneficios" className="text-2xl font-bold">Qué gana tu clínica</h2>
          <ul className="grid gap-4 sm:grid-cols-2">
            {BENEFICIOS.map((b) => (
              <li key={b.titulo} className="tarjeta flex gap-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-info-suave text-primario"><Icono n={b.icono} className="size-6" /></span>
                <div><h3 className="font-semibold">{b.titulo}</h3><p className="mt-1 text-tenue">{b.texto}</p></div>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="t-pasos" className="space-y-5">
          <h2 id="t-pasos" className="text-2xl font-bold">Cómo funciona</h2>
          <ol className="grid gap-4 sm:grid-cols-3">
            {PASOS.map((p, i) => (
              <li key={p.titulo} className="tarjeta space-y-2">
                <span className="grid size-9 place-items-center rounded-full bg-primario font-bold text-white" aria-hidden="true">{i + 1}</span>
                <h3 className="font-semibold">{p.titulo}</h3>
                <p className="text-tenue">{p.texto}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="t-piloto" className="rounded-3xl bg-primario p-6 text-white sm:p-10">
          <h2 id="t-piloto" className="text-2xl font-bold">Piloto gratis por 3 meses</h2>
          <p className="mt-2 max-w-2xl text-white/90">Usá Mascota al Día sin costo en tu clínica. A cambio, nos contás qué te sirve y qué mejorarías.</p>
          <ul className="mt-5 grid gap-2 sm:grid-cols-2">
            {PILOTO.map((x) => <li key={x} className="flex items-center gap-2"><Icono n="check" className="size-5" />{x}</li>)}
          </ul>
          <div className="mt-6"><Cta href={whatsapp} clase="bg-white text-primario hover:bg-info-suave" /></div>
        </section>

        <section aria-labelledby="t-preguntas" className="space-y-4">
          <h2 id="t-preguntas" className="text-2xl font-bold">Preguntas frecuentes</h2>
          <div className="space-y-3">
            {PREGUNTAS.map((q) => (
              <details key={q.p} className="tarjeta">
                <summary className="flex min-h-11 cursor-pointer items-center font-semibold">{q.p}</summary>
                <p className="mt-2 text-tenue">{q.r}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="tarjeta flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-bold">¿Lo probamos en tu clínica?</h2>
            <p className="text-tenue">Te la mostramos en una llamada corta y empezás el mismo día.</p>
          </div>
          <Cta href={whatsapp} />
        </section>
      </main>

      <footer className="border-t border-borde py-6 text-center text-sm text-tenue">
        Mascota al Día · <Link href="/login" className="enlace">Soy dueño de una mascota</Link>
      </footer>
    </div>
  );
}
