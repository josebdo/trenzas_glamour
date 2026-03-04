import { Button } from '@/components/ui/button'
import { SALON_NAME } from '@/lib/constants'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight } from 'lucide-react'

export function HeroSection() {
  return (
    <section className="relative overflow-hidden">
      {/* Background image */}
      <div className="absolute inset-0">
        <Image
          src="/images/hero-salon.jpg"
          alt="Interior del salon Trenzas y Glamour"
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-foreground/60" />
      </div>

      <div className="relative mx-auto flex max-w-6xl flex-col items-center px-4 py-28 text-center md:py-40">
        <p className="text-sm font-medium tracking-widest text-primary-foreground/80 uppercase">
          Bienvenida a
        </p>
        <h1 className="mt-4 font-serif text-5xl leading-tight font-bold text-primary-foreground md:text-7xl">
          {SALON_NAME}
        </h1>
        <p className="mt-6 max-w-lg text-lg leading-relaxed text-primary-foreground/85">
          Especialistas en trenzas, peinados protectores y estilos que realzan
          tu belleza natural. Tu look, nuestra pasion.
        </p>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <Button size="lg" asChild className="gap-2 text-base">
            <Link href="/reservar">
              Reservar Cita
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button
            size="lg"
            variant="outline"
            asChild
            className="border-primary-foreground/30 bg-transparent text-base text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
          >
            <Link href="/servicios">Ver Servicios</Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
