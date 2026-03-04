import { getBusinessHours } from '@/app/actions/business-hours'
import BusinessHoursManager from '@/components/admin/business-hours-manager'

export default async function AdminHorariosPage() {
  const hours = await getBusinessHours()

  return (
    <div className="p-6 md:p-8 max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="font-serif text-3xl text-foreground font-semibold">Horarios del Salón</h1>
        <p className="text-muted-foreground mt-1">Configura los días y horas de atención</p>
      </div>
      <BusinessHoursManager initialHours={hours} />
    </div>
  )
}
