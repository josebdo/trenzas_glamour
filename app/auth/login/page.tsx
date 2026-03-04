import { LoginForm } from '@/components/auth/login-form'
import { SALON_NAME } from '@/lib/constants'
import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Iniciar Sesion',
}

export default async function LoginPage(props: {
  searchParams: Promise<{ redirect?: string; error?: string }>
}) {
  const searchParams = await props.searchParams

  return (
    <div className="flex min-h-screen">
      {/* Left panel - decorative */}
      <div className="hidden flex-1 flex-col justify-between bg-primary p-12 lg:flex">
        <Link href="/" className="font-serif text-3xl font-bold text-primary-foreground">
          {SALON_NAME}
        </Link>
        <div>
          <p className="font-serif text-4xl leading-tight font-light text-primary-foreground/90">
            Tu belleza, nuestro arte.
          </p>
          <p className="mt-4 text-lg text-primary-foreground/70">
            Reserva tu cita y deja que nuestras estilistas transformen tu look.
          </p>
        </div>
        <p className="text-sm text-primary-foreground/50">
          {SALON_NAME} - Todos los derechos reservados
        </p>
      </div>

      {/* Right panel - form */}
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <Link
            href="/"
            className="mb-8 block text-center font-serif text-2xl font-bold text-foreground lg:hidden"
          >
            {SALON_NAME}
          </Link>
          <h1 className="text-center font-serif text-3xl font-semibold text-foreground">
            Bienvenida de vuelta
          </h1>
          <p className="mt-2 text-center text-muted-foreground">
            Ingresa tus datos para acceder a tu cuenta
          </p>

          {searchParams?.error && (
            <div className="mt-4 rounded-lg bg-destructive/10 p-3 text-center text-sm text-destructive">
              {searchParams.error}
            </div>
          )}

          <LoginForm redirectTo={searchParams?.redirect} />

          <p className="mt-6 text-center text-sm text-muted-foreground">
            {'No tienes cuenta? '}
            <Link
              href="/auth/registro"
              className="font-medium text-primary underline-offset-4 hover:underline"
            >
              Registrate aqui
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
