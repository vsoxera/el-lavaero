-- El Lavaero — mapa de la finca: límites, zonas (con geometría) y árboles.
-- Aplicar a mano en el SQL Editor de Supabase DESPUÉS de schema.sql.
-- Antes de ejecutar: confirmar en Database → Extensions que PostGIS está
-- disponible para este proyecto (algunos planes requieren activarla ahí).

create extension if not exists postgis;

alter table zonas
  add column if not exists geom geometry(Polygon, 4326),
  add column if not exists area_m2 numeric;

create table if not exists limite_finca (
  id uuid primary key default gen_random_uuid(),
  geom geometry(Polygon, 4326),
  fuente text check (fuente in ('catastro','sigpac','manual')),
  referencia_catastral text,
  fecha_establecido date default current_date,
  created_at timestamptz default now()
);

create table if not exists arboles (
  id uuid primary key default gen_random_uuid(),
  zona_id uuid references zonas(id) on delete set null,
  especie text not null,
  variedad text,
  geom geometry(Point, 4326),
  fecha_plantacion date,
  notas text,
  created_at timestamptz default now()
);

-- area_m2 no puede ser una columna generada: ST_Area(geography) es STABLE,
-- no IMMUTABLE (Postgres exige IMMUTABLE para "generated always as").
-- Se recalcula con un trigger en cada inserción/actualización de geom.
create or replace function trg_zonas_area_fn() returns trigger as $$
begin
  if new.geom is not null then
    new.area_m2 := ST_Area(geography(new.geom));
  else
    new.area_m2 := null;
  end if;
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_zonas_area on zonas;
create trigger trg_zonas_area
  before insert or update of geom on zonas
  for each row execute function trg_zonas_area_fn();

-- ── Lectura: vistas que exponen la geometría como GeoJSON ─────────
-- PostgREST no maneja bien columnas "geometry" crudas, así que las tablas
-- con geom se leen a través de estas vistas y se escriben vía las funciones
-- upsert_* de abajo (nunca con .from(tabla).insert/update directo sobre geom).
create or replace view zonas_geojson as
  select id, nombre, tipo, cultivo_id, area_m2, created_at,
         case when geom is not null then ST_AsGeoJSON(geom)::json end as geom_geojson
  from zonas;

create or replace view arboles_geojson as
  select id, zona_id, especie, variedad, fecha_plantacion, notas, created_at,
         case when geom is not null then ST_AsGeoJSON(geom)::json end as geom_geojson
  from arboles;

create or replace view limite_finca_geojson as
  select id, fuente, referencia_catastral, fecha_establecido, created_at,
         case when geom is not null then ST_AsGeoJSON(geom)::json end as geom_geojson
  from limite_finca;

-- ── Escritura: funciones RPC que aceptan GeoJSON ──────────────────
create or replace function upsert_zona(
  p_id uuid, p_nombre text, p_tipo text, p_cultivo_id uuid, p_geojson jsonb
) returns zonas as $$
declare v_row zonas;
begin
  if p_id is null then
    insert into zonas (nombre, tipo, cultivo_id, geom)
    values (p_nombre, p_tipo, p_cultivo_id, ST_SetSRID(ST_GeomFromGeoJSON(p_geojson::text), 4326))
    returning * into v_row;
  else
    update zonas set
      nombre = p_nombre,
      tipo = p_tipo,
      cultivo_id = p_cultivo_id,
      geom = ST_SetSRID(ST_GeomFromGeoJSON(p_geojson::text), 4326)
    where id = p_id
    returning * into v_row;
  end if;
  return v_row;
end;
$$ language plpgsql;

create or replace function upsert_arbol(
  p_id uuid, p_zona_id uuid, p_especie text, p_variedad text,
  p_fecha_plantacion date, p_notas text, p_geojson jsonb
) returns arboles as $$
declare v_row arboles;
begin
  if p_id is null then
    insert into arboles (zona_id, especie, variedad, fecha_plantacion, notas, geom)
    values (p_zona_id, p_especie, p_variedad, p_fecha_plantacion, p_notas,
            ST_SetSRID(ST_GeomFromGeoJSON(p_geojson::text), 4326))
    returning * into v_row;
  else
    update arboles set
      zona_id = p_zona_id,
      especie = p_especie,
      variedad = p_variedad,
      fecha_plantacion = p_fecha_plantacion,
      notas = p_notas,
      geom = ST_SetSRID(ST_GeomFromGeoJSON(p_geojson::text), 4326)
    where id = p_id
    returning * into v_row;
  end if;
  return v_row;
end;
$$ language plpgsql;

create or replace function upsert_limite_finca(
  p_id uuid, p_fuente text, p_referencia_catastral text,
  p_fecha_establecido date, p_geojson jsonb
) returns limite_finca as $$
declare v_row limite_finca;
begin
  if p_id is null then
    insert into limite_finca (fuente, referencia_catastral, fecha_establecido, geom)
    values (p_fuente, p_referencia_catastral, p_fecha_establecido,
            ST_SetSRID(ST_GeomFromGeoJSON(p_geojson::text), 4326))
    returning * into v_row;
  else
    update limite_finca set
      fuente = p_fuente,
      referencia_catastral = p_referencia_catastral,
      fecha_establecido = p_fecha_establecido,
      geom = ST_SetSRID(ST_GeomFromGeoJSON(p_geojson::text), 4326)
    where id = p_id
    returning * into v_row;
  end if;
  return v_row;
end;
$$ language plpgsql;

-- ── RLS + grants (misma política abierta que el resto de la app v1) ─
alter table limite_finca enable row level security;
alter table arboles enable row level security;

drop policy if exists allow_all_limite_finca on limite_finca;
create policy allow_all_limite_finca on limite_finca for all to anon using (true) with check (true);

drop policy if exists allow_all_arboles on arboles;
create policy allow_all_arboles on arboles for all to anon using (true) with check (true);

grant select, insert, update, delete on limite_finca, arboles to anon;
grant select on zonas_geojson, arboles_geojson, limite_finca_geojson to anon;
grant execute on function upsert_zona(uuid, text, text, uuid, jsonb) to anon;
grant execute on function upsert_arbol(uuid, uuid, text, text, date, text, jsonb) to anon;
grant execute on function upsert_limite_finca(uuid, text, text, date, jsonb) to anon;
