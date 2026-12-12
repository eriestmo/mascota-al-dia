# Manual técnico · Mascota al Día

Referencia del código tal como está en la rama `eriestmo/veterinaria-web-app-universidad`. Solo describe lo que existe. Proyecto SC-305 Diseño de Interfaz Gráfica de Usuarios, Grupo 7. Los datos que aparecen son de ejemplo y no se incluyen claves.

## 1. Arquitectura

```
Navegador ──> Vercel (Next.js 16, App Router, Node.js)
               ├─ src/proxy.ts            refresca la sesión y exige login
               ├─ Server Components       leen Supabase con la sesión del usuario (RLS)
               ├─ Server Actions          escriben en Supabase con la sesión del usuario (RLS)
               ├─ /admin                  usa la clave service_role, solo en el servidor
               └─ /api/recordatorios      cron diario de Vercel ──> Supabase (service_role) ──> Brevo (correo)
Supabase: Postgres + Auth (correo y contraseña), seguridad por fila en todas las tablas
```

- **Frontend y backend en una sola app Next.js.** No hay API REST propia: las pantallas son Server Components que consultan Supabase y los formularios llaman Server Actions.
- **La seguridad vive en la base.** La app usa la clave pública (anon) con la sesión del usuario, y las políticas RLS deciden qué filas ve y escribe cada uno. La clave `service_role` solo se usa en `/admin`, en `/api/recordatorios` y en los scripts.
- **Dos roles en `perfiles.rol`:** `dueno` (por defecto) y `clinica` (con `clinica_id`). Además, los administradores se definen por correo en la variable `ADMIN_CORREOS`; no es un rol de la base.
- **Estado de cada vacuna derivado de la fecha** en la vista `vacunas_estado` (`atrasada`, `proxima`, `al_dia`, `historica`); no se guarda como campo.
- **Dependencias de producción:** `next`, `react`, `react-dom`, `@supabase/ssr` y `@supabase/supabase-js`. Estilos con Tailwind CSS 4. Íconos SVG en línea (trazos de Lucide, licencia ISC), sin librería.

## 2. Carpetas

```
src/
  proxy.ts                     middleware de Next.js 16 (sesión y login obligatorio)
  app/
    layout.tsx                 raíz: fuentes, metadatos, <html lang="es-CR">
    globals.css                tema de colores y clases (.tarjeta, .boton, .campo…)
    acciones.ts                Server Actions de dueños y del asistente de vacunas
    error.tsx, not-found.tsx   pantallas de error y 404
    manifest.ts                manifiesto de la PWA
    login/                     M8 ingresar y M9 crear cuenta
    clinicas/                  página pública para clínicas veterinarias
    auth/confirmar/            canje del enlace de confirmación de correo
    api/recordatorios/         cron de recordatorios por correo
    (app)/                     pantallas con sesión (comparten layout y navegación)
      page.tsx                 M1 Inicio
      mascotas/                M2 perfil, M10 agregar/editar, carné imprimible
      vacunas/                 M3 vacunas, M4/M5 registrar
      veterinarias/            M6 directorio, M7 ficha, M11 solicitar cita
      cuenta/                  M12 Mi cuenta
      clinica/                 panel del personal de clínica
      admin/                   administración de clínicas (solo ADMIN_CORREOS)
  components/                  piezas de interfaz compartidas
  lib/                         lógica sin interfaz, clientes de Supabase y tipos
supabase/
  migrations/                  esquema, RLS y funciones (en orden de fecha)
  seed.sql                     clínicas de ejemplo
  config.toml                  configuración de Supabase local
scripts/                       cuentas demo, alta de personal de clínica, prueba de RLS
docs/                          manual de usuario, guion de uso y este manual
vercel.json                    cron de Vercel
next.config.ts                 cacheComponents, partialPrefetching y Tailwind en Turbopack
```

Alias de importación: `@/*` apunta a `src/*` (`tsconfig.json`).

## 3. Referencia por archivo

Formato: **firma**, qué hace y quién la usa. Las páginas (`page.tsx`) son Server Components asíncronos salvo que se indique `"use client"`.

### 3.1 `src/proxy.ts`

- **`proxy(request: NextRequest): Promise<NextResponse>`**. Crea un cliente de Supabase sobre las cookies de la petición, llama `auth.getUser()` para refrescar la sesión y, si no hay usuario y la ruta no es pública, redirige a `/login`. Rutas públicas: `/login`, `/auth/`, `/api/`, `/clinicas`. La usa Next.js en cada petición.
- **`config.matcher`**. Excluye `_next/static`, `_next/image`, `favicon.ico`, `manifest.webmanifest` e imágenes.

