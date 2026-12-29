'use client'

import { motion, MotionConfig } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'

const AXES = {
  top: ['y', -1],
  bottom: ['y', 1],
  left: ['x', -1],
  right: ['x', 1]
}

const EASE_OUT = [0.33, 1, 0.68, 1]
const EASE_IN_OUT = [0.65, 0, 0.35, 1]
const EASE_IN = [0.55, 0, 0.9, 0.45]
const CSS_EASE = 'cubic-bezier(0.22, 1, 0.36, 1)'
const MOVE_KEYS = ['x', 'y', 'scale', 'rotateX', 'rotateY', 'skewX']
const INSTANT = { duration: 0 }

const blurTo = px => `blur(${Math.max(0, px)}px)`

const buildEffect = (effect, direction, blur, distance) => {
  const [axis, sign] = AXES[direction] || AXES.top
  const b = Math.max(0, blur)
  const d = distance

  if (effect === 'zoom') {
    return {
      from: {
        filter: blurTo(b * 1.2),
        opacity: 0,
        scale: 1.4,
        [axis]: sign * d * 0.35
      },
      steps: [
        {
          filter: blurTo(b * 0.2),
          opacity: 0.9,
          scale: 0.97,
          [axis]: -sign * d * 0.03
        },
        { filter: blurTo(0), opacity: 1, scale: 1, [axis]: 0 }
      ],
      exit: {
        filter: blurTo(b),
        opacity: 0,
        scale: 0.82,
        [axis]: -sign * d * 0.2
      },
      times: [0, 0.6, 1],
      fade: EASE_OUT,
      bounce: 0.25,
      settle: 0.5,
      exitEase: EASE_IN
    }
  }

  if (effect === 'tilt') {
    const rotate = axis === 'y' ? 'rotateX' : 'rotateY'
    const lean = axis === 'y' ? -sign : sign
    return {
      from: {
        filter: blurTo(b),
        opacity: 0,
        [rotate]: lean * 55,
        [axis]: sign * d * 0.5,
        transformPerspective: 600
      },
      steps: [
        {
          filter: blurTo(b * 0.15),
          opacity: 0.95,
          [rotate]: -lean * 8,
          [axis]: -sign * d * 0.04,
          transformPerspective: 600
        },
        {
          filter: blurTo(0),
          opacity: 1,
          [rotate]: 0,
          [axis]: 0,
          transformPerspective: 600
        }
      ],
      exit: {
        filter: blurTo(b),
        opacity: 0,
        [rotate]: -lean * 40,
        [axis]: -sign * d * 0.3,
        transformPerspective: 600
      },
      times: [0, 0.6, 1],
      fade: EASE_OUT,
      bounce: 0.3,
      settle: 0.8,
      origin: {
        originX: axis === 'x' ? (sign < 0 ? 0 : 1) : 0.5,
        originY: axis === 'y' ? (sign < 0 ? 0 : 1) : 0.5
      },
      exitEase: EASE_IN
    }
  }

  if (effect === 'focus') {
    const soft = {
      filter: blurTo(b * 1.4),
      opacity: 0.32,
      scale: 1.12
    }
    return {
      from: soft,
      steps: [
        {
          filter: blurTo(b * 0.1),
          opacity: 0.95,
          scale: 0.995
        },
        { filter: blurTo(0), opacity: 1, scale: 1 }
      ],
      exit: soft,
      times: [0, 0.72, 1],
      fade: EASE_IN_OUT,
      bounce: null,
      settle: 1,
      exitEase: EASE_IN_OUT
    }
  }

  if (effect === 'drift') {
    const h = direction === 'right' ? 1 : -1
    const v = axis === 'y' ? sign : 0
    return {
      from: {
        filter: blurTo(b),
        opacity: 0,
        x: h * d * 1.6,
        y: v * d * 0.3,
        skewX: h * 28
      },
      steps: [
        {
          filter: blurTo(b * 0.15),
          opacity: 0.95,
          x: -h * d * 0.06,
          y: 0,
          skewX: -h * 7
        },
        {
          filter: blurTo(0),
          opacity: 1,
          x: 0,
          y: 0,
          skewX: 0
        }
      ],
      exit: {
        filter: blurTo(b),
        opacity: 0,
        x: -h * d * 1.2,
        y: -v * d * 0.2,
        skewX: h * 20
      },
      times: [0, 0.62, 1],
      fade: EASE_OUT,
      bounce: 0.3,
      settle: 0.55,
      exitEase: EASE_IN
    }
  }

  return {
    from: {
      filter: blurTo(b),
      opacity: 0,
      [axis]: sign * d
    },
    steps: [
      {
        filter: blurTo(b / 2),
        opacity: 0.5,
        [axis]: (-sign * d) / 10
      },
      { filter: blurTo(0), opacity: 1, [axis]: 0 }
    ],
    exit: {
      filter: blurTo(b),
      opacity: 0,
      [axis]: -sign * d * 0.6
    },
    times: [0, 0.5, 1],
    fade: 'linear',
    bounce: 0.35,
    settle: 0.5,
    exitEase: EASE_IN
  }
}

