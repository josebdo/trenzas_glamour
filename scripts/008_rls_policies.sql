-- 008: Row Level Security policies for all tables

-- Helper function to check user role
create or replace function public.get_user_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

-- =====================
-- PROFILES
-- =====================
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);

create policy "profiles_select_admin" on public.profiles
  for select using (public.get_user_role() in ('admin', 'superadmin'));

create policy "profiles_insert_own" on public.profiles
  for insert with check (auth.uid() = id);

create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "profiles_update_admin" on public.profiles
  for update using (public.get_user_role() in ('admin', 'superadmin'));

-- =====================
-- SERVICE CATEGORIES
-- =====================
create policy "categories_select_all" on public.service_categories
  for select using (true);

create policy "categories_admin_insert" on public.service_categories
  for insert with check (public.get_user_role() in ('admin', 'superadmin'));

create policy "categories_admin_update" on public.service_categories
  for update using (public.get_user_role() in ('admin', 'superadmin'));

create policy "categories_admin_delete" on public.service_categories
  for delete using (public.get_user_role() in ('admin', 'superadmin'));

-- =====================
-- SERVICES
-- =====================
create policy "services_select_all" on public.services
  for select using (true);

create policy "services_admin_insert" on public.services
  for insert with check (public.get_user_role() in ('admin', 'superadmin'));

create policy "services_admin_update" on public.services
  for update using (public.get_user_role() in ('admin', 'superadmin'));

create policy "services_admin_delete" on public.services
  for delete using (public.get_user_role() in ('admin', 'superadmin'));

-- =====================
-- EMPLOYEES
-- =====================
create policy "employees_select_active" on public.employees
  for select using (true);

create policy "employees_admin_insert" on public.employees
  for insert with check (public.get_user_role() in ('admin', 'superadmin'));

create policy "employees_admin_update" on public.employees
  for update using (public.get_user_role() in ('admin', 'superadmin'));

create policy "employees_admin_delete" on public.employees
  for delete using (public.get_user_role() in ('admin', 'superadmin'));

-- =====================
-- EMPLOYEE_SERVICES
-- =====================
create policy "employee_services_select_all" on public.employee_services
  for select using (true);

create policy "employee_services_admin_insert" on public.employee_services
  for insert with check (public.get_user_role() in ('admin', 'superadmin'));

create policy "employee_services_admin_delete" on public.employee_services
  for delete using (public.get_user_role() in ('admin', 'superadmin'));

-- =====================
-- BUSINESS HOURS
-- =====================
create policy "business_hours_select_all" on public.business_hours
  for select using (true);

create policy "business_hours_admin_insert" on public.business_hours
  for insert with check (public.get_user_role() in ('admin', 'superadmin'));

create policy "business_hours_admin_update" on public.business_hours
  for update using (public.get_user_role() in ('admin', 'superadmin'));

create policy "business_hours_admin_delete" on public.business_hours
  for delete using (public.get_user_role() in ('admin', 'superadmin'));

-- =====================
-- BUSINESS HOUR OVERRIDES
-- =====================
create policy "bh_overrides_select_all" on public.business_hour_overrides
  for select using (true);

create policy "bh_overrides_admin_insert" on public.business_hour_overrides
  for insert with check (public.get_user_role() in ('admin', 'superadmin'));

create policy "bh_overrides_admin_update" on public.business_hour_overrides
  for update using (public.get_user_role() in ('admin', 'superadmin'));

create policy "bh_overrides_admin_delete" on public.business_hour_overrides
  for delete using (public.get_user_role() in ('admin', 'superadmin'));

-- =====================
-- EMPLOYEE SCHEDULES
-- =====================
create policy "emp_schedules_select_all" on public.employee_schedules
  for select using (true);

create policy "emp_schedules_admin_insert" on public.employee_schedules
  for insert with check (public.get_user_role() in ('admin', 'superadmin'));

create policy "emp_schedules_admin_update" on public.employee_schedules
  for update using (public.get_user_role() in ('admin', 'superadmin'));

create policy "emp_schedules_admin_delete" on public.employee_schedules
  for delete using (public.get_user_role() in ('admin', 'superadmin'));

-- =====================
-- APPOINTMENTS
-- =====================
-- Clients can view their own appointments
create policy "appointments_select_own" on public.appointments
  for select using (auth.uid() = client_id);

-- Admins can view all appointments
create policy "appointments_select_admin" on public.appointments
  for select using (public.get_user_role() in ('admin', 'superadmin'));

-- Employees can view their assigned appointments
create policy "appointments_select_employee" on public.appointments
  for select using (
    exists (
      select 1 from public.employees e
      where e.user_id = auth.uid() and e.id = appointments.employee_id
    )
  );

-- Clients can create their own appointments
create policy "appointments_insert_client" on public.appointments
  for insert with check (auth.uid() = client_id);

-- Admins can create appointments for anyone
create policy "appointments_insert_admin" on public.appointments
  for insert with check (public.get_user_role() in ('admin', 'superadmin'));

-- Clients can cancel their own appointments
create policy "appointments_update_own" on public.appointments
  for update using (auth.uid() = client_id);

-- Admins can update any appointment
create policy "appointments_update_admin" on public.appointments
  for update using (public.get_user_role() in ('admin', 'superadmin'));

-- Employees can update their assigned appointments (mark complete, no-show)
create policy "appointments_update_employee" on public.appointments
  for update using (
    exists (
      select 1 from public.employees e
      where e.user_id = auth.uid() and e.id = appointments.employee_id
    )
  );

-- Only admins can delete appointments
create policy "appointments_delete_admin" on public.appointments
  for delete using (public.get_user_role() in ('admin', 'superadmin'));
