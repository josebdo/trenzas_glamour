'use client'

import { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { CURRENCY } from '@/lib/constants'
import { Clock } from 'lucide-react'
import Link from 'next/link'
import type { Service, ServiceCategory } from '@/lib/types'

export function ServiceCatalog({
  services,
  categories,
}: {
  services: (Service & { category: ServiceCategory })[]
  categories: ServiceCategory[]
}) {
  const [activeCategory, setActiveCategory] = useState<string | null>(null)

  const filtered = activeCategory
    ? services.filter((s) => s.category_id === activeCategory)
    : services

  return (
    <div className="mt-10">
      {/* Category filter */}
      <div className="flex flex-wrap justify-center gap-2">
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

      {/* Services grid */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((service) => (
          <Card
            key={service.id}
            className="group overflow-hidden border-border/50 transition-all hover:border-primary/30 hover:shadow-md"
          >
            <CardContent className="flex h-full flex-col p-6">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <p className="text-xs font-medium text-primary uppercase">
                    {service.category?.name}
                  </p>
                  <h3 className="mt-1 font-serif text-xl font-semibold text-foreground">
                    {service.name}
                  </h3>
                </div>
                <span className="shrink-0 text-lg font-bold text-primary">
                  {CURRENCY}{service.price.toLocaleString()}
                </span>
              </div>

              {service.description && (
                <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                  {service.description}
                </p>
              )}

              <div className="mt-4 flex items-center justify-between">
                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                  <Clock className="h-3.5 w-3.5" />
                  <span>{service.duration_minutes} min</span>
                </div>
                <Button size="sm" variant="outline" asChild>
                  <Link href={`/reservar?servicio=${service.id}`}>Reservar</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="mt-12 text-center text-muted-foreground">
          No hay servicios disponibles en esta categoria.
        </p>
      )}
    </div>
  )
}
