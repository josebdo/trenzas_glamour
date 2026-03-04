import { createClient } from '@/lib/supabase/server'
import { getAppointments } from '@/app/actions/appointments'
import EmployeeAppointments from '@/components/empleada/employee-appointments'

export default async function EmpleadaCitasPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: employee } = await supabase
    .from('employees')
    .select('id')
    .eq('user_id', user!.id)
    .single()

  const appointments = employee
    ? await getAppointments({ employeeId: employee.id })
    : []

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-serif text-2xl font-semibold text-foreground">Mis Citas</h1>
        <p className="text-muted-foreground mt-1">Tu agenda completa</p>
      </div>
      {!employee ? (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-700">
          Perfil no vinculado. Contacta a la administradora.
        </div>
      ) : (
        <EmployeeAppointments initialAppointments={appointments} />
      )}
    </div>
  )
}
