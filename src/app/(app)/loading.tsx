export default function Cargando() {
  return (
    <div role="status" aria-live="polite" className="space-y-4">
      <span className="sr-only">Cargando…</span>
      <div className="h-8 w-48 animate-pulse rounded-lg bg-borde" />
      <div className="h-28 animate-pulse rounded-2xl bg-white ring-1 ring-borde" />
      <div className="h-40 animate-pulse rounded-2xl bg-white ring-1 ring-borde" />
    </div>
  );
}
