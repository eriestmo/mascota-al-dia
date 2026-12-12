# Manual de usuario · Mascota al Día

Carné de vacunas digital de la **Clínica Veterinaria San Juan** (Tres Ríos, La Unión).
Proyecto SC-305 Diseño de Interfaz Gráfica de Usuarios, Grupo 7. Todos los datos de este manual son de ejemplo.

## 1. Qué es

Mascota al Día le ayuda a llevar las vacunas de sus perros y gatos: le muestra qué le toca a cada mascota y cuándo, le avisa lo atrasado, le deja registrar vacunas, buscar veterinarias y pedir cita.

- Funciona en el celular (diseño de 390 px) y en la computadora (1440 px), con las mismas pantallas reacomodadas.
- Cada estado se muestra con **ícono y texto**, nunca solo con color: Atrasada, Próxima, Al día, Abierta ahora, Cerrada ahora, Por confirmar.

## 2. Cómo se mueve por la app

**En el celular**, abajo hay una barra con 5 pestañas:

| Pestaña | Pantalla |
|---|---|
| Inicio | M1 Inicio |
| Mascotas | M2 Perfil de mascota |
| Vacunas | M3 Vacunas y recordatorios |
| Veterinarias | M6 Buscar veterinarias |
| Cuenta | M12 Mi cuenta |

**En la computadora**, las mismas 5 secciones están en la barra superior.

- El botón rojo **Emergencias 24/7** está siempre arriba a la derecha, en todas las pantallas con sesión. En el celular dice "24/7". Abre el directorio filtrado por las clínicas que atienden emergencias.
- Los formularios (registrar vacuna, agregar mascota, solicitar cita) ocultan la barra inferior para que no se distraiga. Para salir sin guardar, toque la **X** o **Cancelar**.
- El personal de clínica ve otra barra, con 3 pestañas: **Registrar**, **Directorio** y **Cuenta** (vea la sección 9).

## 3. Entrar a la aplicación

### M8 Iniciar sesión
1. Abra la aplicación. Si no ha entrado, verá la pantalla de ingreso.
2. Escriba su **correo** y **contraseña**.
3. Toque **Ingresar**. Llegará a Inicio.

Si el correo o la contraseña no coinciden, aparece el mensaje "Correo o contraseña incorrectos." y lo que escribió no se borra.

Abajo está el enlace **Conocé el piloto gratis**, que lleva a la página para clínicas veterinarias (sección 10).

### M9 Crear cuenta
1. En la pantalla de ingreso, toque **Creá tu cuenta**.
2. Complete **Tu nombre**, **Correo**, **WhatsApp** (opcional, ej. 8888-1234) y **Contraseña** (mínimo 8 caracteres).
3. El interruptor **Recordatorios de vacunas** viene encendido. Puede apagarlo ahora o después en Mi cuenta.
4. Toque **Crear cuenta**. Si la cuenta no necesita confirmación, entra directo a Inicio.
5. Si se pide confirmar el correo, aparece "Te enviamos un correo para confirmar la cuenta". Abra el enlace del correo; si el enlace ya venció o se usó, la app se lo indica y puede ingresar con su correo y contraseña.

## 4. Inicio (M1)

Es el resumen del día:

- **Saludo y fecha de hoy.**
- **Emergencias 24/7**: nombre y teléfono de la veterinaria de confianza de alguna de sus mascotas (o, si no tiene, de la primera clínica con línea de emergencias), con botón **Llamar**.
- **Alerta roja de vacuna atrasada** (si hay una), con el enlace **Ver vacunas**.
- **Citas solicitadas**: las citas que pidió, en estado "Por confirmar", con los botones **Enviar por WhatsApp** y **Quitar**.
- **Próximas fechas**: hasta 6 vacunas pendientes ordenadas por fecha, primero las atrasadas y luego las de los próximos 30 días. Si no hay ninguna, dice "Todo al día".
- **Mis mascotas**: una tarjeta por mascota. Tóquela para ver su perfil.
- **Accesos rápidos**: Registrar vacuna, Buscar veterinaria, Agregar mascota, Compartir historial.
- En la computadora se ve además un **calendario del mes** con las fechas marcadas.
- Si todavía no tiene mascotas, Inicio le muestra el botón **Agregar mascota**.

## 5. Mascotas

