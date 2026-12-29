import { useEffect, useRef } from 'react'

const CALM_MOOD = { confused: 0, frustrated: 0 }
const getConfig = theme => ({
  size: 'sm',
  theme,
  colorVariant: 'mono',
  strength: 0.7,
  duration: 6,
  done: false,
  success: null
})

/**
 * Border Beam 1.6.0 dither look, tuned for the NoticeBar:
 * Rotate + small + dither + mono (orange theme accent).
 */
const NoticeBarBeam = ({ children, theme = 'dark' }) => {
  const hostRef = useRef(null)
  const controllerRef = useRef(null)
  const configRef = useRef(getConfig(theme))
  configRef.current = getConfig(theme)

  useEffect(() => {
    let cancelled = false

    import('@/lib/vendor/border-beam-dither')
      .then(({ createDither }) => {
        if (cancelled || !hostRef.current) {
          return
        }
        controllerRef.current = createDither(
          hostRef.current,
          configRef.current,
          CALM_MOOD
        )
      })
      .catch(error => {
        if (process.env.NODE_ENV !== 'production') {
          console.error('Failed to load NoticeBar Border Beam:', error)
        }
      })

    return () => {
      cancelled = true
      controllerRef.current?.destroy()
      controllerRef.current = null
    }
  }, [])

  useEffect(() => {
    controllerRef.current?.update(configRef.current)
  }, [theme])

  return (
    <div
      ref={hostRef}
      data-look='dither'
      className='relative isolate h-full w-full min-w-0 overflow-hidden rounded-xl'
    >
      {children}
    </div>
  )
}

export default NoticeBarBeam