const buildKeyframes = (from, steps) => {
  const keys = new Set([
    ...Object.keys(from),
    ...steps.flatMap(step => Object.keys(step))
  ])
  const keyframes = {}
  keys.forEach(key => {
    keyframes[key] = [from[key], ...steps.map(step => step[key])]
  })
  return keyframes
}

const buildRanks = (count, staggerFrom, seedText) => {
  const ranks = Array.from({ length: count }, (_, index) => index)
  if (staggerFrom === 'end') {
    return ranks.map(index => count - 1 - index)
  }
  if (staggerFrom === 'center') {
    const middle = (count - 1) / 2
    const offset = count % 2 === 0 ? 0.5 : 0
    return ranks.map(index => Math.abs(index - middle) - offset)
  }
  if (staggerFrom === 'random') {
    let seed = 2166136261
    for (let index = 0; index < seedText.length; index++) {
      seed =
        Math.imul(seed ^ seedText.charCodeAt(index), 16777619) >>>
        0
    }
    const next = () => {
      seed =
        (Math.imul(seed, 1664525) + 1013904223) >>> 0
      return seed / 4294967296
    }
    const order = ranks.slice()
    for (let index = order.length - 1; index > 0; index--) {
      const swap = Math.floor(next() * (index + 1))
      ;[order[index], order[swap]] = [
        order[swap],
        order[index]
      ]
    }
    order.forEach((piece, rank) => {
      ranks[piece] = rank
    })
  }
  return ranks
}

