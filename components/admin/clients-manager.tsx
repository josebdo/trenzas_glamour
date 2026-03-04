'use client'

import { useState } from 'react'
import { Search, ShieldBan, ShieldCheck, AlertTriangle, X } from 'lucide-react'
import { toggleBlacklist, getClientAppointments } from '@/app/actions/clients'
import { toast } from 'sonner'
import { CURRENCY, APPOINTMENT_STATUS_COLORS, APPOINTMENT_STATUS_LABELS } from '@/lib/constants'
import type { Profile, Appointment } from '@/lib/types'

export default function ClientsManager({ initialClients }: { initialClients: Profile[] }) {
  const [clients, setClients] = useState(initialClients)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<'all' | 'blacklisted'>('all')
  const [selectedClient, setSelectedClient] = useState<Profile | null>(null)
  const [clientApts, setClientApts] = useState<Appointment[]>([])
  const [showBlacklistModal, setShowBlacklistModal] = useState<Profile | null>(null)
  const [blacklistReason, setBlacklistReason] = useState('')
  const [saving, setSaving] = useState(false)

  const filtered = clients.filter((c) => {
    const matchSearch =
      c.full_name.toLowerCase().includes(search.toLowerCase()) ||
      c.phone?.includes(search) ||
      c.cedula?.includes(search)
    const matchFilter = filter === 'all' || (filter === 'blacklisted' && c.is_blacklisted)
    return matchSearch && matchFilter
  })

  const openClient = async (client: Profile) => {
    setSelectedClient(client)
    const apts = await getClientAppointments(client.id)
    setClientApts(apts)
  }

  const handleBlacklist = async (client: Profile, bl: boolean) => {
    setSaving(true)
    const res = await toggleBlacklist(client.id, bl, bl ? blacklistReason : undefined)
    setSaving(false)
    if (res.error) { toast.error(res.error); return }
    setClients((prev) => prev.map((c) => c.id === client.id ? { ...c, is_blacklisted: bl, blacklist_reason: bl ? blacklistReason : null } : c))
    if (selectedClient?.id === client.id) setSelectedClient({ ...client, is_blacklisted: bl, blacklist_reason: bl ? blacklistReason : null })
    setShowBlacklistModal(null)
    setBlacklistReason('')
    toast.success(bl ? 'Cliente vetado' : 'Cliente habilitado')
  }

  const noShows = (client: Profile) => {
    const apts = clientApts.filter((a) => a.client_id === client.id)
    return apts.filter((a) => a.status === 'no_show').length
  }

  return (
    <div className="grid lg:grid-cols-3 gap-6">
      {/* Client list */}
      <div className="lg:col-span-1 space-y-4">
        {/* Search & filter */}
        <div className="space-y-2">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              className="w-full pl-9 pr-3 py-2 border border-border rounded-lg text-sm bg-background"
              placeholder="Buscar por nombre, cédula o teléfono..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            {(['all', 'blacklisted'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${filter === f ? 'bg-primary text-primary-foreground' : 'border border-border hover:bg-muted'}`}
              >
                {f === 'all' ? `Todos (${clients.length})` : `Vetados (${clients.filter(c => c.is_blacklisted).length})`}
              </button>
            ))}
          </div>
        </div>

        {/* List */}
        <div className="space-y-2">
          {filtered.map((client) => (
            <button
              key={client.id}
              onClick={() => openClient(client)}
              className={`w-full text-left p-4 rounded-xl border transition-all ${selectedClient?.id === client.id ? 'border-primary bg-primary/5' : 'border-border bg-card hover:border-primary/40'}`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${client.is_blacklisted ? 'bg-destructive/10 text-destructive' : 'bg-primary/15 text-primary'}`}>
                    {client.full_name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">{client.full_name}</p>
                    <p className="text-xs text-muted-foreground">{client.cedula ?? client.phone ?? '—'}</p>
                  </div>
                </div>
                {client.is_blacklisted && <ShieldBan size={14} className="text-destructive flex-shrink-0" />}
              </div>
            </button>
          ))}
          {filtered.length === 0 && (
            <p className="text-center py-8 text-muted-foreground text-sm">No se encontraron clientes</p>
          )}
        </div>
      </div>

      {/* Client detail */}
      <div className="lg:col-span-2">
        {selectedClient ? (
          <div className="bg-card border border-border rounded-xl overflow-hidden">
            {/* Header */}
            <div className={`px-6 py-5 ${selectedClient.is_blacklisted ? 'bg-destructive/5 border-b border-destructive/20' : 'border-b border-border'}`}>
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-serif text-xl font-semibold text-foreground">{selectedClient.full_name}</h2>
                    {selectedClient.is_blacklisted && (
                      <span className="text-xs px-2 py-0.5 bg-destructive/10 text-destructive rounded-full font-medium flex items-center gap-1">
                        <ShieldBan size={10} /> Vetada
                      </span>
                    )}
                  </div>
                  <div className="flex gap-4 mt-1 text-xs text-muted-foreground">
                    {selectedClient.cedula && <span>🪪 {selectedClient.cedula}</span>}
                    {selectedClient.phone && <span>📱 {selectedClient.phone}</span>}
                  </div>
                </div>
                {selectedClient.is_blacklisted ? (
                  <button
                    onClick={() => handleBlacklist(selectedClient, false)}
                    className="flex items-center gap-1.5 px-3 py-2 bg-emerald-100 text-emerald-700 rounded-lg text-xs font-medium hover:bg-emerald-200 transition-colors"
                  >
                    <ShieldCheck size={14} /> Quitar veto
                  </button>
                ) : (
                  <button
                    onClick={() => setShowBlacklistModal(selectedClient)}
                    className="flex items-center gap-1.5 px-3 py-2 bg-destructive/10 text-destructive rounded-lg text-xs font-medium hover:bg-destructive/20 transition-colors"
                  >
                    <ShieldBan size={14} /> Vetar cliente
                  </button>
                )}
              </div>
              {selectedClient.is_blacklisted && selectedClient.blacklist_reason && (
                <div className="mt-3 flex items-start gap-2 text-xs text-destructive bg-destructive/5 rounded-lg p-3">
                  <AlertTriangle size={12} className="mt-0.5 flex-shrink-0" />
                  <span>{selectedClient.blacklist_reason}</span>
                </div>
              )}
            </div>

            {/* Appointments history */}
            <div className="px-6 py-4">
              <h3 className="text-sm font-semibold text-foreground mb-3">Historial de citas</h3>
              {clientApts.length === 0 ? (
                <p className="text-sm text-muted-foreground">Sin citas registradas</p>
              ) : (
                <div className="space-y-2">
                  {clientApts.map((apt) => (
                    <div key={apt.id} className="flex items-center gap-4 py-2.5 border-b border-border last:border-0">
                      <div className="text-sm w-24 flex-shrink-0 text-muted-foreground">{apt.appointment_date}</div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{apt.service?.name}</p>
                        <p className="text-xs text-muted-foreground">{apt.employee?.full_name}</p>
                      </div>
                      <div className="flex items-center gap-3 flex-shrink-0">
                        <span className="text-sm font-semibold">{CURRENCY}{apt.price?.toLocaleString()}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${APPOINTMENT_STATUS_COLORS[apt.status]}`}>
                          {APPOINTMENT_STATUS_LABELS[apt.status]}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="bg-card border border-border rounded-xl flex items-center justify-center h-64 text-muted-foreground text-sm">
            Selecciona un cliente para ver sus detalles
          </div>
        )}
      </div>

      {/* Blacklist reason modal */}
      {showBlacklistModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowBlacklistModal(null)}>
          <div className="bg-card rounded-2xl shadow-xl w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-serif text-lg font-semibold">Vetar cliente</h2>
              <button onClick={() => setShowBlacklistModal(null)} className="p-1.5 hover:bg-muted rounded-lg"><X size={18} /></button>
            </div>
            <p className="text-sm text-muted-foreground mb-4">
              ¿Estás segura de vetar a <strong>{showBlacklistModal.full_name}</strong>? No podrá agendar nuevas citas.
            </p>
            <div className="mb-4">
              <label className="block text-xs font-medium text-muted-foreground mb-1.5">Razón del veto (recomendado)</label>
              <textarea
                className="w-full px-3 py-2 border border-border rounded-lg text-sm bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                rows={3}
                value={blacklistReason}
                onChange={(e) => setBlacklistReason(e.target.value)}
                placeholder="Ej: 3 no-shows consecutivos, comportamiento inapropiado..."
              />
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => handleBlacklist(showBlacklistModal, true)}
                disabled={saving}
                className="flex-1 py-2.5 bg-destructive text-destructive-foreground rounded-lg text-sm font-medium disabled:opacity-50 hover:bg-destructive/90 transition-colors"
              >
                {saving ? 'Guardando...' : 'Confirmar veto'}
              </button>
              <button onClick={() => setShowBlacklistModal(null)} className="px-4 py-2.5 border border-border rounded-lg text-sm hover:bg-muted transition-colors">
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
