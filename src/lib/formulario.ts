import { startTransition, type FormEvent } from "react";

/**
 * Envía el formulario a una acción de useActionState sin que React 19 lo vacíe:
 * con <form action> React lo resetea al terminar, incluso si hubo error, y la persona pierde lo escrito.
 */
export const enviarSinVaciar = (accion: (datos: FormData) => void) => (e: FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  const datos = new FormData(e.currentTarget);
  startTransition(() => accion(datos));
};