### 3.2 `src/lib`

**`supabase.ts`**
- **`servidor(): Promise<SupabaseClient<Database>>`**. Cliente de Supabase para el servidor con las cookies de Next.js; si se llama desde un Server Component, ignora la escritura de cookies (el proxy ya refresca la sesión). Lo usan `acciones.ts`, `auth/confirmar` y `sesion`.
- **`sesion = cache(async () => ({ supabase, user, perfil }))`**. Devuelve el cliente, el usuario y su perfil (`nombre, telefono, rol, clinica_id, avisos_correo`). Sin sesión redirige a `/login`; sin perfil, a `/login?error=perfil`. Memorizada por petición con `React.cache`. La usan todas las páginas de `(app)`, el layout y las Server Actions.

**`admin.ts`** (`server-only`)
- **`clienteAdmin(): SupabaseClient<Database>`**. Cliente con `SUPABASE_SERVICE_ROLE_KEY`, sin sesión persistente; lanza error si falta la variable. Lo usan `admin/page.tsx` y `admin/acciones.ts`.
- Reexporta `aSlug`, `esAdmin` y `parsearServicios` de `admin-puro.ts`.

**`admin-puro.ts`** (sin dependencias de servidor, para poder probarlo con `node --test`)
- **`esAdmin(correo: string | undefined | null): boolean`**. `true` si el correo está en `ADMIN_CORREOS` (lista separada por comas, sin distinguir mayúsculas ni espacios). La usan `cuenta/page.tsx`, `admin/page.tsx` y `admin/acciones.ts`.
- **`aSlug(nombre: string): string`**. Pasa un nombre a slug: minúsculas, sin tildes, guiones, máximo 50 caracteres. La usa `crearClinica`.
- **`parsearServicios(texto: string): { nombre: string }[]`**. Un servicio por línea; ignora líneas vacías, descarta lo que vaya después de `:` y rechaza nombres vacíos o de más de 60 caracteres. La usa `crearClinica`.

**`registro.ts`**. Máquina de estados del asistente "Registrar vacuna" (M4 → M5 → guardado).
- **Tipos:** `Datos` (`mascotaId, nombre, aplicada, proxima, lote, proximaManual`), `Errores`, `Estado` (unión discriminada por `paso`: `formulario`, `confirmacion`, `guardando`, `error`) y `Evento` (`cambiar`, `continuar`, `editar`, `guardar`, `fallo`).
- **`validar(d: Datos, hoy: string): Errores`**. Mascota obligatoria, nombre de 1 a 80 caracteres, fecha aplicada válida y no futura, próxima dosis válida y no anterior a la aplicada. La usan `reducir` y `guardarVacuna`.
- **`inicial(mascotaId: string, hoy: string): Estado`**. Estado inicial en `formulario`. Lo usa `Asistente`.
- **`reducir(s: Estado, ev: Evento): Estado`**. Transiciones. Al cambiar nombre o fecha sugiere la próxima dosis mientras el usuario no la haya escrito a mano; las transiciones que no aplican al paso actual se ignoran. Lo usa `Asistente`.

**`vacunas.ts`**. Fechas como texto ISO `AAAA-MM-DD`.
- **Tipos:** `Especie = "perro" | "gato" | "otro"`, `EstadoVacuna = "atrasada" | "proxima" | "al_dia" | "historica"`.
- **`CATALOGO`**. Vacunas y tratamientos con especies e intervalo en meses (antirrábica, polivalente, Bordetella, triple felina, leucemia felina, desparasitación interna y externa).
- **`vacunasPara(especie: Especie)`**. Filtra el catálogo por especie. La usa `Asistente`.
- **`esFecha(s: string): boolean`**. Valida formato y fecha real. La usan `registro.ts` y `guardarMascota`.
- **`sumarMeses(iso: string, meses: number): string`**. Suma meses ajustando al último día del mes. La usan `sugerirProxima` e Inicio.
- **`sugerirProxima(nombre: string, aplicada: string): string`**. Próxima dosis según el catálogo, o `""`. La usa `reducir`.
- **`hoyCR(): string`**. Fecha de hoy en Costa Rica. La usan varias páginas y acciones.
- **`fechaCorta(iso: string | null): string`**. `dd/mm/aaaa` o `—`.
- **`edad(nacimiento: string | null, hoy?): string`**. "4 meses", "3 años".
- **`plazo(dias: number | null): string`**. "venció hace 16 días", "faltan 7 días", "es hoy".
- **`estadoHorario(horario, ahora?)`** devuelve `{ abierta, texto }` o `null` (texto "Abierto · cierra 8:30 p.m." o "Cerrado · abre 8:00 a.m."); `abiertaAhora` es el atajo booleano. Interpreta "Abierto 24 horas" y "Lunes a sábado, 8:00 a.m. – 8:30 p.m." con la hora de Costa Rica; `null` si el texto no sigue ese formato. La usan el directorio y la ficha.

