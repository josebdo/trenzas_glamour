import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { signOut } from '@/app/actions/auth'
import { LogOut, Calendar, Home } from 'lucide-react'
import Link from 'next/link'
import { SALON_NAME } from '@/lib/constants'

export default async function EmpleadaLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (!profile || profile.role !== 'empleada') {
    if (profile?.role === 'admin' || profile?.role === 'superadmin') redirect('/admin')
    redirect('/')
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Top nav */}
      <header className="bg-sidebar border-b border-sidebar-border px-6 py-3 flex items-center justify-between">
        <div>
          <h1 className="font-serif text-lg text-sidebar-primary font-semibold">{SALON_NAME}</h1>
          <p className="text-xs text-sidebar-foreground/60">Panel de Empleada</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-sidebar-foreground/80">{profile.full_name}</span>
          <nav className="flex gap-2">
            <Link href="/empleada" className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-sidebar-foreground/70 hover:bg-sidebar-accent transition-colors cursor-pointer">
              <Home size={14} /> Inicio
            </Link>
            <Link href="/empleada/citas" className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-sidebar-foreground/70 hover:bg-sidebar-accent transition-colors cursor-pointer">
              <Calendar size={14} /> Mis citas
            </Link>
          </nav>
          <form action={signOut}>
            <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-sidebar-foreground/70 hover:bg-destructive/20 hover:text-destructive transition-colors cursor-pointer">
              <LogOut size={14} /> Salir
            </button>
          </form>
        </div>
      </header>
      <main className="max-w-5xl mx-auto p-6">{children}</main>
    </div>
  )
}
