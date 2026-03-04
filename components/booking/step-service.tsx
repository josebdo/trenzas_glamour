'use client'

import { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { CURRENCY } from '@/lib/constants'
import { Clock, Check } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Service, ServiceCategory } from '@/lib/types'

export function StepService({
  services,
  categories,
  selected,
  onSelect,
}: {
  services: (Service & { category: ServiceCategory })[]
  categories: ServiceCategory[]
  selected: Service | null
  onSelect: (service: Service) => void
}) {
  const [activeCategory, setActiveCategory] = useState<string | null>(null)

  const filtered = activeCategory
    ? services.filter((s) => s.category_id === activeCategory)
    : services

  return (
    <div>
      <h2 className="font-serif text-2xl font-semibold text-foreground">
        Selecciona tu Servicio
      </h2>

      <div className="mt-4 flex flex-wrap gap-2">
        <Button
          variant={activeCategory === null ? 'default' : 'outline'}
          size="sm"
          onClick={() => setActiveCategory(null)}
        >
          Todos
        </Button>
        {categories.map((cat) => (
          <Button
            key={cat.id}
            variant={activeCategory === cat.id ? 'default' : 'outline'}
            size="sm"
            onClick={() => setActiveCategory(cat.id)}
          >
            {cat.name}
          </Button>
        ))}
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {filtered.map((service) => (
          <Card
            key={service.id}
            className={cn(
              'cursor-pointer transition-all hover:border-primary/50',
              selected?.id === service.id && 'border-primary ring-1 ring-primary/30',
            )}
            onClick={() => onSelect(service)}
          >
            <CardContent className="p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1">
                  <p className="text-xs font-medium text-primary uppercase">
                    {service.category?.name}
                  </p>
                  <h3 className="mt-0.5 font-serif text-lg font-semibold text-foreground">
                    {service.name}
                  </h3>
                </div>
                {selected?.id === service.id && (
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary">
                    <Check className="h-3.5 w-3.5 text-primary-foreground" />
                  </div>
                )}
              </div>
              {service.description && (
                <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">
                  {service.description}
                </p>
              )}
              <div className="mt-3 flex items-center justify-between">
                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                  <Clock className="h-3.5 w-3.5" />
                  <span>{service.duration_minutes} min</span>
                </div>
                <span className="font-bold text-primary">
                  {CURRENCY}{service.price.toLocaleString()}
                </span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
