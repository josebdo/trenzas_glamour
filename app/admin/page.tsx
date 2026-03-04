import { getTodayStats, getWeekStats } from '@/app/actions/appointments'
import { getEmployees } from '@/app/actions/employees'
import { getClients } from '@/app/actions/clients'
import { CURRENCY, APPOINTMENT_STATUS_COLORS, APPOINTMENT_STATUS_LABELS } from '@/lib/constants'
import { Calendar, Users, TrendingUp, AlertTriangle, CheckCircle, Clock, History } from 'lucide-react'
import Link from 'next/link'
import DashboardDateFilter from '@/components/admin/dashboard-date-filter'

export default async function AdminDashboard({ searchParams }: { searchParams: Promise<{ date?: string }> }) {
  const params = await searchParams
  const date = params.date || new Date().toISOString().split('T')[0]

  const [todayStats, weekData, employees, clients] = await Promise.all([
    getTodayStats(date),
    getWeekStats(),
    getEmployees(),
    getClients(),
  ])

  const blacklisted = clients.filter((c) => c.is_blacklisted).length
  const weekRevenue = weekData
    .filter((a) => a.status === 'completada')
    .reduce((sum, a) => sum + (a.price || 0), 0)

  const selectedDate = new Date(date + 'T12:00:00')
  const dayName = selectedDate.toLocaleDateString('es-DO', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="font-serif text-3xl text-foreground font-semibold">Dashboard</h1>
          <p className="text-muted-foreground mt-1 capitalize">{dayName}</p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/admin/citas"
            className="flex items-center gap-2 px-3 py-1.5 border border-border rounded-lg text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
          >
            <History size={14} /> Historial
          </Link>
          <DashboardDateFilter initialDate={date} />
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-card rounded-xl p-5 border border-border shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Citas</span>
            <Calendar size={16} className="text-primary" />
          </div>
          <p className="text-3xl font-bold text-foreground">{todayStats.total}</p>
          <p className="text-xs text-muted-foreground mt-1">{todayStats.completed} completadas</p>
        </div>

        <div className="bg-card rounded-xl p-5 border border-border shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Ingresos</span>
            <TrendingUp size={16} className="text-accent" />
          </div>
          <p className="text-3xl font-bold text-foreground">{CURRENCY}{todayStats.revenue.toLocaleString()}</p>
          <p className="text-xs text-muted-foreground mt-1">Semana: {CURRENCY}{weekRevenue.toLocaleString()}</p>
        </div>

        <div className="bg-card rounded-xl p-5 border border-border shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Empleadas</span>
            <Users size={16} className="text-primary" />
          </div>
          <p className="text-3xl font-bold text-foreground">{employees.filter(e => e.is_active).length}</p>
          <p className="text-xs text-muted-foreground mt-1">{employees.length} total</p>
        </div>

        <div className="bg-card rounded-xl p-5 border border-border shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">No shows</span>
            <AlertTriangle size={16} className="text-destructive" />
          </div>
          <p className="text-3xl font-bold text-foreground">{todayStats.noShow}</p>
          <p className="text-xs text-muted-foreground mt-1">{blacklisted} clientes vetados</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Today's appointments */}
        <div className="lg:col-span-2 bg-card rounded-xl border border-border shadow-sm">
          <div className="px-6 py-4 border-b border-border flex items-center justify-between">
            <h2 className="font-semibold text-foreground">Citas del día</h2>
            <Link href="/admin/citas" className="text-xs text-primary hover:underline font-medium">Ver detalles →</Link>
          </div>
          <div className="divide-y divide-border">
            {todayStats.appointments.length === 0 ? (
              <div className="px-6 py-12 text-center text-muted-foreground text-sm flex flex-col items-center gap-2">
                <Calendar size={24} className="opacity-20" />
                No hay citas para esta fecha
              </div>
            ) : (
              todayStats.appointments.map((apt) => (
                <div key={apt.id} className="px-6 py-3 flex items-center gap-4 hover:bg-muted/20 transition-colors">
                  <div className="text-center w-14 flex-shrink-0">
                    <p className="text-sm font-semibold text-foreground">{apt.start_time?.slice(0, 5)}</p>
                    <p className="text-xs text-muted-foreground">{apt.end_time?.slice(0, 5)}</p>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{apt.client?.full_name}</p>
                    <p className="text-xs text-muted-foreground">{apt.service?.name} · {apt.employee?.full_name}</p>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <p className="text-sm font-semibold text-foreground">{CURRENCY}{apt.price?.toLocaleString()}</p>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-tight ${APPOINTMENT_STATUS_COLORS[apt.status as keyof typeof APPOINTMENT_STATUS_COLORS]}`}>
                      {APPOINTMENT_STATUS_LABELS[apt.status as keyof typeof APPOINTMENT_STATUS_LABELS]}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Quick actions & pending */}
        <div className="space-y-4">
          <div className="bg-card rounded-xl border border-border shadow-sm p-5">
            <h2 className="font-semibold text-foreground mb-4">Acciones rápidas</h2>
            <div className="space-y-2">
              <Link href="/admin/citas" className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted transition-colors text-sm font-medium">
                <Calendar size={16} className="text-primary" /> Ver calendario
              </Link>
              <Link href="/admin/empleadas" className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted transition-colors text-sm font-medium">
                <Users size={16} className="text-primary" /> Gestión de personal
              </Link>
              <Link href="/admin/servicios" className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted transition-colors text-sm font-medium">
                <CheckCircle size={16} className="text-primary" /> Catálogo de servicios
              </Link>
              <Link href="/admin/horarios" className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted transition-colors text-sm font-medium">
                <Clock size={16} className="text-primary" /> Horarios de apertura
              </Link>
            </div>
          </div>

          {todayStats.pending > 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-5">
              <div className="flex items-center gap-2 mb-2">
                <Clock size={16} className="text-amber-600" />
                <h3 className="font-semibold text-amber-800 text-sm">Pendientes de confirmar</h3>
              </div>
              <p className="text-2xl font-bold text-amber-700">{todayStats.pending}</p>
              <p className="text-xs text-amber-600 mt-1">citas sin confirmar hoy</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
