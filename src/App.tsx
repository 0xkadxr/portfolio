import { lazy, Suspense, useEffect } from 'react'
import { useStore } from './store/useStore'
import { hasWebGL } from './lib/env'
import { initSmoothScroll } from './lib/scroll'
import { updateJourney } from './lib/journey'
import { Nav } from './components/Nav'
import { Tooltip } from './components/Tooltip'
import { Launch } from './components/Launch'
import { FilmPlayer, Lightbox } from './components/Modals'
import { Hero } from './components/sections/Hero'
import { Clubs, Films, Photos } from './components/sections/Work'
import { Design, Wear } from './components/sections/Brand'
import { Security } from './components/sections/Security'
import { Contact } from './components/sections/Contact'

// The 3D room loads separately so the text paints first.
const Experience = lazy(() => import('./scene/Experience'))

/** Keeps the journey progress and the active chapter in sync with scrolling. */
function useJourneyLoop() {
  const setActive = useStore((s) => s.setActive)
  useEffect(() => {
    let raf = 0
    let last = -1
    const tick = () => {
      const a = Math.round(updateJourney())
      if (a !== last) {
        last = a
        setActive(a)
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [setActive])
}

/** Fades blocks in as they enter the viewport. */
function useReveal(dep: unknown) {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll('.reveal:not(.is-in)'))
    if (!('IntersectionObserver' in window)) {
      els.forEach((e) => e.classList.add('is-in'))
      return
    }
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-in')
            io.unobserve(e.target)
          }
        }),
      { rootMargin: '0px 0px -6% 0px', threshold: 0.05 },
    )
    els.forEach((e) => io.observe(e))
    return () => io.disconnect()
  }, [dep])
}

if (import.meta.env.DEV) (window as unknown as { __store: typeof useStore }).__store = useStore

export default function App() {
  const simple = useStore((s) => s.simple)
  const webgl = useStore((s) => s.webgl)
  const setWebgl = useStore((s) => s.setWebgl)
  const sceneReady = useStore((s) => s.sceneReady)
  const show3D = webgl && !simple

  useEffect(() => {
    setWebgl(hasWebGL())
    initSmoothScroll()
  }, [setWebgl])

  useEffect(() => {
    document.documentElement.classList.toggle('is-simple', !show3D)
  }, [show3D])

  useJourneyLoop()
  useReveal(`${show3D}`)

  return (
    <>
      <a className="skip" href="#films">
        Skip to content
      </a>
      {show3D && (
        <div className="stage" data-ready={sceneReady} aria-hidden="true">
          <Suspense fallback={null}>
            <Experience />
          </Suspense>
        </div>
      )}
      <div className="shade" aria-hidden="true" />
      <Nav />
      <main>
        <Hero />
        <Films />
        <Photos />
        <Clubs />
        <Design />
        <Wear />
        <Security />
        <Contact />
      </main>
      {show3D && <Tooltip />}
      <Lightbox />
      <FilmPlayer />
      <Launch has3D={show3D} />
    </>
  )
}
