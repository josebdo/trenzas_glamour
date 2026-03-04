'use client'

import { useState } from 'react'
import { format, startOfWeek, addDays, isSameDay, parseISO } from 'date-fns'
import { es } from 'date-fns/locale'
import { ChevronLeft, ChevronRight, Check, X, AlertTriangle, Clock } from 'lucide-react'
import { updateAppointmentStatus } from '@/app/actions/appointments'
import { CURRENCY, APPOINTMENT_STATUS_COLORS, APPOINTMENT_STATUS_LABELS } from '@/lib/constants'
import type { Appointment } from '@/lib/types'
import { toast } from 'sonner'
import { buildWhatsAppReminderUrl } from '@/lib/whatsapp'

type Props = { initialAppointments: Appointment[] }

export default function AppointmentsCalendar({ initialAppointments }: Props) {
  const [appointments, setAppointments] = useState(initialAppointments)
  const [currentWeek, setCurrentWeek] = useState(startOfWeek(new Date(), { weekStartsOn: 1 }))
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [selectedApt, setSelectedApt] = useState<Appointment | null>(null)
  const [view, setView] = useState<'week' | 'list' | 'month'>('list')
  const [statusFilter, setStatusFilter] = useState<Appointment['status'] | 'all'>('all')

  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(currentWeek, i))

  // Month grid helpers
  const monthStart = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1)
  const monthEnd = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0)
  const startDay = (monthStart.getDay() + 6) % 7 // Lunes = 0
  const calendarStart = addDays(monthStart, -startDay)
  const calendarDays = Array.from({ length: 42 }, (_, i) => addDays(calendarStart, i))

  const filteredAppointments = appointments.filter(a =>
    statusFilter === 'all' || a.status === statusFilter
  )

  const appointmentsForDay = (date: Date) =>
    filteredAppointments.filter((a) => isSameDay(parseISO(a.appointment_date), date))

  const handleStatus = async (id: string, status: Appointment['status']) => {
    const res = await updateAppointmentStatus(id, status)
    if (res.error) {
      toast.error(res.error)
      return
    }
    setAppointments((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)))
    setSelectedApt(null)
    toast.success('Estado actualizado')
  }

  const navigate = (direction: number) => {
    if (view === 'month') {
      const nextDate = new Date(currentMonth)
      nextDate.setMonth(currentMonth.getMonth() + direction)
      setCurrentMonth(nextDate)
    } else {
      setCurrentWeek(addDays(currentWeek, direction * 7))
    }
  }

  const statusIcon = {
    pendiente: <Clock size={14} className="text-amber-600" />,
    confirmada: <Check size={14} className="text-emerald-600" />,
    completada: <Check size={14} className="text-blue-600" />,
    cancelada: <X size={14} className="text-red-600" />,
    no_show: <AlertTriangle size={14} className="text-gray-600" />,
  }

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between bg-card border border-border rounded-xl p-4 gap-4">
        <div className="flex items-center gap-2">
          <button onClick={() => navigate(-1)} className="p-1.5 hover:bg-muted rounded-lg transition-colors">
            <ChevronLeft size={18} />
          </button>
          <span className="text-sm font-medium text-foreground min-w-[180px] text-center capitalize">
            {view === 'month'
              ? format(currentMonth, "MMMM yyyy", { locale: es })
              : `${format(currentWeek, "d 'de' MMM", { locale: es })} — ${format(addDays(currentWeek, 6), "d 'de' MMM yyyy", { locale: es })}`
            }
          </span>
          <button onClick={() => navigate(1)} className="p-1.5 hover:bg-muted rounded-lg transition-colors">
            <ChevronRight size={18} />
          </button>
        </div>

        <div className="flex flex-wrap gap-2 items-center">
          <div className="flex bg-muted p-1 rounded-lg mr-2">
            {(['list', 'week', 'month'] as const).map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${view === v ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
              >
                {v === 'list' ? 'Lista' : v === 'week' ? 'Semana' : 'Mes'}
              </button>
            ))}
          </div>

          <div className="h-4 w-px bg-border mx-1 hidden sm:block"></div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="text-xs bg-background border border-border rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-primary/20"
          >
            <option value="all">Todos los estados</option>
            {Object.entries(APPOINTMENT_STATUS_LABELS).map(([val, label]) => (
              <option key={val} value={val}>{label}</option>
            ))}
          </select>
        </div>
      </div>

      {view === 'list' ? (
        /* List view */
        <div className="space-y-3">
          {weekDays.map((day) => {
            const dayApts = appointmentsForDay(day)
            if (dayApts.length === 0) return null
            return (
              <div key={day.toISOString()} className="bg-card border border-border rounded-xl overflow-hidden">
                <div className="px-5 py-3 bg-muted/50 border-b border-border">
                  <h3 className="text-sm font-semibold text-foreground capitalize">
                    {format(day, "EEEE d 'de' MMMM", { locale: es })}
                  </h3>
                </div>
                <div className="divide-y divide-border">
                  {dayApts.map((apt) => (
                    <div
                      key={apt.id}
                      className="px-5 py-3 flex items-center gap-4 hover:bg-muted/30 cursor-pointer transition-colors"
                      onClick={() => setSelectedApt(apt)}
                    >
                      <div className="w-14 flex-shrink-0 text-center">
                        <p className="text-sm font-semibold">{apt.start_time?.slice(0, 5)}</p>
                        <p className="text-xs text-muted-foreground">{apt.end_time?.slice(0, 5)}</p>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{apt.client?.full_name}</p>
                        <p className="text-xs text-muted-foreground">{apt.service?.name} · {apt.employee?.full_name}</p>
                      </div>
                      <div className="flex items-center gap-3 flex-shrink-0">
                        <p className="text-sm font-semibold">{CURRENCY}{apt.price?.toLocaleString()}</p>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${APPOINTMENT_STATUS_COLORS[apt.status]}`}>
                          {APPOINTMENT_STATUS_LABELS[apt.status]}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
          {weekDays.every((d) => appointmentsForDay(d).length === 0) && (
            <div className="text-center py-16 text-muted-foreground text-sm bg-card border border-border rounded-xl">
              No hay citas {statusFilter !== 'all' ? `con estado "${APPOINTMENT_STATUS_LABELS[statusFilter]}" ` : ''}esta semana
            </div>
          )}
        </div>
      ) : view === 'week' ? (
        /* Week grid view */
        <div className="bg-card border border-border rounded-xl overflow-x-auto">
          <div className="grid grid-cols-7 min-w-[700px]">
            {weekDays.map((day) => (
              <div key={day.toISOString()} className="border-r border-border last:border-0">
                <div className={`p-3 text-center border-b border-border ${isSameDay(day, new Date()) ? 'bg-primary/10' : 'bg-muted/30'}`}>
                  <p className="text-xs text-muted-foreground capitalize">{format(day, 'EEE', { locale: es })}</p>
                  <p className={`text-lg font-bold ${isSameDay(day, new Date()) ? 'text-primary' : 'text-foreground'}`}>
                    {format(day, 'd')}
                  </p>
                </div>
                <div className="p-2 space-y-1 min-h-[220px]">
                  {appointmentsForDay(day).map((apt) => (
                    <button
                      key={apt.id}
                      onClick={() => setSelectedApt(apt)}
                      className="w-full text-left p-2 rounded-lg bg-primary/10 border border-primary/20 hover:bg-primary/20 transition-colors shadow-sm"
                    >
                      <p className="text-[10px] font-bold text-primary">{apt.start_time?.slice(0, 5)}</p>
                      <p className="text-[11px] font-semibold text-foreground truncate">{apt.client?.full_name}</p>
                      <p className="text-[10px] text-muted-foreground truncate">{apt.service?.name}</p>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* Month grid view */
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <div className="grid grid-cols-7 bg-muted/50 border-b border-border">
            {['Lun', 'Mar', 'Mie', 'Jue', 'Vie', 'Sab', 'Dom'].map(d => (
              <div key={d} className="py-2 text-center text-[11px] font-bold text-muted-foreground uppercase tracking-wider">{d}</div>
            ))}
          </div>
          <div className="grid grid-cols-7">
            {calendarDays.map((day, idx) => {
              const dayApts = appointmentsForDay(day)
              const isCurrentMonth = day.getMonth() === currentMonth.getMonth()
              const isTodayDate = isSameDay(day, new Date())

              return (
                <div
                  key={day.toISOString()}
                  className={`min-h-[100px] border-r border-b border-border p-1.5 last:border-r-0 ${isCurrentMonth ? '' : 'bg-muted/20 opacity-40'}`}
                >
                  <div className={`flex items-center justify-center w-6 h-6 mb-1 text-xs font-medium rounded-full ${isTodayDate ? 'bg-primary text-primary-foreground' : 'text-foreground'}`}>
                    {format(day, 'd')}
                  </div>
                  <div className="space-y-1">
                    {dayApts.slice(0, 3).map(apt => (
                      <div
                        key={apt.id}
                        onClick={() => setSelectedApt(apt)}
                        className={`text-[9px] px-1.5 py-0.5 rounded border border-l-2 truncate cursor-pointer transition-colors ${APPOINTMENT_STATUS_COLORS[apt.status]} border-l-current`}
                      >
                        {apt.start_time?.slice(0, 5)} {apt.client?.full_name?.split(' ')[0]}
                      </div>
                    ))}
                    {dayApts.length > 3 && (
                      <div className="text-[9px] text-muted-foreground pl-1 font-medium italic">
                        + {dayApts.length - 3} más
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Detail modal */}
      {selectedApt && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setSelectedApt(null)}>
          <div className="bg-card rounded-2xl shadow-xl w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-serif text-xl font-semibold">Detalles de la cita</h2>
              <button onClick={() => setSelectedApt(null)} className="p-1.5 hover:bg-muted rounded-lg">
                <X size={18} />
              </button>
            </div>

            <div className="space-y-3 mb-6">
              <Row label="Cliente" value={selectedApt.client?.full_name ?? '—'} />
              <Row label="Servicio" value={selectedApt.service?.name ?? '—'} />
              <Row label="Empleada" value={selectedApt.employee?.full_name ?? '—'} />
              <Row label="Fecha" value={format(parseISO(selectedApt.appointment_date), "EEEE d 'de' MMMM yyyy", { locale: es })} />
              <Row label="Hora" value={`${selectedApt.start_time?.slice(0, 5)} – ${selectedApt.end_time?.slice(0, 5)}`} />
              <Row label="Precio" value={`${CURRENCY}${selectedApt.price?.toLocaleString()}`} />
              <div className="flex items-center justify-between py-2 border-b border-border">
                <span className="text-sm text-muted-foreground">Estado</span>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${APPOINTMENT_STATUS_COLORS[selectedApt.status]}`}>
                  {APPOINTMENT_STATUS_LABELS[selectedApt.status]}
                </span>
              </div>
            </div>

            {/* Actions */}
            {selectedApt.status === 'pendiente' || selectedApt.status === 'confirmada' ? (
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => handleStatus(selectedApt.id, 'completada')}
                  className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-100 text-emerald-700 text-xs font-medium hover:bg-emerald-200 transition-colors"
                >
                  {statusIcon.completada} Completada
                </button>
                <button
                  onClick={() => handleStatus(selectedApt.id, 'no_show')}
                  className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-gray-100 text-gray-700 text-xs font-medium hover:bg-gray-200 transition-colors"
                >
                  {statusIcon.no_show} No asistió
                </button>
                <button
                  onClick={() => handleStatus(selectedApt.id, 'cancelada')}
                  className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-red-100 text-red-700 text-xs font-medium hover:bg-red-200 transition-colors"
                >
                  {statusIcon.cancelada} Cancelar
                </button>
              </div>
            ) : null}

            {/* WhatsApp reminder */}
            {(selectedApt.status === 'pendiente' || selectedApt.status === 'confirmada') && selectedApt.client?.phone && (
              <a
                href={buildWhatsAppReminderUrl(selectedApt)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 flex items-center justify-center gap-2 w-full py-2.5 rounded-lg bg-[#25D366] text-white text-sm font-medium hover:bg-[#1fb855] transition-colors"
              >
                📱 Enviar recordatorio por WhatsApp
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-border">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-sm font-medium text-foreground">{value}</span>
    </div>
  )
}
