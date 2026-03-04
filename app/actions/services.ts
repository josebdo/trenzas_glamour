'use server'

import { createClient } from '@/lib/supabase/server'
import { serviceSchema } from '@/lib/validators'
import { revalidateTag } from 'next/cache'

export async function getServices() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('services')
    .select('*, category:service_categories(*)')
    .order('name')

  if (error) throw error
  return data
}

export async function getActiveServices() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('services')
    .select('*, category:service_categories(*)')
    .eq('is_active', true)
    .order('name')

  if (error) throw error
  return data
}

export async function getCategories() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('service_categories')
    .select('*')
    .order('sort_order')

  if (error) throw error
  return data
}

export async function createService(formData: FormData) {
  const raw = {
    name: formData.get('name') as string,
    description: (formData.get('description') as string) || '',
    category_id: formData.get('category_id') as string,
    duration_minutes: formData.get('duration_minutes') as string,
    price: formData.get('price') as string,
    is_active: formData.get('is_active') === 'true',
  }

  const parsed = serviceSchema.safeParse(raw)
  if (!parsed.success) {
    return { error: parsed.error.errors[0].message }
  }

  const supabase = await createClient()
  const { error } = await supabase.from('services').insert(parsed.data)

  if (error) return { error: 'Error al crear el servicio' }

  revalidateTag('services', 'max')
  return { success: true }
}

export async function updateService(id: string, formData: FormData) {
  const raw = {
    name: formData.get('name') as string,
    description: (formData.get('description') as string) || '',
    category_id: formData.get('category_id') as string,
    duration_minutes: formData.get('duration_minutes') as string,
    price: formData.get('price') as string,
    is_active: formData.get('is_active') === 'true',
  }

  const parsed = serviceSchema.safeParse(raw)
  if (!parsed.success) {
    return { error: parsed.error.errors[0].message }
  }

  const supabase = await createClient()
  const { error } = await supabase.from('services').update(parsed.data).eq('id', id)

  if (error) return { error: 'Error al actualizar el servicio' }

  revalidateTag('services', 'max')
  return { success: true }
}

export async function deleteService(id: string) {
  const supabase = await createClient()
  const { error } = await supabase.from('services').delete().eq('id', id)

  if (error) return { error: 'Error al eliminar el servicio' }

  revalidateTag('services', 'max')
  return { success: true }
}

export async function createCategory(formData: FormData) {
  const name = formData.get('name') as string
  const description = (formData.get('description') as string) || null

  if (!name) return { error: 'Nombre requerido' }

  const supabase = await createClient()
  const { error } = await supabase.from('service_categories').insert({ name, description })

  if (error) return { error: 'Error al crear la categoria' }

  revalidateTag('services', 'max')
  return { success: true }
}
