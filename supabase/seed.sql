-- Clínica San Juan es real; las otras dos y todos los precios son de ejemplo.
insert into clinicas (nombre, slug, telefono, telefono_emergencia, whatsapp, zona, direccion, horario, atiende_24h, servicios) values
 ('Clínica Veterinaria San Juan', 'san-juan', '2278-0543', '2278-0543', '50622780543', 'Tres Ríos, La Unión', 'Tres Ríos, La Unión, Cartago', 'Lunes a sábado, 8:00 a.m. – 8:30 p.m. Fuera de horario: solo emergencias', true,
  '[{"nombre":"Consulta general","desde":18000},{"nombre":"Vacunas","desde":12000},{"nombre":"Limpieza dental","desde":45000},{"nombre":"Castración","desde":60000},{"nombre":"Terapia láser","desde":15000}]'),
 ('Veterinaria Patitas (ejemplo)', 'patitas', '2222-1111', null, null, 'San Rafael, Montes de Oca', 'San Rafael, Montes de Oca', 'Lunes a viernes, 9:00 a.m. – 6:00 p.m.', false,
  '[{"nombre":"Consulta general","desde":15000},{"nombre":"Vacunas","desde":11000}]'),
 ('Hospital Animal del Este (ejemplo)', 'animal-del-este', '2255-9090', '2255-9090', null, 'Curridabat', 'Curridabat', 'Abierto 24 horas', true,
  '[{"nombre":"Consulta general","desde":22000},{"nombre":"Cirugía","desde":90000}]');
