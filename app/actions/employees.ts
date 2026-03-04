'use server'

import { createClient } from '@/lib/supabase/server'
import { employeeSchema } from '@/lib/validators'
import { revalidateTag } from 'next/cache'

export async function getEmployees() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('employees')
    .select('*')
    .order('full_name')

  if (error) throw error
  return data
}

export async function getActiveEmployees() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('employees')
    .select('*')
    .eq('is_active', true)
    .order('full_name')

  if (error) throw error
  return data
}

export async function getEmployeesByService(serviceId: string) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('employee_services')
    .select('employee:employees(*)')
    .eq('service_id', serviceId)

  if (error) throw error

  // Filter to active employees only
  return (data || [])
    .map((d: any) => d.employee)
    .filter((e: any) => e && e.is_active)
}

export async function getEmployeeServices(employeeId: string) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('employee_services')
    .select('service_id')
    .eq('employee_id', employeeId)

  if (error) throw error
  return (data || []).map((d) => d.service_id)
}

export async function getEmployeeSchedules(employeeId: string) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('employee_schedules')
    .select('*')
    .eq('employee_id', employeeId)
    .order('day_of_week')

  if (error) throw error
  return data
}

export async function createEmployee(formData: FormData) {
  const raw = {
    full_name: formData.get('full_name') as string,
    cedula: (formData.get('cedula') as string) || '',
    phone: (formData.get('phone') as string) || '',
    email: (formData.get('email') as string) || '',
    is_active: formData.get('is_active') !== 'false',
    user_id: (formData.get('user_id') as string) || '',
  }

  const parsed = employeeSchema.safeParse(raw)
  if (!parsed.success) {
    return { error: parsed.error.errors[0].message }
  }

  const supabase = await createClient()
  const insertData: Record<string, unknown> = {
    full_name: parsed.data.full_name,
    is_active: parsed.data.is_active,
  }
  if (parsed.data.cedula) insertData.cedula = parsed.data.cedula
  if (parsed.data.phone) insertData.phone = parsed.data.phone
  if (parsed.data.email) insertData.email = parsed.data.email
  if (parsed.data.user_id) insertData.user_id = parsed.data.user_id

  const { data, error } = await supabase
    .from('employees')
    .insert(insertData)
    .select()
    .single()

  if (error) return { error: 'Error al crear la empleada' }

  revalidateTag('employees', 'max')
  return { success: true, data }
}

export async function updateEmployee(id: string, formData: FormData) {
  const raw = {
    full_name: formData.get('full_name') as string,
    cedula: (formData.get('cedula') as string) || '',
    phone: (formData.get('phone') as string) || '',
    email: (formData.get('email') as string) || '',
    is_active: formData.get('is_active') !== 'false',
  }

  const parsed = employeeSchema.safeParse(raw)
  if (!parsed.success) {
    return { error: parsed.error.errors[0].message }
  }

  const supabase = await createClient()
  const { error } = await supabase
    .from('employees')
    .update({
      full_name: parsed.data.full_name,
      cedula: parsed.data.cedula || null,
      phone: parsed.data.phone || null,
      email: parsed.data.email || null,
      is_active: parsed.data.is_active,
    })
    .eq('id', id)

  if (error) return { error: 'Error al actualizar la empleada' }

  revalidateTag('employees', 'max')
  return { success: true }
}

export async function updateEmployeeServices(employeeId: string, serviceIds: string[]) {
  const supabase = await createClient()

  // Delete existing
  await supabase.from('employee_services').delete().eq('employee_id', employeeId)

  // Insert new
  if (serviceIds.length > 0) {
    const rows = serviceIds.map((sid) => ({ employee_id: employeeId, service_id: sid }))
    const { error } = await supabase.from('employee_services').insert(rows)
    if (error) return { error: 'Error al actualizar servicios' }
  }

  revalidateTag('employees', 'max')
  return { success: true }
}

export async function upsertEmployeeSchedule(
  employeeId: string,
  schedules: { day_of_week: number; start_time: string; end_time: string; is_day_off: boolean }[],
) {
  const supabase = await createClient()

  // Delete existing schedules
  await supabase.from('employee_schedules').delete().eq('employee_id', employeeId)

  // Insert new
  if (schedules.length > 0) {
    const rows = schedules.map((s) => ({ employee_id: employeeId, ...s }))
    const { error } = await supabase.from('employee_schedules').insert(rows)
    if (error) return { error: 'Error al actualizar horarios' }
  }

  revalidateTag('employees', 'max')
  return { success: true }
}

export async function deleteEmployee(id: string) {
  const supabase = await createClient()
  const { error } = await supabase.from('employees').delete().eq('id', id)

  if (error) return { error: 'Error al eliminar la empleada' }

  revalidateTag('employees', 'max')
  return { success: true }
}
