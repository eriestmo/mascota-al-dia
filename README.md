# Mascota al Día

Carné de vacunas digital para perros y gatos. El dueño ve qué le toca a cada mascota y cuándo; la clínica registra las vacunas que aplica y le llegan al dueño al instante.

Proyecto de SC-305 Diseño de Interfaz Gráfica de Usuarios (Grupo 7), hecho a partir del prototipo en Figma, con la Clínica Veterinaria San Juan como primera clínica.

**En línea:** https://mascota-al-dia.vercel.app

## Qué hace

**Dueños de mascotas**
- Inicio con las próximas fechas (lo atrasado primero) y botón de emergencias 24/7.
- Perfil de cada mascota y su carné: atrasada, próxima, al día (con ícono y texto, no solo color).
- Registrar una vacuna en dos pasos, con la próxima dosis sugerida y confirmación antes de guardar.
- Directorio y ficha de veterinarias (horario, servicios, precios de referencia, llamar, WhatsApp, cómo llegar).
- Solicitar cita desde la ficha: mascota, motivo, fecha y hora preferidas y comentario; queda guardada como "Por confirmar" y la clínica confirma por WhatsApp. Sin pagos.
- Mi cuenta con interruptores de avisos por correo y por WhatsApp.
- Código de 6 caracteres por mascota para compartir el historial con la clínica.

**Clínicas**
- Buscan la mascota con el código que les dicta el dueño, ven su historial y registran vacunas.
- Cada clínica ve solo lo que ella registró; el dueño ve todo, pero no puede editar lo que registró la clínica.

## Tecnología

- Next.js 16 (App Router) y Tailwind CSS 4, en Vercel.
- Supabase: Postgres con seguridad por fila (RLS), autenticación por correo.
- Sin otras dependencias.

## Correr en local

Requisitos: Node 20+, Docker y la CLI de Supabase.

```bash
npm install
supabase start                 # base de datos local con el esquema y las clínicas
supabase status -o env         # copiar API_URL, ANON_KEY y SERVICE_ROLE_KEY a .env.local
npm run demo                   # cuentas de ejemplo (dueño y clínica)
# o bien: supabase/datos_ficticios.sql (Valeria, Carlos y Marta con Rocky, Canela y Michi)
npm run dev                    # http://localhost:3000
```

`.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...    # solo para scripts, nunca para la app
```

## Pruebas

```bash
npm test
```

- Lógica de fechas, estados y el flujo de registro de vacunas (`src/lib/logica.test.ts`).
- Seguridad de la base de datos contra Supabase local (`scripts/probar-rls.mjs`): que nadie vea ni edite lo ajeno.

## Estructura

```
supabase/migrations/   esquema, seguridad por fila y funciones
src/lib/               lógica sin interfaz (fechas, estados, flujo de registro)
src/app/(app)/         pantallas con sesión
src/app/login/         ingreso y registro
src/components/        piezas de interfaz compartidas
scripts/               datos de ejemplo, prueba de seguridad, alta de personal de clínica
```

## Dar acceso a una clínica

La persona se registra en la app como cualquier usuario. Luego, con las claves de producción:

```bash
node --env-file=.env.produccion scripts/hacer-clinica.mjs correo@clinica.com san-juan
```
