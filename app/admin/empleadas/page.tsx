import { getEmployees } from '@/app/actions/employees'
import { getServices } from '@/app/actions/services'
import { getCurrentUser } from '@/app/actions/auth'
import EmployeesManager from '@/components/admin/employees-manager'

export default async function AdminEmpleadasPage() {
  const [employees, services, profile] = await Promise.all([
    getEmployees(),
    getServices(),
    getCurrentUser()
  ])

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="font-serif text-3xl text-foreground font-semibold">Empleadas</h1>
        <p className="text-muted-foreground mt-1">Gestiona tu equipo de trabajo</p>
      </div>
      <EmployeesManager
        initialEmployees={employees}
        services={services}
        currentProfile={profile}
      />
    </div>
  )
}
