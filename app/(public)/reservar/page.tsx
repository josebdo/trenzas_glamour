import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { BookingWizard } from '@/components/booking/booking-wizard'
import type { Metadata } from 'next'
import type { Service, ServiceCategory, Employee } from '@/lib/types'

export const metadata: Metadata = {
  title: 'Reservar Cita',
}

export default async function ReservarPage(props: {
  searchParams: Promise<{ servicio?: string }>
}) {
  const searchParams = await props.searchParams
  const supabase = await createClient()

  // Check auth
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login?redirect=/reservar')

  // Check blacklist
  const { data: profile } = await supabase
    .from('profiles')
    .select('is_blacklisted, full_name')
    .eq('id', user.id)
    .single()

  if (profile?.is_blacklisted) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-serif text-3xl font-semibold text-foreground">
          Acceso Restringido
        </h1>
        <p className="mt-4 text-muted-foreground">
          Tu cuenta ha sido restringida y no puedes hacer reservas en este momento.
          Contacta al salon para mas informacion.
        </p>
      </div>
    )
  }

  const { data: services } = await supabase
    .from('services')
    .select('*, category:service_categories(*)')
    .eq('is_active', true)
    .order('name')

  const { data: categories } = await supabase
    .from('service_categories')
    .select('*')
    .order('sort_order')

  const { data: employees } = await supabase
    .from('employees')
    .select('*')
    .eq('is_active', true)
    .order('full_name')

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <div className="text-center">
        <h1 className="font-serif text-4xl font-semibold text-foreground">
          Reservar Cita
        </h1>
        <p className="mt-2 text-muted-foreground">
          Sigue los pasos para agendar tu cita
        </p>
      </div>

      <BookingWizard
        services={(services as (Service & { category: ServiceCategory })[]) || []}
        categories={(categories as ServiceCategory[]) || []}
        employees={(employees as Employee[]) || []}
        preselectedServiceId={searchParams?.servicio}
        clientName={profile?.full_name || ''}
      />
    </div>
  )
}
