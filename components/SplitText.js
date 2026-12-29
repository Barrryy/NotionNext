'use client'

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState
} from 'react'
import { gsap } from 'gsap'
import { SplitText as GSAPSplitText } from 'gsap/SplitText'

if (typeof window !== 'undefined') {
  gsap.registerPlugin(GSAPSplitText)
}

const DEFAULT_FROM = { opacity: 0, y: 40 }
const DEFAULT_TO = { opacity: 1, y: 0 }
const STIFFNESS = 180
const DAMPING = 19
const KICK = 0.024

const useIsomorphicLayoutEffect =
  typeof window === 'undefined' ? useEffect : useLayoutEffect

const fontsAreLoaded = () =>
  typeof document === 'undefined' ||
  !document.fonts ||
  document.fonts.status === 'loaded'

const waveEase = t =>
  1 - Math.cos(t * Math.PI * 1.5) * Math.pow(1 - t, 1.2)

const getEffect = (effect, em) => {
  switch (effect) {
    case 'fade':
      return {
        from: { opacity: 0 },
        to: { opacity: 1 },
        ease: 'power2.inOut'
      }
    case 'blur':
      return {
        from: {
          opacity: 0,
          filter: `blur(${Math.round(em * 1.4) / 10}px)`
        },
        to: { opacity: 1, filter: 'blur(0px)' },
        ease: 'power2.out'
      }
    case 'flip': {
      const setup = {
        transformPerspective: em * 6,
        transformOrigin: '50% 100%'
      }
      return {
        from: { ...setup, opacity: 0, rotationX: -90 },
        to: { ...setup, opacity: 1, rotationX: 0 },
        ease: 'power3.out'
      }
    }
    case 'pop':
      return {
        from: { opacity: 0, scale: 0 },
        to: { opacity: 1, scale: 1 },
        ease: 'back.out(1.6)'
      }
    case 'skew':
      return {
        from: {
          transformOrigin: '50% 100%',
          opacity: 0,
          x: -em * 0.4,
          skewX: -24
        },
        to: {
          transformOrigin: '50% 100%',
          opacity: 1,
          x: 0,
          skewX: 0
        },
        ease: 'expo.out'
      }
    case 'wave':
      return {
        from: { opacity: 0, y: em * 0.45 },
        to: { opacity: 1, y: 0 },
        ease: waveEase
      }
    default:
      return {
        from: { ...DEFAULT_FROM },
        to: { ...DEFAULT_TO },
        ease: 'power3.out'
      }
  }
}

