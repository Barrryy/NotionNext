import { render, screen } from '@testing-library/react'
import GradientText from '@/components/GradientText'

describe('GradientText', () => {
  it('applies flow animation settings and renders a decorative glow layer', () => {
    const { container, rerender } = render(
      <GradientText
        data-testid='gradient-text'
        colors={['#FF8A3D', '#C084FC']}
        colorWeights={[2, 1]}
        animationSpeed={16}
        variant='flow'
        glow={0.6}
        scale={1.15}
      >
        BarryZed的个人博客
      </GradientText>
    )

    const root = screen.getByTestId('gradient-text')
    const gradient = root.style.getPropertyValue('--gradient-text-image')

    expect(root).toHaveAttribute('data-variant', 'flow')
    expect(root.style.getPropertyValue('--gradient-text-speed')).toBe('16s')
    expect(root.style.getPropertyValue('--gradient-text-glow')).toBe('0.6')
    expect(root.style.getPropertyValue('--gradient-text-scale')).toBe('1.15')
    expect(gradient).toContain('#FF8A3D 13.6667%')
    expect(gradient).toContain('#C084FC 16.6667%')
    expect(gradient).toContain('#C084FC 22%')
    expect(gradient).toContain('#FF8A3D 25%')
    expect(gradient).not.toContain('#FFFFFF')
    expect(container.querySelector('[aria-hidden="true"]')).toHaveTextContent(
      'BarryZed的个人博客'
    )

    rerender(
      <GradientText data-testid='gradient-text' glow={0}>
        BarryZed的个人博客
      </GradientText>
    )

    expect(
      container.querySelector('[aria-hidden="true"]')
    ).not.toBeInTheDocument()
  })
})
