/**
 * Dark (night) / light (day) theme, shared by the room and KΛDΣR OS.
 * The choice is saved in localStorage; a tiny script in index.html / os.html applies it
 * before the first paint, so the page never flashes the wrong colors.
 */
export type Theme = 'dark' | 'light'

const KEY = 'kader-theme'

export function initialTheme(): Theme {
  if (typeof document === 'undefined') return 'dark'
  return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'
}

export function applyTheme(t: Theme) {
  const root = document.documentElement
  // the class lets CSS animate colors only while switching, never on page load
  root.classList.add('theme-switching')
  root.dataset.theme = t
  root.style.colorScheme = t
  try {
    localStorage.setItem(KEY, t)
  } catch {
    /* private mode: the theme just won't be remembered */
  }
  window.clearTimeout((applyTheme as unknown as { t?: number }).t)
  ;(applyTheme as unknown as { t?: number }).t = window.setTimeout(() => root.classList.remove('theme-switching'), 1200)
}
