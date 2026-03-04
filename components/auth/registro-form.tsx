'use client'

import { useActionState } from 'react'
import { signUp } from '@/app/actions/auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Loader2 } from 'lucide-react'

export function RegistroForm() {
  const [state, formAction, isPending] = useActionState(signUp, null)

  return (
    <form action={formAction} className="mt-8 flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="full_name">Nombre completo</Label>
        <Input
          id="full_name"
          name="full_name"
          placeholder="Maria Garcia"
          required
          autoComplete="name"
          className="bg-card"
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="email">Correo electronico</Label>
        <Input
          id="email"
          name="email"
          type="email"
          placeholder="tu@correo.com"
          required
          autoComplete="email"
          className="bg-card"
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="cedula">
          Cedula <span className="text-muted-foreground">(opcional)</span>
        </Label>
        <Input
          id="cedula"
          name="cedula"
          placeholder="000-0000000-0"
          autoComplete="off"
          className="bg-card"
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="phone">
          Telefono / WhatsApp <span className="text-muted-foreground">(opcional)</span>
        </Label>
        <Input
          id="phone"
          name="phone"
          type="tel"
          placeholder="809-555-0000"
          autoComplete="tel"
          className="bg-card"
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="password">Contrasena</Label>
        <Input
          id="password"
          name="password"
          type="password"
          placeholder="Minimo 6 caracteres"
          required
          autoComplete="new-password"
          className="bg-card"
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="confirmPassword">Confirmar contrasena</Label>
        <Input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          placeholder="Repite tu contrasena"
          required
          autoComplete="new-password"
          className="bg-card"
        />
      </div>

      {state?.error && (
        <p className="text-sm text-destructive">{state.error}</p>
      )}

      <Button type="submit" disabled={isPending} className="mt-2 w-full">
        {isPending ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Creando cuenta...
          </>
        ) : (
          'Crear Cuenta'
        )}
      </Button>
    </form>
  )
}
