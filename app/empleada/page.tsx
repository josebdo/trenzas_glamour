import { createClient } from '@/lib/supabase/server'
import { getTodayStats } from '@/app/actions/appointments'
import { CURRENCY, APPOINTMENT_STATUS_COLORS, APPOINTMENT_STATUS_LABELS } from '@/lib/constants'
import { Calendar, CheckCircle, Clock } from 'lucide-react'
import Link from 'next/link'

export default async function EmpleadaPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: employee } = await supabase
    .from('employees')
    .select('*')
    .eq('user_id', user!.id)
    .single()

  const todayStats = await getTodayStats()

  // Filter to this employee only
  const myApts = employee
    ? todayStats.appointments.filter((a) => a.employee_id === employee.id)
    : []

  const completed = myApts.filter((a) => a.status === 'completada').length
  const pending = myApts.filter((a) => a.status === 'pendiente' || a.status === 'confirmada').length
  const myRevenue = myApts.filter((a) => a.status === 'completada').reduce((s, a) => s + (a.price || 0), 0)

  const today = new Date().toLocaleDateString('es-DO', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-serif text-2xl font-semibold text-foreground">Buenos días 👋</h1>
        <p className="text-muted-foreground mt-1 capitalize">{today}</p>
      </div>

      {!employee && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6 text-sm text-amber-700">
          Tu cuenta de empleada aún no está vinculada a un perfil del salón. Contacta a la administradora.
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-card border border-border rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-foreground">{myApts.length}</p>
          <p className="text-xs text-muted-foreground mt-1 flex items-center justify-center gap-1"><Calendar size={11} /> Citas hoy</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-foreground">{pending}</p>
          <p className="text-xs text-muted-foreground mt-1 flex items-center justify-center gap-1"><Clock size={11} /> Pendientes</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-foreground">{CURRENCY}{myRevenue.toLocaleString()}</p>
          <p className="text-xs text-muted-foreground mt-1 flex items-center justify-center gap-1"><CheckCircle size={11} /> Completadas</p>
        </div>
      </div>

      {/* Today's schedule */}
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="px-5 py-3 border-b border-border flex items-center justify-between">
          <h2 className="font-semibold text-foreground text-sm">Agenda de hoy</h2>
          <Link href="/empleada/citas" className="text-xs text-primary hover:underline">Ver todo →</Link>
        </div>
        {myApts.length === 0 ? (
          <div className="py-12 text-center text-muted-foreground text-sm">No tienes citas hoy 🎉</div>
        ) : (
          <div className="divide-y divide-border">
            {myApts.map((apt) => (
              <div key={apt.id} className="px-5 py-3 flex items-center gap-4">
                <div className="w-14 text-center flex-shrink-0">
                  <p className="text-sm font-semibold">{apt.start_time?.slice(0, 5)}</p>
                  <p className="text-xs text-muted-foreground">{apt.end_time?.slice(0, 5)}</p>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground">{apt.client?.full_name}</p>
                  <p className="text-xs text-muted-foreground">{apt.service?.name}</p>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium flex-shrink-0 ${APPOINTMENT_STATUS_COLORS[apt.status]}`}>
                  {APPOINTMENT_STATUS_LABELS[apt.status]}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
