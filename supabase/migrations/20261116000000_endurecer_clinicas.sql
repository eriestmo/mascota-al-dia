-- Endurece el acceso de las clínicas (revisión de seguridad 2026-11-16):
-- registran solo con el código que dicta el dueño, códigos de 8 caracteres y sin editar el directorio.
-- 1. Sin inserción directa de clínicas: solo por la función con código
DROP POLICY IF EXISTS vacunas_clinica_crear ON vacunas;

-- Registro de vacuna por la clínica, resolviendo la mascota por su código
CREATE OR REPLACE FUNCTION registrar_vacuna_clinica(
    p_codigo   text,
    p_nombre   text,
    p_aplicada date,
    p_proxima  date default null,
    p_lote     text default null
) RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $func$
DECLARE
    v_clinica uuid;
    v_mascota_id uuid;
    v_nombre_clean text;
    v_lote_clean text;
BEGIN
    -- validar que el usuario pertenece a una clínica
    v_clinica := mi_clinica();
    IF v_clinica IS NULL THEN
        RAISE EXCEPTION 'solo personal de clínica';
    END IF;

    -- buscar la mascota por código
    SELECT id INTO v_mascota_id
    FROM mascotas
    WHERE codigo = upper(trim(p_codigo))
    LIMIT 1;

    IF v_mascota_id IS NULL THEN
        RAISE EXCEPTION 'código inválido';
    END IF;

    -- validar nombre no vacío
    v_nombre_clean := coalesce(trim(p_nombre), '');
    IF v_nombre_clean = '' THEN
        RAISE EXCEPTION 'nombre no puede estar vacío';
    END IF;

    -- validar fecha aplicada no futura
    IF p_aplicada > hoy_cr() THEN
        RAISE EXCEPTION 'fecha aplicada no puede ser futura';
    END IF;

    -- validar proxima fecha
    IF p_proxima IS NOT NULL AND p_proxima < p_aplicada THEN
        RAISE EXCEPTION 'fecha de próxima dosis no puede ser anterior a la aplicada';
    END IF;

    -- limpiar lote
    v_lote_clean := nullif(trim(p_lote), '');

    -- insertar la vacuna
    INSERT INTO vacunas (
        mascota_id,
        clinica_id,
        nombre,
        aplicada,
        proxima_dosis,
        lote,
        registrada_por
    ) VALUES (
        v_mascota_id,
        v_clinica,
        v_nombre_clean,
        p_aplicada,
        p_proxima,
        v_lote_clean,
        auth.uid()
    )
    RETURNING id INTO STRICT v_mascota_id;  -- se reutiliza la variable para el id insertado

    RETURN v_mascota_id;
END;
$func$;

-- Solo usuarios con sesión pueden llamarla
REVOKE EXECUTE ON FUNCTION registrar_vacuna_clinica(text, text, date, date, text) FROM public, anon;
GRANT EXECUTE ON FUNCTION registrar_vacuna_clinica(text, text, date, date, text) TO authenticated;

-- 2. Código de 8 caracteres sin símbolos ambiguos, con aleatoriedad criptográfica
CREATE OR REPLACE FUNCTION nuevo_codigo()
RETURNS text
LANGUAGE plpgsql
VOLATILE
AS $$
DECLARE
    alphabet constant text := '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
    bytes bytea;
    result text := '';
    i int;
    idx int;
BEGIN
    bytes := extensions.gen_random_bytes(8);
    FOR i IN 0..7 LOOP
        idx := (get_byte(bytes, i) % 31) + 1;
        result := result || substr(alphabet, idx, 1);
    END LOOP;
    RETURN result;
END;
$$;

-- Nuevo valor por defecto de mascotas.codigo
ALTER TABLE mascotas
    ALTER COLUMN codigo SET DEFAULT nuevo_codigo();

-- Regenera los códigos cortos existentes sin repetir
DO $$
DECLARE
    rec RECORD;
    new_code text;
BEGIN
    FOR rec IN SELECT id FROM mascotas WHERE length(codigo) < 8 LOOP
        LOOP
            new_code := nuevo_codigo();
            EXIT WHEN NOT EXISTS (SELECT 1 FROM mascotas WHERE codigo = new_code);
        END LOOP;
        UPDATE mascotas SET codigo = new_code WHERE id = rec.id;
    END LOOP;
END;
$$;

-- 3. Las clínicas no editan el directorio
DROP POLICY IF EXISTS clinicas_editar ON clinicas;
