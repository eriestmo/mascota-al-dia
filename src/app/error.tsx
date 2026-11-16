"use client";

import Link from "next/link";

export default function ErrorGlobal({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-4 px-4 text-center">
      <h1 className="text-2xl font-bold">Algo salió mal</h1>
      <p className="text-tenue">No pudimos cargar esta pantalla. Revisá tu conexión e intentá de nuevo.</p>
      <button onClick={reset} className="boton">Reintentar</button>
      <Link href="/" className="boton-2">Volver al inicio</Link>
    </main>
  );
}
