import { useOS } from './store'
import { APPS, AppIcon } from './apps'

const DOCK_APPS = ['about', 'films', 'photos', 'clubs', 'studio', 'brand', 'redteam', 'inbox', 'terminal', 'school', 'music', 'contact'] as const

export function Dock() {
  const open = useOS((s) => s.open)
  const windows = useOS((s) => s.windows)
  return (
    <nav className="dock" aria-label="Dock">
      <ul>
        {DOCK_APPS.map((id) => {
          const app = APPS.find((a) => a.id === id)!
          return (
            <li key={id}>
              <button onClick={() => open(id, app.size)} aria-label={`Open ${app.name}`}>
                <AppIcon app={app} size={52} />
                <span className="dock__tip">{app.name}</span>
                {windows[id] && <i className="dock__dot" aria-hidden="true" />}
              </button>
            </li>
          )
        })}
        <li className="dock__sep" aria-hidden="true" />
        <li>
          <button onClick={() => open('trash', APPS.find((a) => a.id === 'trash')!.size)} aria-label="Open Trash">
            <AppIcon app={APPS.find((a) => a.id === 'trash')!} size={52} />
            <span className="dock__tip">Trash</span>
            {windows.trash && <i className="dock__dot" aria-hidden="true" />}
          </button>
        </li>
      </ul>
    </nav>
  )
}
