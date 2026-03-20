'use client'

import { useEffect, useState } from 'react'
import { WifiOff, RefreshCw, BookOpen, Mic, Trophy, Home } from 'lucide-react'
import Link from 'next/link'

export default function OfflinePage() {
  const [isOnline, setIsOnline] = useState(false)
  const [cachedData, setCachedData] = useState({
    lessons: 0,
    progress: 0,
    streak: 0
  })

  useEffect(() => {
    // Check online status
    setIsOnline(navigator.onLine)

    const handleOnlineStatusChange = () => {
      setIsOnline(navigator.onLine)
      if (navigator.onLine) {
        // Redirect to home when back online
        window.location.href = '/'
      }
    }

    window.addEventListener('online', handleOnlineStatusChange)
    window.addEventListener('offline', handleOnlineStatusChange)

    // Load cached data from localStorage
    const loadCachedData = () => {
      try {
        const cached = localStorage.getItem('mandarinpro-offline-data')
        if (cached) {
          setCachedData(JSON.parse(cached))
        }
      } catch (error) {
        console.error('Failed to load cached data:', error)
      }
    }

    loadCachedData()

    return () => {
      window.removeEventListener('online', handleOnlineStatusChange)
      window.removeEventListener('offline', handleOnlineStatusChange)
    }
  }, [])

  const handleRetry = () => {
    if (navigator.onLine) {
      window.location.reload()
    } else {
      // Show that we're still offline
      const indicator = document.getElementById('retry-indicator')
      if (indicator) {
        indicator.textContent = 'Still offline. Please check your connection.'
        setTimeout(() => {
          indicator.textContent = ''
        }, 3000)
      }
    }
  }

  const offlineFeatures = [
    {
      icon: BookOpen,
      title: 'Cached Lessons',
      description: 'Access previously downloaded practice sessions',
      available: true
    },
    {
      icon: Mic,
      title: 'Pronunciation Practice',
      description: 'Practice with offline audio files',
      available: true
    },
    {
      icon: Trophy,
      title: 'Progress Tracking',
      description: 'View your offline progress and achievements',
      available: true
    }
  ]

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-gray-200 p-8 text-center">
        {/* Offline Icon */}
        <div className="mb-6">
          <div className="w-20 h-20 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <WifiOff className="h-10 w-10 text-orange-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            You're Offline
          </h1>
          <p className="text-gray-600">
            No internet connection detected. Don't worry, you can still practice!
          </p>
        </div>

        {/* Network Status */}
        <div className={`p-4 rounded-lg mb-6 ${
          isOnline 
            ? 'bg-green-50 border border-green-200' 
            : 'bg-orange-50 border border-orange-200'
        }`}>
          <div className="flex items-center justify-center space-x-2">
            <div className={`w-3 h-3 rounded-full ${
              isOnline ? 'bg-green-500 animate-pulse' : 'bg-orange-500'
            }`}></div>
            <span className={`text-sm font-medium ${
              isOnline ? 'text-green-800' : 'text-orange-800'
            }`}>
              {isOnline ? 'Connection restored!' : 'Connection unavailable'}
            </span>
          </div>
        </div>

        {/* Offline Features */}
        <div className="space-y-4 mb-6">
          <h2 className="text-lg font-semibold text-gray-900">
            Available Offline
          </h2>
          {offlineFeatures.map((feature, index) => (
            <div 
              key={index}
              className={`flex items-center space-x-3 p-3 rounded-lg ${
                feature.available 
                  ? 'bg-green-50 border border-green-200' 
                  : 'bg-gray-50 border border-gray-200'
              }`}
            >
              <div className={`p-2 rounded-lg ${
                feature.available ? 'bg-green-100' : 'bg-gray-200'
              }`}>
                <feature.icon className={`h-5 w-5 ${
                  feature.available ? 'text-green-600' : 'text-gray-500'
                }`} />
              </div>
              <div className="text-left">
                <div className={`font-medium ${
                  feature.available ? 'text-gray-900' : 'text-gray-500'
                }`}>
                  {feature.title}
                </div>
                <div className="text-sm text-gray-600">
                  {feature.description}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Cached Progress */}
        {(cachedData.lessons > 0 || cachedData.progress > 0 || cachedData.streak > 0) && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <h3 className="font-semibold text-blue-900 mb-3">Your Progress</h3>
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-900">
                  {cachedData.lessons}
                </div>
                <div className="text-xs text-blue-700">Lessons</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-900">
                  {cachedData.progress}%
                </div>
                <div className="text-xs text-blue-700">Progress</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-900">
                  {cachedData.streak}
                </div>
                <div className="text-xs text-blue-700">Day Streak</div>
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="space-y-3">
          <button
            onClick={handleRetry}
            className="w-full flex items-center justify-center space-x-2 bg-primary-600 text-white py-3 px-4 rounded-lg hover:bg-primary-700 transition-colors"
          >
            <RefreshCw className="h-5 w-5" />
            <span>Try Again</span>
          </button>

          <Link
            href="/"
            className="w-full flex items-center justify-center space-x-2 bg-gray-100 text-gray-700 py-3 px-4 rounded-lg hover:bg-gray-200 transition-colors"
          >
            <Home className="h-5 w-5" />
            <span>Continue Offline</span>
          </Link>

          {/* Practice Offline Button */}
          <button
            onClick={() => {
              // Navigate to offline practice mode
              window.location.href = '/practice?offline=true'
            }}
            className="w-full flex items-center justify-center space-x-2 bg-green-100 text-green-700 py-3 px-4 rounded-lg hover:bg-green-200 transition-colors"
          >
            <Mic className="h-5 w-5" />
            <span>Practice Offline</span>
          </button>
        </div>

        {/* Retry Indicator */}
        <div 
          id="retry-indicator" 
          className="mt-4 text-sm text-orange-600 font-medium"
        ></div>

        {/* Tips */}
        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <h3 className="font-semibold text-gray-900 mb-2">💡 Offline Tips</h3>
          <ul className="text-sm text-gray-600 space-y-1 text-left">
            <li>• Your progress will sync when you're back online</li>
            <li>• Cached lessons remain available for 30 days</li>
            <li>• Audio files are stored for offline pronunciation practice</li>
            <li>• Use the PWA for the best offline experience</li>
          </ul>
        </div>

        {/* Footer */}
        <div className="mt-6 pt-4 border-t border-gray-200">
          <div className="text-2xl font-bold text-primary-600 mb-2">
            MandarinPro
          </div>
          <p className="text-xs text-gray-500">
            Professional Mandarin Learning • Works Offline
          </p>
        </div>
      </div>
    </div>
  )
}

// Also export as a static page for service worker
export const metadata = {
  title: 'Offline - MandarinPro',
  description: 'Continue learning Mandarin even while offline with cached lessons and practice sessions.'
}