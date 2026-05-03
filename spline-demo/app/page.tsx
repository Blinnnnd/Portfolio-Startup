import { CustomCursor } from '@/components/cursor'
import { Header } from '@/components/header'
import { Hero } from '@/components/hero'
import { StatsSection } from '@/components/stats-section'
import { AboutSection } from '@/components/about-section'
import { Footer } from '@/components/footer'
import JourneyMap from '@/components/journey-map-client'

export default function Home() {
  return (
    <>
      <CustomCursor />
      <Header />
      <main>
        <Hero />
        <StatsSection />
        <AboutSection />
        <JourneyMap />
      </main>
      <Footer />
    </>
  )
}
