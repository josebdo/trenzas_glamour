import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { getMyAppointments } from '@/app/actions/appointments'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { CURRENCY, APPOINTMENT_STATUS_LABELS, APPOINTMENT_STATUS_COLORS } from '@/lib/constants'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { CalendarDays, Clock, Scissors, User } from 'lucide-react'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Mis Citas',
}

export default async function MisCitasPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login?redirect=/mis-citas')

  const appointments = await getMyAppointments()

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="font-serif text-3xl font-semibold text-foreground">Mis Citas</h1>
      <p className="mt-2 text-muted-foreground">Historial de todas tus citas</p>

      {appointments.length === 0 ? (
        <div className="mt-12 text-center">
          <CalendarDays className="mx-auto h-12 w-12 text-muted-foreground/50" />
          <p className="mt-4 text-muted-foreground">No tienes citas registradas aun.</p>
        </div>
      ) : (
        <div className="mt-8 flex flex-col gap-4">
          {appointments.map((apt) => {
            const status = apt.status as keyof typeof APPOINTMENT_STATUS_LABELS
            return (
              <Card key={apt.id}>
                <CardContent className="p-5">
                  <div className="flex items-start justify-between">
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center gap-2">
                        <Scissors className="h-4 w-4 text-primary" />
                        <span className="font-serif text-lg font-semibold text-foreground">
                          {apt.service?.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <User className="h-3.5 w-3.5" />
                        <span>{apt.employee?.full_name}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <CalendarDays className="h-3.5 w-3.5" />
                        <span className="capitalize">
                          {format(new Date(apt.appointment_date + 'T12:00:00'), "EEEE d 'de' MMMM yyyy", { locale: es })}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Clock className="h-3.5 w-3.5" />
                        <span>{apt.start_time} - {apt.end_time}</span>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <Badge className={APPOINTMENT_STATUS_COLORS[status]} variant="secondary">
                        {APPOINTMENT_STATUS_LABELS[status]}
                      </Badge>
                      <span className="font-bold text-primary">
                        {CURRENCY}{(apt.price || 0).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
