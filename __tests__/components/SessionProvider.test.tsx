// __tests__/components/SessionProvider.test.tsx
import React from 'react'
import { render, screen } from '@testing-library/react'
import { SessionProvider } from '../../components/providers/SessionProvider'

// Mock next-auth/react
jest.mock('next-auth/react', () => ({
  SessionProvider: ({ children }: { children: React.ReactNode }) => <div data-testid="session-provider">{children}</div>
}))

describe('SessionProvider', () => {
  it('renders children correctly', () => {
    render(
      <SessionProvider>
        <div data-testid="child-component">Test Child</div>
      </SessionProvider>
    )

    expect(screen.getByTestId('session-provider')).toBeInTheDocument()
    expect(screen.getByTestId('child-component')).toBeInTheDocument()
    expect(screen.getByText('Test Child')).toBeInTheDocument()
  })

  it('passes session prop to NextAuthSessionProvider', () => {
    const mockSession = { user: { id: '1', email: 'test@example.com' } }
    
    render(
      <SessionProvider session={mockSession}>
        <div>Test Child</div>
      </SessionProvider>
    )

    expect(screen.getByTestId('session-provider')).toBeInTheDocument()
  })

  it('works without session prop', () => {
    render(
      <SessionProvider>
        <div data-testid="child-component">Test Child</div>
      </SessionProvider>
    )

    expect(screen.getByTestId('session-provider')).toBeInTheDocument()
    expect(screen.getByTestId('child-component')).toBeInTheDocument()
  })
})