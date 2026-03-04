'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { Calendar as CalendarIcon } from 'lucide-react'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'

export default function DashboardDateFilter({ initialDate }: { initialDate: string }) {
    const router = useRouter()
    const searchParams = useSearchParams()

    const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newDate = e.target.value
        const params = new URLSearchParams(searchParams.toString())
        if (newDate) {
            params.set('date', newDate)
        } else {
            params.delete('date')
        }
        router.push(`/admin?${params.toString()}`)
    }

    return (
        <div className="flex items-center gap-2 bg-card border border-border rounded-lg px-3 py-1.5 shadow-sm">
            <CalendarIcon size={14} className="text-muted-foreground" />
            <input
                type="date"
                value={initialDate}
                onChange={handleDateChange}
                className="bg-transparent text-sm font-medium focus:outline-none cursor-pointer"
            />
            <span className="text-[10px] text-muted-foreground hidden sm:inline ml-1 font-medium bg-muted px-1.5 py-0.5 rounded uppercase tracking-tighter">
                {format(new Date(initialDate + 'T12:00:00'), 'EEE d', { locale: es })}
            </span>
        </div>
    )
}
