'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidateTag } from 'next/cache'
import { SLOT_INTERVAL_MINUTES } from '@/lib/constants'
import type { AppointmentStatus, TimeSlot } from '@/lib/types'

export async function getAppointments(filters?: {
  date?: string
  employeeId?: string
  clientId?: string
  status?: AppointmentStatus
}) {
  const supabase = await createClient()
  let query = supabase
    .from('appointments')
    .select('*, client:profiles!appointments_client_id_fkey(*), employee:employees(*), service:services(*)')
    .order('appointment_date', { ascending: true })
    .order('start_time', { ascending: true })

  if (filters?.date) query = query.eq('appointment_date', filters.date)
  if (filters?.employeeId) query = query.eq('employee_id', filters.employeeId)
  if (filters?.clientId) query = query.eq('client_id', filters.clientId)
  if (filters?.status) query = query.eq('status', filters.status)

  const { data, error } = await query
  if (error) throw error
  return data
}

export async function getAppointmentsForRange(startDate: string, endDate: string) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('appointments')
    .select('*, client:profiles!appointments_client_id_fkey(*), employee:employees(*), service:services(*)')
    .gte('appointment_date', startDate)
    .lte('appointment_date', endDate)
    .order('appointment_date')
    .order('start_time')

  if (error) throw error
  return data
}

export async function getAvailableSlots(
  employeeId: string,
  date: string,
  durationMinutes: number,
): Promise<TimeSlot[]> {
  const supabase = await createClient()

  // Get day of week (0=Sunday)
  const dayOfWeek = new Date(date + 'T12:00:00').getDay()

  // Get employee schedule for this day
  const { data: schedule } = await supabase
    .from('employee_schedules')
    .select('*')
    .eq('employee_id', employeeId)
    .eq('day_of_week', dayOfWeek)
    .single()

  if (!schedule || schedule.is_day_off) return []

  // Get business hours for this day
  const { data: businessHours } = await supabase
    .from('business_hours')
    .select('*')
    .eq('day_of_week', dayOfWeek)
    .single()

  if (!businessHours || businessHours.is_closed) return []

  // Use the more restrictive of business hours and employee schedule
  const startHour = schedule.start_time > businessHours.open_time ? schedule.start_time : businessHours.open_time
  const endHour = schedule.end_time < businessHours.close_time ? schedule.end_time : businessHours.close_time

  // Get existing appointments for this employee on this date
  const { data: existingAppointments } = await supabase
    .from('appointments')
    .select('start_time, end_time')
    .eq('employee_id', employeeId)
    .eq('appointment_date', date)
    .not('status', 'in', '("cancelada")')

  const bookedSlots = (existingAppointments || []).map((a) => ({
    start: a.start_time,
    end: a.end_time,
  }))

  // Generate time slots
  const slots: TimeSlot[] = []
  const [startH, startM] = startHour.split(':').map(Number)
  const [endH, endM] = endHour.split(':').map(Number)

  let currentMinutes = startH * 60 + startM
  const endMinutes = endH * 60 + endM

  while (currentMinutes + durationMinutes <= endMinutes) {
    const slotStart = `${String(Math.floor(currentMinutes / 60)).padStart(2, '0')}:${String(currentMinutes % 60).padStart(2, '0')}`
    const slotEndMinutes = currentMinutes + durationMinutes
    const slotEnd = `${String(Math.floor(slotEndMinutes / 60)).padStart(2, '0')}:${String(slotEndMinutes % 60).padStart(2, '0')}`

    // Check if slot overlaps with any existing appointment
    const isBooked = bookedSlots.some(
      (booked) => slotStart < booked.end && slotEnd > booked.start,
    )

    slots.push({
      start: slotStart,
      end: slotEnd,
      available: !isBooked,
    })

    currentMinutes += SLOT_INTERVAL_MINUTES
  }

  return slots
}

