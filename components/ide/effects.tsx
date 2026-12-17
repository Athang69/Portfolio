'use client'

import { createContext, useContext, useState, useSyncExternalStore } from 'react'

const KEY = 'athang-portfolio-effects'
export const MotionContext = createContext(false)

const reducedQuery = '(prefers-reduced-motion: reduce)'

function subscribeMotion(notify: () => void) {
  const media = window.matchMedia(reducedQuery)
  media.addEventListener('change', notify)
  return () => media.removeEventListener('change', notify)
}

export function useEffects(hydrated: boolean) {
  const [enabled, setEnabled] = useState(() => {
    if (typeof window === 'undefined') return true
    try { return localStorage.getItem(KEY) !== 'off' } catch { return true }
  })
  const reduced = useSyncExternalStore(subscribeMotion,
    () => window.matchMedia(reducedQuery).matches, () => false)

  const toggle = () => {
    if (reduced) return
    setEnabled(!enabled)
    try { localStorage.setItem(KEY, enabled ? 'off' : 'on') } catch {}
  }
  return { motion: (!hydrated || enabled) && !reduced, reduced, toggle }
}

// Fixed coordinates keep server and browser output identical. Group the
// particles into three layers so only three transforms animate.
const layers = [0, 1, 2].map((layer) =>
  Array.from({ length: 32 }, (_, i) => {
    const seed = 32 * layer + i + 1
    return {
      x: (seed * 61.8034) % 100,
      y: (seed * seed * 3.71 + seed * 8.31) % 100,
      size: i % 5 === 0 ? 3 : 2,
    }
  })
)

export function Particles() {
  const motion = useContext(MotionContext)
  if (!motion) return null
  return (
    <div className="particles" aria-hidden>
      {layers.map((points, layer) => (
        <div key={layer}>
          {points.map(({ x, y, size }, i) => (
            <i key={i} style={{ left: x + '%', top: y + '%', width: size, height: size }} />
          ))}
        </div>
      ))}
    </div>
  )
}
