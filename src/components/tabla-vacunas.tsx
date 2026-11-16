import React from "react";
import { Insignia, Icono, type VacunaVista } from "@/components/ui";
import { fechaCorta, plazo } from "@/lib/vacunas";

export function TablaVacunas({
  vacunas,
  accion,
}: {
  vacunas: VacunaVista[];
  accion: (v: VacunaVista) => React.ReactNode;
}) {
  return (
    <div className="tarjeta hidden overflow-x-auto p-0 md:block">
      <table className="w-full text-left text-sm">
        <caption className="sr-only">Historial de vacunas</caption>
        <thead className="bg-fondo text-tenue">
          <tr>
            <th scope="col" className="px-4 py-3 font-medium">
              Vacuna
            </th>
            <th scope="col" className="px-4 py-3 font-medium">
              Aplicada
            </th>
            <th scope="col" className="px-4 py-3 font-medium">
              Próxima dosis
            </th>
            <th scope="col" className="px-4 py-3 font-medium">
              Registró
            </th>
            <th scope="col" className="px-4 py-3 font-medium">
              Estado
            </th>
            <th scope="col" className="px-4 py-3 font-medium">
              Acción
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-borde">
          {vacunas.map((v) => {
            const estado = (v.estado ?? "historica") as
              | "atrasada"
              | "proxima"
              | "al_dia"
              | "historica";
            const pendiente = estado === "atrasada" || estado === "proxima";
            return (
              <tr key={v.id} className="hover:bg-fondo">
                <td className="px-4 py-3 font-semibold">{v.nombre}</td>
                <td className="px-4 py-3">{fechaCorta(v.aplicada)}</td>
                <td className="px-4 py-3">
                  <div className={estado === "atrasada" ? "font-semibold text-error" : ""}>{fechaCorta(v.proxima_dosis)}</div>
                  {pendiente && (
                    <div className="text-xs text-tenue">
                      {plazo(v.dias_restantes)}
                    </div>
                  )}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1">
                    {v.clinica_id ? (
                      <>
                        <Icono
                          n="escudo"
                          className="size-4 shrink-0 text-exito"
                        />
                        <span>{v.clinica}</span>
                      </>
                    ) : (
                      "Vos"
                    )}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <Insignia estado={estado} />
                </td>
                <td className="px-4 py-3">{accion(v)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
