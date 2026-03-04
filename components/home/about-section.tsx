import { Scissors, Heart, Star, Shield } from 'lucide-react'

const features = [
  {
    icon: Scissors,
    title: 'Estilistas Expertas',
    description: 'Nuestro equipo tiene anos de experiencia en trenzas y estilos protectores.',
  },
  {
    icon: Heart,
    title: 'Cuidado Premium',
    description: 'Usamos productos de la mas alta calidad para proteger tu cabello.',
  },
  {
    icon: Star,
    title: 'Atencion Personalizada',
    description: 'Cada clienta recibe un servicio unico adaptado a sus necesidades.',
  },
  {
    icon: Shield,
    title: 'Ambiente Seguro',
    description: 'Un espacio acogedor y profesional donde te sentiras como en casa.',
  },
]

export function AboutSection() {
  return (
    <section className="bg-secondary/50 py-20">
      <div className="mx-auto max-w-6xl px-4">
        <div className="text-center">
          <p className="text-sm font-medium tracking-widest text-primary uppercase">
            Por que Elegirnos
          </p>
          <h2 className="mt-3 font-serif text-4xl font-semibold text-foreground">
            Tu Belleza en Buenas Manos
          </h2>
        </div>

        <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => (
            <div key={feature.title} className="flex flex-col items-center text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
                <feature.icon className="h-6 w-6 text-primary" />
              </div>
              <h3 className="mt-4 font-serif text-lg font-semibold text-foreground">
                {feature.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