### M2 Perfil de mascota
- Arriba hay un selector para cambiar entre mascotas (por ejemplo Rocky y Michi).
- Muestra especie, raza, sexo, castración, fecha de nacimiento con la edad, peso, microchip y veterinaria de confianza. El enlace **Editar** abre el mismo formulario de M10 con los datos cargados.
- **Estado de vacunación**: cuántas vacunas están al día, próximas o atrasadas, y el botón **Ver vacunas**.
- **Compartir historial con el veterinario**:
  - **Carné en PDF para el veterinario** abre el carné imprimible con los datos de la mascota y todas sus vacunas. Toque **Guardar como PDF o imprimir**; en el celular, use Compartir → Imprimir → Guardar como PDF.
  - El **código de 8 caracteres** de la mascota (letras y números, sin símbolos que se confundan). Al dictárselo a la clínica, ella puede ver el historial y registrar vacunas.
- Al final está **Eliminar a (nombre)**. Pide confirmación y borra la mascota con todo su historial; no se puede deshacer.

### M10 Agregar mascota
1. Toque **Agregar mascota** (en Inicio, en Mascotas o en Vacunas).
2. Escriba el **Nombre**.
3. Elija en las listas la **Especie** (Perro, Gato, Otro) y el **Sexo**.
4. Complete los opcionales: raza, fecha de nacimiento, peso, microchip.
5. Si está castrada o esterilizada, encienda el interruptor.
6. Elija la **Veterinaria de confianza** (opcional).
7. Toque **Guardar**. Verá el perfil de la mascota nueva.

## 6. Vacunas

### M3 Vacunas y recordatorios
- Elija la mascota en el selector de arriba.
- Filtros: **Todas**, **Pendientes** y **Aplicadas**, cada uno con su cantidad.
- Cada vacuna aparece con su estado (tarjetas en el celular, tabla en la computadora):
  - **Atrasada**: ícono de alerta, rojo. La próxima dosis ya pasó.
  - **Próxima**: ícono de reloj, amarillo. Le toca en los próximos 30 días.
  - **Al día**: ícono de check, verde.
  - **Aplicada**: dosis sin próxima fecha o que ya se repuso con una aplicación más reciente.
- Si hay una vacuna atrasada, aparece un aviso con el enlace **Solicitar cita**: abre WhatsApp o el teléfono de su veterinaria de confianza, o el directorio si no tiene una.
- Las vacunas que registró usted se pueden eliminar (con confirmación). Las que registró una clínica no se pueden borrar ni editar desde su cuenta.
- Abajo verá si sus avisos por correo están activados, con el enlace a Mi cuenta.

### M4 Registrar vacuna y M5 Confirmación
1. Toque **Registrar vacuna** en Inicio, o en la alerta.
2. Elija la **Mascota**.
3. En **Vacuna o tratamiento**, elija de la lista o escríbala; la lista cambia según si es perro o gato.
4. Ponga la **Fecha de aplicación** (no puede ser futura). Si la vacuna está en la lista, la app **sugiere sola la próxima dosis**; puede cambiarla o dejarla vacía.
5. **Número de lote** es opcional.
6. Toque **Continuar**. Se abre la confirmación (M5) con el resumen.
7. Toque **Guardar vacuna**. Si quiere corregir algo, toque **Volver y editar**.

Si sale con la **X** antes de guardar, no se guarda nada. Si falta un dato o una fecha no es válida, el mensaje aparece debajo del campo. Si falla el guardado, el botón cambia a **Reintentar**.

## 7. Veterinarias

### M6 Buscar veterinarias
- Escriba en el buscador un nombre, un servicio o una zona, y toque **Buscar**.
- Filtros rápidos (tóquelos para activarlos o quitarlos):
  - **Abierta ahora**: solo las que están abiertas en este momento, con la hora de Costa Rica.
  - **Emergencias 24/7**: solo las que atienden emergencias.
- Cada tarjeta muestra la zona, el horario, si está Abierta o Cerrada ahora, y si atiende emergencias. Tiene los botones **Llamar** y **Ver ficha**.
- Si el horario no sigue el formato de la app, no se muestra Abierta ni Cerrada.
- **Limpiar filtros** quita la búsqueda y los filtros.

### M7 Ficha de veterinaria
Ejemplo con la Clínica Veterinaria San Juan:
- Dirección: Tres Ríos, La Unión.
- Horario: lunes a sábado, 8:00 a.m. a 8:30 p.m.
- Atiende emergencias 24/7.
- Botones: **Llamar**, **WhatsApp**, **Cómo llegar** (abre el mapa).
- Mapa de ubicación.
- **Servicios**: la lista de servicios que ofrece, por ejemplo consulta general, vacunas y limpieza dental.
- **Contacto**: teléfono de emergencias, si la clínica tiene.
- Botón principal: **Solicitar cita**.

