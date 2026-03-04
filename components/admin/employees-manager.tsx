'use client'

import { useState } from 'react'
import { Plus, Pencil, Trash2, Clock, Scissors, X, Check, Users } from 'lucide-react'
import {
  createEmployee,
  updateEmployee,
  deleteEmployee,
  updateEmployeeServices,
  upsertEmployeeSchedule,
  getEmployeeServices,
  getEmployeeSchedules,
} from '@/app/actions/employees'
import { toast } from 'sonner'
import { DAY_NAMES } from '@/lib/constants'
import type { Employee, Service } from '@/lib/types'

type Props = {
  initialEmployees: Employee[]
  services: Service[]
  currentProfile?: any | null
}

type ScheduleEntry = { day_of_week: number; start_time: string; end_time: string; is_day_off: boolean }

const defaultSchedules = (): ScheduleEntry[] =>
  Array.from({ length: 7 }, (_, i) => ({
    day_of_week: i,
    start_time: '08:00',
    end_time: '18:00',
    is_day_off: i === 0,
  }))

export default function EmployeesManager({ initialEmployees, services, currentProfile }: Props) {
  const [employees, setEmployees] = useState(initialEmployees)
  const isSelfEmployee = employees.some(e => e.user_id === currentProfile?.id || (e.email && e.email === currentProfile?.email))

  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [scheduleEmployeeId, setScheduleEmployeeId] = useState<string | null>(null)
  const [servicesEmployeeId, setServicesEmployeeId] = useState<string | null>(null)
  const [schedules, setSchedules] = useState<ScheduleEntry[]>(defaultSchedules())
  const [selectedServices, setSelectedServices] = useState<string[]>([])
  const [saving, setSaving] = useState(false)

  const [form, setForm] = useState({ full_name: '', cedula: '', phone: '', email: '', is_active: true, user_id: '' })

  const resetForm = () => {
    setForm({ full_name: '', cedula: '', phone: '', email: '', is_active: true, user_id: '' })
    setEditingId(null)
    setShowForm(false)
  }

  const handleEdit = (emp: Employee) => {
    setForm({
      full_name: emp.full_name,
      cedula: emp.cedula ?? '',
      phone: emp.phone ?? '',
      email: emp.email ?? '',
      is_active: emp.is_active,
      user_id: emp.user_id ?? '',
    })
    setEditingId(emp.id)
    setShowForm(true)
  }

  const handleSubmit = async () => {
    setSaving(true)
    const fd = new FormData()
    Object.entries(form).forEach(([k, v]) => fd.set(k, String(v)))

    const res = editingId
      ? await updateEmployee(editingId, fd)
      : await createEmployee(fd)

    setSaving(false)
    if (res.error) { toast.error(res.error); return }

    toast.success(editingId ? 'Empleada actualizada' : 'Empleada creada')
    resetForm()
    // Refresh list
    window.location.reload()
  }

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`¿Eliminar a ${name}?`)) return
    const res = await deleteEmployee(id)
    if (res.error) { toast.error(res.error); return }
    setEmployees((prev) => prev.filter((e) => e.id !== id))
    toast.success('Empleada eliminada')
  }

  const openSchedule = async (emp: Employee) => {
    const data = await getEmployeeSchedules(emp.id)
    if (data && data.length > 0) {
      const merged = defaultSchedules().map((d) => {
        const found = data.find((s) => s.day_of_week === d.day_of_week)
        return found ?? d
      })
      setSchedules(merged)
    } else {
      setSchedules(defaultSchedules())
    }
    setScheduleEmployeeId(emp.id)
  }

  const openServices = async (emp: Employee) => {
    const serviceIds = await getEmployeeServices(emp.id)
    setSelectedServices(serviceIds)
    setServicesEmployeeId(emp.id)
  }

  const saveSchedule = async () => {
    if (!scheduleEmployeeId) return
    setSaving(true)
    const res = await upsertEmployeeSchedule(scheduleEmployeeId, schedules)
    setSaving(false)
    if (res.error) { toast.error(res.error); return }
    toast.success('Horario guardado')
    setScheduleEmployeeId(null)
  }

  const saveServices = async () => {
    if (!servicesEmployeeId) return
    setSaving(true)
    const res = await updateEmployeeServices(servicesEmployeeId, selectedServices)
    setSaving(false)
    if (res.error) { toast.error(res.error); return }
    toast.success('Especialidades guardadas')
    setServicesEmployeeId(null)
  }

  const toggleService = (id: string) => {
    setSelectedServices((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    )
  }

  return (
    <div className="space-y-4">
      {/* Add self as employee CTA */}
      {!isSelfEmployee && currentProfile && (
        <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-center sm:text-left">
            <p className="text-sm font-medium text-foreground">¿También trabajas en el salón?</p>
            <p className="text-xs text-muted-foreground">Como administradora, puedes aparecer en la lista de servicios para recibir citas.</p>
          </div>
          <button
            onClick={() => {
              setForm({
                full_name: currentProfile.full_name,
                cedula: currentProfile.cedula || '',
                phone: currentProfile.phone || '',
                email: currentProfile.email || '',
                is_active: true,
                user_id: currentProfile.id
              })
              setShowForm(true)
            }}
            className="whitespace-nowrap px-4 py-2 bg-primary/10 text-primary hover:bg-primary/20 rounded-lg text-sm font-semibold transition-colors cursor-pointer"
          >
            Añadirme como empleada
          </button>
        </div>
      )}

      {/* Add button */}
      <div className="flex justify-end pt-2">
        <button
          onClick={() => { resetForm(); setShowForm(true) }}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors cursor-pointer"
        >
          <Plus size={16} /> Nueva empleada
        </button>
      </div>

      {/* Employee list */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {employees.length === 0 ? (
          <div className="col-span-full py-12 text-center bg-card border border-dashed border-border rounded-xl">
            <Users className="mx-auto h-12 w-12 text-muted-foreground/30 mb-3" />
            <p className="text-muted-foreground">No hay empleadas registradas aún.</p>
          </div>
        ) : (
          employees.map((emp) => (
            <div key={emp.id} className="bg-card border border-border rounded-xl p-5 space-y-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/15 flex items-center justify-center text-primary font-semibold">
                    {emp.full_name.charAt(0)}
                  </div>
                  <div>
                    <p className="font-semibold text-foreground text-sm">{emp.full_name}</p>
                    <p className="text-xs text-muted-foreground">{emp.email ?? 'Sin email'}</p>
                  </div>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${emp.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-600'}`}>
                  {emp.is_active ? 'Activa' : 'Inactiva'}
                </span>
              </div>

              {emp.phone && <p className="text-xs text-muted-foreground">📱 {emp.phone}</p>}
              {emp.cedula && <p className="text-xs text-muted-foreground">🪪 {emp.cedula}</p>}

              <div className="flex flex-wrap gap-2 pt-2">
                <button
                  onClick={() => openServices(emp)}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg bg-accent/20 text-accent-foreground hover:bg-accent/30 transition-colors font-medium cursor-pointer"
                >
                  <Scissors size={12} /> Servicios
                </button>
                <button
                  onClick={() => openSchedule(emp)}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg bg-muted hover:bg-muted/80 transition-colors font-medium cursor-pointer"
                >
                  <Clock size={12} /> Horario
                </button>
                <button
                  onClick={() => handleEdit(emp)}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg bg-muted hover:bg-muted/80 transition-colors font-medium cursor-pointer"
                >
                  <Pencil size={12} /> Editar
                </button>
                <button
                  onClick={() => handleDelete(emp.id, emp.full_name)}
                  className="flex items-center justify-center p-2 rounded-lg bg-destructive/10 text-destructive hover:bg-destructive/20 transition-colors cursor-pointer"
                  title="Eliminar"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add/Edit form modal */}
      {showForm && (
        <Modal title={editingId ? 'Editar empleada' : 'Nueva empleada'} onClose={resetForm}>
          <div className="space-y-4">
            <Field label="Nombre completo *">
              <input className={inputCls} value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} placeholder="María García" />
            </Field>
            <Field label="Cédula">
              <input className={inputCls} value={form.cedula} onChange={(e) => setForm({ ...form, cedula: e.target.value })} placeholder="000-0000000-0" />
            </Field>
            <Field label="Teléfono / WhatsApp">
              <input className={inputCls} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="809-555-0000" />
            </Field>
            <Field label="Email">
              <input className={inputCls} type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="maria@email.com" />
            </Field>
            <div className="flex items-center gap-3">
              <input type="checkbox" id="is_active" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} className="rounded" />
              <label htmlFor="is_active" className="text-sm text-foreground">Empleada activa</label>
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={handleSubmit} disabled={saving || !form.full_name} className="flex-1 py-2.5 bg-primary text-primary-foreground rounded-lg text-sm font-medium disabled:opacity-50 hover:bg-primary/90 transition-colors cursor-pointer">
                {saving ? 'Guardando...' : editingId ? 'Actualizar' : 'Crear empleada'}
              </button>
              <button onClick={resetForm} className="px-4 py-2.5 border border-border rounded-lg text-sm hover:bg-muted transition-colors cursor-pointer">
                Cancelar
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Schedule modal */}
      {scheduleEmployeeId && (
        <Modal title="Horario de la empleada" onClose={() => setScheduleEmployeeId(null)}>
          <p className="text-xs text-muted-foreground mb-4">El horario debe estar dentro del horario de la empresa.</p>
          <div className="space-y-3">
            {schedules.map((sch, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-20 flex-shrink-0">
                  <span className="text-sm font-medium text-foreground">{DAY_NAMES[sch.day_of_week]}</span>
                </div>
                <input
                  type="checkbox"
                  checked={!sch.is_day_off}
                  onChange={(e) => {
                    const updated = [...schedules]
                    updated[i] = { ...updated[i], is_day_off: !e.target.checked }
                    setSchedules(updated)
                  }}
                  className="rounded flex-shrink-0"
                  title="Trabaja este día"
                />
                {!sch.is_day_off ? (
                  <>
                    <input
                      type="time"
                      value={sch.start_time}
                      onChange={(e) => { const u = [...schedules]; u[i] = { ...u[i], start_time: e.target.value }; setSchedules(u) }}
                      className={inputCls + ' flex-1'}
                    />
                    <span className="text-muted-foreground text-sm">—</span>
                    <input
                      type="time"
                      value={sch.end_time}
                      onChange={(e) => { const u = [...schedules]; u[i] = { ...u[i], end_time: e.target.value }; setSchedules(u) }}
                      className={inputCls + ' flex-1'}
                    />
                  </>
                ) : (
                  <span className="text-sm text-muted-foreground italic">Día libre</span>
                )}
              </div>
            ))}
          </div>
          <button onClick={saveSchedule} disabled={saving} className="mt-5 w-full py-2.5 bg-primary text-primary-foreground rounded-lg text-sm font-medium disabled:opacity-50 hover:bg-primary/90 transition-colors flex items-center justify-center gap-2">
            <Check size={14} /> {saving ? 'Guardando...' : 'Guardar horario'}
          </button>
        </Modal>
      )}

      {/* Services modal */}
      {servicesEmployeeId && (
        <Modal title="Especialidades" onClose={() => setServicesEmployeeId(null)}>
          <p className="text-xs text-muted-foreground mb-4">Selecciona los servicios que esta empleada puede realizar.</p>
          <div className="space-y-2 max-h-72 overflow-y-auto">
            {services.map((svc) => (
              <label key={svc.id} className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted cursor-pointer transition-colors">
                <input
                  type="checkbox"
                  checked={selectedServices.includes(svc.id)}
                  onChange={() => toggleService(svc.id)}
                  className="rounded"
                />
                <div>
                  <p className="text-sm font-medium text-foreground">{svc.name}</p>
                  <p className="text-xs text-muted-foreground">{svc.duration_minutes} min</p>
                </div>
              </label>
            ))}
          </div>
          <button onClick={saveServices} disabled={saving} className="mt-4 w-full py-2.5 bg-primary text-primary-foreground rounded-lg text-sm font-medium disabled:opacity-50 hover:bg-primary/90 transition-colors flex items-center justify-center gap-2">
            <Check size={14} /> {saving ? 'Guardando...' : 'Guardar especialidades'}
          </button>
        </Modal>
      )}
    </div>
  )
}

const inputCls = 'w-full px-3 py-2 border border-border rounded-lg text-sm bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring'

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-medium text-muted-foreground mb-1.5">{label}</label>
      {children}
    </div>
  )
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
