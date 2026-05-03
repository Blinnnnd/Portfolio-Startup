'use client'

import { useEffect, useState } from 'react'

const navLinks = [
  { label: 'Studio', target: 'studio' },
  { label: 'Work', target: 'work' },
  { label: 'Journey', target: 'journey' },
  { label: 'Contact', target: 'contact' },
]

export function Header() {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled ? 'py-4 bg-[#030712]/80 backdrop-blur-xl border-b border-white/5' : 'py-6'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="text-[11px] font-medium tracking-[0.3em] uppercase text-white/80 hover:text-white transition-colors duration-300"
          data-hover
        >
          L&C <span className="text-indigo-400">Studio</span>
        </button>

        <nav className="flex items-center gap-8">
          {navLinks.map((link) => (
            <button
              key={link.target}
              onClick={() => scrollTo(link.target)}
              className="text-[11px] tracking-[0.25em] uppercase text-white/40 hover:text-white transition-colors duration-300 relative group"
              data-hover
            >
              {link.label}
              <span className="absolute -bottom-1 left-0 w-0 h-px bg-indigo-400 group-hover:w-full transition-all duration-300" />
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
          <span className="text-[10px] tracking-[0.25em] uppercase text-white/30 hidden sm:inline">Available</span>
        </div>
      </div>
    </header>
  )
}
