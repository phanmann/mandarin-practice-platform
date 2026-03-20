import './globals.css'
import { Inter } from 'next/font/google'
import { Providers } from './providers'
import { SessionProvider } from '@/components/providers/SessionProvider'
import { getSession } from '@/lib/auth'
import { Metadata, Viewport } from 'next'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'MandarinPro - The Professional\'s Path to Mandarin Mastery',
  description: 'AI-powered Mandarin learning for business professionals. Master tones, business vocabulary, and cultural intelligence with advanced pronunciation feedback, gamification, and mobile-optimized practice sessions.',
  keywords: 'Mandarin, Chinese, learning, business, AI, pronunciation, professional, corporate training',
  authors: [{ name: 'MandarinPro Team' }],
  creator: 'MandarinPro',
  publisher: 'MandarinPro',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL('https://mandarinpro.app'),
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'MandarinPro - Professional Mandarin Learning',
    description: 'Master business Mandarin with AI-powered pronunciation coaching, cultural intelligence, and gamified learning experiences.',
    url: 'https://mandarinpro.app',
    siteName: 'MandarinPro',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'MandarinPro - Professional Mandarin Learning Platform',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'MandarinPro - Professional Mandarin Learning',
    description: 'Master business Mandarin with AI-powered tools',
    images: ['/twitter-image.png'],
    creator: '@mandarinpro',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  manifest: '/manifest.json',
  icons: {
    icon: [
      { url: '/icon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/icon-16x16.png', sizes: '16x16', type: 'image/png' },
    ],
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
    other: [
      { rel: 'mask-icon', url: '/safari-pinned-tab.svg', color: '#ec7519' },
    ],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'MandarinPro',
  },
  other: {
    'mobile-web-app-capable': 'yes',
    'apple-mobile-web-app-capable': 'yes',
    'apple-mobile-web-app-status-bar-style': 'default',
    'apple-mobile-web-app-title': 'MandarinPro',
    'application-name': 'MandarinPro',
    'msapplication-TileColor': '#ec7519',
    'msapplication-config': '/browserconfig.xml',
    'theme-color': '#ec7519',
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ec7519' },
    { media: '(prefers-color-scheme: dark)', color: '#ec7519' },
  ],
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  viewportFit: 'cover',
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getSession()

  return (
    <html lang="en" className="scroll-smooth">
      <head>
        {/* PWA Meta Tags */}
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#ec7519" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="MandarinPro" />
        
        {/* Favicon and Icons */}
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" href="/icon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="mask-icon" href="/safari-pinned-tab.svg" color="#ec7519" />
        
        {/* Preconnect to external services for performance */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://api.elevenlabs.io" />
        
        {/* DNS Prefetch for faster resource loading */}
        <link rel="dns-prefetch" href="//fonts.googleapis.com" />
        <link rel="dns-prefetch" href="//fonts.gstatic.com" />
        
        {/* Security Headers */}
        <meta httpEquiv="X-Content-Type-Options" content="nosniff" />
        <meta httpEquiv="X-Frame-Options" content="DENY" />
        <meta httpEquiv="X-XSS-Protection" content="1; mode=block" />
        <meta name="referrer" content="strict-origin-when-cross-origin" />
        
        {/* Performance Hints */}
        <link rel="preload" href="/fonts/inter-var.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        
        {/* Service Worker Registration */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', function() {
                  navigator.serviceWorker.register('/sw.js')
                    .then(function(registration) {
                      console.log('SW registered: ', registration);
                      
                      // Check for updates
                      registration.addEventListener('updatefound', function() {
                        const newWorker = registration.installing;
                        if (newWorker) {
                          newWorker.addEventListener('statechange', function() {
                            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                              // New version available
                              if (confirm('A new version is available. Would you like to update?')) {
                                window.location.reload();
                              }
                            }
                          });
                        }
                      });
                    })
                    .catch(function(registrationError) {
                      console.log('SW registration failed: ', registrationError);
                    });
                });
              }
              
              // Prevent zooming on iOS
              document.addEventListener('gesturestart', function (e) {
                e.preventDefault();
              });
              
              // Handle orientation change
              window.addEventListener('orientationchange', function() {
                setTimeout(function() {
                  window.scrollTo(0, 1);
                }, 500);
              });
              
              // Add iOS PWA detection
              window.addEventListener('DOMContentLoaded', function() {
                const isPWA = window.matchMedia('(display-mode: standalone)').matches || 
                             window.navigator.standalone === true;
                if (isPWA) {
                  document.documentElement.classList.add('pwa-mode');
                }
              });
            `,
          }}
        />
        
        {/* Critical CSS for initial paint */}
        <style
          dangerouslySetInnerHTML={{
            __html: `
              /* Critical CSS for faster initial paint */
              .skeleton { background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%); }
              .loading-shimmer { animation: shimmer 1.5s infinite; }
              @keyframes shimmer { 0% { background-position: -200px 0; } 100% { background-position: 200px 0; } }
              
              /* PWA specific styles */
              .pwa-mode { padding-top: env(safe-area-inset-top); }
              .pwa-mode body { padding-bottom: env(safe-area-inset-bottom); }
              
              /* Accessibility improvements */
              .sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0; }
              .focus\\:not-sr-only:focus { position: static; width: auto; height: auto; padding: inherit; margin: inherit; overflow: visible; clip: auto; white-space: normal; }
              
              /* High contrast mode support */
              @media (prefers-contrast: high) {
                * { border-color: ButtonText !important; }
                .bg-primary-600 { background-color: Highlight !important; color: HighlightText !important; }
                .text-primary-600 { color: Highlight !important; }
              }
              
              /* Reduced motion support */
              @media (prefers-reduced-motion: reduce) {
                *, *::before, *::after {
                  animation-duration: 0.01ms !important;
                  animation-iteration-count: 1 !important;
                  transition-duration: 0.01ms !important;
                  scroll-behavior: auto !important;
                }
              }
              
              /* Dark mode support preparation */
              @media (prefers-color-scheme: dark) {
                :root {
                  --bg-primary: #1f2937;
                  --text-primary: #f9fafb;
                  --border-primary: #374151;
                }
              }
              
              /* Touch improvements */
              button, [role="button"] {
                touch-action: manipulation;
                -webkit-tap-highlight-color: transparent;
              }
              
              /* iOS Safari fixes */
              input, textarea, select {
                -webkit-appearance: none;
                border-radius: 0;
              }
              
              /* Prevent zoom on inputs (iOS) */
              input[type="text"], input[type="email"], input[type="password"], 
              textarea, select { font-size: 16px !important; }
            `,
          }}
        />
      </head>
      <body className={inter.className}>
        {/* Skip to main content for screen readers */}
        <a 
          href="#main-content" 
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:bg-primary-600 focus:text-white focus:px-4 focus:py-2 focus:rounded-lg"
        >
          Skip to main content
        </a>
        
        {/* Screen reader announcements */}
        <div 
          id="sr-announcements" 
          role="status" 
          aria-live="polite" 
          aria-atomic="true" 
          className="sr-only"
        />
        
        {/* High priority announcements */}
        <div 
          id="sr-alerts" 
          role="alert" 
          aria-live="assertive" 
          aria-atomic="true" 
          className="sr-only"
        />
        
        <SessionProvider session={session}>
          <Providers>
            <div className="min-h-screen bg-gray-50">
              {children}
            </div>
          </Providers>
        </SessionProvider>

        {/* Loading indicator for PWA updates */}
        <div 
          id="update-indicator" 
          className="fixed top-0 left-0 right-0 bg-blue-600 text-white text-center py-2 text-sm transform -translate-y-full transition-transform duration-300 z-50"
          style={{ display: 'none' }}
        >
          App update available. <button className="underline ml-2">Reload to update</button>
        </div>

        {/* Offline indicator */}
        <div 
          id="offline-indicator" 
          className="fixed bottom-4 left-4 right-4 bg-orange-100 border border-orange-300 text-orange-800 text-center py-2 px-4 rounded-lg text-sm transform translate-y-full transition-transform duration-300 z-40"
          style={{ display: 'none' }}
        >
          You are offline. Some features may be limited.
        </div>

        {/* Network status management */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              // Network status management
              function updateOnlineStatus() {
                const offlineIndicator = document.getElementById('offline-indicator');
                if (navigator.onLine) {
                  offlineIndicator.style.transform = 'translateY(100%)';
                  setTimeout(() => offlineIndicator.style.display = 'none', 300);
                } else {
                  offlineIndicator.style.display = 'block';
                  setTimeout(() => offlineIndicator.style.transform = 'translateY(0)', 100);
                }
              }
              
              window.addEventListener('online', updateOnlineStatus);
              window.addEventListener('offline', updateOnlineStatus);
              
              // Initial status check
              if (document.readyState === 'loading') {
                document.addEventListener('DOMContentLoaded', updateOnlineStatus);
              } else {
                updateOnlineStatus();
              }
              
              // Performance monitoring
              window.addEventListener('load', function() {
                if ('performance' in window && 'timing' in performance) {
                  const timing = performance.timing;
                  const loadTime = timing.loadEventEnd - timing.navigationStart;
                  console.log('Page load time:', loadTime, 'ms');
                  
                  // Report to analytics if needed
                  if (loadTime > 3000) {
                    console.warn('Slow page load detected');
                  }
                }
              });
              
              // Error boundary for unhandled errors
              window.addEventListener('error', function(event) {
                console.error('Global error:', event.error);
                // Could send to error reporting service
              });
              
              window.addEventListener('unhandledrejection', function(event) {
                console.error('Unhandled promise rejection:', event.reason);
                // Could send to error reporting service
              });
              
              // Memory management for long sessions
              let memoryWarningShown = false;
              function checkMemoryUsage() {
                if ('memory' in performance && !memoryWarningShown) {
                  const memory = performance.memory;
                  const usedRatio = memory.usedJSHeapSize / memory.jsHeapSizeLimit;
                  
                  if (usedRatio > 0.8) {
                    console.warn('High memory usage detected');
                    memoryWarningShown = true;
                  }
                }
              }
              
              // Check memory usage every 30 seconds
              setInterval(checkMemoryUsage, 30000);
            `,
          }}
        />
      </body>
    </html>
  )
}