export async function createAppointment(data: {
  serviceId: string
  employeeId: string
  date: string
  startTime: string
}) {
  const supabase = await createClient()

  // Get current user
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Debes iniciar sesion' }

  // Check if user is blacklisted
  const { data: profile } = await supabase
    .from('profiles')
    .select('is_blacklisted')
    .eq('id', user.id)
    .single()

  if (profile?.is_blacklisted) {
    return { error: 'Tu cuenta ha sido restringida. Contacta al salon para mas informacion.' }
  }

  // Get service duration
  const { data: service } = await supabase
    .from('services')
    .select('duration_minutes, price')
    .eq('id', data.serviceId)
    .single()

  if (!service) return { error: 'Servicio no encontrado' }

  // Calculate end time
  const [h, m] = data.startTime.split(':').map(Number)
  const endMinutes = h * 60 + m + service.duration_minutes
  const endTime = `${String(Math.floor(endMinutes / 60)).padStart(2, '0')}:${String(endMinutes % 60).padStart(2, '0')}`

  // Check for double-booking
  const { data: conflict } = await supabase
    .from('appointments')
    .select('id')
    .eq('employee_id', data.employeeId)
    .eq('appointment_date', data.date)
    .not('status', 'in', '("cancelada")')
    .lt('start_time', endTime)
    .gt('end_time', data.startTime)
    .limit(1)

  if (conflict && conflict.length > 0) {
    return { error: 'Este horario ya no esta disponible. Selecciona otro.' }
  }

  const { data: appointment, error } = await supabase
    .from('appointments')
    .insert({
      client_id: user.id,
      employee_id: data.employeeId,
      service_id: data.serviceId,
      appointment_date: data.date,
      start_time: data.startTime,
      end_time: endTime,
      price: service.price,
      status: 'pendiente',
    })
    .select()
    .single()

  if (error) {
    if (error.code === '23505') {
      return { error: 'Este horario ya esta ocupado. Selecciona otro.' }
    }
    return { error: 'Error al crear la cita' }
  }

  revalidateTag('appointments', 'max')
  return { success: true, data: appointment }
}

export async function updateAppointmentStatus(id: string, status: AppointmentStatus) {
  const supabase = await createClient()
  const { error } = await supabase
    .from('appointments')
    .update({ status })
    .eq('id', id)

  if (error) return { error: 'Error al actualizar la cita' }

  revalidateTag('appointments', 'max')
  return { success: true }
}

export async function cancelAppointment(id: string) {
  return updateAppointmentStatus(id, 'cancelada')
}

export async function getTodayStats(dateStr?: string) {
  const supabase = await createClient()
  const today = dateStr || new Date().toISOString().split('T')[0]

  const { data: todayAppointments } = await supabase
    .from('appointments')
    .select('*, client:profiles!appointments_client_id_fkey(*), employee:employees(*), service:services(*)')
    .eq('appointment_date', today)
    .order('start_time')

  const appointments = todayAppointments || []
  const total = appointments.length
  const completed = appointments.filter((a) => a.status === 'completada').length
  const pending = appointments.filter((a) => a.status === 'pendiente' || a.status === 'confirmada').length
  const noShow = appointments.filter((a) => a.status === 'no_show').length
  const revenue = appointments
    .filter((a) => a.status === 'completada')
    .reduce((sum, a) => sum + (a.price || 0), 0)

  return { appointments, total, completed, pending, noShow, revenue }
}

export async function getWeekStats() {
  const supabase = await createClient()
  const today = new Date()
  const startOfWeek = new Date(today)
  startOfWeek.setDate(today.getDate() - today.getDay())
  const endOfWeek = new Date(startOfWeek)
  endOfWeek.setDate(startOfWeek.getDate() + 6)

  const { data } = await supabase
    .from('appointments')
    .select('appointment_date, status, price')
    .gte('appointment_date', startOfWeek.toISOString().split('T')[0])
    .lte('appointment_date', endOfWeek.toISOString().split('T')[0])

  return data || []
}

export async function getMyAppointments() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return []

  const { data } = await supabase
    .from('appointments')
    .select('*, employee:employees(*), service:services(*)')
    .eq('client_id', user.id)
    .order('appointment_date', { ascending: false })
    .order('start_time', { ascending: false })

  return data || []
}
