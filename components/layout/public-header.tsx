import Link from 'next/link'
import { Logo } from '@/components/brand/logo'
import { Button } from '@/components/ui/button'
import { getCurrentUser } from '@/app/actions/auth'
import { UserMenu } from '@/components/layout/user-menu'

export async function PublicHeader() {
  const user = await getCurrentUser()

  return (
    <header className="sticky top-0 z-50 border-b border-border/50 bg-background/95 backdrop-blur-sm">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Logo />

        <div className="flex items-center gap-1">
          <Button variant="ghost" size="sm" asChild className="text-muted-foreground hover:text-foreground">
            <Link href="/servicios">Servicios</Link>
          </Button>
          <Button variant="ghost" size="sm" asChild className="text-muted-foreground hover:text-foreground">
            <Link href="/reservar">Reservar</Link>
          </Button>

          {user ? (
            <UserMenu user={user} />
          ) : (
            <Button size="sm" asChild className="ml-2">
              <Link href="/auth/login">Ingresar</Link>
            </Button>
          )}
        </div>
      </nav>
    </header>
  )
}
