import { getClients } from '@/app/actions/clients'
import ClientsManager from '@/components/admin/clients-manager'

export default async function AdminClientesPage() {
  const clients = await getClients()

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="font-serif text-3xl text-foreground font-semibold">Clientes</h1>
        <p className="text-muted-foreground mt-1">Gestiona clientes y lista de restricciones</p>
      </div>
      <ClientsManager initialClients={clients} />
    </div>
  )
}
