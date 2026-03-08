import { motion } from 'framer-motion'
import { useCoffeeStore } from '../store'
import { PenTool } from 'lucide-react'

export default function Navigation() {
  const { activeView, setActiveView, coffees } = useCoffeeStore()

  return (
    <motion.nav
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1, delay: 0.3 }}
      className="fixed top-0 left-0 right-0 z-50 pointer-events-none"
    >
      <div className="flex items-center justify-between px-8 md:px-12 pt-7">
        {/* Logo */}
        <button
          onClick={() => setActiveView('gallery')}
          className="pointer-events-auto"
        >
          <span className="font-display text-[15px] tracking-tight opacity-50 hover:opacity-80 transition-opacity">
            Bean<span className="italic font-normal ml-0.5">Vault</span>
          </span>
        </button>

        {/* Right side */}
        <div className="flex items-center gap-6 pointer-events-auto">
          <span className="text-[11px] tracking-[0.2em] uppercase opacity-15 hidden sm:block">
            {coffees.length} beans
          </span>

          <button
            onClick={() => setActiveView(activeView === 'studio' ? 'gallery' : 'studio')}
            className="relative flex items-center gap-2 px-4 py-2 rounded-full text-[12px] font-medium tracking-wider uppercase transition-all border"
            style={{
              background: activeView === 'studio' ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.03)',
              borderColor: activeView === 'studio' ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.06)',
              color: activeView === 'studio' ? 'rgba(255,255,255,0.7)' : 'rgba(255,255,255,0.35)',
            }}
          >
            <PenTool size={12} />
            {activeView === 'studio' ? 'Back' : 'Studio'}
          </button>
        </div>
      </div>
    </motion.nav>
  )
}
