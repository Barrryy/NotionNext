'use client'

import {
  animate,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion
} from 'motion/react'
import { useCallback, useEffect, useRef, useState } from 'react'

const INSET = 12
const DIRECTION_COUNT = 24
const DIRECTIONS = Array.from({ length: DIRECTION_COUNT }, (_, index) => {
  const angle = (index / DIRECTION_COUNT) * Math.PI * 2
  return { x: Math.cos(angle), y: Math.sin(angle) }
})

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

/**
 * Adapted from React Bits Dodge Field.
 * Keeps the child inside the bounds of boundsRef while dodging the pointer.
 */
const DodgeField = ({
  children,
  boundsRef,
  active = true,
  reach = 72,
  radius = 120,
  falloff = 2,
  fleeDuration = 130,
  returnDuration = 620,
  returnBounce = 0.1
}) => {
  const homeRef = useRef(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const transform = useMotionTemplate`translate(${x}px, ${y}px)`
  const reduce = useReducedMotion()
  const [fine, setFine] = useState(true)
  const [inside, setInside] = useState(false)
  const still = !active || !!reduce || !fine

  const pointer = useRef(null)
  const room = useRef({ minX: 0, maxX: 0, minY: 0, maxY: 0 })
  const raf = useRef(0)
  const live = useRef({})

  live.current = {
    reach,
    radius,
    falloff,
    fleeDuration,
    returnDuration,
    returnBounce,
    still,
    inside,
    reduce: !!reduce
  }

  useEffect(() => {
    const field = boundsRef?.current
    const home = homeRef.current
    if (!field || !home) return undefined

    const measure = () => {
      const fieldRect = field.getBoundingClientRect()
      const homeRect = home.getBoundingClientRect()
      room.current = {
        minX: Math.min(0, fieldRect.left + INSET - homeRect.left),
        maxX: Math.max(0, fieldRect.right - INSET - homeRect.right),
        minY: Math.min(0, fieldRect.top + INSET - homeRect.top),
        maxY: Math.max(0, fieldRect.bottom - INSET - homeRect.bottom)
      }
    }

    measure()
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', measure)
      return () => window.removeEventListener('resize', measure)
    }

    const observer = new ResizeObserver(measure)
    observer.observe(field)
    observer.observe(home)
    return () => observer.disconnect()
  }, [boundsRef])

  const frame = useCallback(() => {
    raf.current = 0
    const home = homeRef.current
    if (!home) return

    const L = live.current
    const p = pointer.current
    const rect = home.getBoundingClientRect()
    const zoom = rect.width / (home.offsetWidth || rect.width) || 1
    const dx = p ? (p.x - (rect.left + rect.width / 2)) / zoom : Infinity
    const dy = p ? (p.y - (rect.top + rect.height / 2)) / zoom : Infinity
    const d = Math.hypot(dx, dy)
    const isInside = d <= L.radius
    if (!isInside && !L.inside) return

    let tx = 0
    let ty = 0
    let flee = 0

    if (isInside && !L.still) {
      flee = (1 - d / L.radius) ** L.falloff
      const travel = L.reach * flee
      const roomCenterX = (room.current.minX + room.current.maxX) / 2
      const roomCenterY = (room.current.minY + room.current.maxY) / 2
      let bestScore = -Infinity

      for (const direction of DIRECTIONS) {
        const cx = clamp(
          direction.x * travel,
          room.current.minX,
          room.current.maxX
        )
        const cy = clamp(
          direction.y * travel,
          room.current.minY,
          room.current.maxY
        )
        const offsetX = cx - dx
        const offsetY = cy - dy
        const score =
          offsetX * offsetX +
          offsetY * offsetY +
          0.001 * (cx * roomCenterX + cy * roomCenterY)
        if (score > bestScore) {
          bestScore = score
          tx = cx
          ty = cy
        }
      }
    }

    if (L.reduce) {
      x.jump(0)
      y.jump(0)
    } else {
      const cfg =
        flee > 0
          ? { type: 'spring', duration: L.fleeDuration / 1000, bounce: 0 }
          : {
              type: 'spring',
              duration: L.returnDuration / 1000,
              bounce: L.returnBounce
            }
      animate(x, tx, cfg)
      animate(y, ty, cfg)
    }

    if (isInside !== L.inside) {
      setInside(isInside)
    }
  }, [x, y])

  useEffect(() => {
    const query = window.matchMedia('(hover: hover) and (pointer: fine)')
    const sync = () => setFine(query.matches)
    sync()
    query.addEventListener('change', sync)

    if (!fine) {
      return () => query.removeEventListener('change', sync)
    }

    const tick = () => {
      if (!still && !raf.current) raf.current = requestAnimationFrame(frame)
    }
    const onMove = event => {
      if (event.pointerType === 'touch') return
      pointer.current = { x: event.clientX, y: event.clientY }
      tick()
    }
    const onLeave = () => {
      pointer.current = null
      tick()
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('scroll', tick, { passive: true, capture: true })
    document.addEventListener('pointerleave', onLeave)
    window.addEventListener('blur', onLeave)

    return () => {
      query.removeEventListener('change', sync)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('scroll', tick, { capture: true })
      document.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('blur', onLeave)
      cancelAnimationFrame(raf.current)
      raf.current = 0
    }
  }, [fine, still, frame])

  useEffect(() => {
    if (!raf.current) {
      raf.current = requestAnimationFrame(frame)
    }
  }, [still, frame])

  useEffect(() => {
    return () => {
      cancelAnimationFrame(raf.current)
      raf.current = 0
    }
  }, [])

  const fleeing = inside && !still

  return (
    <div
      ref={homeRef}
      style={{ position: 'relative', display: 'inline-flex' }}>
      <motion.div
        style={{
          transform,
          display: 'inline-grid',
          willChange: 'transform'
        }}
        data-fleeing={fleeing ? 'true' : 'false'}>
        {typeof children === 'function' ? children({ fleeing }) : children}
      </motion.div>
    </div>
  )
}

export default DodgeField
