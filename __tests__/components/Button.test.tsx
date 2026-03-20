import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'

// Create a basic Button component for testing
const Button = ({ 
  children, 
  onClick, 
  disabled = false, 
  className = '',
  ...props 
}: {
  children: React.ReactNode
  onClick?: () => void
  disabled?: boolean
  className?: string
  [key: string]: any
}) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className={`px-4 py-2 rounded ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-100'} ${className}`}
    {...props}
  >
    {children}
  </button>
)

describe('Button Component', () => {
  it('renders children correctly', () => {
    render(<Button>Click me</Button>)
    expect(screen.getByText('Click me')).toBeInTheDocument()
  })

  it('calls onClick when clicked', async () => {
    const user = userEvent.setup()
    const handleClick = jest.fn()
    
    render(<Button onClick={handleClick}>Click me</Button>)
    
    await user.click(screen.getByText('Click me'))
    expect(handleClick).toHaveBeenCalledTimes(1)
  })

  it('does not call onClick when disabled', async () => {
    const user = userEvent.setup()
    const handleClick = jest.fn()
    
    render(<Button onClick={handleClick} disabled>Click me</Button>)
    
    await user.click(screen.getByText('Click me'))
    expect(handleClick).not.toHaveBeenCalled()
  })

  it('applies disabled styling when disabled', () => {
    render(<Button disabled>Click me</Button>)
    const button = screen.getByText('Click me')
    expect(button).toBeDisabled()
    expect(button).toHaveClass('opacity-50', 'cursor-not-allowed')
  })

  it('applies custom className', () => {
    render(<Button className="bg-blue-500">Click me</Button>)
    expect(screen.getByText('Click me')).toHaveClass('bg-blue-500')
  })
})