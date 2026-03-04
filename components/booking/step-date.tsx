'use client'

import { Calendar } from '@/components/ui/calendar'
import { Button } from '@/components/ui/button'
import { ArrowLeft } from 'lucide-react'
import { addDays, format } from 'date-fns'
import { es } from 'date-fns/locale'

export function StepDate({
  selected,
  onSelect,
  onBack,
}: {
  selected: string
  onSelect: (date: string) => void
  onBack: () => void
}) {
  const today = new Date()
  const maxDate = addDays(today, 30)

  const selectedDate = selected ? new Date(selected + 'T12:00:00') : undefined

  return (
    <div>
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={onBack} className="shrink-0">
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h2 className="font-serif text-2xl font-semibold text-foreground">
          Elige la Fecha
        </h2>
      </div>

      <div className="mt-6 flex justify-center">
        <Calendar
          mode="single"
          selected={selectedDate}
          onSelect={(date) => {
            if (date) {
              onSelect(format(date, 'yyyy-MM-dd'))
            }
          }}
          disabled={(date) => date < today || date > maxDate}
          locale={es}
          className="rounded-lg border bg-card p-4"
        />
      </div>
    </div>
  )
}
