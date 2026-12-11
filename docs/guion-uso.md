# Guion de uso y demostración · Mascota al Día

Paso a paso para mostrar la aplicación (presentación o video) y para correr las 4 tareas de la prueba de usabilidad. Toma unos 8 a 10 minutos.

**Datos de la demostración** (todos ficticios):
- **Cuenta:** carlos@demo.local, contraseña demo-2026 (Carlos Rodríguez).
- **Mascotas iniciales:** Rocky (perro, Labrador) y Michi (gato). Canela no viene creada a propósito, porque agregarla es la tarea T3.
- **Clínica:** Clínica Veterinaria San Juan, Tres Ríos, La Unión. Lunes a sábado de 8:00 a.m. a 8:30 p.m., emergencias 24/7, consulta desde ₡18 000.

## 0. Preparar (solo la persona que presenta)

1. En la carpeta del proyecto, en la rama `eriestmo/veterinaria-web-app-universidad`, instale las dependencias:
   ```bash
   npm ci
   ```
2. Levante la base de datos local:
   ```bash
   npx supabase start
   ```
3. Cree el archivo `.env.local` con la URL y las claves locales que imprime ese comando.
4. Cree o reinicie la cuenta de demostración. Esto también se usa entre una sesión de prueba y la siguiente, para que todo quede como al inicio:
   ```bash
   npm run demo
   ```
5. Arranque la app:
   ```bash
   npm run dev
   ```
6. Abra http://localhost:3000 en el celular o en el navegador.
7. Para verla como celular en la computadora: abra las herramientas del navegador (F12), active el modo dispositivo y ponga un ancho de 390 px.

## 1. Guion de presentación

| # | Pantalla | Acción | Qué decir |
|---|---|---|---|
| 1 | M8 Iniciar sesión | Escribir carlos@demo.local / demo-2026 → **Ingresar** | "La puerta de entrada no lleva barra inferior porque es antes de iniciar sesión." |
| 2 | M9 Crear cuenta | (Opcional) Tocar **Creá tu cuenta** y mostrar el formulario, luego volver | "Pedimos el WhatsApp porque es el canal de los avisos; los recordatorios vienen encendidos pero se pueden apagar." |
| 3 | M1 Inicio | Recorrer de arriba abajo | "Las próximas fechas van por urgencia. Arriba está la alerta de la desparasitación atrasada de Rocky y la línea de emergencias 24/7, que también está fija en la barra superior." |
| 4 | M2 Perfil | Tocar la tarjeta de **Rocky** | "Cada animal tiene su perfil, y el selector siempre deja claro de cuál mascota hablamos." |
| 5 | M3 Vacunas | Pestaña **Vacunas** | "Cada estado lleva ícono y texto, no solo color: Atrasada, Próxima, Al día." |
| 6 | M4 → M5 | Tarea T1 (sección 2) | "El formulario usa listas en vez de texto libre y sugiere la próxima dosis. Antes de guardar hay una confirmación." |
| 7 | M6 → M7 → M11 | Tarea T2 | "El filtro Abierta ahora usa el horario de cada clínica y la hora de Costa Rica. La cita queda por confirmar; la clínica la confirma por WhatsApp." |
| 8 | M10 | Tarea T3 | "Agregar mascota: listas e interruptor, sin texto libre innecesario." |
| 9 | M12 | Tarea T4 | "Mi cuenta deja escoger por dónde llegan los avisos." |
| 10 | Escritorio | Ensanchar la ventana a 1440 px | "Mismas pantallas, reacomodadas: navegación arriba, calendario y emergencias en una columna a la derecha." |

## 2. Tareas de la prueba de usabilidad

Lea el escenario en voz alta tal como está. No ayude a la persona. Anote si completa la tarea, cuánto tiempo tarda y los toques fuera del camino esperado. Al terminar cada tarea, pídale una calificación de facilidad del 1 al 7.

### T1 · Registrar una vacuna a Rocky
> "Hoy le pusieron a Rocky la vacuna múltiple. Regístrela en la plataforma."

Camino esperado:
1. En Inicio, toque **Registrar vacuna** (en Accesos rápidos o desde la alerta).
2. **Mascota**: Rocky.
3. **Vacuna o tratamiento**: Polivalente (DHPPi + L).
4. **Fecha de aplicación**: hoy. La próxima dosis se sugiere sola, un año después.
5. Toque **Continuar** para pasar a la confirmación (M5).
6. Toque **Guardar vacuna**.

**Éxito:** llega a Vacunas (M3) y ve la Polivalente guardada.

### T2 · Pedir cita en una veterinaria abierta
> "Necesita una veterinaria abierta cerca de su casa. Escoja una y pida cita para Rocky."

Camino esperado:
1. Toque la pestaña **Veterinarias** (M6).
2. Toque el filtro **Abierta ahora**.
3. En la Clínica Veterinaria San Juan, toque **Ver ficha** (M7).
4. Toque **Solicitar cita** (M11).
5. **Mascota**: Rocky. Elija motivo, fecha y hora.
6. Toque **Enviar solicitud**.

**Éxito:** vuelve a Inicio con el mensaje "Listo, enviaste la solicitud de cita".

> Nota: San Juan abre de lunes a sábado de 8:00 a.m. a 8:30 p.m. Fuera de ese horario, el filtro mostrará solo las clínicas de 24 horas.

### T3 · Agregar a Canela
> "Adoptó a una perrita llamada Canela. Agréguela a su cuenta."

Camino esperado:
1. Toque **Agregar mascota** (en Inicio, Mascotas o Vacunas).
2. **Nombre**: Canela. **Especie**: Perro. **Sexo**: Hembra. Lo demás es opcional.
3. Toque **Guardar**.

**Éxito:** ve el perfil de Canela (M2).

### T4 · Apagar los avisos por correo
> "No quiere recibir avisos por correo, solo por WhatsApp. Cámbielo."

Camino esperado:
1. Toque la pestaña **Cuenta** (M12).
2. Apague **Recordatorios por correo**. Deje encendido **Recordatorios por WhatsApp**.
3. Toque **Guardar cambios**.

**Éxito:** aparece "Cambios guardados." y el interruptor de correo sigue apagado al recargar la página.

## 3. Al terminar

- Pase el cuestionario SUS de 10 preguntas.
- Antes de la siguiente persona, corra `npm run demo` para dejar todo como al inicio.
- En el navegador, borre las citas que quedaron:
  - en Inicio, toque **Quitar** en cada cita, o
  - borre los datos del sitio en el navegador.

## 4. Si algo falla

| Problema | Solución |
|---|---|
| "Correo o contraseña incorrectos" | Vuelva a correr `npm run demo`. |
| No aparece ninguna veterinaria con Abierta ahora | Es fuera del horario de San Juan. Use el filtro Emergencias 24/7 o quite el filtro. |
| La app no carga | Revise que la base local siga corriendo (`npx supabase start`) y que `npm run dev` siga activo. |
