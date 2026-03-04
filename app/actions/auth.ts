'use server'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import { loginSchema, registrationSchema } from '@/lib/validators'

export async function signIn(_prevState: any, formData: FormData) {
  const email = formData.get('email') as string
  const password = formData.get('password') as string
  const redirectTo = formData.get('redirect') as string

  const parsed = loginSchema.safeParse({ email, password })
  if (!parsed.success) {
    return { error: parsed.error.errors[0].message }
  }

  const supabase = await createClient()

  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  })

  if (error) {
    if (error.message.includes('Invalid login credentials')) {
      return { error: 'Correo o contrasena incorrectos' }
    }
    if (error.message.includes('Email not confirmed')) {
      return { error: 'Debes confirmar tu correo electronico antes de ingresar' }
    }
    // Return actual error message
    return { error: error.message }
  }

  const user = data.user
  if (user) {
    // If we have a specific redirect path from the form, use it
    if (redirectTo && redirectTo !== '/auth/login') {
      redirect(redirectTo)
    }

    // Otherwise, redirect based on role
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    const role = profile?.role || 'cliente'
    if (role === 'admin' || role === 'superadmin') {
      redirect('/admin')
    } else if (role === 'empleada') {
      redirect('/empleada')
    }
  }

  redirect('/')
}

export async function signUp(_prevState: any, formData: FormData) {
  const raw = {
    full_name: formData.get('full_name') as string,
    email: formData.get('email') as string,
    password: formData.get('password') as string,
    confirmPassword: formData.get('confirmPassword') as string,
    cedula: (formData.get('cedula') as string) || '',
    phone: (formData.get('phone') as string) || '',
  }

  const parsed = registrationSchema.safeParse(raw)
  if (!parsed.success) {
    return { error: parsed.error.errors[0].message }
  }

  const supabase = await createClient()
  const headersList = await headers()
  const host = headersList.get('host')
  const protocol = host?.includes('localhost') ? 'http' : 'https'
  const redirectUrl = `${protocol}://${host}/auth/callback`

  const { error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      emailRedirectTo: redirectUrl,
      data: {
        full_name: parsed.data.full_name,
        cedula: parsed.data.cedula || null,
        phone: parsed.data.phone || null,
      },
    },
  })

  if (error) {
    if (error.message.includes('already registered')) {
      return { error: 'Este correo ya esta registrado. Intenta iniciar sesion.' }
    }
    return { error: error.message }
  }

  redirect('/auth/registro-exitoso')
}

export async function signOut() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/')
}

export async function getCurrentUser() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return null

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  return profile
}