**`correo.ts`**
- **Tipo `Recordatorio`** (`correo, dueno, mascota, vacuna, proxima_dosis, dias, clinica`).
- **`armarCorreo(r: Recordatorio, urlApp: string): { asunto, html, texto }`**. Asunto según días ("Hoy", "Mañana", "En N días"), cuerpo HTML con los datos escapados y versión de texto plano, con enlaces a `/vacunas` y `/cuenta`. La usa `/api/recordatorios`.
- **`enviarConBrevo(para, c): Promise<void>`**. `POST` a la API de correo transaccional de Brevo con `BREVO_API_KEY` y `CORREO_REMITENTE`, con 15 s de tiempo límite. Lanza error si faltan las variables o la respuesta no es 2xx. La usa `/api/recordatorios`.

**`citas.ts`** (navegador)
- **Tipo `Cita`** (`id, clinica, slug, whatsapp, telefono, mascota, motivo, fecha, hora, comentario`).
- **`leerCitasCrudo()`**, **`suscribirCitas(cb)`**, **`parsearCitas(crudo)`**. Leen y observan la clave `citas` de `localStorage`; `parsearCitas` devuelve `[]` si el JSON no es válido.
- **`guardarCita(c)`**, **`quitarCita(id)`**. Escriben la lista (máximo 20) y disparan el evento `storage`.
- **`mensajeWhatsApp(c): string`**. Texto ya escrito para la clínica.
- Las usan `FormularioCita` y `CitasSolicitadas`.

**`formulario.ts`**
- **`enviarSinVaciar(accion)`**. Manejador `onSubmit` que arma el `FormData` y llama la acción de `useActionState` dentro de `startTransition`, para que React 19 no vacíe el formulario cuando hay error. Lo usan los formularios de login, mascota, cuenta y admin.

**`db.ts`**. Tipos generados de la base (`Database`, `Tables<…>`, `Json`): tablas, vista `vacunas_estado` y funciones RPC. Lo usan los clientes de Supabase y los formularios.

**`logica.test.ts`**. Pruebas con `node --test`: fechas, validación y transiciones de `registro.ts`, correo de recordatorio (HTML escapado), slug, servicios y administradores, y `abiertaAhora` con hora de Costa Rica.

### 3.3 `src/components`

