import { getAppointmentsForRange } from '@/app/actions/appointments'
import AppointmentsCalendar from '@/components/admin/appointments-calendar'

export default async function AdminCitasPage() {
  const today = new Date()
  const start = new Date(today.getFullYear(), today.getMonth(), 1).toISOString().split('T')[0]
  const end = new Date(today.getFullYear(), today.getMonth() + 2, 0).toISOString().split('T')[0]

  const appointments = await getAppointmentsForRange(start, end)

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="font-serif text-3xl text-foreground font-semibold">Gestión de Citas</h1>
        <p className="text-muted-foreground mt-1">Administra todas las citas del salón</p>
      </div>
      <AppointmentsCalendar initialAppointments={appointments} />
    </div>
  )
}
