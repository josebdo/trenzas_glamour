import { RegistroForm } from '@/components/auth/registro-form'
import { SALON_NAME } from '@/lib/constants'
import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Crear Cuenta',
}

export default function RegistroPage() {
  return (
    <div className="flex min-h-screen">
      {/* Left panel */}
      <div className="hidden flex-1 flex-col justify-between bg-primary p-12 lg:flex">
        <Link href="/" className="font-serif text-3xl font-bold text-primary-foreground">
          {SALON_NAME}
        </Link>
        <div>
          <p className="font-serif text-4xl leading-tight font-light text-primary-foreground/90">
            Unete a nuestra familia
          </p>
          <p className="mt-4 text-lg text-primary-foreground/70">
            Crea tu cuenta para reservar citas, ver tu historial y disfrutar de beneficios exclusivos.
          </p>
        </div>
        <p className="text-sm text-primary-foreground/50">
          {SALON_NAME} - Todos los derechos reservados
        </p>
      </div>

      {/* Right panel */}
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <Link
            href="/"
            className="mb-8 block text-center font-serif text-2xl font-bold text-foreground lg:hidden"
          >
            {SALON_NAME}
          </Link>
          <h1 className="text-center font-serif text-3xl font-semibold text-foreground">
            Crear Cuenta
          </h1>
          <p className="mt-2 text-center text-muted-foreground">
            Completa tus datos para registrarte
          </p>

          <RegistroForm />

          <p className="mt-6 text-center text-sm text-muted-foreground">
            {'Ya tienes cuenta? '}
            <Link
              href="/auth/login"
              className="font-medium text-primary underline-offset-4 hover:underline"
            >
              Inicia sesion
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
