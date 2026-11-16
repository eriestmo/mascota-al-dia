import Link from "next/link";

export default function NoEncontrado() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-4 px-4 text-center">
      <h1 className="text-2xl font-bold">No encontramos esa página</h1>
      <p className="text-tenue">Puede que el enlace esté mal o que el registro ya no exista.</p>
      <Link href="/" className="boton">Volver al inicio</Link>
    </main>
  );
}
