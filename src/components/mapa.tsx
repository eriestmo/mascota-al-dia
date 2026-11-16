export function Mapa({
  consulta,
  titulo,
  className = "",
}: {
  consulta: string;
  titulo: string;
  className?: string;
}) {
  return (
    <iframe
      title={titulo}
      src={`https://maps.google.com/maps?q=${encodeURIComponent(consulta)}&output=embed`}
      loading="lazy"
      referrerPolicy="no-referrer-when-downgrade"
      className={`h-64 w-full rounded-2xl border border-borde bg-fondo ${className}`}
    />
  );
}
