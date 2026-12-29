'use client'

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState
} from 'react'
import { gsap } from 'gsap'

const SHADOW_OPACITY = 0.5
const CLOSING_PUNCTUATION = '，。！？；：、）】》…,.!?;:)'

const getWipeFrames = (box, wipeFrom) => {
  const end = {
    x: box.x,
    y: box.y,
    width: box.width,
    height: box.height
  }
  if (wipeFrom === 'right') {
    return { start: { ...end, x: box.x + box.width, width: 0 }, end }
  }
  if (wipeFrom === 'top') {
    return { start: { ...end, height: 0 }, end }
  }
  if (wipeFrom === 'bottom') {
    return { start: { ...end, y: box.y + box.height, height: 0 }, end }
  }
  return { start: { ...end, width: 0 }, end }
}

const getDashPattern = (strokeStyle, dashLength, strokeWidth) => {
  const width = Math.max(Number(strokeWidth) || 0, 0.1)
  const length = Math.max(Number(dashLength) || 0, 1)
  if (strokeStyle === 'dotted') {
    const gap = Math.max(length, width * 1.8)
    return { array: `0 ${gap}`, period: gap }
  }
  if (strokeStyle === 'dashed') {
    const on = Math.max(length - width, 0.5)
    const off = length * 0.6 + width
    return { array: `${on} ${off}`, period: on + off }
  }
  return null
}

