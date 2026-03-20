import { getServerSession } from 'next-auth/next'
import { redirect } from 'next/navigation'
import { requireAuth, getCurrentUser, getSession } from '@/lib/auth'

// Mock the dependencies
jest.mock('next-auth/next')
jest.mock('next/navigation')

const mockGetServerSession = getServerSession as jest.MockedFunction<typeof getServerSession>
const mockRedirect = redirect as jest.MockedFunction<typeof redirect>

describe('Auth utilities', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('getSession', () => {
    it('calls getServerSession with authOptions', async () => {
      const mockSession = { user: { id: '1', email: 'test@example.com' } }
      mockGetServerSession.mockResolvedValue(mockSession)

      const result = await getSession()

      expect(mockGetServerSession).toHaveBeenCalledTimes(1)
      expect(result).toBe(mockSession)
    })
  })

  describe('requireAuth', () => {
    it('returns session when user is authenticated', async () => {
      const mockSession = { user: { id: '1', email: 'test@example.com' } }
      mockGetServerSession.mockResolvedValue(mockSession)

      const result = await requireAuth()

      expect(result).toBe(mockSession)
      expect(mockRedirect).not.toHaveBeenCalled()
    })

    it('redirects to login when user is not authenticated', async () => {
      mockGetServerSession.mockResolvedValue(null)

      await requireAuth()

      expect(mockRedirect).toHaveBeenCalledWith('/login')
    })
  })

  describe('getCurrentUser', () => {
    it('returns user from session when authenticated', async () => {
      const mockUser = { id: '1', email: 'test@example.com' }
      const mockSession = { user: mockUser }
      mockGetServerSession.mockResolvedValue(mockSession)

      const result = await getCurrentUser()

      expect(result).toBe(mockUser)
    })

    it('returns undefined when not authenticated', async () => {
      mockGetServerSession.mockResolvedValue(null)

      const result = await getCurrentUser()

      expect(result).toBeUndefined()
    })

    it('returns undefined when session has no user', async () => {
      mockGetServerSession.mockResolvedValue({})

      const result = await getCurrentUser()

      expect(result).toBeUndefined()
    })
  })
})