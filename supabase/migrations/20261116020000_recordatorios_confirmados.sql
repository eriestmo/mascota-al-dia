-- Revisión de seguridad: los recordatorios solo van a correos confirmados (nadie puede
-- usar la app para escribirle a un correo ajeno) y los textos que viajan en el correo
-- tienen largo acotado.
alter table mascotas add constraint mascotas_nombre_largo check (char_length(nombre) between 1 and 40);
alter table vacunas add constraint vacunas_nombre_largo check (char_length(nombre) between 1 and 80);
alter table vacunas add constraint vacunas_lote_largo check (lote is null or char_length(lote) <= 40);
alter table perfiles add constraint perfiles_nombre_largo check (char_length(nombre) <= 80);

create or replace function recordatorios_pendientes()
returns table (
  vacuna_id uuid,
  tipo text,
  correo text,
  dueno text,
  mascota text,
  vacuna text,
  proxima_dosis date,
  dias integer,
  clinica text
)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select
    v.id as vacuna_id,
    case
      when v.proxima_dosis - hoy_cr() <= 1 then '1d'
      else '7d'
    end as tipo,
    u.email as correo,
    p.nombre as dueno,
    m.nombre as mascota,
    v.nombre as vacuna,
    v.proxima_dosis,
    (v.proxima_dosis - hoy_cr())::integer as dias,
    c.nombre as clinica
  from vacunas v
  join mascotas m on v.mascota_id = m.id
  join perfiles p on m.dueno_id = p.id
  join auth.users u on p.id = u.id
  left join clinicas c on m.clinica_id = c.id
  where v.proxima_dosis is not null
    and u.email is not null
    and u.email_confirmed_at is not null
    and v.proxima_dosis between hoy_cr() and hoy_cr() + 7
    and not exists (
      select 1
      from vacunas n
      where n.mascota_id = v.mascota_id
        and lower(n.nombre) = lower(v.nombre)
        and n.aplicada > v.aplicada
    )
    and p.avisos_correo = true
    and not exists (
      select 1
      from recordatorios_enviados re
      where re.vacuna_id = v.id
        and re.tipo = case
                        when v.proxima_dosis - hoy_cr() <= 1 then '1d'
                        else '7d'
                      end
    )
  order by correo, v.proxima_dosis;
$$;

