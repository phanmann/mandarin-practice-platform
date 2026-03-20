/** @type {import('next').NextConfig} */
const nextConfig = {
  // Remove deprecated appDir - it's default in Next.js 14
  compress: true,
  poweredByHeader: false,
  reactStrictMode: true,
  
  images: {
    domains: ['via.placeholder.com'],
    formats: ['image/avif', 'image/webp'],
  },
  
  // Add security headers
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY'
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff'
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin'
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block'
          }
        ]
      }
    ]
  },
  
  // Performance optimizations
  experimental: {
    optimizePackageImports: ['lucide-react'],
  }
}

module.exports = nextConfig