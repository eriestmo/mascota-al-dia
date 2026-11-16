"use client";

export function BotonImprimir() {
  return (
    <div className="space-y-1">
      <button type="button" onClick={() => window.print()} className="boton">Guardar como PDF o imprimir</button>
      <p className="text-sm text-tenue">En el celular: Compartir → Imprimir → Guardar como PDF. Después lo podés mandar por WhatsApp o correo.</p>
    </div>
  );
}
