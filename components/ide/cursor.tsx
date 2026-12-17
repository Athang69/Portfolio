'use client'

import { MotionContext } from './effects'
import { useContext, useEffect, useRef } from 'react'

const FOLLOW_AT_60_HZ = 0.35

/**
 * Custom cursor: a precise dot that tracks the pointer exactly, trailed by a
 * ring that eases toward it. The ring grows and picks up the accent colour over
 * anything interactive, and collapses into a text beam over inputs.
 *
 * Coarse pointers keep the native cursor. Reduced motion removes the trail.
 */
export function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null)
  const motion = useContext(MotionContext)
  const burstRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches
    if (!fine) return

    const calm = !motion
    const burst = burstRef.current
    const dot = dotRef.current
    const ring = ringRef.current
    if (!dot || !ring) return

    document.documentElement.classList.add('has-custom-cursor')
    if (calm) document.documentElement.classList.add('cursor-calm')

    let mx = 0
    let my = 0
    let rx = mx
    let ry = my
    let raf: number | null = null
    let lastFrame = 0
    let visible = false

    const INTERACTIVE = 'a, button, summary, [role="button"], input[type="submit"]'
    const RESIZE = '[role="separator"]'
    const TEXTUAL = 'input:not([type="submit"]), textarea, [contenteditable="true"]'

    const position = (x: number, y: number) =>
      `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`

    const tick = (now: number) => {
      // Scale the remaining distance by elapsed time across refresh rates.
      const frames = Math.max(0, now - lastFrame) * 60 / 1000
      lastFrame = now
      const follow = 1 - (1 - FOLLOW_AT_60_HZ) ** frames
      rx += (mx - rx) * follow
      ry += (my - ry) * follow

      if (Math.abs(mx - rx) < 0.1 && Math.abs(my - ry) < 0.1) {
        rx = mx
        ry = my
        raf = null
      } else {
        raf = requestAnimationFrame(tick)
      }
      ring.style.transform = position(rx, ry)
    }

    const onMove = (e: PointerEvent) => {
      mx = e.clientX
      my = e.clientY
      dot.style.transform = position(mx, my)

      if (!visible || calm) {
        rx = mx
        ry = my
        ring.style.transform = position(rx, ry)
      } else if (raf === null) {
        lastFrame = performance.now()
        raf = requestAnimationFrame(tick)
      }

      if (!visible) {
        visible = true
        dot.style.opacity = '1'
        ring.style.opacity = '1'
      }

      const el = e.target as Element | null
      const resize = !!el?.closest?.(RESIZE)
      const interactive = !!el?.closest?.(INTERACTIVE)
      const textual = !!el?.closest?.(TEXTUAL)

      ring.dataset.state = resize ? 'resize' : textual ? 'text' : interactive ? 'active' : 'idle'
      dot.dataset.state = textual ? 'text' : 'idle'
    }

    const hide = () => {
      ring.dataset.pressed = 'false'
      if (raf !== null) cancelAnimationFrame(raf)
      raf = null
      visible = false
      dot.style.opacity = '0'
      ring.style.opacity = '0'
    }

    const onDown = (e: PointerEvent) => {
      ring.dataset.pressed = 'true'
      if (calm || !burst || e.button !== 0 || ring.dataset.state === 'text') return
      burst.style.transform = position(e.clientX, e.clientY)
      Array.from(burst.children).forEach((spark, i) => {
        spark.getAnimations().forEach((animation) => animation.cancel())
        spark.animate(
          [
            { transform: `rotate(${i * 45}deg) translateY(-8px)`, opacity: 1 },
            { transform: `rotate(${i * 45}deg) translateY(-28px)`, opacity: 0 },
          ],
          { duration: 360, easing: 'ease-out' },
        )
      })
    }
    const onUp = () => { ring.dataset.pressed = 'false' }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('pointerup', onUp)
    document.addEventListener('pointerleave', hide)
    window.addEventListener('blur', hide)

    return () => {
      if (raf !== null) cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
      document.removeEventListener('pointerleave', hide)
      window.removeEventListener('blur', hide)
      if (burst) burst.getAnimations({ subtree: true }).forEach((animation) => animation.cancel())
      document.documentElement.classList.remove('has-custom-cursor', 'cursor-calm')
    }
  }, [motion])

  return (
    <>
      <div ref={dotRef} className="cursor-dot" aria-hidden />
      <div ref={burstRef} className="cursor-burst" aria-hidden>
        {Array.from({ length: 8 }, (_, i) => (
          <i key={i} />
        ))}
      </div>
      <div ref={ringRef} className="cursor-ring" aria-hidden />
    </>
  )
}