const SplitText = ({
  text = '',
  className = '',
  delay = 50,
  duration = 1.25,
  exitDuration,
  ease,
  splitType = 'chars',
  from,
  to,
  textAlign = 'left',
  tag = 'span',
  staggerFrom = 'start',
  mask = false,
  effect = 'rise',
  phase = 'enter',
  loop = false,
  loopDelay = 1.5,
  hoverEffect = 'lift',
  color,
  accentColor,
  fontSize = 'clamp(1.5rem, 2.5vw, 1.875rem)',
  fontWeight = 700,
  onPhaseComplete = null
}) => {
  const ref = useRef(null)
  const engineRef = useRef(null)
  const phaseRef = useRef(phase)
  const callbackRef = useRef(onPhaseComplete)
  const lastPhaseRef = useRef(null)
  const liveRef = useRef({
    hoverEffect,
    accentColor,
    loop,
    loopDelay
  })
  const [fontsLoaded, setFontsLoaded] = useState(fontsAreLoaded)
  const [ready, setReady] = useState(false)

  phaseRef.current = phase
  callbackRef.current = onPhaseComplete
  liveRef.current = {
    hoverEffect,
    accentColor,
    loop,
    loopDelay
  }

  useEffect(() => {
    if (fontsLoaded) return undefined
    let active = true
    document.fonts.ready.then(() => {
      if (active) setFontsLoaded(true)
    })
    return () => {
      active = false
    }
  }, [fontsLoaded])

  useIsomorphicLayoutEffect(() => {
    const el = ref.current
    if (!el || !text || !fontsLoaded) return undefined

    const reduceMotion = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    ).matches
    const unit = splitType.includes('chars')
      ? 'chars'
      : splitType.includes('words')
        ? 'words'
        : 'lines'
    const em = parseFloat(getComputedStyle(el).fontSize) || 16
    const custom = from !== undefined || to !== undefined
    const look = getEffect(effect, em)
    const fromVars = custom
      ? { ...(from || DEFAULT_FROM) }
      : look.from
    const toVars = custom
      ? { ...(to || DEFAULT_TO) }
      : look.to
    const easing = ease || (custom ? 'power3.out' : look.ease)
    const settle = custom
      ? 'willChange'
      : 'transform,filter,willChange'
    const exit = Math.max(
      0.35,
      Number(exitDuration) || duration * 0.55
    )
    const splitInstance = new GSAPSplitText(el, {
      type: splitType,
      smartWrap: true,
      autoSplit: false,
      mask: mask ? unit : undefined,
      linesClass: 'split-line',
      wordsClass: 'split-word',
      charsClass: 'split-char',
      reduceWhiteSpace: false
    })
    const charWrap = Array.from(el.children).find(
      child => child.style.whiteSpace === 'nowrap'
    )
    if (
      charWrap &&
      /[\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF]/.test(text)
    ) {
      charWrap.style.whiteSpace = 'normal'
      charWrap.style.wordBreak = 'break-all'
    }
    setReady(true)
    const pieces =
      [splitInstance[unit], splitInstance.chars, splitInstance.words, splitInstance.lines].find(
        list => list?.length
      ) || []
    const movers =
      mask && splitInstance.masks?.length === pieces.length
        ? splitInstance.masks
        : pieces
    const order = gsap.utils.distribute({
      each: delay / 1000,
      from: staggerFrom
    })
    const lift = em * 0.2
    const springs = []
    const kicks = []
    const pointer = { x: 0, y: 0, inside: false }
    let centers = null
    let timeline = null
    let raf = 0
    let last = 0

    const notify = nextPhase => {
      callbackRef.current?.(nextPhase)
    }

    const clearMotion = () => {
      cancelAnimationFrame(raf)
      raf = 0
      pointer.inside = false
      springs.length = 0
      kicks.length = 0
      movers.forEach(node => {
        node.style.translate = ''
      })
    }

    const setHold = () => {
      timeline?.kill()
      gsap.set(pieces, toVars)
      gsap.set(pieces, {
        clearProps:
          settle + (liveRef.current.accentColor ? ',color' : '')
      })
    }

    const reveal = (initial, vars = {}) => {
      const accent = liveRef.current.accentColor
      const nextTimeline = gsap.timeline(vars)
      nextTimeline.fromTo(
        pieces,
        { ...fromVars, willChange: 'transform, opacity' },
        {
          ...toVars,
          duration,
          ease: easing,
          stagger: order,
          immediateRender: initial
        },
        0
      )
      if (accent) {
        nextTimeline.fromTo(
          pieces,
          { color: accent },
          {
            color: getComputedStyle(el).color,
            duration: duration * 0.7,
            ease: 'power1.inOut',
            stagger: order,
            immediateRender: initial
          },
          duration * 0.3
        )
      }
      nextTimeline.set(pieces, {
        clearProps: accent ? `${settle},color` : settle
      })
      return nextTimeline
    }

    const conceal = () => {
      const accent = liveRef.current.accentColor
      const nextTimeline = gsap.timeline()
      nextTimeline.fromTo(
        pieces,
        { ...toVars, willChange: 'transform, opacity' },
        {
          ...fromVars,
          duration: exit,
          ease: 'power2.in',
          stagger: order,
          immediateRender: false
        },
        0
      )
      if (accent) {
        nextTimeline.to(
          pieces,
          {
            color: accent,
            duration: exit,
            ease: 'power1.in',
            stagger: order
          },
          0
        )
      }
      return nextTimeline
    }

    const playEnter = (shouldNotify = true) => {
      timeline?.kill()
      clearMotion()
      timeline = reveal(true, {
        onComplete: () => {
          if (
            shouldNotify &&
            phaseRef.current === 'enter' &&
            !liveRef.current.loop
          ) {
            notify('enter')
          }
        }
      })
    }

    const playExit = () => {
      timeline?.kill()
      clearMotion()
      if (reduceMotion) {
        gsap.set(pieces, fromVars)
        queueMicrotask(() => {
          if (phaseRef.current === 'exit') notify('exit')
        })
        return
      }
      timeline = conceal()
      timeline.eventCallback('onComplete', () => {
        if (phaseRef.current === 'exit') notify('exit')
      })
      timeline.play(0)
    }

    const measure = () => {
      const box = el.getBoundingClientRect()
      centers = movers.map(node => {
        const rect = node.getBoundingClientRect()
        return {
          x: rect.left + rect.width / 2 - box.left,
          y: rect.top + rect.height / 2 - box.top
        }
      })
    }

    const relax = now => {
      raf = 0
      const dt = Math.min(
        0.032,
        Math.max(0.001, (now - last) / 1000)
      )
      last = now
      const live = liveRef.current
      const spots =
        live.hoverEffect === 'lift' &&
        pointer.inside &&
        phaseRef.current === 'hold' &&
        centers
          ? centers
          : null
      const radius = em * 1.15
      let moving = false
      for (let k = kicks.length - 1; k >= 0; k--) {
        if (now < kicks[k].at) continue
        const spring = springs[kicks[k].index]
        if (spring) spring.v -= kicks[k].velocity
        kicks.splice(k, 1)
      }
      movers.forEach((node, index) => {
        const spring =
          springs[index] || (springs[index] = { y: 0, v: 0 })
        const spot = spots?.[index]
        let target = 0
        if (spot) {
          const dx = (spot.x - pointer.x) / radius
          const dy = (spot.y - pointer.y) / (radius * 1.4)
          target =
            -lift * Math.exp(-(dx * dx + dy * dy) * 0.5)
        }
        spring.v +=
          (STIFFNESS * (target - spring.y) -
            DAMPING * spring.v) *
          dt
        spring.y += spring.v * dt
        if (
          Math.abs(target - spring.y) < 0.02 &&
          Math.abs(spring.v) < 0.05
        ) {
          spring.y = target
          spring.v = 0
        } else {
          moving = true
        }
        node.style.translate =
          Math.abs(spring.y) > 0.01
            ? `0 ${spring.y.toFixed(2)}px`
            : ''
      })
      if (moving || kicks.length) raf = requestAnimationFrame(relax)
    }

    const wake = () => {
      if (raf) return
      last = performance.now()
      raf = requestAnimationFrame(relax)
    }

    const locate = event => {
      const box = el.getBoundingClientRect()
      pointer.x = event.clientX - box.left
      pointer.y = event.clientY - box.top
    }

    const handleEnter = event => {
      locate(event)
      pointer.inside = true
      if (
        phaseRef.current !== 'hold' ||
        liveRef.current.hoverEffect === 'none'
      ) {
        return
      }
      measure()
      if (liveRef.current.hoverEffect === 'wave') {
        const now = performance.now()
        const speed = em * 9
        const velocity = (em * 0.16) / KICK
        centers.forEach((center, index) => {
          kicks.push({
            index,
            velocity,
            at:
              now +
              (Math.abs(center.x - pointer.x) / speed) * 1000
          })
        })
      }
      wake()
    }

    const handleMove = event => {
      locate(event)
      pointer.inside = true
      if (
        phaseRef.current !== 'hold' ||
        liveRef.current.hoverEffect !== 'lift'
      ) {
        return
      }
      if (!centers) measure()
      wake()
    }

    const handleLeave = () => {
      pointer.inside = false
      wake()
    }

    el.addEventListener('pointerenter', handleEnter)
    el.addEventListener('pointermove', handleMove)
    el.addEventListener('pointerleave', handleLeave)

    const run = nextPhase => {
      if (nextPhase === 'exit') {
        playExit()
        return
      }
      if (nextPhase === 'hold') {
        setHold()
        return
      }
      if (reduceMotion) {
        setHold()
        queueMicrotask(() => {
          if (phaseRef.current === 'enter') notify('enter')
        })
        return
      }
      playEnter(true)
    }

    engineRef.current = { run }
    lastPhaseRef.current = phaseRef.current
    run(phaseRef.current)

    return () => {
      engineRef.current = null
      timeline?.kill()
      clearMotion()
      el.removeEventListener('pointerenter', handleEnter)
      el.removeEventListener('pointermove', handleMove)
      el.removeEventListener('pointerleave', handleLeave)
      splitInstance.revert()
    }
  }, [
    text,
    delay,
    duration,
    exitDuration,
    ease,
    splitType,
    JSON.stringify(from),
    JSON.stringify(to),
    staggerFrom,
    mask,
    effect,
    loop,
    loopDelay,
    hoverEffect,
    accentColor,
    fontSize,
    fontWeight,
    fontsLoaded
  ])

  useIsomorphicLayoutEffect(() => {
    const engine = engineRef.current
    if (!engine || lastPhaseRef.current === phase) return
    lastPhaseRef.current = phase
    engine.run(phase)
  }, [phase, text, fontsLoaded])

  const Tag = tag || 'span'

  return (
    <span className='flex h-full w-full items-center'>
      <Tag
        key={text}
        ref={ref}
        className={`split-parent block w-full whitespace-normal leading-[1.3] tracking-normal ${className}`.trim()}
        style={{
          textAlign,
          wordWrap: 'break-word',
          color,
          fontSize,
          fontWeight,
          visibility: ready && fontsLoaded ? undefined : 'hidden'
        }}>
        {text}
      </Tag>
    </span>
  )
}

export default SplitText
