import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import App from './App'

describe('App', () => {
  it('renders the design system preview', () => {
    render(<App />)
    expect(
      screen.getByRole('heading', { name: /design system preview/i }),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Primary' })).toBeInTheDocument()
  })
})
