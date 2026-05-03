'use client'

import { motion, useInView } from 'framer-motion'
import { useRef } from 'react'

const services = [
  { title: 'Product Design', desc: 'End-to-end UX/UI for web and mobile apps.', tag: '01' },
  { title: 'Engineering', desc: 'Scalable frontend and fullstack systems.', tag: '02' },
  { title: 'Motion & 3D', desc: 'Immersive animations, Spline, Three.js.', tag: '03' },
  { title: 'AI Integration', desc: 'LLM-powered features built into your product.', tag: '04' },
]

export function AboutSection() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-100px' })

  return (
    <section id="work" ref={ref} className="relative py-32 bg-[#030712] border-t border-white/5 ambient-cyan">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid md:grid-cols-2 gap-16 items-start">
          <div>
            <motion.p
              initial={{ opacity: 0 }}
              animate={inView ? { opacity: 1 } : {}}
              transition={{ duration: 0.6 }}
              className="eyebrow mb-6"
            >
              What we do
            </motion.p>
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.8, ease: [0.23, 1, 0.32, 1] }}
              className="section-title"
            >
              We build products
              <br />
              <span className="text-white/30">people actually use.</span>
            </motion.h2>
            <motion.p
              initial={{ opacity: 0 }}
              animate={inView ? { opacity: 1 } : {}}
              transition={{ delay: 0.3, duration: 0.8 }}
              className="mt-6 max-w-md section-subtitle"
            >
              We are not an agency. We are a studio — a small, focused team that ships
              fast and thinks big. Every project gets our full attention.
            </motion.p>
          </div>

          <div className="space-y-px">
            {services.map((s, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: 20 }}
                animate={inView ? { opacity: 1, x: 0 } : {}}
                transition={{ delay: 0.1 * i + 0.2, duration: 0.6 }}
                className="group flex items-start gap-6 p-6 rounded-xl hover:bg-white/[0.025] transition-all duration-300 cursor-default border border-transparent hover:border-white/5"
                data-hover
              >
                <span className="text-[10px] tracking-[0.25em] text-white/20 pt-1 group-hover:text-indigo-400 transition-colors duration-300 font-medium">
                  {s.tag}
                </span>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-white/90 font-medium text-base group-hover:text-white transition-colors">{s.title}</h3>
                    <div className="w-4 h-px bg-white/10 group-hover:w-10 group-hover:bg-indigo-400 transition-all duration-300" />
                  </div>
                  <p className="text-white/40 text-sm leading-relaxed">{s.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
