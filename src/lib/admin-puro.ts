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

export function parsearServicios(texto: string): { nombre: string; desde: number }[] {
  const lineas = texto.split("\n");
  const result: { nombre: string; desde: number }[] = [];

  for (const original of lineas) {
    const linea = original.trim();
    if (!linea) continue;

    const idx = linea.indexOf(":");
    if (idx === -1) {
      throw new Error(`Línea inválida: "${original}"`);
    }

    const nombre = linea.slice(0, idx).trim();
    if (!nombre || nombre.length > 60) {
      throw new Error(`Línea inválida: "${original}"`);
    }

    const montoStr = linea.slice(idx + 1).trim();
    const digitos = montoStr.replace(/\D/g, "");
    const monto = parseInt(digitos, 10);

    if (!digitos || isNaN(monto) || monto <= 0) {
      throw new Error(`Línea inválida: "${original}"`);
    }

    result.push({ nombre, desde: monto });
  }

  return result;
}
