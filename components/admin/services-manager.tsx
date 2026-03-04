'use client'

import { useState } from 'react'
import { Plus, Pencil, Trash2, X, Check, ToggleLeft, ToggleRight } from 'lucide-react'
import { createService, updateService, deleteService, createCategory } from '@/app/actions/services'
import { toast } from 'sonner'
import { CURRENCY } from '@/lib/constants'
import type { Service, ServiceCategory } from '@/lib/types'

type Props = { initialServices: Service[]; categories: ServiceCategory[] }

const emptyForm = { name: '', description: '', category_id: '', duration_minutes: '60', price: '', is_active: 'true' }

export default function ServicesManager({ initialServices, categories }: Props) {
  const [services, setServices] = useState(initialServices)
  const [cats, setCats] = useState(categories)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [showCatForm, setShowCatForm] = useState(false)
  const [newCat, setNewCat] = useState('')

  const resetForm = () => { setForm(emptyForm); setEditingId(null); setShowForm(false) }

  const handleEdit = (svc: Service) => {
    setForm({
      name: svc.name,
      description: svc.description ?? '',
      category_id: svc.category_id,
      duration_minutes: String(svc.duration_minutes),
      price: String(svc.price),
      is_active: String(svc.is_active),
    })
    setEditingId(svc.id)
    setShowForm(true)
  }

  const handleSubmit = async () => {
    if (!form.name || !form.price || !form.category_id) { toast.error('Nombre, categoría y precio son requeridos'); return }
    setSaving(true)
    const fd = new FormData()
    Object.entries(form).forEach(([k, v]) => fd.set(k, v))
    const res = editingId ? await updateService(editingId, fd) : await createService(fd)
    setSaving(false)
    if (res.error) { toast.error(res.error); return }
    toast.success(editingId ? 'Servicio actualizado' : 'Servicio creado')
    resetForm()
    window.location.reload()
  }

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`¿Eliminar "${name}"?`)) return
    const res = await deleteService(id)
    if (res.error) { toast.error(res.error); return }
    setServices((prev) => prev.filter((s) => s.id !== id))
    toast.success('Servicio eliminado')
  }

  const handleAddCategory = async () => {
    if (!newCat.trim()) return
    setSaving(true)
    const fd = new FormData()
    fd.set('name', newCat.trim())
    const res = await createCategory(fd)
    setSaving(false)
    if (res.error) { toast.error(res.error); return }
    toast.success('Categoría creada')
    setNewCat('')
    setShowCatForm(false)
    window.location.reload()
  }

  const grouped = cats.map((cat) => ({
    cat,
    items: services.filter((s) => s.category_id === cat.id),
  }))

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          <button onClick={() => { resetForm(); setShowForm(true) }} className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors">
            <Plus size={16} /> Nuevo servicio
          </button>
          <button onClick={() => setShowCatForm(true)} className="flex items-center gap-2 px-4 py-2 border border-border rounded-lg text-sm font-medium hover:bg-muted transition-colors">
            <Plus size={16} /> Categoría
          </button>
        </div>
      </div>

      {/* Services grouped by category */}
      {grouped.map(({ cat, items }) => (
        items.length > 0 && (
          <div key={cat.id} className="bg-card border border-border rounded-xl overflow-hidden">
            <div className="px-5 py-3 bg-muted/40 border-b border-border">
              <h3 className="text-sm font-semibold text-foreground">{cat.name}</h3>
            </div>
            <div className="divide-y divide-border">
              {items.map((svc) => (
                <div key={svc.id} className="px-5 py-4 flex items-center gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium text-foreground">{svc.name}</p>
                      {!svc.is_active && (
                        <span className="text-xs px-1.5 py-0.5 bg-gray-100 text-gray-500 rounded-full">Inactivo</span>
                      )}
                    </div>
                    {svc.description && <p className="text-xs text-muted-foreground mt-0.5 truncate">{svc.description}</p>}
                  </div>
                  <div className="flex items-center gap-4 flex-shrink-0">
                    <div className="text-right">
                      <p className="text-sm font-semibold text-foreground">{CURRENCY}{Number(svc.price).toLocaleString()}</p>
                      <p className="text-xs text-muted-foreground">{svc.duration_minutes} min</p>
                    </div>
                    <div className="flex gap-1">
                      <button onClick={() => handleEdit(svc)} className="p-1.5 hover:bg-muted rounded-lg transition-colors"><Pencil size={14} /></button>
                      <button onClick={() => handleDelete(svc.id, svc.name)} className="p-1.5 hover:bg-destructive/10 text-destructive rounded-lg transition-colors"><Trash2 size={14} /></button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )
      ))}

      {services.length === 0 && (
        <div className="text-center py-16 text-muted-foreground text-sm bg-card border border-border rounded-xl">
          No hay servicios todavía. ¡Añade tu primer servicio!
        </div>
      )}

      {/* Service form modal */}
      {showForm && (
        <Modal title={editingId ? 'Editar servicio' : 'Nuevo servicio'} onClose={resetForm}>
          <div className="space-y-4">
            <Field label="Nombre del servicio *">
              <input className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Box Braids" />
            </Field>
            <Field label="Descripción">
              <textarea className={inputCls} rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Descripción del servicio..." />
            </Field>
            <Field label="Categoría *">
              <select className={inputCls} value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })}>
                <option value="">Seleccionar categoría</option>
                {cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Duración (minutos) *">
                <input className={inputCls} type="number" value={form.duration_minutes} onChange={(e) => setForm({ ...form, duration_minutes: e.target.value })} min="15" step="15" />
              </Field>
              <Field label={`Precio (${CURRENCY}) *`}>
                <input className={inputCls} type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="1500" />
              </Field>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setForm({ ...form, is_active: form.is_active === 'true' ? 'false' : 'true' })}
                className="text-primary"
              >
                {form.is_active === 'true' ? <ToggleRight size={24} /> : <ToggleLeft size={24} className="text-muted-foreground" />}
              </button>
              <span className="text-sm text-foreground">Servicio activo (visible para clientes)</span>
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={handleSubmit} disabled={saving} className="flex-1 py-2.5 bg-primary text-primary-foreground rounded-lg text-sm font-medium disabled:opacity-50 hover:bg-primary/90 transition-colors flex items-center justify-center gap-2">
                <Check size={14} /> {saving ? 'Guardando...' : editingId ? 'Actualizar' : 'Crear servicio'}
              </button>
              <button onClick={resetForm} className="px-4 py-2.5 border border-border rounded-lg text-sm hover:bg-muted transition-colors">Cancelar</button>
            </div>
          </div>
        </Modal>
      )}

      {/* New category modal */}
      {showCatForm && (
        <Modal title="Nueva categoría" onClose={() => setShowCatForm(false)}>
          <Field label="Nombre de la categoría">
            <input className={inputCls} value={newCat} onChange={(e) => setNewCat(e.target.value)} placeholder="Trenzas, Peinados, Tratamientos..." autoFocus />
          </Field>
          <div className="flex gap-3 mt-4">
            <button onClick={handleAddCategory} disabled={saving || !newCat.trim()} className="flex-1 py-2.5 bg-primary text-primary-foreground rounded-lg text-sm font-medium disabled:opacity-50">
              {saving ? 'Guardando...' : 'Crear categoría'}
            </button>
            <button onClick={() => setShowCatForm(false)} className="px-4 py-2.5 border border-border rounded-lg text-sm hover:bg-muted transition-colors">Cancelar</button>
          </div>
        </Modal>
      )}
    </div>
  )
}

const inputCls = 'w-full px-3 py-2 border border-border rounded-lg text-sm bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring'
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div><label className="block text-xs font-medium text-muted-foreground mb-1.5">{label}</label>{children}</div>
}
function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-card rounded-2xl shadow-xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-serif text-xl font-semibold">{title}</h2>
          <button onClick={onClose} className="p-1.5 hover:bg-muted rounded-lg"><X size={18} /></button>
        </div>
        {children}
      </div>
    </div>
  )
}
