-- Mascota al Día: esquema multi-clínica con seguridad por fila (RLS).

create table clinicas (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  slug text not null unique,
  telefono text,
  telefono_emergencia text,
  whatsapp text,                     -- solo dígitos con código de país, ej. 50622780543
  zona text,
  direccion text,
  horario text,
  atiende_24h boolean not null default false,
  servicios jsonb not null default '[]',  -- [{"nombre": "...", "desde": 18000}] precios en colones
  created_at timestamptz not null default now()
);

-- rol y clinica_id solo los asigna el administrador (service role), nunca el usuario.
create table perfiles (
  id uuid primary key references auth.users on delete cascade,
  nombre text not null default '',
  telefono text,
  rol text not null default 'dueno' check (rol in ('dueno', 'clinica')),
  clinica_id uuid references clinicas on delete set null,
  check ((rol = 'clinica') = (clinica_id is not null))
);

create table mascotas (
  id uuid primary key default gen_random_uuid(),
  dueno_id uuid not null references perfiles on delete cascade,
  nombre text not null,
  especie text not null check (especie in ('perro', 'gato', 'otro')),
  raza text,
  sexo text check (sexo in ('macho', 'hembra')),
  castrado boolean not null default false,
  microchip text,
  peso_kg numeric(5,2) check (peso_kg > 0),
  nacimiento date,
  clinica_id uuid references clinicas on delete set null,  -- veterinaria de confianza
  codigo text not null unique default upper(substr(md5(random()::text), 1, 6)),  -- el dueño lo comparte con la clínica
  created_at timestamptz not null default now()
);
create index on mascotas (dueno_id);

create table vacunas (
  id uuid primary key default gen_random_uuid(),
  mascota_id uuid not null references mascotas on delete cascade,
  clinica_id uuid references clinicas on delete set null,  -- null = la registró el dueño
  nombre text not null,
  aplicada date not null,
  proxima_dosis date,
  lote text,
  registrada_por uuid references perfiles on delete set null default auth.uid(),  -- null si se borró la cuenta; la vacuna queda en el historial
  created_at timestamptz not null default now(),
  check (proxima_dosis is null or proxima_dosis >= aplicada)
);
create index on vacunas (mascota_id, proxima_dosis);

-- Estado derivado de la fecha: nunca se guarda como campo suelto.
-- 'historica' = sin acción pendiente (no tiene próxima dosis o ya hay una aplicación más reciente de la misma vacuna).
create function hoy_cr() returns date language sql stable
as $$ select (now() at time zone 'America/Costa_Rica')::date $$;

create view vacunas_estado with (security_invoker = true) as
select v.*,
  case
    when v.proxima_dosis is null or exists (
      select 1 from vacunas n
      where n.mascota_id = v.mascota_id and lower(n.nombre) = lower(v.nombre) and n.aplicada > v.aplicada
    ) then 'historica'
    when v.proxima_dosis < hoy_cr() then 'atrasada'
    when v.proxima_dosis <= hoy_cr() + 30 then 'proxima'
    else 'al_dia'
  end as estado,
  v.proxima_dosis - hoy_cr() as dias_restantes,
  c.nombre as clinica
from vacunas v left join clinicas c on c.id = v.clinica_id;

-- Helpers (security definer para evitar recursión de RLS).
create function mi_clinica() returns uuid
language sql stable security definer set search_path = public, pg_temp
as $$ select clinica_id from perfiles where id = auth.uid() $$;

create function es_dueno_de(m uuid) returns boolean
language sql stable security definer set search_path = public, pg_temp
as $$ select exists (select 1 from mascotas where id = m and dueno_id = auth.uid()) $$;

-- La clínica encuentra una mascota solo con su código y ve datos mínimos.
create function buscar_mascota_por_codigo(p_codigo text)
returns table (id uuid, nombre text, especie text, raza text)
language sql stable security definer set search_path = public, pg_temp
as $$
  select m.id, m.nombre, m.especie, m.raza from mascotas m
  where mi_clinica() is not null and m.codigo = upper(trim(p_codigo))
$$;

-- El código que comparte el dueño le da a la clínica el historial completo de esa mascota.
create function historial_por_codigo(p_codigo text)
returns table (nombre text, aplicada date, proxima_dosis date, clinica text)
language sql stable security definer set search_path = public, pg_temp
as $$
  select v.nombre, v.aplicada, v.proxima_dosis, c.nombre
  from mascotas m join vacunas v on v.mascota_id = m.id left join clinicas c on c.id = v.clinica_id
  where mi_clinica() is not null and m.codigo = upper(trim(p_codigo))
  order by v.aplicada desc
$$;

-- Al registrarse siempre es dueño, sin importar lo que mande el cliente.
create function crear_perfil() returns trigger
language plpgsql security definer set search_path = public, pg_temp
as $$
begin
  insert into perfiles (id, nombre) values (new.id, coalesce(new.raw_user_meta_data->>'nombre', ''));
  return new;
end $$;
create trigger al_registrarse after insert on auth.users
  for each row execute function crear_perfil();

alter table clinicas enable row level security;
alter table perfiles enable row level security;
alter table mascotas enable row level security;
alter table vacunas enable row level security;

-- Directorio público de clínicas.
create policy clinicas_leer on clinicas for select using (true);
create policy clinicas_editar on clinicas for update using (id = mi_clinica());

create policy perfiles_propio on perfiles for select using (id = auth.uid());
create policy perfiles_editar on perfiles for update using (id = auth.uid());
revoke update on perfiles from authenticated, anon;
grant update (nombre, telefono) on perfiles to authenticated;

create policy mascotas_dueno on mascotas for all
  using (dueno_id = auth.uid()) with check (dueno_id = auth.uid());

-- El dueño ve todo el historial, pero solo edita lo que él mismo registró.
create policy vacunas_dueno_leer on vacunas for select using (es_dueno_de(mascota_id));
create policy vacunas_dueno_escribir on vacunas for all
  using (es_dueno_de(mascota_id) and clinica_id is null)
  with check (es_dueno_de(mascota_id) and clinica_id is null and registrada_por = auth.uid());
create policy vacunas_clinica_leer on vacunas for select
  using (clinica_id is not null and clinica_id = mi_clinica());
create policy vacunas_clinica_crear on vacunas for insert
  with check (clinica_id = mi_clinica() and registrada_por = auth.uid());
