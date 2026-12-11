-- Datos ficticios para probar T1 a T4: Valeria, Carlos y Marta con Rocky, Canela y Michi.
-- Correr DESPUÉS de la migración 20261211000000_citas_y_avisos_whatsapp.sql.
-- Idempotente: si una cuenta o mascota ya existe, no la duplica ni la modifica.
-- Antes de pegarlo en el SQL editor, cambiá CAMBIAR-ESTA-CLAVE por una contraseña privada de 12+ caracteres.
-- Las cuentas @demo.local no reciben correos (la ruta de recordatorios las salta).

do $$
declare
  clave constant text := 'CAMBIAR-ESTA-CLAVE';
  sj uuid := (select id from clinicas where slug = 'san-juan');
  cuenta record;
  uid uuid;
  hoy date := hoy_cr();
begin
  if clave = 'CAMBIAR-ESTA-CLAVE' or length(clave) < 12 then
    raise exception 'Cambiá la contraseña de las cuentas demo (12+ caracteres) en la línea "clave".';
  end if;
  if sj is null then raise exception 'No existe la clínica san-juan.'; end if;

  for cuenta in select * from (values
    ('valeria@demo.local', 'Valeria Jiménez', '8888-1001'),
    ('carlos@demo.local', 'Carlos Rodríguez', '8888-1002'),
    ('marta@demo.local', 'Marta Solano', '8888-1003')
  ) as t(correo, nombre, telefono) loop
    if not exists (select 1 from auth.users where email = cuenta.correo) then
      uid := gen_random_uuid();
      insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
        raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
        confirmation_token, email_change, email_change_token_new, recovery_token)
      values (extensions.uuid_nil(), uid, 'authenticated', 'authenticated', cuenta.correo,
        extensions.crypt(clave, extensions.gen_salt('bf')), now(),
        '{"provider":"email","providers":["email"]}',
        jsonb_build_object('nombre', cuenta.nombre, 'telefono', cuenta.telefono), now(), now(), '', '', '', '');
      insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
      values (gen_random_uuid(), uid, uid::text,
        jsonb_build_object('sub', uid::text, 'email', cuenta.correo, 'email_verified', true), 'email', now(), now(), now());
    end if;
  end loop;

  -- Una mascota por persona. Canela es de Valeria para que en T3 Carlos pueda agregar la suya.
  insert into mascotas (dueno_id, nombre, especie, raza, sexo, castrado, peso_kg, nacimiento, clinica_id)
  select u.id, m.nombre, m.especie, m.raza, m.sexo, m.castrado, m.peso, m.nacimiento::date, sj
  from (values
    ('carlos@demo.local', 'Rocky', 'perro', 'Labrador', 'macho', true, 28.0, '2023-02-14'),
    ('valeria@demo.local', 'Canela', 'perro', 'Zaguate', 'hembra', true, 14.0, '2021-10-30'),
    ('marta@demo.local', 'Michi', 'gato', null, 'macho', false, 4.2, '2024-12-01')
  ) as m(correo, nombre, especie, raza, sexo, castrado, peso, nacimiento)
  join auth.users u on u.email = m.correo
  where not exists (select 1 from mascotas x where x.dueno_id = u.id and x.nombre = m.nombre);

  -- Vacunas con los tres estados (atrasada, próxima, al día), solo si la mascota aún no tiene ninguna.
  insert into vacunas (mascota_id, nombre, aplicada, proxima_dosis, clinica_id, registrada_por)
  select x.id, v.nombre, hoy + v.aplicada, hoy + v.proxima, sj, null
  from (values
    ('carlos@demo.local', 'Rocky', 'Desparasitación interna', -108, -16),
    ('carlos@demo.local', 'Rocky', 'Antirrábica', -358, 7),
    ('carlos@demo.local', 'Rocky', 'Polivalente (DHPPi + L)', -245, 120),
    ('valeria@demo.local', 'Canela', 'Antirrábica', -200, 165),
    ('valeria@demo.local', 'Canela', 'Desparasitación externa (pulgas y garrapatas)', -20, 10),
    ('marta@demo.local', 'Michi', 'Triple felina', -337, 28)
  ) as v(correo, mascota, nombre, aplicada, proxima)
  join auth.users u on u.email = v.correo
  join mascotas x on x.dueno_id = u.id and x.nombre = v.mascota
  where not exists (select 1 from vacunas y where y.mascota_id = x.id);
end $$;

-- Comprobar: deben salir 3 cuentas, cada una con su mascota y sus vacunas.
select u.email, p.nombre, p.avisos_correo, p.avisos_whatsapp, m.nombre as mascota, count(v.id) as vacunas
from auth.users u join perfiles p on p.id = u.id
left join mascotas m on m.dueno_id = u.id left join vacunas v on v.mascota_id = m.id
where u.email in ('valeria@demo.local', 'carlos@demo.local', 'marta@demo.local')
group by 1, 2, 3, 4, 5 order by 1;
