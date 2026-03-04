import { Button } from '@/components/ui/button'
import { AlertTriangle } from 'lucide-react'
import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Error de Autenticacion',
}

export default function AuthErrorPage() {
  return (
    <div className="flex min-h-screen items-center justify-center px-6 py-12">
      <div className="flex max-w-md flex-col items-center text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10">
          <AlertTriangle className="h-8 w-8 text-destructive" />
        </div>
        <h1 className="mt-6 font-serif text-3xl font-semibold text-foreground">
          Error de Autenticacion
        </h1>
        <p className="mt-4 leading-relaxed text-muted-foreground">
          Hubo un problema al verificar tu cuenta. El enlace puede haber expirado
          o ya fue utilizado. Intenta iniciar sesion o registrarte nuevamente.
        </p>
        <div className="mt-8 flex gap-3">
          <Button asChild variant="outline">
            <Link href="/auth/registro">Registrarse</Link>
          </Button>
          <Button asChild>
            <Link href="/auth/login">Iniciar Sesion</Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