const BlurText = ({
  text = '',
  phase = 'enter',
  delay = 200,
  className = '',
  animateBy = 'words',
  direction = 'top',
  animationFrom,
  animationTo,
  easing,
  stepDuration = 0.35,
  blur = 10,
  distance = 50,
  effect = 'blur',
  staggerFrom = 'start',
  color,
  fromColor,
  focusOnHover = false,
  fontSize = 'clamp(1.5rem, 2.5vw, 1.875rem)',
  fontWeight = 700,
  lineHeight = 1.3,
  onPhaseComplete = null
}) => {
  const ref = useRef(null)
  const callbackRef = useRef(onPhaseComplete)
  const [focusWord, setFocusWord] = useState(-1)

  callbackRef.current = onPhaseComplete

  const fx = useMemo(
    () => buildEffect(effect, direction, blur, distance),
    [effect, direction, blur, distance]
  )

  const custom = Boolean(animationFrom || animationTo || easing)
  const fromSnapshot = animationFrom ?? fx.from
  const toSnapshots = animationTo ?? fx.steps
  const exitSnapshot = animationFrom ?? fx.exit
  const restSnapshot = toSnapshots[toSnapshots.length - 1]
  const animateKeyframes = useMemo(
    () =>
      buildKeyframes(
        fromSnapshot,
        custom ? toSnapshots : [restSnapshot]
      ),
    [fromSnapshot, toSnapshots, restSnapshot, custom]
  )

  const stepCount = toSnapshots.length + 1
  const totalDuration = stepDuration * (stepCount - 1)
  const times = animationTo
    ? Array.from(
        { length: stepCount },
        (_, index) =>
          stepCount === 1 ? 0 : index / (stepCount - 1)
      )
    : fx.times
  const stagger = Math.max(0, delay) / 1000
  const exitDuration = stepDuration * 1.3
  const exitStagger = stagger * 0.4

  const words = useMemo(() => text.split(' '), [text])
  const pieces = useMemo(() => {
    const list = []
    words.forEach((word, wordIndex) => {
      const isLast = wordIndex === words.length - 1
      if (animateBy === 'words') {
        list.push({
          word: wordIndex,
          content: isLast ? word : `${word}\u00A0`,
          key: `word-${wordIndex}`
        })
        return
      }
      Array.from(word).forEach((char, charIndex) =>
        list.push({
          word: wordIndex,
          content: char,
          key: `char-${wordIndex}-${charIndex}`
        })
      )
      if (!isLast) {
        list.push({
          word: wordIndex,
          content: '\u00A0',
          key: `space-${wordIndex}`
        })
      }
    })
    return list
  }, [words, animateBy])

  const groups = useMemo(() => {
    if (
      animateBy === 'chars' &&
      /[\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF]/.test(text)
    ) {
      return pieces.map((_, index) => [index])
    }
    const list = words.map(() => [])
    pieces.forEach((piece, index) => list[piece.word].push(index))
    return list
  }, [text, words, pieces, animateBy])

  const ranks = useMemo(
    () => buildRanks(pieces.length, staggerFrom, text),
    [pieces.length, staggerFrom, text]
  )
  const maxRank = ranks.reduce(
    (max, rank) => Math.max(max, rank),
    0
  )
  const inTotal =
    (totalDuration * (custom ? 1 : Math.max(1, fx.settle * 2.2)) +
      maxRank * stagger) *
    1000
  const outTotal = (exitDuration + maxRank * exitStagger) * 1000

  useEffect(() => {
    if (phase !== 'enter' && phase !== 'exit') return undefined
    const reduced = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    ).matches
    const timer = window.setTimeout(
      () => callbackRef.current?.(phase),
      reduced ? 0 : phase === 'enter' ? inTotal : outTotal
    )
    return () => window.clearTimeout(timer)
  }, [phase, text, inTotal, outTotal])

  useEffect(() => {
    if (phase !== 'hold') setFocusWord(-1)
  }, [phase])

  const inTransition = rank => {
    const delayed = rank * stagger
    if (custom) {
      return {
        duration: totalDuration,
        times,
        delay: delayed,
        ease: easing ?? 'linear'
      }
    }
    const transition = {
      duration: totalDuration,
      delay: delayed,
      ease: fx.fade
    }
    if (fx.bounce === null) return transition
    const move = {
      type: 'spring',
      visualDuration: totalDuration * fx.settle,
      bounce: fx.bounce,
      delay: delayed
    }
    MOVE_KEYS.forEach(key => {
      if (key in fromSnapshot) transition[key] = move
    })
    return transition
  }

  const target =
    phase === 'enter'
      ? animateKeyframes
      : phase === 'exit'
        ? exitSnapshot
        : restSnapshot
  const tinted =
    Boolean(fromColor) && (phase === 'enter' || phase === 'exit')
  const dim = Math.min(6, Math.max(2, blur * 0.3))
  const pieceStyle =
    fx.origin && !custom ? fx.origin : undefined

  const renderPiece = index => {
    const piece = pieces[index]
    const rank = ranks[index]
    const transition =
      phase === 'enter'
        ? inTransition(rank)
        : phase === 'exit'
          ? {
              duration: exitDuration,
              ease: fx.exitEase,
              delay: rank * exitStagger
            }
          : INSTANT
    const style = fromColor
      ? {
          ...pieceStyle,
          color: tinted ? fromColor : undefined,
          transition:
            phase === 'enter'
              ? `color ${totalDuration * 0.9}s ${CSS_EASE} ${
                  rank * stagger
                }s`
              : phase === 'exit'
                ? `color ${exitDuration}s ${CSS_EASE} ${
                    rank * exitStagger
                  }s`
                : 'none'
        }
      : pieceStyle

    return (
      <motion.span
        aria-hidden='true'
        key={piece.key}
        className='inline-block will-change-[transform,filter,opacity]'
        style={style}
        initial={phase === 'enter' ? fromSnapshot : false}
        animate={target}
        transition={transition}>
        {piece.content}
      </motion.span>
    )
  }

  const wordStyle = wordIndex => {
    if (!focusOnHover || phase !== 'hold') return undefined
    const dimmed =
      focusWord !== -1 && focusWord !== wordIndex
    return {
      filter: dimmed ? `blur(${dim}px)` : 'blur(0px)',
      opacity: dimmed ? 0.3 : 1,
      transition: `filter 0.45s ${CSS_EASE}, opacity 0.45s ${CSS_EASE}`
    }
  }

  return (
    <div className='flex h-full w-full items-center'>
      <MotionConfig reducedMotion='user'>
        <p
          key={text}
          ref={ref}
          className={`blur-text m-0 flex w-full flex-wrap ${className}`.trim()}
          style={{
            color,
            fontSize,
            fontWeight,
            lineHeight
          }}>
          <span className='sr-only select-none'>{text}</span>
          {groups.map((indices, wordIndex) => (
            <span
              key={`word-${wordIndex}`}
              className='inline-flex'
              style={wordStyle(wordIndex)}
              onPointerEnter={
                focusOnHover
                  ? () => {
                      if (phase === 'hold') {
                        setFocusWord(wordIndex)
                      }
                    }
                  : undefined
              }
              onPointerLeave={
                focusOnHover
                  ? () =>
                      setFocusWord(current =>
                        current === wordIndex ? -1 : current
                      )
                  : undefined
              }>
              {indices.map(renderPiece)}
            </span>
          ))}
        </p>
      </MotionConfig>
    </div>
  )
}

export default BlurText
