import type { AppointmentStatus } from './types'

export const SALON_NAME = 'Trenzas & Glamour'
export const SALON_PHONE = '809-555-0123'
export const SALON_WHATSAPP = '18095550123'
export const SALON_ADDRESS = 'Av. Winston Churchill #85, Santo Domingo, RD'
export const SALON_EMAIL = 'info@trenzasyglamour.com'

export const CURRENCY = 'RD$'

export const DAY_NAMES = [
  'Domingo',
  'Lunes',
  'Martes',
  'Miercoles',
  'Jueves',
  'Viernes',
  'Sabado',
] as const

export const DAY_NAMES_SHORT = [
  'Dom',
  'Lun',
  'Mar',
  'Mie',
  'Jue',
  'Vie',
  'Sab',
] as const

export const APPOINTMENT_STATUS_LABELS: Record<AppointmentStatus, string> = {
  pendiente: 'Pendiente',
  confirmada: 'Confirmada',
  completada: 'Completada',
  cancelada: 'Cancelada',
  no_show: 'No asistio',
}

export const APPOINTMENT_STATUS_COLORS: Record<AppointmentStatus, string> = {
  pendiente: 'bg-amber-100 text-amber-800',
  confirmada: 'bg-emerald-100 text-emerald-800',
  completada: 'bg-blue-100 text-blue-800',
  cancelada: 'bg-red-100 text-red-800',
  no_show: 'bg-gray-100 text-gray-800',
}

export const EMPLOYEE_COLORS = [
  'bg-primary/20 border-primary text-primary',
  'bg-accent/30 border-accent text-accent-foreground',
  'bg-secondary border-secondary-foreground/20 text-secondary-foreground',
  'bg-chart-3/20 border-chart-3 text-chart-3',
  'bg-chart-5/20 border-chart-5 text-chart-5',
] as const

export const SLOT_INTERVAL_MINUTES = 30

export const ROLES = {
  SUPERADMIN: 'superadmin',
  ADMIN: 'admin',
  EMPLEADA: 'empleada',
  CLIENTE: 'cliente',
} as const

export const ROLE_LABELS: Record<string, string> = {
  superadmin: 'Super Admin',
  admin: 'Administradora',
  empleada: 'Empleada',
  cliente: 'Cliente',
}
