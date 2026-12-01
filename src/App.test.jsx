import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import App from './App.jsx'

describe('Bebinator', () => {
  it('renders the avatar maker', () => {
    render(<App />)

    expect(screen.getByRole('heading', { name: 'Bebinator' })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Avatar preview' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'DOWNLOAD PNG' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'CLEAR' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'RANDOM' })).toBeInTheDocument()
  })

  it('selects a layer option when clicked', async () => {
    const user = userEvent.setup()
    render(<App />)

    const option = screen.getByRole('button', { name: 'base option base2.png' })
    await user.click(option)

    expect(option).toHaveAttribute('aria-pressed', 'true')
  })

  it('clears selections back to the base layer', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'CLEAR' }))

    expect(screen.getByRole('button', { name: 'base option base1.png' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'hat option hat1.png' })).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByRole('status')).toHaveTextContent('Cleared')
  })

  it('offers color controls only for recolorable layers', () => {
    render(<App />)

    expect(screen.getByRole('button', { name: 'Set fringe color to #00bcd4' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Set base color to #00bcd4' })).not.toBeInTheDocument()
  })

  it('selects and resets a layer color', async () => {
    const user = userEvent.setup()
    render(<App />)

    const swatch = screen.getByRole('button', { name: 'Set fringe color to #3f51b5' })
    const reset = screen.getByRole('button', { name: 'Reset fringe color' })

    expect(reset).toBeDisabled()
    await user.click(swatch)
    expect(swatch).toHaveAttribute('aria-pressed', 'true')
    expect(reset).toBeEnabled()

    await user.click(reset)
    expect(swatch).toHaveAttribute('aria-pressed', 'false')
    expect(reset).toBeDisabled()
  })

  it('generates random colors when randomizing the avatar', async () => {
    const user = userEvent.setup()
    render(<App />)

    const reset = screen.getByRole('button', { name: 'Reset hat color' })
    expect(reset).toBeDisabled()

    await user.click(screen.getByRole('button', { name: 'RANDOM' }))

    expect(reset).toBeEnabled()
    expect(screen.getByRole('button', { name: 'Reset fringe color' })).toBeEnabled()
    expect(screen.queryByRole('button', { name: 'Reset base color' })).not.toBeInTheDocument()
  })

  it('restores original colors when cleared', async () => {
    const user = userEvent.setup()
    render(<App />)

    const swatch = screen.getByRole('button', { name: 'Set hat color to #00bcd4' })
    await user.click(swatch)
    expect(swatch).toHaveAttribute('aria-pressed', 'true')

    await user.click(screen.getByRole('button', { name: 'CLEAR' }))
    expect(swatch).toHaveAttribute('aria-pressed', 'false')
  })
})
