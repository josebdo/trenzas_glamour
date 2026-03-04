import { createClient } from '@/lib/supabase/server'
import { HeroSection } from '@/components/home/hero-section'
import { FeaturedServices } from '@/components/home/featured-services'
import { AboutSection } from '@/components/home/about-section'
import { CTASection } from '@/components/home/cta-section'
import type { Service, ServiceCategory } from '@/lib/types'

export default async function HomePage() {
  const supabase = await createClient()

  const { data: services } = await supabase
    .from('services')
    .select('*, category:service_categories(*)')
    .eq('is_active', true)
    .limit(6)

  const { data: categories } = await supabase
    .from('service_categories')
    .select('*')
    .order('sort_order')

  return (
    <>
      <HeroSection />
      <FeaturedServices
        services={(services as (Service & { category: ServiceCategory })[]) || []}
        categories={(categories as ServiceCategory[]) || []}
      />
      <AboutSection />
      <CTASection />
    </>
  )
}
