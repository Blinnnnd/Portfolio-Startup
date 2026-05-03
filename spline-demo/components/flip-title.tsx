'use client'

import { useRef, useState } from 'react'
import { motion } from 'framer-motion'


const PEOPLE = [
  {
    first: 'Joaquín',
    last: 'Luna',
    role: 'Co-founder · CEO',
    accent: 'from-indigo-200 via-indigo-400 to-violet-500',
    accentSoft: 'from-white via-white to-indigo-200',
    glow: 'rgba(129, 140, 248, 0.35)',
    dotColor: 'bg-indigo-400',
    initial: 'J',
  },
  {
    first: 'Fabrizio',
    last: 'Castillo',
    role: 'Co-founder · CTO',
    accent: 'from-cyan-200 via-cyan-400 to-teal-500',
    accentSoft: 'from-white via-white to-cyan-200',
    glow: 'rgba(34, 211, 238, 0.35)',
    dotColor: 'bg-cyan-400',
    initial: 'F',
  },
  {
    first: 'Uriel',
    last: 'Rojas',
    role: 'Co-founder · COO',
    accent: 'from-emerald-200 via-emerald-400 to-green-500',
    accentSoft: 'from-white via-white to-emerald-200',
    glow: 'rgba(52, 211, 153, 0.35)',
    dotColor: 'bg-emerald-400',
    initial: 'U',
  },
] as const

function NameFace({ person }: { person: typeof PEOPLE[number] }) {
  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-3">
        <span
          className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-medium text-white/80 border"
          style={{ borderColor: person.glow.replace('0.35', '0.4'), background: person.glow.replace('0.35', '0.08') }}
        >
          {person.initial}
        </span>
        <span className="text-[10px] tracking-[0.3em] uppercase text-white/50 font-medium">
          {person.role}
        </span>
      </div>

      <h1 className="text-[68px] md:text-[88px] lg:text-[104px] font-bold leading-[0.92] tracking-[-0.035em]">
        <span className={`bg-clip-text text-transparent bg-gradient-to-br ${person.accentSoft}`}>
          {person.first}
        </span>
        <br />
        <span className={`bg-clip-text text-transparent bg-gradient-to-br ${person.accent}`}>
          {person.last}
        </span>
      </h1>
    </div>
  )
}

export function FlipTitle() {
  const [flipCount, setFlipCount] = useState(0)
  const tiltRef = useRef<HTMLDivElement>(null)

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!tiltRef.current) return
    const rect = tiltRef.current.getBoundingClientRect()
    const x = (e.clientX - rect.left) / rect.width - 0.5
    const y = (e.clientY - rect.top) / rect.height - 0.5
    tiltRef.current.style.transform = `rotateX(${y * -6}deg) rotateY(${x * 8}deg)`
  }

  const handleMouseLeave = () => {
    if (tiltRef.current) tiltRef.current.style.transform = 'rotateX(0deg) rotateY(0deg)'
  }

  const activeIndex = flipCount % PEOPLE.length
  const current = PEOPLE[activeIndex]
  const facesToRender = [flipCount - 1, flipCount, flipCount + 1].filter(f => f >= 0)

  return (
    <div className="relative inline-block" style={{ perspective: '1500px' }}>
      {/* Decorative side rail */}
      <div className="absolute -left-8 top-0 bottom-0 hidden md:flex flex-col items-center justify-center gap-3 pointer-events-none">
        <span className="w-px h-12 bg-gradient-to-b from-transparent via-white/20 to-transparent" />
        <span className="w-1.5 h-1.5 rounded-full" style={{ background: current.glow.replace('0.35', '0.8'), boxShadow: `0 0 12px ${current.glow}` }} />
        <span className="w-px h-12 bg-gradient-to-b from-transparent via-white/20 to-transparent" />
      </div>

      <div
        ref={tiltRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="cursor-pointer select-none transition-transform duration-300 ease-out will-change-transform"
        onClick={() => setFlipCount(f => f + 1)}
        data-hover
        style={{ transformStyle: 'preserve-3d' }}
      >
        {/* Glow halo */}
        <motion.div
          aria-hidden
          className="absolute -inset-12 rounded-full blur-3xl pointer-events-none"
          animate={{ background: current.glow }}
          transition={{ duration: 0.8 }}
          style={{ opacity: 0.3 }}
        />

        {/* Flip container */}
        <motion.div
          className="relative"
          animate={{ rotateY: flipCount * 180 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          style={{ transformStyle: 'preserve-3d' }}
        >
          {facesToRender.map(f => (
            <div
              key={f}
              className={f === flipCount ? "relative" : "absolute inset-0"}
              style={{
                backfaceVisibility: 'hidden',
                transform: `rotateY(${f * 180}deg)`
              }}
            >
              <NameFace person={PEOPLE[f % PEOPLE.length]} />
            </div>
          ))}
        </motion.div>
      </div>

      {/* Bottom hint */}
      <div className="mt-8 flex items-center gap-3">
        <div className="flex items-center gap-1.5">
          {PEOPLE.map((p, i) => (
            <span
              key={i}
              className={`w-1.5 h-1.5 rounded-full transition-all duration-500 ${
                activeIndex === i ? p.dotColor : 'bg-white/15'
              }`}
            />
          ))}
        </div>
        <span className="w-6 h-px bg-white/20" />
        <span className="text-[10px] tracking-[0.3em] uppercase text-white/30">
          {activeIndex === PEOPLE.length - 1 ? 'click to restart' : 'click to meet partner'}
        </span>
      </div>
    </div>
  )
}
