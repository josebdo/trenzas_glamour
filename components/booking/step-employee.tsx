'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Skeleton } from '@/components/ui/skeleton'
import { getEmployeesByService } from '@/app/actions/employees'
import { cn } from '@/lib/utils'
import { Check, ArrowLeft } from 'lucide-react'
import type { Employee } from '@/lib/types'

export function StepEmployee({
  serviceId,
  employees: allEmployees,
  selected,
  onSelect,
  onBack,
}: {
  serviceId: string
  employees: Employee[]
  selected: Employee | null
  onSelect: (employee: Employee) => void
  onBack: () => void
}) {
  const [filteredIds, setFilteredIds] = useState<string[] | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchSpecialists() {
      setLoading(true)
      try {
        const specialists = await getEmployeesByService(serviceId)
        setFilteredIds(specialists.map((e: Record<string, unknown>) => e.id as string))
      } catch {
        // If fetch fails, show all employees
        setFilteredIds(null)
      }
      setLoading(false)
    }
    fetchSpecialists()
  }, [serviceId])

  const employees = filteredIds
    ? allEmployees.filter((e) => filteredIds.includes(e.id))
    : allEmployees

  return (
    <div>
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={onBack} className="shrink-0">
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h2 className="font-serif text-2xl font-semibold text-foreground">
          Elige tu Estilista
        </h2>
      </div>

      {loading ? (
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-24 rounded-lg" />
          ))}
        </div>
      ) : employees.length === 0 ? (
        <p className="mt-6 text-center text-muted-foreground">
          No hay estilistas disponibles para este servicio.
        </p>
      ) : (
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {employees.map((emp) => (
            <Card
              key={emp.id}
              className={cn(
                'cursor-pointer transition-all hover:border-primary/50',
                selected?.id === emp.id && 'border-primary ring-1 ring-primary/30',
              )}
              onClick={() => onSelect(emp)}
            >
              <CardContent className="flex items-center gap-4 p-4">
                <Avatar className="h-12 w-12">
                  <AvatarFallback className="bg-secondary text-secondary-foreground font-serif text-lg">
                    {emp.full_name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <h3 className="font-semibold text-foreground">{emp.full_name}</h3>
                  <p className="text-sm text-muted-foreground">Estilista</p>
                </div>
                {selected?.id === emp.id && (
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary">
                    <Check className="h-3.5 w-3.5 text-primary-foreground" />
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
