'use client'

import {
  createElement,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState
} from 'react'
import { gsap } from 'gsap'

const useIsomorphicLayoutEffect =
  typeof window === 'undefined' ? useEffect : useLayoutEffect

const NEIGHBORS = {
  a: 'qwsz',
  b: 'vghn',
  c: 'xdfv',
  d: 'serfcx',
  e: 'wsdr',
  f: 'drtgvc',
  g: 'ftyhbv',
  h: 'gyujnb',
  i: 'ujko',
  j: 'huikmn',
  k: 'jiolm',
  l: 'kop',
  m: 'njk',
  n: 'bhjm',
  o: 'iklp',
  p: 'ol',
  q: 'wa',
  r: 'edft',
  s: 'awedxz',
  t: 'rfgy',
  u: 'yhji',
  v: 'cfgb',
  w: 'qase',
  x: 'zsdc',
  y: 'tghu',
  z: 'asx',
  0: '9p',
  1: '2q',
  2: '13w',
  3: '24e',
  4: '35r',
  5: '46t',
  6: '57y',
  7: '68u',
  8: '79i',
  9: '80o'
}

const EFFECTS = {
  fade: {
    keyframes: [{ opacity: 0 }, { opacity: 1 }],
    options: {
      duration: 360,
      easing: 'cubic-bezier(0.25, 1, 0.5, 1)'
    }
  },
  blur: {
    keyframes: [
      { opacity: 0, filter: 'blur(0.3em)' },
      { opacity: 1, filter: 'blur(0em)' }
    ],
    options: {
      duration: 520,
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)'
    }
  },
  rise: {
    keyframes: [
      { opacity: 0, top: '0.6em' },
      { opacity: 1, top: '0em' }
    ],
    options: {
      duration: 480,
      easing: 'cubic-bezier(0.34, 1.4, 0.64, 1)'
    }
  }
}

const SHAPES = {
  bar: 'ml-[0.06em] inline-block h-[1.1em] w-[max(2px,0.07em)] rounded-[1px] bg-current align-[-0.2em]',
  block:
    'ml-[0.06em] inline-block h-[1.1em] w-[0.56em] rounded-[0.06em] bg-current align-[-0.2em]',
  underscore:
    'ml-[0.06em] inline-block h-[max(2px,0.075em)] w-[0.56em] rounded-[1px] bg-current align-[-0.12em]'
}

const graphemes = value => {
  if (typeof Intl !== 'undefined' && Intl.Segmenter) {
    return Array.from(
      new Intl.Segmenter(undefined, {
        granularity: 'grapheme'
      }).segment(value),
      part => part.segment
    )
  }
  return Array.from(value)
}

const HAN_PATTERN = /[\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF]/

const typoFor = (char, alternatives = []) => {
  const keys = NEIGHBORS[char.toLowerCase()]
  if (keys) {
    const pick = keys[Math.floor(Math.random() * keys.length)]
    return char === char.toLowerCase()
      ? pick
      : pick.toUpperCase()
  }
  if (HAN_PATTERN.test(char)) {
    const pool = alternatives.filter(
      item => item !== char && HAN_PATTERN.test(item)
    )
    if (pool.length) {
      return pool[Math.floor(Math.random() * pool.length)]
    }
  }
  return null
}

