import type { ReactNode } from 'react'
import type { AppId } from './store'
import { Glyph } from './icons'
import { About } from '../apps/About'
import { Films } from '../apps/Films'
import { Photos } from '../apps/Photos'
import { Clubs } from '../apps/Clubs'
import { Studio } from '../apps/Studio'
import { Brand213 } from '../apps/Brand213'
import { School } from '../apps/School'
import { RedTeam } from '../apps/RedTeam'
import { Inbox } from '../apps/Inbox'
import { Terminal } from '../apps/Terminal'
import { Music } from '../apps/Music'
import { Contact } from '../apps/Contact'
import { Trash } from '../apps/Trash'

export type AppDef = {
  id: AppId
  name: string
  /** short line shown in menus and on the phone */
  hint: string
  tone: 'yellow' | 'black' | 'white'
  icon: ReactNode
  size: { w: number; h: number }
  Component: () => ReactNode
  badge?: string
}

/** Every app of KΛDΣR OS, in desktop order. */
export const APPS: AppDef[] = [
  { id: 'about', name: 'About me', hint: 'Who is Kader?', tone: 'white', icon: <img src="brand/avatar-256.png" alt="" />, size: { w: 620, h: 600 }, Component: About },
  { id: 'films', name: 'Films', hint: 'Travel films on YouTube', tone: 'black', icon: Glyph.play, size: { w: 960, h: 600 }, Component: Films },
  { id: 'photos', name: 'Photos', hint: 'ESTIN at golden hour', tone: 'yellow', icon: Glyph.camera, size: { w: 1000, h: 640 }, Component: Photos },
  { id: 'clubs', name: 'Clubs', hint: 'Nexus, ByteCraft, LDC', tone: 'white', icon: Glyph.badge, size: { w: 720, h: 600 }, Component: Clubs },
  { id: 'studio', name: 'Studio', hint: 'Visual identities', tone: 'yellow', icon: Glyph.pen, size: { w: 940, h: 620 }, Component: Studio },
  { id: 'brand', name: '213wear', hint: 'My clothing brand', tone: 'black', icon: <img src="brand/213-mark-white.png" alt="" className="mark" />, size: { w: 900, h: 600 }, Component: Brand213 },
  { id: 'redteam', name: 'Red Team', hint: 'AI security work', tone: 'black', icon: Glyph.target, size: { w: 900, h: 620 }, Component: RedTeam },
  { id: 'inbox', name: 'Inbox', hint: 'Try to hijack an AI', tone: 'white', icon: Glyph.mail, size: { w: 1020, h: 640 }, Component: Inbox, badge: '1' },
  { id: 'terminal', name: 'Terminal', hint: 'Type help', tone: 'black', icon: Glyph.terminal, size: { w: 740, h: 470 }, Component: Terminal },
  { id: 'school', name: 'School', hint: 'CS & cybersecurity', tone: 'white', icon: Glyph.cap, size: { w: 920, h: 620 }, Component: School },
  { id: 'music', name: 'Music', hint: 'Zero Day', tone: 'yellow', icon: Glyph.music, size: { w: 420, h: 540 }, Component: Music },
  { id: 'contact', name: 'Contact', hint: "Let's talk", tone: 'yellow', icon: Glyph.at, size: { w: 660, h: 620 }, Component: Contact },
  { id: 'trash', name: 'Trash', hint: 'Nothing to see here', tone: 'white', icon: Glyph.trash, size: { w: 460, h: 380 }, Component: Trash },
]

export const appById = (id: AppId) => APPS.find((a) => a.id === id)!

/** A rounded app tile with a chunky black border, used by desktop, dock and phone. */
export function AppIcon({ app, size = 56 }: { app: AppDef; size?: number }) {
  return (
    <span className={`app-icon app-icon--${app.tone} app-icon--${app.id}`} style={{ width: size, height: size }} aria-hidden="true">
      {app.icon}
      {app.badge && <b className="app-icon__badge">{app.badge}</b>}
    </span>
  )
}