| Componente | Firma | Qué hace | Quién lo usa |
|---|---|---|---|
| `Asistente` (`"use client"`) | `({ mascotas, mascotaInicial, hoy, cancelar, codigo? })` | Registrar vacuna en dos pasos con `useReducer(reducir)`. Mueve el foco al título en cada paso y al error si falla; evita doble envío con un `ref`. Llama `guardarVacuna(datos, codigo)` y navega al destino. | `vacunas/nueva`, `clinica` |
| `BotonImprimir` (`"use client"`) | `()` | Botón que llama `window.print()` con ayuda para guardar en PDF. | `mascotas/[id]/historial` |
| `Calendario` | `({ mes, hoy, eventos })` | Calendario del mes (lunes primero) con puntos por estado de vacuna. | Inicio |
| `CitasSolicitadas` (`"use client"`) | `()` | Lista las citas de `localStorage` con `useSyncExternalStore`; anuncia la recién enviada (`?cita=id`); botones **Enviar por WhatsApp**/**Llamar** y **Quitar**. | Inicio |
| `Eliminar` (`"use client"`) | `({ que: "mascota" \| "vacuna", id, resumen, confirmacion, detalle? })` | Confirmación en dos pasos (`<details>` y botón) con `useActionState` sobre `eliminarMascota` o `eliminarVacuna`. | `mascotas`, `vacunas` |
| `Mapa` | `({ consulta, titulo, className? })` | `<iframe>` de Google Maps con carga diferida. | directorio, ficha |
| `Navegacion` (`"use client"`) | `({ rol, variante: "inferior" \| "superior" })` | 5 pestañas para dueños o 3 para clínicas. La inferior se oculta en rutas que terminan en `/nueva` o `/cita`. | layout `(app)` |
| `TablaVacunas` | `({ vacunas, accion })` | Tabla de vacunas para escritorio. | `vacunas` |
| `ui.tsx`: `Icono` | `({ n: NombreIcono, className? })` | SVG de línea por nombre. | todo |
| `ui.tsx`: `ESTADOS` | `Record<EstadoVacuna, { texto, icono, clase }>` | Texto, ícono y color de cada estado. | `Insignia`, carné |
| `ui.tsx`: `Insignia` | `({ estado, texto? })` | Etiqueta de estado con ícono y texto. | varias |
| `ui.tsx`: `Aviso` | `({ tipo: "error" \| "exito", children })` | Mensaje con `role="alert"` o `role="status"`. | varias |
| `ui.tsx`: `Vacio` | `({ icono, titulo, children })` | Estado vacío. | Inicio, mascotas, vacunas |
| `ui.tsx`: `SelectorMascota` | `({ mascotas, activa, base, vertical? })` | Selector de mascotas con enlaces `?m=id`. | `mascotas`, `vacunas` |
| `ui.tsx`: `TarjetaVacuna` | `({ v: VacunaVista, accion? })` | Tarjeta de vacuna para celular. | `vacunas` |
| `ui.tsx`: `EstadoHorario` | `({ estado: { abierta, texto } \| null })` | "Abierto · cierra 8:30 p.m." o "Cerrado · abre 8:00 a.m."; nada si es `null`. | directorio, ficha |

Hooks: el proyecto no define hooks propios. Usa los de React (`useActionState`, `useReducer`, `useSyncExternalStore`, `useEffect`, `useRef`, `useId`, `useState`) y de Next.js (`useRouter`, `usePathname`, `useSearchParams`).

### 3.4 Server Actions

**`src/app/acciones.ts`** (`"use server"`). Tipo `Resultado = { error?: string; mensaje?: string } | null`.

| Acción | Firma | Qué hace | Quién la usa |
|---|---|---|---|
| `ingresar` | `(_: Resultado, f: FormData)` | `signInWithPassword`; redirige a `/`. | `login/formulario.tsx` |
| `registrarse` | `(_: Resultado, f: FormData)` | Valida nombre y contraseña (8+), `signUp` con `emailRedirectTo` a `/auth/confirmar`. Si hay sesión guarda WhatsApp y avisos; si no, pide confirmar el correo. | `login/formulario.tsx` |
| `salir` | `()` | `signOut` y redirige a `/login`. | `cuenta/page.tsx` |
| `guardarPerfil` | `(_: Resultado, f: FormData)` | Actualiza `nombre`, `telefono` y `avisos_correo` del propio perfil. | `cuenta/formulario.tsx` |
| `guardarMascota` | `(_: Resultado, f: FormData)` | Valida y crea o actualiza (si viene `id`) la mascota; redirige a `/mascotas?m=id`. | `mascotas/nueva/formulario.tsx` |
| `eliminarMascota` | `(_: Resultado, f: FormData)` | Borra la mascota (RLS limita a las propias); redirige a `/mascotas`. | `Eliminar` |
| `guardarVacuna` | `(d: Datos, codigo?: string)` | Revalida con `validar`. Dueño: inserta en `vacunas`. Clínica: llama la RPC `registrar_vacuna_clinica` con el código. Devuelve `{ destino }` o `{ error }` (no usa `redirect` porque se llama fuera de un `<form>`). | `Asistente` |
| `eliminarVacuna` | `(_: Resultado, f: FormData)` | Borra una vacuna propia (RLS impide borrar las de clínica). | `Eliminar` |

**`src/app/(app)/admin/acciones.ts`** (`"use server"`). Cada acción llama `exigirAdmin()`, que lanza error si el correo no está en `ADMIN_CORREOS` y devuelve `clienteAdmin()`.

| Acción | Qué hace |
|---|---|
| `crearClinica(_, f)` | Valida nombre (1 a 80), WhatsApp (8 a 15 dígitos) y servicios; inserta en `clinicas` con slug generado. Slug repetido: "Ya existe una clínica con ese nombre." |
| `darAcceso(_, f)` | Busca la cuenta por correo (`auth.admin.listUsers`, hasta 1000) y pone `rol = 'clinica'` y `clinica_id`. |
| `quitarAcceso(_, f)` | Vuelve el perfil a `rol = 'dueno'` y `clinica_id = null`. |

Las usan los formularios `NuevaClinica`, `DarAcceso` y `QuitarAcceso` de `admin/formularios.tsx`.

### 3.5 Rutas

| Ruta | Archivo | Acceso | Qué hace |
|---|---|---|---|
| `/login` | `login/page.tsx`, `login/formulario.tsx` (`Formulario({ crear })`) | pública | Ingresar o crear cuenta (`?modo=crear`); muestra el error de `?error=confirmacion`. |
| `/clinicas` | `clinicas/page.tsx` (`ParaClinicas`, `Cta`) | pública | Página de venta del piloto gratis; CTA a WhatsApp con `NEXT_PUBLIC_WHATSAPP_VENTAS` (si tiene 8 dígitos le antepone 506). |
| `/auth/confirmar` | `auth/confirmar/route.ts` (`GET`) | pública | Canjea `?code=` por sesión; destinos fijos `/` o `/login?error=confirmacion`. |
| `/api/recordatorios` | `api/recordatorios/route.ts` (`GET`, `maxDuration = 60`) | `Authorization: Bearer CRON_SECRET` | Pide `recordatorios_pendientes()`, envía cada correo con Brevo y lo anota en `recordatorios_enviados`; responde `{ pendientes, enviados, fallidos }`. |
| `/` | `(app)/page.tsx` (`Inicio`) | sesión, dueño | M1. Clínicas se redirigen a `/clinica`. |
| `/mascotas` | `(app)/mascotas/page.tsx` | sesión | M2 perfil, estado de vacunación, código y eliminar. |
| `/mascotas/nueva` | `(app)/mascotas/nueva/page.tsx`, `formulario.tsx` (`FormularioMascota({ mascota, clinicas, hoy })`) | sesión | M10 agregar; con `?id=` edita. |
| `/mascotas/[id]/historial` | `(app)/mascotas/[id]/historial/page.tsx` | sesión | Carné imprimible. |
| `/vacunas` | `(app)/vacunas/page.tsx` | sesión | M3 con filtros `?f=todas\|pendientes\|aplicadas`. |
| `/vacunas/nueva` | `(app)/vacunas/nueva/page.tsx` | sesión | M4/M5; sin mascotas redirige a `/mascotas/nueva`. |
| `/veterinarias` | `(app)/veterinarias/page.tsx` | sesión | M6 con `?q=`, `?a=1` (abierta ahora) y `?e=1` (emergencias). |
| `/veterinarias/[slug]` | `(app)/veterinarias/[slug]/page.tsx` (`Ficha`) | sesión | M7. |
| `/veterinarias/[slug]/cita` | `cita/page.tsx`, `cita/formulario.tsx` (`FormularioCita`) | sesión | M11; guarda la cita en `localStorage` y vuelve a `/?cita=id`. |
| `/cuenta` | `(app)/cuenta/page.tsx`, `formulario.tsx` (`FormularioPerfil`, `Fila`) | sesión | M12. La preferencia de WhatsApp vive en `localStorage` (`avisos_whatsapp`). |
| `/clinica` | `(app)/clinica/page.tsx` | sesión, rol clínica | Busca por `?codigo=`, muestra historial y abre el asistente con `?registrar=1`. |
| `/admin` | `(app)/admin/page.tsx`, `formularios.tsx` (`DarAcceso`, `QuitarAcceso`, `NuevaClinica`, `Mensajes`) | `ADMIN_CORREOS` | Clínicas, personal y altas. Otros usuarios reciben 404. |

Archivos comunes: `layout.tsx` (`RootLayout`, `metadata`, `viewport`), `(app)/layout.tsx` (`AppLayout`, `instant = false`, cabecera con botón de emergencias y navegación), `(app)/loading.tsx` (`Cargando`), `error.tsx` (`ErrorGlobal`, `"use client"`), `not-found.tsx` (`NoEncontrado`), `manifest.ts` (`manifest()`).

### 3.6 Scripts

| Script | Uso | Qué hace |
|---|---|---|
| `scripts/demo.mjs` | `npm run demo` | Borra y recrea las cuentas demo (dueño y clínica), dos mascotas y sus vacunas. Se niega a correr contra una base remota salvo con `--remoto` y `DEMO_CLAVE` (12+ caracteres). En remoto apaga los avisos de las cuentas demo. |
| `scripts/hacer-clinica.mjs` | `node --env-file=<archivo> scripts/hacer-clinica.mjs <correo> <slug>` | Da el rol de clínica a una cuenta existente. |
| `scripts/probar-rls.mjs` | parte de `npm test` | Self-check de RLS contra Supabase local: crea usuarios de prueba y verifica aislamiento entre dueños y clínicas, código de 8 caracteres, RPC de registro, historial por código, recordatorios solo para `service_role` y acceso anónimo solo al directorio. |

## 4. Base de datos

### 4.1 Migraciones (en orden)

1. **`20261115000000_esquema_inicial.sql`**. Tablas `clinicas`, `perfiles`, `mascotas`, `vacunas`; función `hoy_cr()`; vista `vacunas_estado`; funciones `mi_clinica`, `es_dueno_de`, `buscar_mascota_por_codigo`, `historial_por_codigo`, `crear_perfil` y el disparador `al_registrarse`; RLS y políticas.
2. **`20261116000000_endurecer_clinicas.sql`**. Quita la inserción directa de vacunas por clínicas (`vacunas_clinica_crear`) y crea `registrar_vacuna_clinica`; crea `nuevo_codigo()` (8 caracteres) como valor por defecto de `mascotas.codigo` y regenera los códigos cortos; quita `clinicas_editar`.
3. **`20261116010000_recordatorios_correo.sql`**. Columna `perfiles.avisos_correo`, tabla `recordatorios_enviados` y función `recordatorios_pendientes()`.
4. **`20261116020000_recordatorios_confirmados.sql`**. Límites de largo en nombres y lote; `recordatorios_pendientes()` solo incluye correos confirmados.

### 4.2 Tablas y columnas

**`clinicas`**: `id uuid` PK, `nombre text`, `slug text` único, `telefono`, `telefono_emergencia`, `whatsapp` (solo dígitos con código de país), `zona`, `direccion`, `horario` (texto libre), `atiende_24h boolean`, `servicios jsonb` (lista `[{"nombre": "..."}]`), `created_at`.

**`perfiles`**: `id uuid` PK y FK a `auth.users` (cascada), `nombre` (máx. 80), `telefono`, `rol` (`dueno` o `clinica`), `clinica_id` FK a `clinicas`, `avisos_correo boolean` (por defecto `true`). Restricción: `rol = 'clinica'` si y solo si hay `clinica_id`.

**`mascotas`**: `id`, `dueno_id` FK a `perfiles` (cascada), `nombre` (1 a 40), `especie` (`perro`, `gato`, `otro`), `raza`, `sexo` (`macho`, `hembra`), `castrado`, `microchip`, `peso_kg numeric(5,2)` > 0, `nacimiento date`, `clinica_id` (veterinaria de confianza), `codigo text` único (por defecto `nuevo_codigo()`, 8 caracteres), `created_at`.

**`vacunas`**: `id`, `mascota_id` FK (cascada), `clinica_id` (null = la registró el dueño), `nombre` (1 a 80), `aplicada date`, `proxima_dosis date` (no anterior a `aplicada`), `lote` (máx. 40), `registrada_por` FK a `perfiles` (por defecto `auth.uid()`, null si se borra la cuenta), `created_at`.

**`recordatorios_enviados`**: PK (`vacuna_id`, `tipo`), `tipo` (`7d` o `1d`), `enviado_at`. Con RLS y sin políticas: solo `service_role` la usa.

**Vista `vacunas_estado`** (`security_invoker`): columnas de `vacunas` más `estado`, `dias_restantes` y `clinica` (nombre). `historica` si no hay próxima dosis o existe una aplicación más reciente de la misma vacuna; `atrasada` si la próxima dosis ya pasó; `proxima` si cae en los próximos 30 días; si no, `al_dia`.

### 4.3 Funciones SQL

| Función | Tipo | Qué hace | Quién la usa |
|---|---|---|---|
| `hoy_cr()` | `sql stable` | Fecha de hoy en Costa Rica. | vista y funciones |
| `mi_clinica()` | `security definer` | `clinica_id` del usuario actual. | políticas y RPC |
| `es_dueno_de(m uuid)` | `security definer` | Si la mascota es del usuario actual. | políticas de `vacunas` |
| `buscar_mascota_por_codigo(p_codigo)` | `security definer` | `id, nombre, especie, raza` si quien llama es clínica. | `/clinica` |
| `historial_por_codigo(p_codigo)` | `security definer` | Vacunas de esa mascota si quien llama es clínica. | `/clinica` |
| `registrar_vacuna_clinica(p_codigo, p_nombre, p_aplicada, p_proxima?, p_lote?)` | `plpgsql security definer` | Valida rol, código, nombre y fechas, e inserta la vacuna a nombre de la clínica. Solo `authenticated`. | `guardarVacuna` |
| `nuevo_codigo()` | `plpgsql` | 8 caracteres del alfabeto sin símbolos ambiguos, con `gen_random_bytes`. | default de `mascotas.codigo` |
| `crear_perfil()` | disparador | Crea el perfil como `dueno` al registrarse. | `al_registrarse` en `auth.users` |
| `recordatorios_pendientes()` | `security definer` | Vacunas vigentes con próxima dosis entre hoy y 7 días, de dueños con avisos encendidos y correo confirmado, sin recordatorio de ese tipo ya enviado. Solo `service_role`. | `/api/recordatorios` |

### 4.4 Seguridad por fila (RLS)

RLS activa en `clinicas`, `perfiles`, `mascotas`, `vacunas` y `recordatorios_enviados`.

| Tabla | Política | Regla |
|---|---|---|
| `clinicas` | `clinicas_leer` | Lectura pública (directorio). Nadie la edita desde la app; las altas van por `service_role`. |
| `perfiles` | `perfiles_propio`, `perfiles_editar` | Cada uno lee y edita solo su perfil, y solo las columnas `nombre`, `telefono` y `avisos_correo` (`rol` y `clinica_id` no se pueden cambiar con la sesión del usuario). |
| `mascotas` | `mascotas_dueno` | Todo solo sobre las propias. |
| `vacunas` | `vacunas_dueno_leer` | El dueño lee todo el historial de sus mascotas. |
| `vacunas` | `vacunas_dueno_escribir` | El dueño crea, edita y borra solo lo que registró él (`clinica_id is null`). |
| `vacunas` | `vacunas_clinica_leer` | La clínica lee solo lo que registró ella. Para el historial completo usa el código. |

### 4.5 Datos de ejemplo (`supabase/seed.sql`)

Tres clínicas: Clínica Veterinaria San Juan (Tres Ríos, La Unión) y dos de ejemplo. Los servicios son solo nombres. Las cuentas demo y sus mascotas las crea `npm run demo`, no el seed.

### 4.6 Diagrama

```mermaid
erDiagram
  AUTH_USERS ||--|| PERFILES : "crear_perfil()"
  CLINICAS ||--o{ PERFILES : "personal (rol clinica)"
  PERFILES ||--o{ MASCOTAS : "dueno_id"
  CLINICAS ||--o{ MASCOTAS : "veterinaria de confianza"
  MASCOTAS ||--o{ VACUNAS : "mascota_id"
  CLINICAS ||--o{ VACUNAS : "clinica_id (null = dueño)"
  PERFILES ||--o{ VACUNAS : "registrada_por"
  VACUNAS ||--o{ RECORDATORIOS_ENVIADOS : "vacuna_id + tipo"

  CLINICAS {
    uuid id PK
    text slug UK
    jsonb servicios
    bool atiende_24h
  }
  PERFILES {
    uuid id PK
    text rol
    uuid clinica_id FK
    bool avisos_correo
  }
  MASCOTAS {
    uuid id PK
    uuid dueno_id FK
    text codigo UK
    text especie
  }
  VACUNAS {
    uuid id PK
    uuid mascota_id FK
    uuid clinica_id FK
    date aplicada
    date proxima_dosis
  }
  RECORDATORIOS_ENVIADOS {
    uuid vacuna_id PK
    text tipo PK
  }
```

## 5. Publicación con GitHub y Vercel

- **Repositorio:** `github.com/eriestmo/mascota-al-dia`.
- **Ramas:** `main` es la rama de producción. El trabajo se hace en ramas aparte (por ejemplo `eriestmo/veterinaria-web-app-universidad`) y se fusiona a `main` cuando está aprobado.
- **Producción:** el proyecto `mascota-al-dia` de Vercel está enlazado al repositorio con `main` como rama de producción. Hoy un push o merge a `main` compila y puede publicar automáticamente en `mascota-al-dia.vercel.app`.
- **Previews:** cada push a otra rama genera un despliegue Preview con su propia URL; no toca producción.
- **Cron:** `vercel.json` programa `GET /api/recordatorios` todos los días a las 13:00 UTC (7:00 a.m. en Costa Rica). Vercel envía `CRON_SECRET` en la cabecera `Authorization`.

### Variables de entorno (solo nombres)

| Variable | Dónde | Para qué |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | app y scripts | URL del proyecto de Supabase. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | app y scripts | Clave pública; la protección la dan las políticas RLS. |
| `SUPABASE_SERVICE_ROLE_KEY` | servidor y scripts | `/admin`, `/api/recordatorios` y scripts. Nunca en el navegador. |
| `ADMIN_CORREOS` | servidor | Correos de administración, separados por comas. |
| `CRON_SECRET` | servidor | Protege `/api/recordatorios`. |
| `BREVO_API_KEY` | servidor | Envío de correos. |
| `CORREO_REMITENTE` | servidor | Remitente de los recordatorios. |
| `NEXT_PUBLIC_WHATSAPP_VENTAS` | app | Número del botón de `/clinicas`; vacío muestra "Contacto disponible pronto". |
| `VERCEL_PROJECT_PRODUCTION_URL` | la define Vercel | URL base de los enlaces del correo. |
| `DEMO_CLAVE` | scripts | Contraseña de las cuentas demo en una base remota de prueba. |

### Correr en local

Requisitos: Node.js, Docker y la CLI de Supabase.

```bash
npm install
supabase start              # base local: aplica migraciones y seed.sql
supabase status -o env      # copiar URL, clave anon y service_role a .env.local
npm run demo                # cuentas demo
npm run dev                 # http://localhost:3000
```

### Build, lint y pruebas

```bash
npm run build               # next build
npm run lint                # eslint (config de Next.js: core-web-vitals y typescript)
npx tsc --noEmit            # tipos
npm test                    # node --test src/lib/logica.test.ts y scripts/probar-rls.mjs
```

`npm test` necesita Supabase local en marcha (Docker) para la segunda parte. No hay workflows de GitHub Actions: las pruebas se corren a mano.

### Control OPS-4 (propuesto, no aplicado)

OPS-4 es un control de publicación **propuesto y no aplicado**. Hoy el proyecto sigue publicando automáticamente con cada push o merge a `main`. La propuesta es mantener el enlace Git y `main` como rama de producción, pero que los builds de `main` queden como candidatos (**Staged**) sin cambiar el dominio de producción hasta que Eric los promueva desde su cuenta:

1. Probarlo primero en un proyecto de prueba: desactivar **Settings → Environments → Production → Branch Tracking → Auto-assign Custom Production Domains** y comprobar que un push a la rama de producción no cambia el dominio.
2. Si pasa, desactivar el mismo ajuste en el proyecto real en una ventana autorizada, y registrar el ID del despliegue público antes y después de cada merge.
3. Si ese ajuste no sirve, validar en el proyecto de prueba el bloqueo de builds de `main` con `"git": {"deploymentEnabled": {"main": false}}` en `vercel.json`, conservando `crons`.
4. Si una promoción falla, usar Instant Rollback desde la cuenta de Eric.

Ninguno de estos pasos está aplicado en el repositorio ni en Vercel.

## 6. Limitaciones y atajos

Atajos marcados en el código con `shortcut:`, y otras limitaciones conocidas:

- **Citas solo en el navegador** (`src/lib/citas.ts`): se guardan en `localStorage` y se envían a la clínica por WhatsApp. No hay tabla ni bandeja de citas para la clínica.
- **Preferencia de WhatsApp solo en el navegador** (`cuenta/formulario.tsx`): todavía no se envían avisos por WhatsApp.
- **Registro con confirmación de correo** (`acciones.ts`): si hay que confirmar, el WhatsApp y los avisos quedan con los valores por defecto y se cambian luego en Mi cuenta.
- **Texto fijo de `/clinicas`**: el contenido está en el propio archivo.
- **Contraseñas de demo** (`scripts/demo.mjs`): fija en local; en remoto exige `DEMO_CLAVE`.
- **Hasta 1000 usuarios** en `auth.admin.listUsers` (`/admin`, `darAcceso`, scripts): con más cuentas habría que paginar.
- **Horario en texto libre**: `abiertaAhora` solo entiende "Abierto 24 horas" y "Día a día, h:mm a.m. – h:mm p.m."; con otro formato no muestra estado.
- **Servicios como lista de nombres**: las filas creadas antes pueden traer más campos en el JSON de `servicios`; la app solo lee `nombre`.
- **Sin recuperación de contraseña, cambio de correo, edición de vacunas, foto de mascota ni GitHub Actions.**
- **Recordatorios secuenciales**: el cron envía uno por uno dentro de 60 s; un fallo se registra en los logs de Vercel y sigue con los demás.
- **`scripts/hacer-clinica.mjs`** trae una URL de Supabase por defecto si no se define `NEXT_PUBLIC_SUPABASE_URL`; conviene pasarla siempre por archivo de entorno.
