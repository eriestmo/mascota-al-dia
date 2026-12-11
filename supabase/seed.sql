-- Clínica San Juan es real; las otras dos son de ejemplo.
insert into clinicas (nombre, slug, telefono, telefono_emergencia, whatsapp, zona, direccion, horario, atiende_24h, servicios) values
 ('Clínica Veterinaria San Juan', 'san-juan', '2278-0543', '2278-0543', '50622780543', 'Tres Ríos, La Unión', 'Tres Ríos, La Unión, Cartago', 'Lunes a sábado, 8:00 a.m. – 8:30 p.m. Fuera de horario: solo emergencias', true,
  '[{"nombre":"Consulta general"},{"nombre":"Vacunas"},{"nombre":"Limpieza dental"},{"nombre":"Castración"},{"nombre":"Terapia láser"}]'),
 ('Veterinaria Patitas (ejemplo)', 'patitas', '2222-1111', null, null, 'San Rafael, Montes de Oca', 'San Rafael, Montes de Oca', 'Lunes a viernes, 9:00 a.m. – 6:00 p.m.', false,
  '[{"nombre":"Consulta general"},{"nombre":"Vacunas"}]'),
 ('Hospital Animal del Este (ejemplo)', 'animal-del-este', '2255-9090', '2255-9090', null, 'Curridabat', 'Curridabat', 'Abierto 24 horas', true,
  '[{"nombre":"Consulta general"},{"nombre":"Cirugía"}]');
