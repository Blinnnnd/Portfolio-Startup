'use client'

export function Footer() {
  return (
    <footer id="contact" className="relative border-t border-white/5 bg-[#030712] py-32">
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse 60% 50% at 50% 100%, rgba(99,102,241,0.06), transparent 70%)' }}
      />
      <div className="relative max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-12">
          <div>
            <p className="eyebrow mb-6">Let's talk</p>
            <a
              href="mailto:hello@lc.studio"
              className="inline-block text-5xl md:text-6xl font-bold leading-[1.05] tracking-[-0.025em] text-white/90 hover:text-white transition-colors duration-300 group"
              data-hover
            >
              hello@lc.studio
              <span className="block h-px bg-gradient-to-r from-indigo-400 to-transparent mt-2 w-0 group-hover:w-full transition-all duration-700" />
            </a>
            <p className="mt-6 text-white/40 text-sm max-w-md leading-relaxed font-light">
              Have a project in mind? We respond to every message within 24 hours.
            </p>
          </div>

          <div className="flex flex-col md:items-end gap-6">
            <div className="flex items-center gap-6">
              {['LinkedIn', 'GitHub', 'Twitter'].map(s => (
                <a
                  key={s}
                  href="#"
                  className="text-[11px] tracking-[0.25em] uppercase text-white/30 hover:text-white transition-colors duration-300"
                  data-hover
                >
                  {s}
                </a>
              ))}
            </div>
            <p className="text-white/20 text-xs tracking-wider">
              Buenos Aires, Argentina · {new Date().getFullYear()}
            </p>
          </div>
        </div>

        <div className="mt-20 pt-8 border-t border-white/5 flex items-center justify-between">
          <span className="text-white/25 text-[11px] tracking-[0.3em] uppercase">L&C Studio</span>
          <span className="text-white/15 text-[11px] tracking-wider">All rights reserved</span>
        </div>
      </div>
    </footer>
  )
}
