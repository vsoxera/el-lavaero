-- El Lavaero — esquema base (sin PostGIS; eso llega en migration_v1_mapa.sql)
-- Aplicar a mano en el SQL Editor de Supabase.

create extension if not exists pgcrypto;

-- ── zonas ──────────────────────────────────────────────────────────
-- La columna cultivo_id se añade después de crear "cultivos" (FK circular).
create table if not exists zonas (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  tipo text not null default 'otro' check (tipo in ('cultivo','bosque','acceso','edificacion','otro')),
  created_at timestamptz default now()
);

-- ── cultivos ───────────────────────────────────────────────────────
create table if not exists cultivos (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  tipo text,
  variedad text,
  zona_id uuid references zonas(id) on delete set null,
  superficie numeric,
  fecha_siembra date,
  estado text not null default 'activo' check (estado in ('activo','finalizado')),
  notas text,
  created_at timestamptz default now()
);

alter table zonas add column if not exists cultivo_id uuid references cultivos(id) on delete set null;

-- ── cuidados (bitácora por cultivo) ───────────────────────────────
create table if not exists cuidados (
  id uuid primary key default gen_random_uuid(),
  cultivo_id uuid not null references cultivos(id) on delete cascade,
  tipo text not null check (tipo in ('riego','abonado','poda','tratamiento','fertilizacion','fitosanitario')),
  fecha date not null default current_date,
  producto_usado text,
  cantidad text,
  notas text,
  created_at timestamptz default now()
);
create index if not exists idx_cuidados_cultivo on cuidados(cultivo_id, fecha desc);

-- ── tareas (agenda de procesos) ───────────────────────────────────
create table if not exists tareas (
  id uuid primary key default gen_random_uuid(),
  titulo text not null,
  tipo text,
  cultivo_id uuid references cultivos(id) on delete set null,
  zona_id uuid references zonas(id) on delete set null,
  fecha_inicio date not null,
  fecha_fin date,
  recurrencia text not null default 'ninguna' check (recurrencia in ('ninguna','semanal','mensual','anual')),
  estado text not null default 'pendiente' check (estado in ('pendiente','hecho')),
  descartado_hasta date,
  notas text,
  created_at timestamptz default now()
);
create index if not exists idx_tareas_fecha on tareas(fecha_inicio);

-- ── recursos (insumos / maquinaria / proveedores) ─────────────────
create table if not exists recursos (
  id uuid primary key default gen_random_uuid(),
  tipo text not null check (tipo in ('insumo','maquinaria','proveedor')),
  nombre text not null,
  descripcion text,
  stock numeric,
  unidad text,
  coste numeric,
  proveedor_id uuid references recursos(id) on delete set null,
  created_at timestamptz default now()
);

-- ── métodos (catálogo de técnicas de cultivo) ─────────────────────
create table if not exists metodos (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  descripcion text,
  pasos jsonb not null default '[]'::jsonb,
  cultivo_tipo text,
  created_at timestamptz default now()
);

-- ── fotos (polimórfica: se adjunta a cualquier entidad) ───────────
create table if not exists fotos (
  id uuid primary key default gen_random_uuid(),
  entidad_tipo text not null,
  entidad_id uuid not null,
  storage_path text not null,
  url text not null,
  created_at timestamptz default now()
);
create index if not exists idx_fotos_entidad on fotos(entidad_tipo, entidad_id);

-- ── banco_media (banco de medios global, buscable) ────────────────
create table if not exists banco_media (
  id uuid primary key default gen_random_uuid(),
  storage_path text not null,
  url text not null,
  tipo text default 'foto',
  entidad_tipo text,
  entidad_id uuid,
  entidad_nombre text,
  modulo text,
  archivo_nombre text,
  created_at timestamptz default now()
);
create index if not exists idx_banco_media_entidad on banco_media(entidad_tipo, entidad_id);
create index if not exists idx_banco_media_created on banco_media(created_at desc);
create index if not exists idx_banco_media_modulo on banco_media(modulo);

-- ── RLS: app de un solo usuario sin login (v1) ────────────────────
-- Revisar antes de que la use más de una persona o quede expuesta públicamente.
do $$
declare
  t text;
begin
  for t in select unnest(array['zonas','cultivos','cuidados','tareas','recursos','metodos','fotos','banco_media'])
  loop
    execute format('alter table %I enable row level security;', t);
    execute format('drop policy if exists %I on %I;', 'allow_all_' || t, t);
    execute format('create policy %I on %I for all to anon using (true) with check (true);', 'allow_all_' || t, t);
    execute format('grant select, insert, update, delete on %I to anon;', t);
  end loop;
end $$;

-- ── Storage ────────────────────────────────────────────────────────
-- Crear manualmente en el dashboard de Supabase (Storage → New bucket):
--   nombre: media
--   público: sí (lectura pública de fotos/documentos)
-- No es posible crear buckets por SQL plano en todos los proyectos; si tu
-- proyecto lo permite, puedes usar storage.create_bucket('media', public => true).
