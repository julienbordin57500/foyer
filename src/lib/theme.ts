import { useEffect, useState } from 'react'

export type ThemePref = 'auto' | 'light' | 'dark'
const KEY = 'foyer-theme'

const COLORS = { light: '#f7f0e4', dark: '#0e0e10' }
// Passage à la « maison chaleureuse » (03/12/2026) : tout le monde repart une fois sur le clair
const KEY_CLAIR = 'foyer-theme-chaleur'

export function readTheme(): ThemePref {
  try {
    if (!localStorage.getItem(KEY_CLAIR)) {
      localStorage.setItem(KEY_CLAIR, '1')
      return 'light'
    }
    const v = localStorage.getItem(KEY)
    if (v === 'light' || v === 'dark' || v === 'auto') return v
  } catch {
    /* stockage indisponible */
  }
  // Clair par défaut : le papier crème de la « maison chaleureuse ».
  return 'light'
}

/** Pose data-theme sur <html> et accorde la barre d'état du téléphone. */
export function applyTheme(pref: ThemePref) {
  const root = document.documentElement
  if (pref === 'auto') delete root.dataset.theme
  else root.dataset.theme = pref
  const dark = pref === 'dark' || (pref === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches)
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => {
    if (pref === 'auto') m.setAttribute('content', m.getAttribute('media')?.includes('dark') ? COLORS.dark : COLORS.light)
    else m.setAttribute('content', dark ? COLORS.dark : COLORS.light)
  })
}

export function useTheme() {
  const [pref, setPref] = useState<ThemePref>(readTheme)
  useEffect(() => {
    applyTheme(pref)
    try {
      localStorage.setItem(KEY, pref)
    } catch {
      /* ignoré */
    }
  }, [pref])
  return [pref, setPref] as const
}
