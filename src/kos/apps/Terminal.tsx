import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { site, studio, system, signal, core, breach } from '../content/content'
import { useOS, type AppId } from '../os/store'
import { APPS, appById } from '../os/apps'

type Out = { kind: 'in' | 'out' | 'err' | 'ok' | 'art'; text: string }

const PROMPT = 'kader@kaderos:~$'
/** computed lazily: the app registry imports this file */
const appNames = () => APPS.map((a) => a.id).join(', ')

const NEOFETCH = `      ▄▄▄▄▄▄▄        kader@kaderos
    ▄█▀▀▀▀▀▀▀█▄      ─────────────
   ██  ▄▄ ▄▄  ██     OS: KΛDΣR OS 26.12
   ██  ▀▀ ▀▀  ██     Host: ESTIN Béjaïa (3CS Cyber)
    ▀█▄  ▀▀  ▄█▀     Kernel: curiosity-6.0
      ▀▀▀▀▀▀▀        Shell: kader-sh
                     Roles: red teamer · designer · filmmaker
                     Languages: Darija · French · English
                     Theme: yellow on black`

export function Terminal() {
  const open = useOS((s) => s.open)
  const close = useOS((s) => s.close)
  const setPlaying = useOS((s) => s.setPlaying)
  const [out, setOut] = useState<Out[]>([
    { kind: 'ok', text: 'KΛDΣR OS terminal. Type "help" to see what you can do.' },
  ])
  const [value, setValue] = useState('')
  const [hist, setHist] = useState<string[]>([])
  const [hi, setHi] = useState(-1)
  const inputRef = useRef<HTMLInputElement>(null)
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' })
  }, [out])
  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  const print = (...lines: Out[]) => setOut((o) => [...o, ...lines])
  const say = (text: string, kind: Out['kind'] = 'out') => print({ kind, text })
  const launch = (id: AppId) => {
    open(id, appById(id).size)
    say(`opening ${appById(id).name}…`, 'ok')
  }

  const run = (raw: string) => {
    const cmd = raw.trim()
    print({ kind: 'in', text: `${PROMPT} ${cmd}` })
    if (!cmd) return
    setHist((h) => [...h, cmd])
    const [name, ...args] = cmd.split(/\s+/)
    const arg = args.join(' ').toLowerCase()
    switch (name.toLowerCase()) {
      case 'help':
        say(
          [
            'whoami        who is behind this OS',
            'about         open the About app',
            'ls            list files',
            'cat <file>    read a file (readme.txt, contact.txt)',
            'open <app>    open an app: ' + appNames(),
            'skills        what I study and use',
            'projects      academic projects',
            'certs         certifications',
            'films         my latest films',
            'neofetch      system info',
            'music         play / pause Zero Day',
            'demo          try to hijack a (fake) AI',
            'sudo hire-kader',
            'room          walk back into the 3D room',
            'clear · date · history · exit',
          ].join('\n'),
        )
        break
      case 'whoami':
        say(`${site.name} (KΛDΣR)\n${site.roles.join(' · ')}\n${site.location}`)
        break
      case 'about':
        launch('about')
        break
      case 'ls':
        say('films/  studio/  213wear/  school/  redteam/  inbox/  music/\nreadme.txt  contact.txt  .secrets')
        break
      case 'cat':
        if (arg === 'readme.txt') say(`${site.intro}\n\n${core.title.replace(/\*/g, '')}`)
        else if (arg === 'contact.txt')
          say([`email: ${site.email}`, ...site.socials.filter((s) => s.href).map((s) => `${s.label.toLowerCase()}: ${s.href}`)].join('\n'))
        else if (arg === '.secrets') say('Nice try. ' + breach.note, 'err')
        else say(`cat: ${arg || '(nothing)'}: no such file`, 'err')
        break
      case 'open': {
        const app = APPS.find((a) => a.id === arg || a.name.toLowerCase() === arg)
        if (app) launch(app.id)
        else say(`open: unknown app "${arg}". Try: ${appNames()}`, 'err')
        break
      }
      case 'skills':
        say(system.skillGroups.map((g) => `■ ${g.name}\n  ${g.skills.join('\n  ')}`).join('\n') + `\n■ Design\n  ${studio.skills.join(', ')}`)
        break
      case 'projects':
        say(system.projects.map((p, i) => `${String(i + 1).padStart(2, '0')}  ${p.title}: ${p.summary}`).join('\n'))
        break
      case 'certs':
        say(system.certifications.map((c) => `✓ ${c}`).join('\n'), 'ok')
        break
      case 'films':
        say(signal.films.map((f) => `▶ ${f.en} (${f.length})`).join('\n'))
        launch('films')
        break
      case 'neofetch':
        print({ kind: 'art', text: NEOFETCH })
        break
      case 'music':
        if (arg === 'pause' || arg === 'stop') {
          setPlaying(false)
          say('music paused', 'ok')
        } else {
          setPlaying(true)
          say('♪ now playing: Zero Day', 'ok')
        }
        break
      case 'demo':
      case 'inject':
        launch('inbox')
        break
      case 'sudo':
        if (arg.startsWith('hire')) {
          say('[sudo] password for recruiter: ********', 'out')
          setTimeout(() => {
            say('access granted ✓ opening contact…', 'ok')
            open('contact', appById('contact').size)
          }, 700)
        } else say('kader is not in the sudoers file. This incident will be reported. (kidding)', 'err')
        break
      case 'date':
        say(new Date().toString())
        break
      case 'history':
        say(hist.map((h, i) => `${i + 1}  ${h}`).join('\n') || '(empty)')
        break
      case 'clear':
        setOut([])
        break
      case 'echo':
        say(args.join(' '))
        break
      case 'room':
        say('leaving KΛDΣR OS…', 'ok')
        setTimeout(() => window.location.assign('index.html?skip'), 500)
        break
      case 'exit':
        close('terminal')
        break
      case 'rm':
        say('rm: permission denied. Nice try, red teamer.', 'err')
        break
      default:
        say(`command not found: ${name}. Type "help".`, 'err')
    }
  }

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      run(value)
      setValue('')
      setHi(-1)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      const n = hi < 0 ? hist.length - 1 : Math.max(0, hi - 1)
      if (hist[n] !== undefined) {
        setHi(n)
        setValue(hist[n])
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      const n = hi + 1
      if (n >= hist.length) {
        setHi(-1)
        setValue('')
      } else {
        setHi(n)
        setValue(hist[n])
      }
    } else if (e.key === 'Tab') {
      e.preventDefault()
      const words = ['help', 'whoami', 'about', 'ls', 'cat readme.txt', 'cat contact.txt', 'open ', 'skills', 'projects', 'certs', 'films', 'neofetch', 'music', 'demo', 'sudo hire-kader', 'room', 'clear', 'date', 'history', 'exit']
      const m = words.find((w) => w.startsWith(value) && w !== value)
      if (m) setValue(m)
    }
  }

  const suggestions = ['help', 'whoami', 'neofetch', 'demo', 'sudo hire-kader']

  return (
    <div className="app app--terminal" onClick={() => inputRef.current?.focus()}>
      <div className="term">
        {out.map((o, i) => (
          <pre key={i} className={`term__${o.kind}`}>
            {o.text}
          </pre>
        ))}
        <label className="term__line">
          <span>{PROMPT}</span>
          <input
            ref={inputRef}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={onKey}
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            aria-label="Terminal command"
          />
        </label>
        <div ref={endRef} />
      </div>
      <div className="term__chips" aria-label="Try a command">
        {suggestions.map((s) => (
          <button
            key={s}
            onClick={(e) => {
              e.stopPropagation()
              run(s)
            }}
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  )
}