### M11 Solicitar cita
1. En la ficha, toque **Solicitar cita**.
2. Elija la **Mascota** y el **Motivo** (Vacunación, Consulta general, Desparasitación, Control o chequeo, Otro).
3. Elija la **Fecha preferida** y la **Hora preferida** (mañana, tarde o noche).
4. **Comentario** es opcional.
5. Toque **Enviar solicitud**. Volverá a Inicio con el mensaje "Listo, enviaste la solicitud de cita".
6. En **Citas solicitadas**, toque **Enviar por WhatsApp**. Se abre un mensaje ya escrito para la clínica, que es quien confirma la hora exacta.

## 8. Mi cuenta (M12)

- Edite su **Nombre** y su **WhatsApp**.
- En **Avisos de vacunas** hay dos interruptores:
  - **Recordatorios por correo**: le escribimos 7 días y 1 día antes de cada próxima dosis.
  - **Recordatorios por WhatsApp**: llegan al número de arriba.
- El correo se muestra pero no se puede cambiar desde la app.
- Los cambios de nombre, WhatsApp y recordatorios por correo se guardan al tocar **Guardar cambios**. Aparece "Cambios guardados."
- El interruptor de WhatsApp se aplica al instante, sin tocar Guardar.
- Si su correo es de administrador, verá además el botón **Administración de clínicas** (sección 9).
- **Cerrar sesión** está al final.

## 9. Personal de clínica y administración

### Panel de la clínica (Registrar)
Las cuentas con acceso de clínica entran directo a este panel.
1. Pida al dueño el **código de 8 caracteres** de su mascota.
2. Escríbalo en **Código de la mascota** y toque **Buscar**.
3. Verá el nombre, la especie y la raza de la mascota, y su **historial de vacunas** completo, con quién registró cada una.
4. Toque **Registrar vacuna**. Se abre el mismo registro en dos pasos de M4 y M5, ya con la mascota elegida.
5. Al guardar, vuelve al panel con el mensaje "Vacuna registrada. Ya aparece en el carné del dueño."

Si el código no existe, aparece "No hay ninguna mascota con el código…". El personal de clínica no recibe recordatorios por correo, y su pestaña **Cuenta** no muestra los interruptores de avisos.

### Administración de clínicas
Solo para los correos de administrador. Se abre desde Mi cuenta.
- Lista las clínicas del directorio con el personal que puede registrar vacunas por cada una, y el enlace **Quitar acceso**.
- **Dar acceso a personal de clínica**: la persona primero crea su cuenta en la app; después se escribe su correo y se elige la clínica.
- **Agregar clínica al directorio**: nombre, zona, teléfonos, WhatsApp con código de país, dirección, horario, si atiende emergencias 24/7 y los servicios, uno por línea.

## 10. Página para clínicas veterinarias

En `/clinicas` hay una página pública, sin iniciar sesión, que presenta la app a las clínicas: beneficios, cómo funciona, el piloto gratis por 3 meses y preguntas frecuentes. El botón **Quiero el piloto gratis** abre un mensaje de WhatsApp ya escrito; si el número de contacto no está configurado, dice "Contacto disponible pronto".

## 11. Preguntas frecuentes

**¿Por qué una vacuna sale "Atrasada"?**
Su próxima dosis ya pasó. Toque la alerta para ver cuál es y pida cita.

**¿Cómo comparto el historial con la clínica?**
Dele el código de su mascota, que está en su perfil (M2).

**¿La cita queda confirmada al enviarla?**
No. Queda "Por confirmar" hasta que la clínica le responda por WhatsApp o teléfono.

**¿Puedo editar una vacuna que registró la clínica?**
No. Las vacunas que registró la clínica no se pueden borrar ni editar desde la cuenta del dueño.

**¿Puedo editar una vacuna que registré yo?**
Puede eliminarla y registrarla de nuevo con los datos correctos.

## 12. Limitaciones de esta versión

- Las citas solicitadas y el interruptor de WhatsApp se guardan solo en el navegador donde se usaron.
- Todavía no se envían avisos por WhatsApp; el interruptor deja guardada la preferencia.
- La solicitud de cita no llega sola a la clínica: se envía por WhatsApp desde Citas solicitadas.
- Aún no están disponibles: recuperar contraseña, cambiar el correo, editar una vacuna ya guardada, foto de la mascota y ayuda o chatbot.
