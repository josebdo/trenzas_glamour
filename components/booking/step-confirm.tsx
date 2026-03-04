'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { createAppointment } from '@/app/actions/appointments'
import { generateWhatsAppLink } from '@/lib/whatsapp'
import { CURRENCY } from '@/lib/constants'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { ArrowLeft, CalendarDays, Clock, User, Scissors, Check, Loader2, Phone } from 'lucide-react'
import type { Service, Employee } from '@/lib/types'

export function StepConfirm({
  service,
  employee,
  date,
  time,
  clientName,
  onBack,
}: {
  service: Service
  employee: Employee
  date: string
  time: string
  clientName: string
  onBack: () => void
}) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const formattedDate = format(new Date(date + 'T12:00:00'), "EEEE d 'de' MMMM", { locale: es })

  const whatsappLink = generateWhatsAppLink({
    service,
    employee,
    date: formattedDate,
    time,
    clientName,
  })

  async function handleConfirm() {
    setLoading(true)
    setError('')

    const result = await createAppointment({
      serviceId: service.id,
      employeeId: employee.id,
      date,
      startTime: time,
    })

    setLoading(false)

    if (result.error) {
      setError(result.error)
      return
    }

    setSuccess(true)
  }

  if (success) {
    return (
      <div className="flex flex-col items-center py-8 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
          <Check className="h-8 w-8 text-primary" />
        </div>
        <h2 className="mt-6 font-serif text-3xl font-semibold text-foreground">
          Cita Reservada
        </h2>
        <p className="mt-3 max-w-md leading-relaxed text-muted-foreground">
          Tu cita ha sido registrada exitosamente. Te esperamos el {formattedDate} a las {time}.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button size="lg" asChild className="gap-2">
            <a href={whatsappLink} target="_blank" rel="noopener noreferrer">
              <Phone className="h-4 w-4" />
              Confirmar por WhatsApp
            </a>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <a href="/mis-citas">Ver Mis Citas</a>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={onBack} className="shrink-0">
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h2 className="font-serif text-2xl font-semibold text-foreground">
          Confirmar Reserva
        </h2>
      </div>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="font-serif text-lg">Resumen de tu Cita</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <Scissors className="h-5 w-5 text-primary" />
            <div>
              <p className="font-medium text-foreground">{service.name}</p>
              <p className="text-sm text-muted-foreground">{service.duration_minutes} min</p>
            </div>
            <span className="ml-auto font-bold text-primary">
              {CURRENCY}{service.price.toLocaleString()}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <User className="h-5 w-5 text-primary" />
            <div>
              <p className="font-medium text-foreground">{employee.full_name}</p>
              <p className="text-sm text-muted-foreground">Estilista</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <CalendarDays className="h-5 w-5 text-primary" />
            <p className="font-medium capitalize text-foreground">{formattedDate}</p>
          </div>

          <div className="flex items-center gap-3">
            <Clock className="h-5 w-5 text-primary" />
            <p className="font-medium text-foreground">{time}</p>
          </div>
        </CardContent>
      </Card>

      {error && (
        <p className="mt-4 text-center text-sm text-destructive">{error}</p>
      )}

      <Button
        className="mt-6 w-full"
        size="lg"
        onClick={handleConfirm}
        disabled={loading}
      >
        {loading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Reservando...
          </>
        ) : (
          'Confirmar Reserva'
        )}
      </Button>
    </div>
  )
}
