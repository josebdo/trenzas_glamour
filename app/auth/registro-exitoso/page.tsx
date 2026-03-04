import { SALON_NAME } from '@/lib/constants'
import { Button } from '@/components/ui/button'
import { MailCheck } from 'lucide-react'
import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Registro Exitoso',
}

export default function RegistroExitosoPage() {
  return (
    <div className="flex min-h-screen items-center justify-center px-6 py-12">
      <div className="flex max-w-md flex-col items-center text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
          <MailCheck className="h-8 w-8 text-primary" />
        </div>
        <h1 className="mt-6 font-serif text-3xl font-semibold text-foreground">
          Registro Exitoso
        </h1>
        <p className="mt-4 leading-relaxed text-muted-foreground">
          Hemos enviado un correo de confirmacion a tu email.
          Por favor revisa tu bandeja de entrada y haz clic en el enlace
          para activar tu cuenta en {SALON_NAME}.
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          Si no lo encuentras, revisa la carpeta de spam.
        </p>
        <Button asChild className="mt-8">
          <Link href="/auth/login">Ir a Iniciar Sesion</Link>
        </Button>
      </div>
    </div>
  )
}
