'use client'

import { useState } from 'react'
import { updateBusinessHours } from '@/app/actions/business-hours'
import { toast } from 'sonner'
import { DAY_NAMES } from '@/lib/constants'
import { Check, Info } from 'lucide-react'
import type { BusinessHours } from '@/lib/types'

export default function BusinessHoursManager({ initialHours }: { initialHours: BusinessHours[] }) {
  const [hours, setHours] = useState(initialHours)
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    setSaving(true)
    const res = await updateBusinessHours(hours.map((h) => ({
      id: h.id,
      open_time: h.open_time,
      close_time: h.close_time,
      is_closed: h.is_closed,
    })))
    setSaving(false)
    if (res.error) { toast.error(res.error); return }
    toast.success('Horarios actualizados')
  }

  const update = (dayOfWeek: number, field: keyof BusinessHours, value: unknown) => {
    setHours((prev) => prev.map((h) => h.day_of_week === dayOfWeek ? { ...h, [field]: value } : h))
  }

  return (
    <div className="space-y-6">
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex gap-3">
        <Info size={16} className="text-blue-600 flex-shrink-0 mt-0.5" />
        <p className="text-sm text-blue-700">
          Los horarios de cada empleada deben estar <strong>dentro</strong> de estos horarios. Si cierras un día, nadie podrá agendar ese día.
        </p>
      </div>

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="px-5 py-3 bg-muted/40 border-b border-border">
          <div className="grid grid-cols-4 gap-4 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
            <span>Día</span>
            <span>Abierto</span>
            <span>Abre</span>
            <span>Cierra</span>
          </div>
        </div>

        <div className="divide-y divide-border">
          {hours.map((h) => (
            <div key={h.day_of_week} className="px-5 py-4">
              <div className="grid grid-cols-4 gap-4 items-center">
                <span className="text-sm font-medium text-foreground">{DAY_NAMES[h.day_of_week]}</span>

                <label className="flex items-center gap-2 cursor-pointer">
                  <div
                    className={`relative w-10 h-5 rounded-full transition-colors ${!h.is_closed ? 'bg-primary' : 'bg-muted-foreground/30'}`}
                    onClick={() => update(h.day_of_week, 'is_closed', !h.is_closed)}
                  >
                    <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${!h.is_closed ? 'translate-x-5' : 'translate-x-0.5'}`} />
                  </div>
                  <span className="text-xs text-muted-foreground">{h.is_closed ? 'Cerrado' : 'Abierto'}</span>
                </label>

                {!h.is_closed ? (
                  <>
                    <input
                      type="time"
                      value={h.open_time || ''}
                      onChange={(e) => update(h.day_of_week, 'open_time', e.target.value)}
                      className="px-3 py-1.5 border border-border rounded-lg text-sm bg-background focus:outline-none focus:ring-2 focus:ring-ring cursor-pointer"
                    />
                    <input
                      type="time"
                      value={h.close_time || ''}
                      onChange={(e) => update(h.day_of_week, 'close_time', e.target.value)}
                      className="px-3 py-1.5 border border-border rounded-lg text-sm bg-background focus:outline-none focus:ring-2 focus:ring-ring cursor-pointer"
                    />
                  </>
                ) : (
                  <span className="col-span-2 text-sm text-muted-foreground italic">Cerrado este día</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <button
        onClick={handleSave}
        disabled={saving}
        className="flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-lg text-sm font-medium disabled:opacity-50 hover:bg-primary/90 transition-colors"
      >
        <Check size={16} /> {saving ? 'Guardando...' : 'Guardar horarios'}
      </button>
    </div>
  )
}
