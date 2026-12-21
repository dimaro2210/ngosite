import { HashRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom'
import { useEffect, useRef, lazy, Suspense } from 'react'
import { motion } from 'framer-motion'
import TopBar from './components/TopBar'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import WhatsAppButton from './components/WhatsAppButton'
import Home from './pages/Home'
import About from './pages/About'
import Programs from './pages/Programs'
import Contact from './pages/Contact'
import ChildProtection from './pages/ChildProtection'
import ProtectionSector from './pages/ProtectionSector'
import DonateModal from './components/DonateModal'

// Lazy-load Gallery so Three.js / React Three Fiber stay out of the initial bundle
const Gallery = lazy(() => import('./pages/Gallery'))

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}

// Global scroll-reveal observer — re-runs every route change
function AnimateOnScroll() {
  const { pathname } = useLocation()
  const observerRef = useRef(null)

  useEffect(() => {
    if (observerRef.current) observerRef.current.disconnect()
    const revealTimers = []

    const runObserver = () => {
      observerRef.current = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const el = entry.target
              const delay = parseInt(el.dataset.revealDelay || el.dataset.delay || '0', 10) || 0
              const timerId = setTimeout(() => {
                el.classList.add('is-visible')
                el.classList.add('revealed')
              }, delay)
              revealTimers.push(timerId)
              observerRef.current?.unobserve(el)
            }
          })
        },
        { threshold: 0.08, rootMargin: '0px 0px -20px 0px' }
      )

      document.querySelectorAll('[data-aos], [data-reveal]').forEach((el) => {
        observerRef.current.observe(el)
      })
    }

    // Small delay so React finishes rendering the new page
    const t = setTimeout(runObserver, 80)
    return () => {
      clearTimeout(t)
      revealTimers.forEach((id) => clearTimeout(id))
      if (observerRef.current) observerRef.current.disconnect()
    }
  }, [pathname])

  return null
}

function PageFallback() {
  return (
    <div
      style={{
        minHeight: '60vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '1rem',
        color: '#4C1D95',
      }}
      role="status"
      aria-live="polite"
    >
      <i className="fas fa-circle-notch fa-spin" style={{ fontSize: '2rem' }}></i>
      <span style={{ fontWeight: 600 }}>Loading gallery...</span>
    </div>
  )
}

function AnimatedMain({ children }) {
  const { pathname } = useLocation()
  return (
    <motion.main
      key={pathname}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.main>
  )
}

export default function App() {
  return (
    <HashRouter>
      <ScrollToTop />
      <AnimateOnScroll />
      <TopBar />
      <Navbar />
      <AnimatedMain>
        <Suspense fallback={<PageFallback />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/programs" element={<Programs />} />
            <Route path="/protection-sector" element={<ProtectionSector />} />
            <Route path="/gallery" element={<Gallery />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/child-protection" element={<ChildProtection />} />
            <Route path="/team/arnold-nicholas" element={<ChildProtection />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </AnimatedMain>
      <Footer />
      <WhatsAppButton />
      <DonateModal />
    </HashRouter>
  )
}
