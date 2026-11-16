import { Insignia } from "@/components/ui";
import type { EstadoVacuna } from "@/lib/vacunas";

export function Calendario({
  mes,
  hoy,
  eventos,
}: {
  mes: string;
  hoy: string;
  eventos: { fecha: string; texto: string; estado: EstadoVacuna }[];
}) {
  // --- Helpers --------------------------------------------------------------
  const [añoStr, mesStr] = mes.split("-");
  const año = Number(añoStr);
  const mesNum = Number(mesStr); // 1‑12

  const nombreMes = [
    "Enero",
    "Febrero",
    "Marzo",
    "Abril",
    "Mayo",
    "Junio",
    "Julio",
    "Agosto",
    "Septiembre",
    "Octubre",
    "Noviembre",
    "Diciembre",
  ][mesNum - 1];

  // número de días del mes (UTC)
  const diasEnMes = new Date(Date.UTC(año, mesNum, 0)).getUTCDate();

  // ¿qué día de la semana es el 1.º del mes? 0=Domingo … 6=Sábado
  const primerDiaUTCDia = new Date(Date.UTC(año, mesNum - 1, 1)).getUTCDay();
  // Convertimos a índice de Lunes=0 … Domingo=6
  const offset = (primerDiaUTCDia + 6) % 7;

  // Agrupamos los eventos por fecha para acceso rápido
  const eventosPorFecha: Record<string, { texto: string; estado: EstadoVacuna }[]> = {};
  eventos.forEach((e) => {
    if (!eventosPorFecha[e.fecha]) eventosPorFecha[e.fecha] = [];
    eventosPorFecha[e.fecha].push({ texto: e.texto, estado: e.estado });
  });

  // Colores de punto según estado
  const colorPunto: Record<EstadoVacuna, string> = {
    atrasada: "bg-error",
    proxima: "bg-aviso",
    al_dia: "bg-exito",
    historica: "bg-tenue",
  };

  const delMes = eventos.filter((e) => e.fecha.startsWith(mes)).sort((a, b) => a.fecha.localeCompare(b.fecha));

  // --- Render ---------------------------------------------------------------
  return (
    <section className="tarjeta space-y-4 p-4">
      <h2 className="text-xl font-semibold">{`${nombreMes} ${año}`}</h2>

      <table className="w-full table-auto">
        <caption className="sr-only">Calendario de {nombreMes}</caption>
        <thead>
          <tr className="text-center text-tenue">
            <th>
              <abbr className="no-underline" title="Lunes">L</abbr>
            </th>
            <th>
              <abbr className="no-underline" title="Martes">M</abbr>
            </th>
            <th>
              <abbr className="no-underline" title="Miércoles">K</abbr>
            </th>
            <th>
              <abbr className="no-underline" title="Jueves">J</abbr>
            </th>
            <th>
              <abbr className="no-underline" title="Viernes">V</abbr>
            </th>
            <th>
              <abbr className="no-underline" title="Sábado">S</abbr>
            </th>
            <th>
              <abbr className="no-underline" title="Domingo">D</abbr>
            </th>
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: Math.ceil((diasEnMes + offset) / 7) }).map((_, filaIdx) => (
            <tr key={filaIdx} className="h-12 text-center">
              {Array.from({ length: 7 }).map((_, colIdx) => {
                const diaNumero = filaIdx * 7 + colIdx - offset + 1;
                if (diaNumero < 1 || diaNumero > diasEnMes) {
                  return <td key={colIdx} aria-hidden="true"></td>;
                }

                const fechaISO = `${añoStr}-${mesStr.padStart(2, "0")}-${String(diaNumero).padStart(
                  2,
                  "0"
                )}`;
                const esHoy = fechaISO === hoy;
                const evs = eventosPorFecha[fechaISO] ?? [];

                return (
                  <td key={colIdx} className="relative">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-full mx-auto ${
                        esHoy ? "border-2 border-primario" : ""
                      }`}
                    >
                      {diaNumero}
                    </div>
                    {evs.length > 0 && (
                      <div className="mt-1 flex flex-col items-center gap-0.5">
                        {evs.map((ev, i) => (
                          <span
                            key={i}
                            className={`inline-block h-2 w-2 rounded-full ${colorPunto[ev.estado]}`}
                            aria-hidden="true"
                          ></span>
                        ))}
                        {/* Texto para lectores de pantalla */}
                        {evs.map((ev, i) => (
                          <span key={`sr-${i}`} className="sr-only">
                            {ev.texto}
                          </span>
                        ))}
                      </div>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>

      {/* Leyenda */}
      <div className="flex flex-wrap gap-2">
        <Insignia estado="atrasada" />
        <Insignia estado="proxima" />
      </div>

      {/* Lista de eventos del mes */}
      {delMes.length === 0 ? (
        <p className="text-tenue">Sin vacunas este mes.</p>
      ) : (
        <ul className="space-y-1 text-sm">
          {delMes.map((e, i) => (
            <li key={i} className="flex gap-2">
              <span className="font-semibold tabular-nums">{e.fecha.slice(8, 10)}/{mesStr}</span>
              <span>{e.texto}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
