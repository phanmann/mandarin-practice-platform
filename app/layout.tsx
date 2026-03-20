import './globals.css'
import { Inter } from 'next/font/google'
import { Providers } from './providers'
import { SessionProvider } from '@/components/providers/SessionProvider'
import { getSession } from '@/lib/auth'

const inter = Inter({ subsets: ['latin'] })

export const metadata = {
  title: 'Mandarin Practice - The Professional\'s Path to Mandarin Mastery',
  description: 'AI-powered Mandarin learning for business professionals. Master tones, business vocabulary, and cultural intelligence.',
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getSession()

  return (
    <html lang="en">
      <body className={inter.className}>
        <SessionProvider session={session}>
          <Providers>
            {children}
          </Providers>
        </SessionProvider>
      </body>
    </html>
  )
}