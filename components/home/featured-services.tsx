import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { CURRENCY } from '@/lib/constants'
import { Clock, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import type { Service, ServiceCategory } from '@/lib/types'

export function FeaturedServices({
  services,
  categories,
}: {
  services: (Service & { category: ServiceCategory })[]
  categories: ServiceCategory[]
}) {
  return (
    <section className="mx-auto max-w-6xl px-4 py-20">
      <div className="text-center">
        <p className="text-sm font-medium tracking-widest text-primary uppercase">
          Nuestros Servicios
        </p>
        <h2 className="mt-3 font-serif text-4xl font-semibold text-foreground">
          Estilos que te Encantaran
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
          Desde trenzas clasicas hasta los estilos mas modernos, tenemos el look
          perfecto para ti.
        </p>
      </div>

      {/* Category pills */}
      <div className="mt-10 flex flex-wrap justify-center gap-2">
        {categories.map((cat) => (
          <Badge key={cat.id} variant="secondary" className="px-4 py-1.5 text-sm">
            {cat.name}
          </Badge>
        ))}
      </div>

      {/* Services grid */}
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((service) => (
          <Card
            key={service.id}
            className="group overflow-hidden border-border/50 transition-all hover:border-primary/30 hover:shadow-md"
          >
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <p className="text-xs font-medium text-primary uppercase">
                    {service.category?.name}
                  </p>
                  <h3 className="mt-1 font-serif text-xl font-semibold text-foreground">
                    {service.name}
                  </h3>
                </div>
                <span className="text-lg font-bold text-primary">
                  {CURRENCY}{service.price.toLocaleString()}
                </span>
              </div>

              {service.description && (
                <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                  {service.description}
                </p>
              )}

              <div className="mt-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                  <Clock className="h-3.5 w-3.5" />
                  <span>{service.duration_minutes} min</span>
                </div>
                <Button size="sm" variant="outline" className="opacity-0 group-hover:opacity-100 transition-opacity" asChild>
                  <Link href={`/reservar?servicio=${service.id}`}>Reservar</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-10 text-center">
        <Button variant="outline" size="lg" asChild className="gap-2">
          <Link href="/servicios">
            Ver Todos los Servicios
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>
    </section>
  )
}
