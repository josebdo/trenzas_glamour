-- 006: Appointments table
create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.profiles(id) on delete cascade,
  employee_id uuid not null references public.employees(id) on delete cascade,
  service_id uuid not null references public.services(id) on delete cascade,
  appointment_date date not null,
  start_time time not null,
  end_time time not null,
  status text not null default 'pendiente' check (status in ('pendiente', 'confirmada', 'completada', 'cancelada', 'no_show')),
  price numeric(10,2) not null,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (employee_id, appointment_date, start_time)
);

alter table public.appointments enable row level security;

create trigger appointments_updated_at
  before update on public.appointments
  for each row
  execute function public.update_updated_at();

-- Index for fast lookups
create index if not exists idx_appointments_date on public.appointments(appointment_date);
create index if not exists idx_appointments_employee_date on public.appointments(employee_id, appointment_date);
create index if not exists idx_appointments_client on public.appointments(client_id);
