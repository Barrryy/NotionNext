import styles from './GradientText.module.css'

const DEFAULT_COLORS = ['#FF8A3D', '#C084FC']
const DEFAULT_COLOR_WEIGHTS = [2, 1]
const FLOW_CYCLES = 4
const FLOW_TRANSITION = 0.12

const normalizeColors = colors => {
  const normalized = Array.isArray(colors)
    ? colors.map(color => String(color || '').trim()).filter(Boolean)
    : []

  return normalized.length ? normalized : DEFAULT_COLORS
}

const normalizeWeights = (colors, colorWeights) => {
  const weights = colors.map((_, index) => {
    const value = Number(colorWeights?.[index])
    return Number.isFinite(value) && value > 0 ? value : 1
  })
  const total = weights.reduce((sum, weight) => sum + weight, 0)

  return weights.map(weight => weight / total)
}

const buildFlowGradient = (colors, colorWeights) => {
  const weights = normalizeWeights(colors, colorWeights)
  const transition = Math.min(FLOW_TRANSITION, ...weights)
  const cycleStops = [{ position: 0, color: colors[0] }]
  let boundary = 0

  for (let index = 0; index < colors.length - 1; index++) {
    boundary += weights[index]
    cycleStops.push(
      { position: boundary - transition, color: colors[index] },
      { position: boundary, color: colors[index + 1] }
    )
  }

  cycleStops.push(
    { position: 1 - transition, color: colors[colors.length - 1] },
    { position: 1, color: colors[0] }
  )

  const stops = []

  for (let cycleIndex = 0; cycleIndex < FLOW_CYCLES; cycleIndex++) {
    cycleStops.forEach((stop, stopIndex) => {
      if (cycleIndex > 0 && stopIndex === 0) return

      const progress = (cycleIndex + stop.position) / FLOW_CYCLES
      stops.push(`${stop.color} ${Number((progress * 100).toFixed(4))}%`)
    })
  }

  return `linear-gradient(90deg, ${stops.join(', ')})`
}

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

const GradientText = ({
  children,
  className = '',
  colors = DEFAULT_COLORS,
  colorWeights = DEFAULT_COLOR_WEIGHTS,
  animationSpeed = 8,
  variant = 'flow',
  glow = 0,
  scale = 1,
  style,
  ...props
}) => {
  const normalizedColors = normalizeColors(colors)
  const speed = Number(animationSpeed)
  const glowStrength = Number(glow)
  const scaleValue = Number(scale)
  const safeSpeed = Number.isFinite(speed) && speed > 0 ? speed : 8
  const safeGlow = Number.isFinite(glowStrength) ? clamp(glowStrength, 0, 1) : 0
  const safeScale =
    Number.isFinite(scaleValue) && scaleValue > 0 ? scaleValue : 1

  const gradientStyle = {
    ...style,
    '--gradient-text-image': buildFlowGradient(normalizedColors, colorWeights),
    '--gradient-text-speed': `${safeSpeed}s`,
    '--gradient-text-glow': safeGlow,
    '--gradient-text-scale': safeScale
  }

  return (
    <span
      className={`${styles['gradient-text']} ${className}`.trim()}
      data-variant={variant || 'flow'}
      style={gradientStyle}
      {...props}
    >
      {safeGlow > 0 && (
        <span className={styles.glow} aria-hidden='true'>
          {children}
        </span>
      )}
      <span className={styles.content}>{children}</span>
    </span>
  )
}

export default GradientText
