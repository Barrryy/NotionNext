import { render, screen } from '@testing-library/react'
import PoweredBy from '@/components/PoweredBy'

jest.mock('@/lib/config', () => ({
  siteConfig: key => (key === 'VERSION' ? '4.11.0' : null)
}))

describe('PoweredBy', () => {
  const previousCommit = process.env.NEXT_PUBLIC_BUILD_COMMIT

  afterEach(() => {
    if (previousCommit === undefined) {
      delete process.env.NEXT_PUBLIC_BUILD_COMMIT
    } else {
      process.env.NEXT_PUBLIC_BUILD_COMMIT = previousCommit
    }
  })

  it('renders the deployed commit after the version', () => {
    process.env.NEXT_PUBLIC_BUILD_COMMIT = '39bf7da'

    const { container } = render(<PoweredBy />)

    expect(container.textContent).toContain('NotionNext 4.11.0.')
    expect(screen.getByText('-39bf7da')).toHaveAttribute(
      'title',
      '部署提交：39bf7da'
    )
  })

  it('omits the commit suffix when no build commit is available', () => {
    delete process.env.NEXT_PUBLIC_BUILD_COMMIT

    render(<PoweredBy />)

    expect(screen.queryByText(/^-[0-9a-f]+$/i)).not.toBeInTheDocument()
  })
})
