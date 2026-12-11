-- Solicitar cita (M11) y canal de avisos por WhatsApp (M9, M12).
-- Solo agrega: columnas y tabla nuevas, sin DROP ni cambios a columnas existentes. Idempotente:
-- se puede pegar dos veces en el SQL editor sin error.

-- Avisos por WhatsApp: el teléfono del perfil es el número de WhatsApp.
alter table perfiles add column if not exists avisos_whatsapp boolean not null default true;
grant update (avisos_whatsapp) on perfiles to authenticated;

-- Al registrarse guarda también el WhatsApp y las preferencias de aviso del formulario.
-- rol y clinica_id siguen fuera del alcance del cliente.
create or replace function crear_perfil() returns trigger
language plpgsql security definer set search_path = public, pg_temp
as $$
begin
  insert into perfiles (id, nombre, telefono, avisos_correo, avisos_whatsapp) values (
    new.id,
    left(coalesce(new.raw_user_meta_data->>'nombre', ''), 80),
    nullif(left(trim(coalesce(new.raw_user_meta_data->>'telefono', '')), 20), ''),
    coalesce(new.raw_user_meta_data->>'avisos', '') <> 'false',
    coalesce(new.raw_user_meta_data->>'avisos', '') <> 'false'
  );
  return new;
end $$;

-- Solicitud de cita: la clínica la confirma por WhatsApp, así que se guarda una preferencia, no una hora fija.
create table if not exists citas (
  id uuid primary key default gen_random_uuid(),
  dueno_id uuid not null default auth.uid() references perfiles on delete cascade,
  mascota_id uuid not null references mascotas on delete cascade,
  clinica_id uuid not null references clinicas on delete cascade,
  motivo text not null check (char_length(motivo) between 1 and 60),
  fecha date not null,
  hora time not null,
  comentario text check (char_length(comentario) <= 500),
  estado text not null default 'pendiente' check (estado in ('pendiente', 'confirmada', 'cancelada')),
  created_at timestamptz not null default now()
);
create index if not exists citas_dueno_idx on citas (dueno_id, fecha);
create index if not exists citas_clinica_idx on citas (clinica_id, fecha);

alter table citas enable row level security;

-- El dueño ve y crea citas solo para sus propias mascotas; no puede confirmarlas él mismo.
-- La clínica ve las solicitudes que le llegan y cambia su estado.
do $$ begin
  if not exists (select 1 from pg_policies where tablename = 'citas' and policyname = 'citas_dueno_leer') then
    create policy citas_dueno_leer on citas for select using (dueno_id = auth.uid());
  end if;
  if not exists (select 1 from pg_policies where tablename = 'citas' and policyname = 'citas_dueno_crear') then
    create policy citas_dueno_crear on citas for insert
      with check (dueno_id = auth.uid() and es_dueno_de(mascota_id) and estado = 'pendiente' and fecha >= hoy_cr());
  end if;
  if not exists (select 1 from pg_policies where tablename = 'citas' and policyname = 'citas_clinica_leer') then
    create policy citas_clinica_leer on citas for select using (clinica_id = mi_clinica());
  end if;
  if not exists (select 1 from pg_policies where tablename = 'citas' and policyname = 'citas_clinica_estado') then
    create policy citas_clinica_estado on citas for update
      using (clinica_id = mi_clinica()) with check (clinica_id = mi_clinica());
  end if;
end $$;

revoke all on citas from anon;
revoke update on citas from authenticated;
grant select, insert on citas to authenticated;
grant update (estado) on citas to authenticated;
