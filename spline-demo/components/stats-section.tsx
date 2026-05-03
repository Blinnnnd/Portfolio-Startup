'use client'

import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence, useInView, useMotionValue, useSpring, useTransform } from 'framer-motion'

type Stat = {
  number: string
  numericTarget: number
  prefix?: string
  suffix?: string
  label: string
  detail: string
}

const stats: Stat[] = [
  { number: '40+', numericTarget: 40, suffix: '+', label: 'Projects', detail: 'From early-stage MVPs to enterprise platforms across 8 industries.' },
  { number: '5', numericTarget: 5, label: 'Countries', detail: 'Active presence in Argentina, Mexico, Spain, Colombia, and USA.' },
  { number: '15', numericTarget: 15, label: 'Team', detail: 'Designers, engineers, and strategists obsessed with craft.' },
  { number: '$2M+', numericTarget: 2, prefix: '$', suffix: 'M+', label: 'Generated', detail: 'Value created through digital products and platforms.' },
]

function AnimatedNumber({ target, prefix = '', suffix = '', inView, color }: { target: number; prefix?: string; suffix?: string; inView: boolean; color: string }) {
  const motionValue = useMotionValue(0)
  const spring = useSpring(motionValue, { duration: 1800, bounce: 0 })
  const display = useTransform(spring, (v) => Math.round(v).toString())

  useEffect(() => {
    if (inView) motionValue.set(target)
  }, [inView, target, motionValue])

  return (
    <p
      className="text-5xl md:text-6xl font-bold mb-3 transition-colors duration-300 leading-none tracking-[-0.025em]"
      style={{ color }}
    >
      {prefix}<motion.span>{display}</motion.span>{suffix}
    </p>
  )
}

export function StatsSection() {
  const [active, setActive] = useState<number | null>(null)
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-100px' })

  return (
    <section id="studio" ref={ref} className="relative py-32 bg-[#030712] border-t border-white/5 ambient-indigo">
      <div className="max-w-7xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, ease: [0.23, 1, 0.32, 1] }}
          className="mb-16 max-w-3xl"
        >
          <p className="eyebrow mb-6">By the numbers</p>
          <h2 className="section-title">
            Five years.
            <br />
            <span className="text-white/30">Real outcomes.</span>
          </h2>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-white/5 rounded-2xl overflow-hidden">
          {stats.map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.1 * i + 0.2, duration: 0.6 }}
              className="relative bg-[#030712] p-8 cursor-pointer group overflow-hidden min-h-[200px]"
              onHoverStart={() => setActive(i)}
              onHoverEnd={() => setActive(null)}
              data-hover
            >
              <div
                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                style={{ background: 'radial-gradient(circle at 30% 30%, rgba(129,140,248,0.06), transparent 70%)' }}
              />

              <AnimatedNumber
                target={stat.numericTarget}
                prefix={stat.prefix}
                suffix={stat.suffix}
                inView={inView}
                color={active === i ? '#a5b4fc' : 'rgba(255,255,255,0.92)'}
              />

              <p className="text-xs tracking-[0.25em] uppercase text-white/40 mb-3">{stat.label}</p>

              <AnimatePresence>
                {active === i && (
                  <motion.p
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.25 }}
                    className="text-xs text-white/50 leading-relaxed overflow-hidden"
                  >
                    {stat.detail}
                  </motion.p>
                )}
              </AnimatePresence>

              <div className="absolute bottom-0 left-0 h-px w-0 group-hover:w-full transition-all duration-500 bg-gradient-to-r from-indigo-400 to-transparent" />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
