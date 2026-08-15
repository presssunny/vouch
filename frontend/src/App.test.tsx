import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { AppProviders } from './app/providers'
import App from './App'

describe('App', () => {
  it('renders the real landing page at the root route', () => {
    render(
      <AppProviders>
        <App />
      </AppProviders>,
    )
    expect(
      screen.getByRole('heading', { name: /find the deal, skip the hunt/i }),
    ).toBeInTheDocument()
  })
})
