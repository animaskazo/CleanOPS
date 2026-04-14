-- ============================================================
-- CleanOps — Schema completo para Supabase
-- Pega este script en: Supabase → SQL Editor → New query → Run
-- ============================================================

-- ── Extensiones ──────────────────────────────────────────────
create extension if not exists "uuid-ossp";

-- ── Tabla: properties ────────────────────────────────────────
create table if not exists properties (
  id          uuid primary key default uuid_generate_v4(),
  name        text not null,
  ical_url_1  text,
  ical_url_2  text,
  ical_url_3  text,
  synced      boolean default false,
  last_sync   timestamptz,
  created_at  timestamptz default now()
);

-- ── Tabla: cleaners ──────────────────────────────────────────
create table if not exists cleaners (
  id          uuid primary key default uuid_generate_v4(),
  name        text not null,
  phone       text,
  email       text,
  zone        text,
  active      boolean default true,
  days        integer[] default '{1,2,3,4,5}',
  notes       text,
  created_at  timestamptz default now()
);

-- ── Tabla: operations ────────────────────────────────────────
create table if not exists operations (
  id           uuid primary key default uuid_generate_v4(),
  prop_id      uuid references properties(id) on delete cascade,
  cleaner_id   uuid references cleaners(id) on delete set null,
  uid          text unique,
  date         date not null,
  checkout     time default '11:00',
  check_in     date,
  status       text not null default 'pending'
                 check (status in ('pending', 'assigned', 'done')),
  schedule_day text default 'today'
                 check (schedule_day in ('today', 'tomorrow')),
  source       text default 'manual'
                 check (source in ('manual', 'ical')),
  guest_phone  text,
  booking_url  text,
  created_at   timestamptz default now(),
  updated_at   timestamptz default now()
);

-- ── Trigger: updated_at automático ───────────────────────────
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists operations_updated_at on operations;
create trigger operations_updated_at
  before update on operations
  for each row execute function set_updated_at();

-- ── Índices ───────────────────────────────────────────────────
create index if not exists idx_operations_date     on operations(date);
create index if not exists idx_operations_prop_id  on operations(prop_id);
create index if not exists idx_operations_cleaner  on operations(cleaner_id);
create index if not exists idx_operations_status   on operations(status);
create index if not exists idx_operations_uid      on operations(uid);

-- ── RLS desactivado (solo tú usas la app por ahora) ──────────
alter table properties  disable row level security;
alter table cleaners    disable row level security;
alter table operations  disable row level security;

-- ── Realtime ─────────────────────────────────────────────────
alter publication supabase_realtime add table properties;
alter publication supabase_realtime add table cleaners;
alter publication supabase_realtime add table operations;

-- ── Datos de ejemplo (borra este bloque si no los quieres) ───
insert into properties (name, ical_url_1, synced) values
  ('Depto Centro 3B',       'https://www.airbnb.com/calendar/ical/123456.ics?s=abc', false),
  ('Casa Ñuñoa 12',         'https://www.airbnb.com/calendar/ical/234567.ics?s=def', false),
  ('Loft Bellavista 7',     'https://www.airbnb.com/calendar/ical/345678.ics?s=ghi', false),
  ('Estudio Providencia 2', null, false),
  ('Apto Las Condes 5A',    'https://www.airbnb.com/calendar/ical/456789.ics?s=jkl', false),
  ('Casa Vitacura 8',       null, false)
on conflict do nothing;

insert into cleaners (name, phone, email, zone, active, days, notes) values
  ('Ana García',    '+56912345601', 'ana@mail.com',   'Centro',      true,  '{1,2,3,4,5}',     'Especialista en departamentos'),
  ('Luis Morales',  '+56912345602', 'luis@mail.com',  'Ñuñoa',       true,  '{1,3,5}',         ''),
  ('Carla Vega',    '+56912345603', 'carla@mail.com', 'Las Condes',  true,  '{1,2,3,4,5,6}',   'Disponible fines de semana'),
  ('Pedro Rojas',   '+56912345604', 'pedro@mail.com', 'Centro',      true,  '{2,4,6}',         ''),
  ('Sofía Torres',  '+56912345605', 'sofia@mail.com', 'Providencia', false, '{1,2,3}',         'De baja temporal'),
  ('Jorge Bravo',   '+56912345606', 'jorge@mail.com', 'Maipú',       true,  '{1,2,3,4,5}',     ''),
  ('María Pérez',   '+56912345607', 'maria@mail.com', 'Vitacura',    true,  '{0,1,2,3,4,5,6}', 'Máxima disponibilidad'),
  ('Diego Herrera', '+56912345608', 'diego@mail.com', 'Las Condes',  true,  '{1,2,3,4,5}',     '')
on conflict do nothing;
