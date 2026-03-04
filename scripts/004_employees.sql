-- 004: Employees and employee_services junction
create table if not exists public.employees (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  full_name text not null,
  cedula text unique,
  phone text,
  email text,
  avatar_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.employees enable row level security;

create trigger employees_updated_at
  before update on public.employees
  for each row
  execute function public.update_updated_at();

-- Junction table: which employees can do which services
create table if not exists public.employee_services (
  employee_id uuid not null references public.employees(id) on delete cascade,
  service_id uuid not null references public.services(id) on delete cascade,
  primary key (employee_id, service_id)
);

alter table public.employee_services enable row level security;
