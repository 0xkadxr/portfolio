import { useEffect, useState } from 'react'
import { useStore } from '../store/useStore'
import { prefersReducedMotion } from '../lib/env'
import { stopScroll } from '../lib/scroll'

/**
 * Opening KΛDΣR OS: the camera flies into the monitor (CameraRig), the screen fades,
 * then the browser goes to os.html. Coming back with the Back button resets everything.
 */
export function Launch({ has3D }: { has3D: boolean }) {
  const launching = useStore((s) => s.launching)
  const setLaunching = useStore((s) => s.setLaunching)
  const [fade, setFade] = useState(false)

  useEffect(() => {
    document.documentElement.classList.toggle('is-launching', launching)
    if (!launching) {
      setFade(false)
      return
    }
    stopScroll(true)
    const quick = prefersReducedMotion() || !has3D
    const t1 = setTimeout(() => setFade(true), quick ? 0 : 850)
    const t2 = setTimeout(() => window.location.assign('os.html'), quick ? 250 : 1450)
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
    }
  }, [launching, has3D])

  // back/forward cache: the page comes back exactly as we left it, so undo the launch
  useEffect(() => {
    const show = (e: PageTransitionEvent) => {
      if (!e.persisted) return
      setLaunching(false)
      stopScroll(false)
    }
    window.addEventListener('pageshow', show)
    return () => window.removeEventListener('pageshow', show)
  }, [setLaunching])

  return (
    <div className="launch" data-on={fade} aria-hidden={!fade}>
      <p>Starting KΛDΣR OS</p>
    </div>
  )
}
