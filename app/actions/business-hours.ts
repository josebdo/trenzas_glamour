'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidateTag } from 'next/cache'

export async function getBusinessHours() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('business_hours')
    .select('*')
    .order('day_of_week')

  if (error) throw error
  return data
}

export async function updateBusinessHours(
  hours: { id: string; open_time: string; close_time: string; is_closed: boolean }[],
) {
  const supabase = await createClient()

  for (const h of hours) {
    const { error } = await supabase
      .from('business_hours')
      .update({
        open_time: h.open_time,
        close_time: h.close_time,
        is_closed: h.is_closed,
      })
      .eq('id', h.id)

    if (error) return { error: `Error al actualizar horario: ${error.message}` }
  }

  revalidateTag('business-hours', 'max')
  return { success: true }
}
