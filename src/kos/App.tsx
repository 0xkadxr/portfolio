import { useEffect, useState } from 'react'
import { useOS } from './os/store'
import { Boot } from './os/Boot'
import { Desktop } from './os/Desktop'
import { Phone } from './os/Phone'

function useIsPhone() {
  const q = '(max-width: 760px)'
  const [phone, setPhone] = useState(() => window.matchMedia(q).matches)
  useEffect(() => {
    const m = window.matchMedia(q)
    const on = () => setPhone(m.matches)
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [])
  return phone
}

export default function App() {
  const booted = useOS((s) => s.booted)
  const phone = useIsPhone()
  if (!booted) return <Boot />
  return phone ? <Phone /> : <Desktop />
}
