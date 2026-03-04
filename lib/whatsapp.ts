import { SALON_WHATSAPP, SALON_NAME } from './constants'
import type { Appointment, Service, Employee } from './types'

export function buildWhatsAppReminderUrl(apt: Appointment): string {
  const phone = apt.client?.phone?.replace(/\D/g, '') ?? ''
  const message = encodeURIComponent(
    `Hola ${apt.client?.full_name ?? 'clienta'}! 👋 Te recordamos tu cita en ${SALON_NAME} ` +
    `mañana ${apt.appointment_date} a las ${apt.start_time?.slice(0, 5)} ` +
    `para ${apt.service?.name ?? 'tu servicio'} con ${apt.employee?.full_name ?? 'tu estilista'}. ` +
    `¡Te esperamos! 💆‍♀️`
  )
  return phone
    ? `https://wa.me/${phone}?text=${message}`
    : `https://wa.me/${SALON_WHATSAPP}?text=${message}`
}

export function generateWhatsAppLink(params: {
  appointment?: Appointment
  service?: Service
  employee?: Employee
  date?: string
  time?: string
  clientName?: string
}) {
  const { service, employee, date, time, clientName } = params

  const message = encodeURIComponent(
    `Hola ${SALON_NAME}! Soy ${clientName || 'una clienta'}. ` +
    `Acabo de reservar una cita para ${service?.name || 'un servicio'} ` +
    `${employee ? `con ${employee.full_name} ` : ''}` +
    `el dia ${date || ''} a las ${time || ''}. ` +
    `Quedo pendiente de confirmacion. Gracias!`
  )

  return `https://wa.me/${SALON_WHATSAPP}?text=${message}`
}

export function generateCancellationLink(params: {
  clientName?: string
  date?: string
  time?: string
}) {
  const { clientName, date, time } = params

  const message = encodeURIComponent(
    `Hola ${SALON_NAME}! Soy ${clientName || 'una clienta'}. ` +
    `Necesito cancelar mi cita del dia ${date || ''} a las ${time || ''}. ` +
    `Disculpa las molestias.`
  )

  return `https://wa.me/${SALON_WHATSAPP}?text=${message}`
}
