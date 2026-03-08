import { Analytics } from '@vercel/analytics/react'
import { AnimatePresence, motion } from 'framer-motion'
import { useCoffeeStore } from './store'
import Navigation from './components/Navigation'
import AmbientBackground from './components/AmbientBackground'
import BeanShowcase from './components/BeanShowcase'
import Studio from './components/Studio'
import AmbientMusic from './components/AmbientMusic'

export default function App() {
  const { activeView } = useCoffeeStore()

  return (
    <div className="relative h-screen overflow-hidden">
      {/* Noise texture */}
      <div className="noise-overlay" />

      {/* Dynamic ambient background */}
      <AmbientBackground />

      {/* Navigation bar */}
      <Navigation />

      {/* Main content */}
      <main className="relative z-10 h-full">
        <AnimatePresence mode="wait">
          {activeView === 'gallery' ? (
            <motion.div
              key="gallery"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
              className="h-full"
            >
              <BeanShowcase />
            </motion.div>
          ) : (
            <motion.div
              key="studio"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
              className="h-full overflow-y-auto"
            >
              <Studio />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Ambient music toggle */}
      <AmbientMusic />

      <Analytics />
    </div>
  )
}
