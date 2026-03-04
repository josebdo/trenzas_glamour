import { Button } from '@/components/ui/button'
import { SALON_NAME, SALON_WHATSAPP } from '@/lib/constants'
import Link from 'next/link'
import { CalendarDays, Phone } from 'lucide-react'

export function CTASection() {
  return (
    <section className="bg-foreground py-20 text-primary-foreground">
      <div className="mx-auto max-w-3xl px-4 text-center">
        <h2 className="font-serif text-4xl font-semibold">
          Lista para tu Nuevo Look?
        </h2>
        <p className="mt-4 text-lg text-primary-foreground/75">
          Reserva tu cita hoy y deja que las expertas de {SALON_NAME} te consientan.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button
            size="lg"
            asChild
            className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
          >
            <Link href="/reservar">
              <CalendarDays className="h-5 w-5" />
              Reservar Cita
            </Link>
          </Button>
          <Button
            size="lg"
            variant="outline"
            asChild
            className="gap-2 border-primary-foreground/30 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
          >
            <a
              href={`https://wa.me/${SALON_WHATSAPP}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Phone className="h-5 w-5" />
              WhatsApp
            </a>
          </Button>
        </div>
      </div>
    </section>
  )
}
