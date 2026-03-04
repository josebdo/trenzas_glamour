'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { getAvailableSlots } from '@/app/actions/appointments'
import { cn } from '@/lib/utils'
import { ArrowLeft, Clock } from 'lucide-react'
import type { TimeSlot } from '@/lib/types'

export function StepTime({
  employeeId,
  date,
  durationMinutes,
  selected,
  onSelect,
  onBack,
}: {
  employeeId: string
  date: string
  durationMinutes: number
  selected: string
  onSelect: (time: string) => void
  onBack: () => void
}) {
  const [slots, setSlots] = useState<TimeSlot[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchSlots() {
      setLoading(true)
      try {
        const data = await getAvailableSlots(employeeId, date, durationMinutes)
        setSlots(data)
      } catch {
        setSlots([])
      }
      setLoading(false)
    }
    fetchSlots()
  }, [employeeId, date, durationMinutes])

  const availableSlots = slots.filter((s) => s.available)

  return (
    <div>
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={onBack} className="shrink-0">
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h2 className="font-serif text-2xl font-semibold text-foreground">
          Elige la Hora
        </h2>
      </div>

      {loading ? (
        <div className="mt-6 grid grid-cols-3 gap-2 sm:grid-cols-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-12 rounded-lg" />
          ))}
        </div>
      ) : availableSlots.length === 0 ? (
        <div className="mt-6 text-center">
          <Clock className="mx-auto h-12 w-12 text-muted-foreground/50" />
          <p className="mt-4 text-muted-foreground">
            No hay horarios disponibles para esta fecha.
            Intenta con otro dia o otra estilista.
          </p>
          <Button variant="outline" className="mt-4" onClick={onBack}>
            Cambiar Fecha
          </Button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-3 gap-2 sm:grid-cols-4">
          {slots.map((slot) => (
            <Button
              key={slot.start}
              variant={selected === slot.start ? 'default' : 'outline'}
              disabled={!slot.available}
              className={cn(
                'h-12',
                !slot.available && 'line-through opacity-40',
              )}
              onClick={() => onSelect(slot.start)}
            >
              {slot.start}
            </Button>
          ))}
        </div>
      )}
    </div>
  )
}
