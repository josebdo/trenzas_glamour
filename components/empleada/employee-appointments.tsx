'use client'

import { useState } from 'react'
import { format, parseISO, isToday, isFuture, isPast } from 'date-fns'
import { es } from 'date-fns/locale'
import { Check, AlertTriangle, Phone } from 'lucide-react'
import { updateAppointmentStatus } from '@/app/actions/appointments'
import { CURRENCY, APPOINTMENT_STATUS_COLORS, APPOINTMENT_STATUS_LABELS } from '@/lib/constants'
import type { Appointment } from '@/lib/types'
import { toast } from 'sonner'

type Props = { initialAppointments: Appointment[] }

export default function EmployeeAppointments({ initialAppointments }: Props) {
  const [appointments, setAppointments] = useState(initialAppointments)
  const [filter, setFilter] = useState<'today' | 'upcoming' | 'past'>('today')
  const [statusFilter, setStatusFilter] = useState<Appointment['status'] | 'all'>('all')

  const filtered = appointments.filter((a) => {
    const d = parseISO(a.appointment_date)
    const matchesTime =
      filter === 'today' ? isToday(d) :
        filter === 'upcoming' ? (isFuture(d) && !isToday(d)) :
          (isPast(d) && !isToday(d))

    const matchesStatus = statusFilter === 'all' || a.status === statusFilter

    return matchesTime && matchesStatus
  })

  const handleStatus = async (id: string, status: Appointment['status']) => {
    const res = await updateAppointmentStatus(id, status)
    if (res.error) { toast.error(res.error); return }
    setAppointments((prev) => prev.map((a) => a.id === id ? { ...a, status } : a))
    toast.success('Estado actualizado')
  }

  const todayCount = appointments.filter((a) => isToday(parseISO(a.appointment_date))).length
  const upcomingCount = appointments.filter((a) => isFuture(parseISO(a.appointment_date)) && !isToday(parseISO(a.appointment_date))).length

  return (
    <div className="space-y-4">
      {/* Filter tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex gap-2">
          {[
            { key: 'today', label: `Hoy (${todayCount})` },
            { key: 'upcoming', label: `Próximas (${upcomingCount})` },
            { key: 'past', label: 'Historial' },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setFilter(tab.key as typeof filter)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filter === tab.key ? 'bg-primary text-primary-foreground' : 'border border-border hover:bg-muted'}`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as any)}
          className="text-sm bg-card border border-border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer"
        >
          <option value="all">Todos los estados</option>
          {Object.entries(APPOINTMENT_STATUS_LABELS).map(([val, label]) => (
            <option key={val} value={val}>{label}</option>
          ))}
        </select>
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="bg-card border border-border rounded-xl py-16 text-center text-muted-foreground text-sm">
          No hay citas {statusFilter !== 'all' ? `con estado "${APPOINTMENT_STATUS_LABELS[statusFilter]}" ` : ''}en este período
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((apt) => (
            <div key={apt.id} className="bg-card border border-border rounded-xl p-5">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <p className="font-semibold text-foreground">{apt.client?.full_name}</p>
                  <p className="text-sm text-muted-foreground capitalize">
                    {format(parseISO(apt.appointment_date), "EEEE d 'de' MMMM", { locale: es })} · {apt.start_time?.slice(0, 5)} – {apt.end_time?.slice(0, 5)}
                  </p>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium flex-shrink-0 ${APPOINTMENT_STATUS_COLORS[apt.status]}`}>
                  {APPOINTMENT_STATUS_LABELS[apt.status]}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">{apt.service?.name}</p>
                  <p className="text-sm font-bold text-primary">{CURRENCY}{apt.price?.toLocaleString()}</p>
                </div>

                {(apt.status === 'pendiente' || apt.status === 'confirmada') && (
                  <div className="flex gap-2">
                    {apt.client?.phone && (
                      <a
                        href={`https://wa.me/${apt.client.phone.replace(/\D/g, '')}?text=Hola%20${encodeURIComponent(apt.client.full_name)}%2C%20te%20esperamos%20ma%C3%B1ana%20a%20las%20${apt.start_time?.slice(0, 5)}%20%F0%9F%92%86`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#25D366]/10 text-[#25D366] text-xs font-medium hover:bg-[#25D366]/20 transition-colors"
                      >
                        <Phone size={12} /> WhatsApp
                      </a>
                    )}
                    <button
                      onClick={() => handleStatus(apt.id, 'completada')}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-100 text-emerald-700 text-xs font-medium hover:bg-emerald-200 transition-colors"
                    >
                      <Check size={12} /> Completada
                    </button>
                    <button
                      onClick={() => handleStatus(apt.id, 'no_show')}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-100 text-gray-600 text-xs font-medium hover:bg-gray-200 transition-colors"
                    >
                      <AlertTriangle size={12} /> No asistió
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
