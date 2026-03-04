import { SALON_NAME, SALON_ADDRESS, SALON_PHONE, SALON_EMAIL, SALON_WHATSAPP } from '@/lib/constants'
import Link from 'next/link'
import { Phone, Mail, MapPin } from 'lucide-react'

export function PublicFooter() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="grid gap-8 md:grid-cols-3">
          {/* Brand */}
          <div>
            <p className="font-serif text-2xl font-bold text-foreground">{SALON_NAME}</p>
            <p className="mt-3 leading-relaxed text-muted-foreground">
              Tu salon de belleza de confianza. Especialistas en trenzas,
              peinados protectores y mas.
            </p>
          </div>

          {/* Links */}
          <div>
            <h3 className="font-semibold text-foreground">Enlaces</h3>
            <ul className="mt-3 flex flex-col gap-2">
              <li>
                <Link href="/servicios" className="text-muted-foreground hover:text-primary">
                  Servicios
                </Link>
              </li>
              <li>
                <Link href="/reservar" className="text-muted-foreground hover:text-primary">
                  Reservar Cita
                </Link>
              </li>
              <li>
                <Link href="/auth/login" className="text-muted-foreground hover:text-primary">
                  Iniciar Sesion
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-semibold text-foreground">Contacto</h3>
            <ul className="mt-3 flex flex-col gap-3">
              <li className="flex items-start gap-2 text-muted-foreground">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{SALON_ADDRESS}</span>
              </li>
              <li>
                <a
                  href={`tel:${SALON_PHONE}`}
                  className="flex items-center gap-2 text-muted-foreground hover:text-primary"
                >
                  <Phone className="h-4 w-4" />
                  {SALON_PHONE}
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${SALON_EMAIL}`}
                  className="flex items-center gap-2 text-muted-foreground hover:text-primary"
                >
                  <Mail className="h-4 w-4" />
                  {SALON_EMAIL}
                </a>
              </li>
              <li>
                <a
                  href={`https://wa.me/${SALON_WHATSAPP}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
                >
                  <Phone className="h-4 w-4" />
                  WhatsApp
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-border pt-6 text-center text-sm text-muted-foreground">
          {new Date().getFullYear()} {SALON_NAME}. Todos los derechos reservados.
        </div>
      </div>
    </footer>
  )
}
