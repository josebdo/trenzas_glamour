-- 005: Business hours, overrides, and employee schedules
create table if not exists public.business_hours (
  id uuid primary key default gen_random_uuid(),
  day_of_week integer not null check (day_of_week between 0 and 6),
  open_time time,
  close_time time,
  is_closed boolean not null default false,
  unique (day_of_week)
);

alter table public.business_hours enable row level security;

create table if not exists public.business_hour_overrides (
  id uuid primary key default gen_random_uuid(),
  override_date date not null unique,
  open_time time,
  close_time time,
  is_closed boolean not null default false,
  reason text,
  created_at timestamptz not null default now()
);

alter table public.business_hour_overrides enable row level security;

create table if not exists public.employee_schedules (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.employees(id) on delete cascade,
  day_of_week integer not null check (day_of_week between 0 and 6),
  start_time time,
  end_time time,
  is_day_off boolean not null default false,
  unique (employee_id, day_of_week)
);

alter table public.employee_schedules enable row level security;
