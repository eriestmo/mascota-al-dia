// Lógica de administración sin dependencias de servidor (se prueba con node --test).

export function esAdmin(correo: string | undefined | null): boolean {
  if (!correo) return false;
  const env = process.env.ADMIN_CORREOS;
  if (!env) return false;
  const lista = env
    .split(",")
    .map((c) => c.trim().toLowerCase())
    .filter(Boolean);
  return lista.includes(correo.trim().toLowerCase());
}

export function aSlug(nombre: string): string {
  let slug = nombre
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^[-]+|[-]+$/g, "");

  if (slug.length > 50) {
    slug = slug.slice(0, 50).replace(/[-]+$/g, "");
  }
  return slug;
}

/** Un servicio por línea; lo que venga después de ":" se descarta (la app no publica montos). */
export function parsearServicios(texto: string): { nombre: string }[] {
  const result: { nombre: string }[] = [];
  for (const original of texto.split("\n")) {
    const nombre = original.split(":")[0].trim();
    if (!original.trim()) continue;
    if (!nombre || nombre.length > 60) throw new Error(`Línea inválida: "${original}"`);
    result.push({ nombre });
  }
  return result;
}
