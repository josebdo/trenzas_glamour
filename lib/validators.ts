import { z } from 'zod'

// Dominican cedula: 000-0000000-0
export const cedulaSchema = z
  .string()
  .regex(/^\d{3}-\d{7}-\d{1}$/, 'Formato de cedula invalido. Usa: 000-0000000-0')

export const phoneSchema = z
  .string()
  .regex(/^[0-9\-\+\s\(\)]{7,20}$/, 'Numero de telefono invalido')

export const registrationSchema = z.object({
  full_name: z.string().min(3, 'Nombre debe tener al menos 3 caracteres'),
  email: z.string().email('Correo electronico invalido'),
  password: z.string().min(6, 'Contrasena debe tener al menos 6 caracteres'),
  confirmPassword: z.string(),
  cedula: cedulaSchema.optional().or(z.literal('')),
  phone: phoneSchema.optional().or(z.literal('')),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Las contrasenas no coinciden',
  path: ['confirmPassword'],
})

export const loginSchema = z.object({
  email: z.string().email('Correo electronico invalido'),
  password: z.string().min(1, 'Ingresa tu contrasena'),
})

export const serviceSchema = z.object({
  name: z.string().min(2, 'Nombre del servicio requerido'),
  description: z.string().optional(),
  category_id: z.string().uuid('Selecciona una categoria'),
  duration_minutes: z.coerce.number().min(15, 'Minimo 15 minutos').max(480, 'Maximo 8 horas'),
  price: z.coerce.number().min(0, 'Precio debe ser positivo'),
  is_active: z.boolean().default(true),
})

export const employeeSchema = z.object({
  full_name: z.string().min(3, 'Nombre debe tener al menos 3 caracteres'),
  cedula: cedulaSchema.optional().or(z.literal('')),
  phone: phoneSchema.optional().or(z.literal('')),
  email: z.string().email('Correo invalido').optional().or(z.literal('')),
  is_active: z.boolean().default(true),
  user_id: z.string().uuid().optional().or(z.literal('')),
})

export const scheduleSchema = z.object({
  day_of_week: z.coerce.number().min(0).max(6),
  start_time: z.string().regex(/^\d{2}:\d{2}$/, 'Formato HH:MM'),
  end_time: z.string().regex(/^\d{2}:\d{2}$/, 'Formato HH:MM'),
  is_day_off: z.boolean().default(false),
})

export const bookingSchema = z.object({
  service_id: z.string().uuid('Selecciona un servicio'),
  employee_id: z.string().uuid('Selecciona una estilista'),
  appointment_date: z.string().min(1, 'Selecciona una fecha'),
  start_time: z.string().regex(/^\d{2}:\d{2}$/, 'Selecciona un horario'),
})

export type RegistrationInput = z.infer<typeof registrationSchema>
export type LoginInput = z.infer<typeof loginSchema>
export type ServiceInput = z.infer<typeof serviceSchema>
export type EmployeeInput = z.infer<typeof employeeSchema>
export type ScheduleInput = z.infer<typeof scheduleSchema>
export type BookingInput = z.infer<typeof bookingSchema>
