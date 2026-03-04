import { getServices, getCategories } from '@/app/actions/services'
import ServicesManager from '@/components/admin/services-manager'

export default async function AdminServiciosPage() {
  const [services, categories] = await Promise.all([getServices(), getCategories()])

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="font-serif text-3xl text-foreground font-semibold">Servicios</h1>
        <p className="text-muted-foreground mt-1">Gestiona el catálogo de servicios y precios</p>
      </div>
      <ServicesManager initialServices={services} categories={categories} />
    </div>
  )
}
