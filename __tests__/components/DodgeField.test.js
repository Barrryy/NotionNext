import { act, render, screen, waitFor } from '@testing-library/react'
import { useRef } from 'react'
import DodgeField from '@/components/DodgeField'

const rect = (left, top, width, height) => ({
  left,
  top,
  width,
  height,
  right: left + width,
  bottom: top + height,
  x: left,
  y: top,
  toJSON() {}
})

const Harness = ({ active }) => {
  const fieldRef = useRef(null)

  return (
    <div id='field' ref={fieldRef}>
      <DodgeField
        active={active}
        boundsRef={fieldRef}
        reach={120}
        radius={220}
        falloff={1.15}
        fleeDuration={100}
        returnDuration={80}
        returnBounce={0.12}>
        {({ fleeing }) => (
          <button type='button' data-testid='target'>
            {fleeing ? '再等一下' : '换一个'}
          </button>
        )}
      </DodgeField>
    </div>
  )
}

beforeEach(() => {
  window.matchMedia = jest.fn().mockImplementation(query => ({
    matches: query.includes('hover: hover'),
    media: query,
    addEventListener: jest.fn(),
    removeEventListener: jest.fn()
  }))
  global.ResizeObserver = class ResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  jest
    .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
    .mockImplementation(function () {
      if (this.id === 'field') return rect(0, 0, 600, 400)
      return rect(20, 20, 100, 32)
    })
})

it('dodges the pointer inside the field and returns home when inactive', async () => {
  const { rerender, unmount } = render(<Harness active />)
  const button = screen.getByTestId('target')
  const mover = button.parentElement

  act(() => {
    window.dispatchEvent(
      new MouseEvent('pointermove', { clientX: 70, clientY: 36 })
    )
  })

  await waitFor(() => expect(screen.getByTestId('target')).toHaveTextContent('再等一下'))
  await waitFor(() => {
    expect(mover.style.transform).not.toBe('translate(0px, 0px)')
  })

  rerender(<Harness active={false} />)
  await waitFor(() => expect(screen.getByTestId('target')).toHaveTextContent('换一个'))
  unmount()
})
