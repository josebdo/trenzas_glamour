import { getActiveServices, getCategories } from '@/app/actions/services'
import { ServiceCatalog } from '@/components/services/service-catalog'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Servicios',
  description: 'Descubre nuestro catalogo completo de servicios de trenzas, peinados protectores, blowouts y mas.',
}

export default async function ServiciosPage() {
  const [services, categories] = await Promise.all([
    getActiveServices(),
    getCategories(),
  ])

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <div className="text-center">
        <p className="text-sm font-medium tracking-widest text-primary uppercase">
          Catalogo Completo
        </p>
        <h1 className="mt-3 font-serif text-4xl font-semibold text-foreground md:text-5xl">
          Nuestros Servicios
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
          Encuentra el estilo perfecto para ti. Todos nuestros servicios incluyen
          consulta personalizada.
        </p>
      </div>

      <ServiceCatalog
        services={(services as any) || []}
        categories={(categories as any) || []}
      />
    </div>
  )
}
