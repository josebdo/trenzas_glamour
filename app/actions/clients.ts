'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidateTag } from 'next/cache'

export async function getClients() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('role', 'cliente')
    .order('full_name')

  if (error) throw error
  return data
}

export async function toggleBlacklist(id: string, isBlacklisted: boolean, reason?: string) {
  const supabase = await createClient()

  const { error } = await supabase
    .from('profiles')
    .update({
      is_blacklisted: isBlacklisted,
      blacklist_reason: isBlacklisted ? (reason || null) : null,
    })
    .eq('id', id)

  if (error) return { error: 'Error al actualizar el cliente' }

  revalidateTag('clients', 'max')
  return { success: true }
}

export async function getClientAppointments(clientId: string) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('appointments')
    .select('*, employee:employees(*), service:services(*)')
    .eq('client_id', clientId)
    .order('appointment_date', { ascending: false })
    .limit(20)

  if (error) throw error
  return data
}
