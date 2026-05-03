'use client'

import dynamic from 'next/dynamic'

const JourneyMap = dynamic(
  () => import('@/components/journey-map').then(m => m.JourneyMap),
  {
    ssr: false,
    loading: () => (
      <section className="w-full h-[70vh] flex items-center justify-center bg-[#030712]">
        <div className="w-8 h-8 border-2 border-white/20 border-t-indigo-400 rounded-full animate-spin" />
      </section>
    ),
  }
)

export default JourneyMap
