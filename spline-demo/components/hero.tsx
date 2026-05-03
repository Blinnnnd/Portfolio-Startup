'use client'

import { useEffect, useRef } from 'react'
import { SplineScene } from '@/components/ui/splite'
import { FlipTitle } from '@/components/flip-title'
import { motion } from 'framer-motion'

export function Hero() {
  const splineWrapperRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = splineWrapperRef.current
    if (!el) return
    let ticking = false

    const onScroll = () => {
      if (ticking) return
      requestAnimationFrame(() => {
        const progress = Math.min(window.scrollY / window.innerHeight, 1)
        el.style.opacity = `${1 - progress * 1.4}`
        el.style.transform = `translateY(${progress * -40}px)`
        ticking = false
      })
      ticking = true
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <section className="relative w-full h-screen overflow-hidden flex items-center bg-[#030712]">
      {/*
        Spline robot: scaled up and offset down so we only see the chest and head.
        pointer-events: auto on this layer so the robot can track the mouse.
      */}
      <div
        ref={splineWrapperRef}
        className="absolute inset-0 z-0"
        style={{ willChange: 'transform, opacity' }}
      >
        <div
          className="absolute inset-0"
          style={{
            transform: 'scale(1.6) translateY(22%)',
            transformOrigin: 'center center',
          }}
        >
          <SplineScene
            scene="https://prod.spline.design/kZDDjO5HuC9GJUM2/scene.splinecode"
            className="w-full h-full"
          />
        </div>
      </div>

      {/* Ambient gradient overlays — must be pointer-events-none so robot tracking works */}
      <div className="absolute inset-0 z-10 pointer-events-none bg-gradient-to-r from-[#030712] via-[#030712]/40 to-transparent" />
      <div className="absolute inset-0 z-10 pointer-events-none bg-gradient-to-t from-[#030712] via-transparent to-[#030712]/20" />
      <div
        className="absolute inset-0 z-10 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse 80% 50% at 70% 50%, rgba(99,102,241,0.08), transparent)' }}
      />

      {/*
        Content layer: the wrapper itself is pointer-events-none so mouse passes through to the robot.
        Only the FlipTitle reactivates pointer-events.
      */}
      <div className="relative z-20 max-w-7xl mx-auto px-6 w-full pointer-events-none">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: [0.23, 1, 0.32, 1], delay: 0.2 }}
          className="max-w-2xl"
        >
          <p className="text-xs tracking-[0.3em] uppercase text-indigo-400 mb-6">
            Digital Studio · Est. 2020
          </p>

          <div className="pointer-events-auto inline-block">
            <FlipTitle />
          </div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8, duration: 1 }}
            className="mt-8 max-w-md text-white/50 text-base leading-relaxed font-light"
          >
            We craft digital products that live at the intersection of technology and human experience.
          </motion.p>
        </motion.div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5, duration: 1 }}
        className="absolute bottom-10 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-3 pointer-events-none"
      >
        <span className="text-[10px] tracking-[0.35em] uppercase text-white/25">scroll</span>
        <div className="relative w-px h-12 overflow-hidden">
          <div
            className="absolute inset-x-0 top-0 w-px h-12 bg-gradient-to-b from-indigo-400/60 via-white/30 to-transparent animate-float"
          />
        </div>
      </motion.div>
    </section>
  )
}
