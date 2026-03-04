export type UserRole = 'superadmin' | 'admin' | 'empleada' | 'cliente'

export type AppointmentStatus =
  | 'pendiente'
  | 'confirmada'
  | 'completada'
  | 'cancelada'
  | 'no_show'

export interface Profile {
  id: string
  full_name: string
  cedula: string | null
  phone: string | null
  role: UserRole
  is_blacklisted: boolean
  blacklist_reason: string | null
  avatar_url: string | null
  created_at: string
  updated_at: string
}

export interface ServiceCategory {
  id: string
  name: string
  description: string | null
  sort_order: number
  created_at: string
}

export interface Service {
  id: string
  category_id: string
  name: string
  description: string | null
  duration_minutes: number
  price: number
  image_url: string | null
  is_active: boolean
  created_at: string
  updated_at: string
  category?: ServiceCategory
}

export interface Employee {
  id: string
  user_id: string | null
  full_name: string
  cedula: string | null
  phone: string | null
  email: string | null
  avatar_url: string | null
  is_active: boolean
  created_at: string
  updated_at: string
  services?: Service[]
}

export interface EmployeeService {
  employee_id: string
  service_id: string
}

export interface BusinessHours {
  id: string
  day_of_week: number
  open_time: string
  close_time: string
  is_closed: boolean
}

export interface EmployeeSchedule {
  id: string
  employee_id: string
  day_of_week: number
  start_time: string
  end_time: string
  is_day_off: boolean
}

export interface Appointment {
  id: string
  client_id: string
  employee_id: string
  service_id: string
  appointment_date: string
  start_time: string
  end_time: string
  status: AppointmentStatus
  price: number
  notes: string | null
  created_at: string
  updated_at: string
  client?: Profile
  employee?: Employee
  service?: Service
}

export interface TimeSlot {
  start: string
  end: string
  available: boolean
}