const TextType = ({
  text,
  phase = 'enter',
  as: Component = 'div',
  typingSpeed = 50,
  initialDelay = 0,
  pauseDuration = 2000,
  deletingSpeed = 30,
  deleteMode = 'backspace',
  loop = true,
  className = '',
  showCursor = true,
  hideCursorWhileTyping = false,
  cursorStyle = 'character',
  cursorCharacter = '|',
  cursorColor = 'currentColor',
  cursorClassName = '',
  cursorBlinkDuration = 0.5,
  cursorGlide = true,
  typeEffect = 'none',
  mistakes = 0,
  prefix = '',
  prefixColor = 'currentColor',
  textColors = [],
  variableSpeed,
  onSentenceComplete,
  startOnVisible = false,
  reverseMode = false,
  textAlign = 'left',
  fontSize = 'clamp(1.5rem, 2.5vw, 1.875rem)',
  fontWeight = 700,
  lineHeight = 1.3,
  color,
  onPhaseComplete = null,
  ...props
}) => {
  const [textIndex, setTextIndex] = useState(0)
  const [count, setCount] = useState(0)
  const [selected, setSelected] = useState(0)
  const [typo, setTypo] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [isVisible, setIsVisible] = useState(!startOnVisible)
  const [reduceMotion, setReduceMotion] = useState(false)
  const containerRef = useRef(null)
  const caretRef = useRef(null)
  const cursorRef = useRef(null)
  const blinkRef = useRef(null)
  const blinkTimeline = useRef(null)
  const blinkResume = useRef(null)
  const caretPosition = useRef(null)
  const placeCursor = useRef(() => {})
  const lastTypo = useRef(-1)
  const onSentenceCompleteRef = useRef(onSentenceComplete)
  const onPhaseCompleteRef = useRef(onPhaseComplete)
  const prevPhaseRef = useRef(phase)
  const prevTextKeyRef = useRef('')
  const enterNotifiedRef = useRef(false)
  const exitNotifiedRef = useRef(false)

  const textKey = Array.isArray(text)
    ? text.join('\u0000')
    : String(text ?? '')
  const textArray = useMemo(() => textKey.split('\u0000'), [textKey])
  const index = textIndex % textArray.length
  const chars = useMemo(
    () => graphemes(textArray[index]),
    [textArray, index]
  )
  const total = chars.length
  const shown = Math.min(count, total)
  const minSpeed = variableSpeed?.min ?? typingSpeed
  const maxSpeed = variableSpeed?.max ?? typingSpeed
  const pace = (minSpeed + maxSpeed) / 2
  const glideTime = Math.min(
    0.18,
    Math.max(0.06, pace * 0.0016)
  )

  onSentenceCompleteRef.current = onSentenceComplete
  onPhaseCompleteRef.current = onPhaseComplete

  useEffect(() => {
    const query = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    )
    const update = () => setReduceMotion(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    if (!startOnVisible || !containerRef.current) return undefined
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        setIsVisible(true)
        observer.disconnect()
      },
      { threshold: 0.1 }
    )
    observer.observe(containerRef.current)
    return () => observer.disconnect()
  }, [startOnVisible])

  useEffect(() => {
    const textChanged = prevTextKeyRef.current !== textKey
    const phaseChanged = prevPhaseRef.current !== phase

    if (
      phase === 'enter' &&
      (textChanged || (phaseChanged && prevPhaseRef.current !== 'enter'))
    ) {
      setTextIndex(0)
      setCount(0)
      setSelected(0)
      setTypo(null)
      setIsDeleting(false)
      lastTypo.current = -1
      enterNotifiedRef.current = false
      exitNotifiedRef.current = false
    } else if (phase === 'exit' && phaseChanged) {
      exitNotifiedRef.current = false
      setTypo(null)
      setSelected(0)
      setIsDeleting(true)
    }

    prevPhaseRef.current = phase
    prevTextKeyRef.current = textKey
  }, [phase, textKey])

  useEffect(() => {
    const blink = blinkRef.current
    if (!showCursor || !blink) return undefined
    gsap.set(blink, { opacity: 1 })
    if (reduceMotion || cursorBlinkDuration <= 0) return undefined

    const hold = cursorBlinkDuration * 0.7
    const fade = cursorBlinkDuration * 0.45
    const timeline = gsap.timeline({ repeat: -1 })
    timeline
      .to(
        blink,
        { opacity: 0, duration: fade, ease: 'sine.inOut' },
        hold
      )
      .to(
        blink,
        { opacity: 1, duration: fade, ease: 'sine.inOut' },
        hold + fade + cursorBlinkDuration * 0.4
      )
    blinkTimeline.current = timeline

    return () => {
      timeline.kill()
      blinkResume.current?.kill()
      gsap.killTweensOf(blink)
      blinkTimeline.current = null
    }
  }, [showCursor, cursorBlinkDuration, reduceMotion])

  useIsomorphicLayoutEffect(() => {
    caretPosition.current = null
  }, [showCursor])

  useIsomorphicLayoutEffect(() => {
    placeCursor.current = instant => {
      const caret = caretRef.current
      const cursor = cursorRef.current
      if (!caret || !cursor) return

      const x = caret.offsetLeft
      const y = caret.offsetTop
      const last = caretPosition.current
      if (
        last &&
        Math.abs(last.x - x) < 0.5 &&
        Math.abs(last.y - y) < 0.5
      ) {
        return
      }
      caretPosition.current = { x, y }

      if (
        instant ||
        !last ||
        !cursorGlide ||
        reduceMotion ||
        Math.abs(last.y - y) > 1
      ) {
        gsap.killTweensOf(cursor)
        gsap.set(cursor, { x, y })
      } else {
        gsap.to(cursor, {
          x,
          y,
          duration: glideTime,
          ease: 'power3.out',
          overwrite: true
        })
      }

      const timeline = blinkTimeline.current
      const blink = blinkRef.current
      if (instant || !timeline || !blink) return
      timeline.pause()
      blinkResume.current?.kill()
      gsap.to(blink, {
        opacity: 1,
        duration: 0.12,
        ease: 'power1.out'
      })
      blinkResume.current = gsap.delayedCall(0.12, () => {
        timeline.restart()
      })
    }
    placeCursor.current(false)
  })

  useEffect(() => {
    const node = containerRef.current
    if (!node || typeof ResizeObserver === 'undefined') {
      return undefined
    }
    const observer = new ResizeObserver(() => {
      placeCursor.current(true)
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [Component])

  useEffect(() => {
    if (!isVisible) return undefined

    let timeout
    const wait = (ms, next) => {
      timeout = setTimeout(() => next(), ms)
    }
    const speed = () =>
      minSpeed + Math.random() * (maxSpeed - minSpeed)

    const scheduleTyping = () => {
      if (typo) {
        if (reduceMotion) {
          wait(0, () => setTypo(null))
        } else if (!typo.fixing) {
          if (typo.tail.length < typo.plan.length) {
            wait(speed(), () => {
              setTypo({
                ...typo,
                tail: typo.plan.slice(0, typo.tail.length + 1)
              })
            })
          } else {
            wait(260 + Math.random() * 320, () => {
              setTypo({ ...typo, fixing: true })
            })
          }
        } else if (typo.tail.length) {
          wait(Math.max(45, deletingSpeed), () => {
            setTypo({
              ...typo,
              tail: typo.tail.slice(0, -1)
            })
          })
        } else {
          wait(90 + Math.random() * 140, () => setTypo(null))
        }
        return
      }

      if (shown < total) {
        const lead = shown === 0 ? initialDelay : 0
        const next = reverseMode ? total - shown - 1 : shown
        const wrong =
          mistakes > 0 &&
          shown > 0 &&
          lastTypo.current !== next
            ? typoFor(chars[next], chars)
            : null

        if (reduceMotion) {
          wait(lead, () => setCount(total))
        } else if (
          wrong &&
          Math.random() < Math.min(1, mistakes) * 0.16
        ) {
          lastTypo.current = next
          const plan = [wrong]
          const follow =
            chars[reverseMode ? next - 1 : next + 1]
          if (
            follow &&
            follow.trim() &&
            Math.random() < 0.4
          ) {
            plan.push(follow)
          }
          wait(lead + speed(), () => {
            setTypo({ plan, tail: [wrong], fixing: false })
          })
        } else {
          wait(lead + speed(), () => setCount(shown + 1))
        }
      }
    }

    if (phase === 'enter') {
      if (shown === total && typo === null) {
        if (!enterNotifiedRef.current) {
          enterNotifiedRef.current = true
          wait(0, () => onPhaseCompleteRef.current?.('enter'))
        }
      } else {
        scheduleTyping()
      }
    } else if (phase === 'exit') {
      if (typo) {
        wait(0, () => setTypo(null))
      } else if (shown === 0) {
        if (!exitNotifiedRef.current) {
          exitNotifiedRef.current = true
          wait(0, () => onPhaseCompleteRef.current?.('exit'))
        }
      } else if (deleteMode === 'select') {
        if (selected < shown) {
          wait(deletingSpeed, () => {
            setSelected(selected + 1)
          })
        } else {
          wait(
            Math.max(160, deletingSpeed * 8),
            () => {
              setSelected(0)
              setCount(0)
            }
          )
        }
      } else {
        wait(reduceMotion ? 0 : deletingSpeed, () => {
          setCount(shown - 1)
        })
      }
    } else if (!isDeleting) {
      if (typo || shown < total) {
        scheduleTyping()
      }
    } else if (shown > 0) {
      if (deleteMode === 'select') {
        if (selected < shown) {
          wait(deletingSpeed, () => {
            setSelected(selected + 1)
          })
        } else {
          wait(Math.max(160, deletingSpeed * 8), () => {
            setSelected(0)
            setCount(0)
          })
        }
      } else {
        wait(reduceMotion ? 0 : deletingSpeed, () => {
          setCount(shown - 1)
        })
      }
    } else {
      onSentenceCompleteRef.current?.(
        textArray[index],
        index
      )
      lastTypo.current = -1
      setSelected(0)
      setIsDeleting(false)
      setTextIndex((index + 1) % textArray.length)
    }

    return () => clearTimeout(timeout)
  }, [
    phase,
    isVisible,
    isDeleting,
    shown,
    total,
    chars,
    selected,
    typo,
    index,
    textArray,
    loop,
    deletingSpeed,
    deleteMode,
    pauseDuration,
    initialDelay,
    minSpeed,
    maxSpeed,
    mistakes,
    reverseMode,
    reduceMotion
  ])

  const animateChar = useCallback(
    node => {
      const effect = EFFECTS[typeEffect]
      if (
        !node ||
        !effect ||
        reduceMotion ||
        typeof node.animate !== 'function'
      ) {
        return
      }
      node.animate(effect.keyframes, effect.options)
    },
    [typeEffect, reduceMotion]
  )

  const start = reverseMode ? total - shown : 0
  const marked = Math.min(selected, shown)
  const correct = chars
    .slice(start, start + shown)
    .map((char, charIndex) => {
      const isMarked = reverseMode
        ? charIndex < marked
        : charIndex >= shown - marked
      return (
        <span
          key={start + charIndex}
          ref={animateChar}
          style={
            isMarked
              ? {
                  backgroundColor:
                    'color-mix(in srgb, currentColor 25%, transparent)'
                }
              : undefined
          }>
          {char}
        </span>
      )
    })
  const mistyped = (typo?.tail ?? []).map((char, charIndex) => (
    <span key={`typo-${charIndex}`} ref={animateChar}>
      {char}
    </span>
  ))
  if (reverseMode) mistyped.reverse()

  const caret = (
    <span ref={caretRef} className='inline-block w-0'>
      {'\u200B'}
    </span>
  )
  const currentColorValue = textColors.length
    ? textColors[index % textColors.length]
    : 'inherit'
  const typing = shown < total || isDeleting || typo !== null
  const hideCursor = hideCursorWhileTyping && typing
  const customCursorColor =
    cursorColor && cursorColor !== 'currentColor'
      ? { color: cursorColor }
      : undefined

  return (
    <div className='flex h-full w-full items-center'>
      {createElement(
        Component,
        {
          ref: containerRef,
          className: `text-type relative block w-full whitespace-pre-wrap leading-[1.3] tracking-normal ${className}`.trim(),
          style: {
            color,
            fontSize,
            fontWeight,
            lineHeight,
            textAlign
          },
          ...props
        },
        <span className='sr-only'>
          {prefix + textArray.join(' ')}
        </span>,
        <span aria-hidden='true'>
          {prefix ? (
            <span style={{ color: prefixColor }}>{prefix}</span>
          ) : null}
          {reverseMode && caret}
          <span style={{ color: currentColorValue }}>
            {reverseMode
              ? [...mistyped, ...correct]
              : [...correct, ...mistyped]}
          </span>
          {!reverseMode && caret}
        </span>,
        showCursor && (
          <span
            ref={cursorRef}
            aria-hidden='true'
            className={`pointer-events-none absolute left-0 top-0 whitespace-pre transition-opacity duration-200 will-change-transform ${
              hideCursor ? 'opacity-0' : ''
            } ${cursorClassName}`.trim()}
            style={customCursorColor}>
            <span
              ref={blinkRef}
              className={
                cursorStyle === 'character'
                  ? 'ml-1 inline-block'
                  : 'inline-block'
              }>
              {cursorStyle === 'character' ? (
                cursorCharacter
              ) : (
                <span
                  className={SHAPES[cursorStyle] ?? SHAPES.bar}
                />
              )}
            </span>
          </span>
        )
      )}
    </div>
  )
}

export default TextType
