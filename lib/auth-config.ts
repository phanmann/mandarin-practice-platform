import type { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { 
          label: 'Email', 
          type: 'email',
          placeholder: 'steven@company.com'
        },
        password: { 
          label: 'Password', 
          type: 'password',
          placeholder: 'Any password (demo)'
        }
      },
      async authorize(credentials) {
        // Demo authentication - replace with real authentication logic
        if (credentials?.email) {
          // For demo, accept any email/password combination
          // In production, verify against database/auth service
          return {
            id: '1',
            email: credentials.email,
            name: credentials.email === 'steven@company.com' ? 'Steven Phan' : 'User',
          }
        }
        return null
      }
    })
  ],
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  pages: {
    signIn: '/login',
    signOut: '/auth/signout',
    error: '/auth/error',
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
      }
      return token
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id as string
      }
      return session
    },
  },
  secret: process.env.NEXTAUTH_SECRET || 'dev-secret-change-in-production',
}