const StrokeText = ({
  text = 'Draw Attention',
  strokeColor = '#A78BFA',
  fillColor = 'currentColor',
  strokeWidth = 1.4,
  strokeStyle = 'solid',
  dashLength = 10,
  drawDuration = 1.6,
  fillDelay = 0.2,
  exitDuration = 0.62,
  stagger = 0.05,
  ease = 'power2.out',
  trigger = 'mount',
  fillMode = 'wipe',
  wipeFrom = 'left',
  phase = 'enter',
  fontSize = 'clamp(2.5rem, 5.2vw, 4.75rem)',
  maxLines = 3,
  lineHeight = 1.12,
  fontWeight = 700,
  fontFamily = 'inherit',
  letterSpacing = 0,
  reverse = false,
  hoverRedraw = false,
  shadow = false,
  shadowColor,
  align = 'left',
  className = '',
  style = {},
  onPhaseComplete = null
}) => {
  const rootRef = useRef(null)
  const wipeRectRef = useRef(null)
  const shadowRef = useRef(null)
  const callbackRef = useRef(onPhaseComplete)
  const phaseRef = useRef(phase)
  const layoutSignatureRef = useRef('')
  const [layout, setLayout] = useState(null)

  callbackRef.current = onPhaseComplete
  phaseRef.current = phase

  useEffect(() => {
    callbackRef.current = onPhaseComplete
  }, [onPhaseComplete])

  const baseId = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const wipeId = `stroke-text-wipe-${baseId}`
  const shadowId = `stroke-text-shadow-${baseId}`
  const revealId = `stroke-text-reveal-${baseId}`
  const erodeId = `stroke-text-erode-${baseId}`

  const dashPattern = getDashPattern(
    strokeStyle,
    dashLength,
    strokeWidth
  )
  const dashArray = dashPattern ? dashPattern.array : null

  const wrapperStyle = {
    ...style,
    fontSize,
    fontFamily: fontFamily === 'inherit' ? undefined : fontFamily
  }

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return undefined

    let cancelled = false

    const measure = () => {
      if (cancelled || !rootRef.current) return
      const rect = rootRef.current.getBoundingClientRect()
      const width = Math.floor(rect.width)
      const height = Math.floor(rect.height)
      if (width <= 0 || height <= 0) return

      const computed = window.getComputedStyle(rootRef.current)
      const baseSize = parseFloat(computed.fontSize) || 64
      const resolvedFamily =
        fontFamily === 'inherit'
          ? computed.fontFamily || 'sans-serif'
          : fontFamily
      const gap = Number(letterSpacing) || 0
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')
      if (!ctx) return

      const fontAt = size =>
        `${fontWeight} ${size}px ${resolvedFamily}`
      const measureLine = (line, size) => {
        ctx.font = fontAt(size)
        const chars = Array.from(line)
        let total = 0
        for (const char of chars) {
          total +=
            ctx.measureText(char === ' ' ? '\u00A0' : char).width + gap
        }
        return Math.max(0, total - (chars.length ? gap : 0))
      }

      const content = String(text || ' ').trim() || ' '
      const maxWidth = Math.max(1, width * 0.9)
      const maxHeight = Math.max(1, height * 0.88)
      const allowedLines = Math.max(
        1,
        Math.floor(Number(maxLines) || 1)
      )
      const lineFactor = Math.max(1, Number(lineHeight) || 1.12)

      const wrapAt = size => {
        const lines = []
        let line = ''
        for (const char of Array.from(
          content.replace(/\r\n/g, '\n')
        )) {
          if (char === '\n') {
            lines.push(line)
            line = ''
            continue
          }
          const candidate = line + char
          if (
            line &&
            measureLine(candidate, size) > maxWidth
          ) {
            if (CLOSING_PUNCTUATION.includes(char)) {
              line = candidate
            } else {
              lines.push(line)
              line = /\s/.test(char) ? '' : char
            }
          } else {
            line = candidate
          }
        }
        if (line || !lines.length) lines.push(line)
        return lines
      }

      const evaluate = size => {
        const lines = wrapAt(size)
        const widths = lines.map(line => measureLine(line, size))
        const widest = Math.max(0, ...widths)
        const totalHeight =
          size + (lines.length - 1) * size * lineFactor
        const lastWidth = widths[widths.length - 1] || 0
        const orphan =
          lines.length > 1 && lastWidth < maxWidth * 0.28
        const fits =
          lines.length <= allowedLines &&
          widest <= maxWidth + 1 &&
          totalHeight <= maxHeight + 1
        return {
          lines,
          widths,
          widest,
          totalHeight,
          fits,
          orphan,
          size
        }
      }

      let best = evaluate(8)
      let low = 8
      let high = Math.max(8, baseSize)
      for (let i = 0; i < 14; i++) {
        const middle = (low + high) / 2
        const candidate = evaluate(middle)
        if (candidate.fits) {
          best = candidate
          low = middle
        } else {
          high = middle
        }
      }

      let chosen = best
      if (chosen.orphan) {
        for (
          let size = Math.max(8, Math.floor(chosen.size));
          size >= 8;
          size -= 1
        ) {
          const candidate = evaluate(size)
          if (candidate.fits && !candidate.orphan) {
            chosen = candidate
            break
          }
        }
      }

      const resolvedSize = chosen.size
      const padding = Math.max(
        4,
        Math.ceil(resolvedSize * 0.06 + strokeWidth)
      )
      const ascent = Math.ceil(resolvedSize * 0.82)
      const descent = Math.ceil(resolvedSize * 0.24)
      const lineStep = resolvedSize * lineFactor
      const textWidth = Math.max(1, chosen.widest)
      const blockHeight =
        ascent + descent + (chosen.lines.length - 1) * lineStep
      const blockLeft =
        align === 'center'
          ? Math.max(padding, (width - textWidth) / 2)
          : padding
      const blockTop = Math.max(
        padding,
        (height - blockHeight) / 2
      )
      const baseline = blockTop + ascent
      const signature = [
        text,
        width,
        height,
        resolvedSize,
        resolvedFamily,
        fontWeight,
        gap,
        align,
        strokeWidth,
        chosen.lines.join('\n')
      ].join('|')

      if (signature === layoutSignatureRef.current) return
      layoutSignatureRef.current = signature
      setLayout({
        width,
        height,
        fontSize: resolvedSize,
        fontFamily: resolvedFamily,
        fontWeight,
        letterSpacing: gap,
        lines: chosen.lines,
        textWidth,
        blockLeft,
        blockTop,
        blockHeight,
        baseline,
        lineStep,
        ascent,
        descent
      })
    }

    measure()
    const observer =
      typeof ResizeObserver === 'undefined'
        ? null
        : new ResizeObserver(measure)
    observer?.observe(rootRef.current)
    document.fonts?.ready?.then(measure).catch(() => {})

    return () => {
      cancelled = true
      observer?.disconnect()
    }
  }, [
    text,
    fontSize,
    fontWeight,
    fontFamily,
    letterSpacing,
    strokeWidth,
    maxLines,
    lineHeight,
    align
  ])

  const wipeBox = layout
    ? {
        x: layout.blockLeft,
        y: layout.blockTop,
        width: layout.textWidth,
        height: layout.blockHeight
      }
    : null
  const wipeFrames = wipeBox
    ? getWipeFrames(wipeBox, wipeFrom)
    : null
  const textStyle = layout
    ? {
        fontFamily: layout.fontFamily,
        fontSize: `${layout.fontSize}px`,
        fontWeight: layout.fontWeight,
        letterSpacing: `${layout.letterSpacing}px`
      }
    : undefined
  const fillEnabled = fillMode !== 'none'
  const castShadow = shadow && fillEnabled
  const lift = layout ? layout.fontSize * 0.06 : 0
  const softness = layout ? layout.fontSize * 0.016 : 0

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root || !layout) return undefined

    let cancelled = false
    let timeline = null
    let redraw = null
    const strokes = gsap.utils.toArray(
      root.querySelectorAll(
        dashArray ? '[data-reveal-char]' : '[data-stroke-char]'
      )
    )
    const fills = gsap.utils.toArray(
      root.querySelectorAll('[data-fill-line]')
    )
    const wipe = wipeRectRef.current
    const drop = shadowRef.current
    const frames = getWipeFrames(
      {
        x: layout.blockLeft,
        y: layout.blockTop,
        width: layout.textWidth,
        height: layout.blockHeight
      },
      wipeFrom
    )
    const fillDuration = Math.max(0.4, drawDuration * 0.5)
    const dash = Math.max(layout.fontSize * 10, 260)
    const staggerConfig = reverse
      ? { each: stagger, from: 'end' }
      : stagger
    const targets = [...strokes, ...fills, wipe, drop].filter(Boolean)
    const useWipe = fillEnabled && fillMode === 'wipe' && wipe

    const setStart = () => {
      gsap.killTweensOf(targets)
      gsap.set(strokes, {
        strokeDasharray: dash,
        strokeDashoffset: dash,
        strokeOpacity: 1
      })
      gsap.set(fills, { opacity: useWipe ? 1 : 0 })
      if (wipe) gsap.set(wipe, { attr: frames.start })
      if (drop) {
        gsap.set(drop, {
          attr: { dx: 0, dy: 0, floodOpacity: 0 }
        })
      }
    }

    const setEnd = () => {
      gsap.killTweensOf(targets)
      gsap.set(strokes, {
        strokeDasharray: dash,
        strokeDashoffset: 0,
        strokeOpacity: 1
      })
      gsap.set(fills, { opacity: fillEnabled ? 1 : 0 })
      if (wipe) {
        gsap.set(wipe, {
          attr: fillEnabled ? frames.end : frames.start
        })
      }
      if (drop) {
        gsap.set(drop, {
          attr: fillEnabled
            ? {
                dx: lift,
                dy: lift,
                floodOpacity: SHADOW_OPACITY
              }
            : { dx: 0, dy: 0, floodOpacity: 0 }
        })
      }
    }

    const notify = nextPhase => {
      if (!cancelled) callbackRef.current?.(nextPhase)
    }

    const buildEnter = () => {
      const looping = trigger === 'loop'
      const nextTimeline = gsap.timeline({
        paused: true,
        repeat: looping ? -1 : 0,
        repeatDelay: looping ? 0.9 : 0,
        yoyo: looping,
        defaults: { overwrite: 'auto' },
        onComplete: () => {
          if (
            !cancelled &&
            phaseRef.current === 'enter' &&
            trigger !== 'loop'
          ) {
            notify('enter')
          }
        }
      })

      nextTimeline.to(
        strokes,
        {
          strokeDashoffset: 0,
          duration: drawDuration,
          ease,
          stagger: staggerConfig
        },
        0
      )

      if (useWipe && wipe) {
        nextTimeline.to(
          wipe,
          {
            attr: frames.end,
            duration: fillDuration,
            ease: 'power2.inOut'
          },
          drawDuration + fillDelay
        )
      } else if (fillEnabled) {
        nextTimeline.to(
          fills,
          {
            opacity: 1,
            duration: fillDuration,
            ease: 'power2.out',
            stagger: staggerConfig
          },
          drawDuration + fillDelay
        )
      }

      if (drop && fillEnabled) {
        nextTimeline.to(
          drop,
          {
            attr: {
              dx: lift,
              dy: lift,
              floodOpacity: SHADOW_OPACITY
            },
            duration: fillDuration * 1.4,
            ease: 'power3.out'
          },
          drawDuration + fillDelay + fillDuration * 0.3
        )
      }

      return nextTimeline
    }

    const buildExit = () => {
      const duration = Math.max(0.12, Number(exitDuration) || 0.62)
      const fillTime = fillEnabled ? duration * 0.38 : 0
      const strokeTime = duration - fillTime
      const count = strokes.length
      const exitStagger =
        count > 1
          ? Math.min(0.02, (strokeTime * 0.25) / (count - 1))
          : 0
      const strokeMove = Math.max(
        0.05,
        strokeTime - exitStagger * Math.max(0, count - 1)
      )
      const nextTimeline = gsap.timeline({
        paused: true,
        defaults: { overwrite: 'auto' },
        onComplete: () => {
          if (!cancelled && phaseRef.current === 'exit') {
            notify('exit')
          }
        }
      })

      if (useWipe && wipe) {
        nextTimeline.to(
          wipe,
          {
            attr: frames.start,
            duration: Math.max(0.06, fillTime),
            ease: 'power2.inOut'
          },
          0
        )
      } else if (fillEnabled) {
        nextTimeline.to(
          fills,
          {
            opacity: 0,
            duration: Math.max(0.06, fillTime),
            ease: 'power2.out'
          },
          0
        )
      }

      nextTimeline.to(
        strokes,
        {
          strokeDashoffset: dash,
          duration: strokeMove,
          ease: 'power2.in',
          stagger: reverse
            ? { each: exitStagger }
            : { each: exitStagger, from: 'end' }
        },
        fillTime * 0.65
      )
      return nextTimeline
    }

    const prefersReducedMotion = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    ).matches

    if (prefersReducedMotion) {
      setEnd()
      if (phase === 'enter' || phase === 'exit') {
        queueMicrotask(() => {
          if (!cancelled && phaseRef.current === phase) {
            notify(phase)
          }
        })
      }
      return () => {
        cancelled = true
      }
    }

    const listeners = []
    const listen = handler => {
      root.addEventListener('pointerenter', handler)
      listeners.push(handler)
    }

    if (phase === 'exit') {
      timeline = buildExit()
      timeline.play(0)
    } else if (phase === 'hold') {
      setEnd()
      if (trigger === 'hover') {
        setStart()
        timeline = buildEnter()
        listen(() => timeline?.play(0))
      } else if (hoverRedraw) {
        timeline = buildEnter()
        timeline.progress(1)
        listen(() => {
          if (timeline?.progress() < 1 || redraw?.isActive()) return
          redraw?.kill()
          redraw = gsap
            .timeline()
            .to(strokes, {
              strokeOpacity: 0,
              duration: 0.2,
              ease: 'power1.out'
            })
            .set(strokes, {
              strokeDashoffset: dash,
              strokeOpacity: 1
            })
            .to(strokes, {
              strokeDashoffset: 0,
              duration: drawDuration * 0.8,
              ease,
              stagger: staggerConfig
            })
        })
      }
    } else if (trigger === 'hover') {
      setEnd()
      queueMicrotask(() => {
        if (!cancelled && phaseRef.current === 'enter') {
          notify('enter')
        }
      })
    } else {
      setStart()
      timeline = buildEnter()
      timeline.play(0)
    }

    return () => {
      cancelled = true
      listeners.forEach(handler =>
        root.removeEventListener('pointerenter', handler)
      )
      timeline?.kill()
      redraw?.kill()
      gsap.killTweensOf(targets)
    }
  }, [
    layout,
    phase,
    drawDuration,
    fillDelay,
    exitDuration,
    stagger,
    ease,
    trigger,
    fillMode,
    wipeFrom,
    reverse,
    dashArray,
    hoverRedraw,
    shadow,
    fillEnabled,
    lift,
    softness
  ])

  return (
    <span
      ref={rootRef}
      className={`relative block h-full w-full overflow-hidden ${
        trigger === 'hover' ? 'cursor-pointer' : ''
      } ${className}`.trim()}
      style={wrapperStyle}
      role='img'
      aria-label={String(text ?? '')}>
      <svg
        className='absolute inset-0 block h-full w-full'
        viewBox={
          layout
            ? `0 0 ${layout.width} ${layout.height}`
            : '0 0 600 200'
        }
        preserveAspectRatio='xMinYMin meet'
        aria-hidden='true'
        style={{ visibility: layout ? 'visible' : 'hidden' }}>
        <defs>
          {layout &&
            fillEnabled &&
            fillMode === 'wipe' &&
            wipeFrames && (
              <clipPath
                id={wipeId}
                clipPathUnits='userSpaceOnUse'>
                <rect
                  ref={wipeRectRef}
                  x={wipeFrames.start.x}
                  y={wipeFrames.start.y}
                  width={wipeFrames.start.width}
                  height={wipeFrames.start.height}
                />
              </clipPath>
            )}

          {layout && dashArray && (
            <>
              <filter
                id={erodeId}
                filterUnits='userSpaceOnUse'
                x={-layout.fontSize}
                y={-layout.fontSize}
                width={layout.width + layout.fontSize * 2}
                height={layout.height + layout.fontSize * 2}>
                <feMorphology
                  operator='erode'
                  radius={
                    (Number(strokeWidth) || 1) / 2 + 0.75
                  }
                />
              </filter>
              <mask
                id={revealId}
                maskUnits='userSpaceOnUse'
                x={0}
                y={0}
                width={layout.width}
                height={layout.height}>
                {layout.lines.map((line, lineIndex) => (
                  <text
                    key={`reveal-${lineIndex}`}
                    className='select-none'
                    x={layout.blockLeft}
                    y={
                      layout.baseline +
                      lineIndex * layout.lineStep
                    }
                    fill='none'
                    stroke='#fff'
                    strokeWidth={
                      (Number(strokeWidth) || 1) + 2
                    }
                    strokeLinejoin='round'
                    strokeLinecap='round'
                    style={textStyle}>
                    {Array.from(line).map((char, charIndex) => (
                      <tspan
                        data-reveal-char
                        key={`r-${lineIndex}-${charIndex}`}>
                        {char === ' ' ? '\u00A0' : char}
                      </tspan>
                    ))}
                  </text>
                ))}
                {layout.lines.map((line, lineIndex) => (
                  <text
                    key={`erode-${lineIndex}`}
                    className='select-none'
                    x={layout.blockLeft}
                    y={
                      layout.baseline +
                      lineIndex * layout.lineStep
                    }
                    fill='#000'
                    stroke='none'
                    filter={`url(#${erodeId})`}
                    style={textStyle}>
                    {Array.from(line).map((char, charIndex) => (
                      <tspan key={`e-${lineIndex}-${charIndex}`}>
                        {char === ' ' ? '\u00A0' : char}
                      </tspan>
                    ))}
                  </text>
                ))}
              </mask>
            </>
          )}

          {layout && castShadow && (
            <filter
              id={shadowId}
              filterUnits='userSpaceOnUse'
              x={-layout.fontSize}
              y={-layout.fontSize}
              width={layout.width + layout.fontSize * 2}
              height={layout.height + layout.fontSize * 2}
              colorInterpolationFilters='sRGB'>
              <feDropShadow
                ref={shadowRef}
                dx={0}
                dy={0}
                stdDeviation={softness}
                floodColor={shadowColor || strokeColor}
                floodOpacity={0}
              />
            </filter>
          )}
        </defs>

        {layout &&
          (dashArray ? (
            <g mask={`url(#${revealId})`}>
              {layout.lines.map((line, lineIndex) => (
                <text
                  key={`stroke-${lineIndex}`}
                  className='select-none'
                  x={layout.blockLeft}
                  y={
                    layout.baseline +
                    lineIndex * layout.lineStep
                  }
                  fill='none'
                  stroke={strokeColor}
                  strokeWidth={strokeWidth}
                  strokeLinejoin='round'
                  strokeLinecap='round'
                  strokeDasharray={dashArray}
                  style={textStyle}>
                  {Array.from(line).map((char, charIndex) => (
                    <tspan key={`s-${lineIndex}-${charIndex}`}>
                      {char === ' ' ? '\u00A0' : char}
                    </tspan>
                  ))}
                </text>
              ))}
            </g>
          ) : (
            layout.lines.map((line, lineIndex) => (
              <text
                key={`stroke-${lineIndex}`}
                className='select-none'
                x={layout.blockLeft}
                y={
                  layout.baseline +
                  lineIndex * layout.lineStep
                }
                fill='none'
                stroke={strokeColor}
                strokeWidth={strokeWidth}
                strokeLinejoin='round'
                strokeLinecap='round'
                style={textStyle}>
                {Array.from(line).map((char, charIndex) => (
                  <tspan
                    data-stroke-char
                    key={`s-${lineIndex}-${charIndex}`}>
                    {char === ' ' ? '\u00A0' : char}
                  </tspan>
                ))}
              </text>
            ))
          ))}

        <g
          filter={castShadow ? `url(#${shadowId})` : undefined}
          clipPath={
            fillEnabled && fillMode === 'wipe' && wipeFrames
              ? `url(#${wipeId})`
              : undefined
          }>
          {layout &&
            fillEnabled &&
            layout.lines.map((line, lineIndex) => (
              <text
                data-fill-line
                key={`fill-${lineIndex}`}
                className='select-none'
                x={layout.blockLeft}
                y={layout.baseline + lineIndex * layout.lineStep}
                fill={fillColor}
                stroke='none'
                style={textStyle}>
                {Array.from(line).map((char, charIndex) => (
                  <tspan key={`f-${lineIndex}-${charIndex}`}>
                    {char === ' ' ? '\u00A0' : char}
                  </tspan>
                ))}
              </text>
            ))}
        </g>
      </svg>
    </span>
  )
}

export default StrokeText
