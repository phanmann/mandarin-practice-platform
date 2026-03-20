'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Download, 
  X, 
  Smartphone, 
  WifiOff, 
  RefreshCw,
  Bell,
  Settings,
  Touchpad,
  Volume2,
  Mic,
  Play,
  Pause
} from 'lucide-react'

interface PWAInstallPromptProps {
  onInstall: () => void
  onDismiss: () => void
  className?: string
}

export function PWAInstallPrompt({ onInstall, onDismiss, className = '' }: PWAInstallPromptProps) {
  const [showPrompt, setShowPrompt] = useState(false)
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null)

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e)
      setShowPrompt(true)
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)

    // Check if already installed
    if (window.matchMedia('(display-mode: standalone)').matches) {
      setShowPrompt(false)
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
    }
  }, [])

  const handleInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt()
      const { outcome } = await deferredPrompt.userChoice
      
      if (outcome === 'accepted') {
        onInstall()
      }
      
      setDeferredPrompt(null)
      setShowPrompt(false)
    }
  }

  const handleDismiss = () => {
    setShowPrompt(false)
    onDismiss()
  }

  if (!showPrompt) return null

  return (
    <AnimatePresence>
      {showPrompt && (
        <motion.div
          initial={{ opacity: 0, y: 100 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 100 }}
          className={`fixed bottom-4 left-4 right-4 z-50 ${className}`}
        >
          <div className="bg-white rounded-xl shadow-2xl border border-gray-200 p-6 max-w-md mx-auto">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-primary-100 rounded-lg">
                  <Smartphone className="h-6 w-6 text-primary-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Install MandarinPro</h3>
                  <p className="text-sm text-gray-600">Get the app for better experience</p>
                </div>
              </div>
              <button
                onClick={handleDismiss}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <div className="space-y-3 mb-6">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span className="text-sm text-gray-700">Practice offline</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <span className="text-sm text-gray-700">Push notifications</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                <span className="text-sm text-gray-700">Faster loading</span>
              </div>
            </div>
            
            <div className="flex space-x-3">
              <button
                onClick={handleDismiss}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Later
              </button>
              <button
                onClick={handleInstall}
                className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors flex items-center justify-center"
              >
                <Download className="h-4 w-4 mr-2" />
                Install
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function OfflineIndicator({ className = '' }: { className?: string }) {
  const [isOnline, setIsOnline] = useState(true)
  const [showIndicator, setShowIndicator] = useState(false)

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true)
      setShowIndicator(true)
      setTimeout(() => setShowIndicator(false), 3000)
    }

    const handleOffline = () => {
      setIsOnline(false)
      setShowIndicator(true)
    }

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    // Initial state
    setIsOnline(navigator.onLine)

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  if (!showIndicator) return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        className={`fixed top-4 right-4 z-50 ${className}`}
      >
        <div className={`
          flex items-center space-x-3 px-4 py-3 rounded-xl shadow-lg border
          ${isOnline 
            ? 'bg-green-50 border-green-200 text-green-800' 
            : 'bg-orange-50 border-orange-200 text-orange-800'
          }
        `}>
          {isOnline ? (
            <>
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm font-medium">Back online</span>
            </>
          ) : (
            <>
              <WifiOff className="h-4 w-4" />
              <span className="text-sm font-medium">You're offline</span>
            </>
          )}
          <button
            onClick={() => setShowIndicator(false)}
            className="text-current hover:opacity-70"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  )
}

export function MobileOptimizedPractice({
  currentWord,
  isRecording,
  isPlaying,
  audioLevel,
  pronunciationScore,
  onRecordToggle,
  onPlayAudio,
  onNextWord,
  onPreviousWord,
  className = ''
}: {
  currentWord: {
    chinese: string
    pinyin: string
    english: string
    tone: number[]
  }
  isRecording: boolean
  isPlaying: boolean
  audioLevel: number
  pronunciationScore?: number
  onRecordToggle: () => void
  onPlayAudio: () => void
  onNextWord: () => void
  onPreviousWord: () => void
  className?: string
}) {
  const [touchStart, setTouchStart] = useState<{ x: number; y: number } | null>(null)
  const [swipeDirection, setSwipeDirection] = useState<'left' | 'right' | null>(null)

  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0]
    setTouchStart({ x: touch.clientX, y: touch.clientY })
  }

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStart) return

    const touch = e.changedTouches[0]
    const deltaX = touch.clientX - touchStart.x
    const deltaY = touch.clientY - touchStart.y

    // Only register horizontal swipes
    if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 50) {
      if (deltaX > 0) {
        setSwipeDirection('right')
        onPreviousWord()
      } else {
        setSwipeDirection('left')
        onNextWord()
      }

      // Reset swipe direction after animation
      setTimeout(() => setSwipeDirection(null), 300)
    }

    setTouchStart(null)
  }

  const handleRecordPress = () => {
    onRecordToggle()
  }

  return (
    <div 
      className={`bg-white rounded-2xl shadow-lg border border-gray-200 p-6 ${className}`}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Swipe Indicator */}
      <AnimatePresence>
        {swipeDirection && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={`absolute top-4 ${swipeDirection === 'left' ? 'right-4' : 'left-4'} z-10`}
          >
            <div className={`p-2 rounded-full ${
              swipeDirection === 'left' ? 'bg-blue-100 text-blue-600' : 'bg-green-100 text-green-600'
            }`}>
              {swipeDirection === 'left' ? 'Next' : 'Previous'}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Word Display - Optimized for Mobile */}
      <div className="text-center mb-8">
        <motion.div 
          key={currentWord.chinese}
          initial={{ opacity: 0, x: swipeDirection === 'left' ? 100 : -100 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: swipeDirection === 'left' ? -100 : 100 }}
          className="space-y-2"
        >
          <div className="text-4xl font-bold text-gray-900 mb-2">
            {currentWord.chinese}
          </div>
          <div className="text-xl text-gray-600">
            {currentWord.pinyin}
          </div>
          <div className="text-lg text-gray-500">
            {currentWord.english}
          </div>
        </motion.div>
      </div>

      {/* Audio Visualization for Mobile */}
      <div className="mb-6 h-20 bg-gray-50 rounded-lg flex items-center justify-center relative overflow-hidden">
        {isRecording && (
          <div className="flex items-center justify-center space-x-1">
            {[...Array(5)].map((_, i) => (
              <motion.div
                key={i}
                animate={{
                  height: isRecording ? [10, 30 + audioLevel * 20, 10] : 10,
                }}
                transition={{
                  duration: 0.5,
                  repeat: Infinity,
                  delay: i * 0.1,
                }}
                className="w-2 bg-primary-500 rounded-full"
              />
            ))}
          </div>
        )}
        
        {!isRecording && !isPlaying && (
          <div className="text-gray-400 text-sm">
            Tap microphone to start recording
          </div>
        )}
      </div>

      {/* Touch-Optimized Controls */}
      <div className="flex justify-center space-x-6 mb-6">
        {/* Previous Word */}
        <button
          onClick={onPreviousWord}
          className="p-4 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors touch-manipulation"
        >
          <svg className="h-6 w-6 text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        {/* Record Button - Large Touch Target */}
        <button
          onClick={handleRecordPress}
          disabled={isPlaying}
          className={`
            relative p-6 rounded-full transition-all touch-manipulation
            ${isRecording
              ? 'bg-red-500 hover:bg-red-600 text-white animate-pulse'
              : 'bg-primary-600 hover:bg-primary-700 text-white'
            }
            ${isPlaying ? 'opacity-50 cursor-not-allowed' : ''}
          `}
        >
          {isRecording ? (
            <Pause className="h-8 w-8" />
          ) : (
            <Mic className="h-8 w-8" />
          )}
          {isRecording && (
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 1, repeat: Infinity }}
              className="absolute inset-0 rounded-full border-4 border-red-200"
            />
          )}
        </button>

        {/* Play Audio */}
        <button
          onClick={onPlayAudio}
          disabled={isRecording}
          className={`
            p-4 rounded-full transition-colors touch-manipulation
            ${isPlaying
              ? 'bg-blue-200 text-blue-800'
              : 'bg-blue-100 hover:bg-blue-200 text-blue-700'
            }
            ${isRecording ? 'opacity-50 cursor-not-allowed' : ''}
          `}
        >
          {isPlaying ? (
            <Pause className="h-6 w-6" />
          ) : (
            <Play className="h-6 w-6" />
          )}
        </button>

        {/* Next Word */}
        <button
          onClick={onNextWord}
          className="p-4 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors touch-manipulation"
        >
          <svg className="h-6 w-6 text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      {/* Mobile-Specific Instructions */}
      <div className="text-center text-sm text-gray-600 space-y-1">
        <p>• Swipe left/right to navigate words</p>
        <p>• Hold microphone for continuous recording</p>
        <p> • Tap speaker to hear pronunciation</p>
      </div>

      {/* Pronunciation Score */}
      {pronunciationScore !== undefined && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={`mt-4 p-4 rounded-lg border ${
            pronunciationScore >= 80
              ? 'bg-green-50 border-green-200'
              : pronunciationScore >= 60
              ? 'bg-yellow-50 border-yellow-200'
              : 'bg-red-50 border-red-200'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-700">Pronunciation Score</span>
            <span className="text-lg font-bold text-gray-900">{pronunciationScore}/100</span>
          </div>
        </motion.div>
      )}
    </div>
  )
}

export function PushNotificationSettings({ className = '' }: { className?: string }) {
  const [notifications, setNotifications] = useState({
    dailyReminder: true,
    streakReminder: true,
    achievementNotifications: true,
    socialNotifications: false,
    lessonReminders: true
  })

  const [permission, setPermission] = useState<NotificationPermission>('default')

  useEffect(() => {
    if ('Notification' in window) {
      setPermission(Notification.permission)
    }
  }, [])

  const requestPermission = async () => {
    if ('Notification' in window) {
      const result = await Notification.requestPermission()
      setPermission(result)
    }
  }

  const handleToggle = (key: keyof typeof notifications) => {
    setNotifications(prev => ({
      ...prev,
      [key]: !prev[key]
    }))
  }

  return (
    <div className={`bg-white rounded-xl shadow-sm border border-gray-200 p-6 ${className}`}>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <Bell className="h-5 w-5 mr-2" />
            Push Notifications
          </h3>
          <p className="text-sm text-gray-600">Stay motivated with practice reminders</p>
        </div>
        <div className={`px-3 py-1 rounded-full text-xs font-medium ${
          permission === 'granted' ? 'bg-green-100 text-green-800' :
          permission === 'denied' ? 'bg-red-100 text-red-800' :
          'bg-yellow-100 text-yellow-800'
        }`}>
          {permission === 'granted' ? 'Enabled' :
           permission === 'denied' ? 'Blocked' :
           'Not Set'}
        </div>
      </div>

      {permission === 'default' && (
        <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-blue-900">Enable Notifications</p>
              <p className="text-xs text-blue-700">Get practice reminders and stay consistent</p>
            </div>
            <button
              onClick={requestPermission}
              className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors"
            >
              Enable
            </button>
          </div>
        </div>
      )}

      <div className="space-y-4">
        {Object.entries(notifications).map(([key, value]) => (
          <div key={key} className="flex items-center justify-between">
            <div>
              <div className="text-sm font-medium text-gray-900 capitalize">
                {key.replace(/([A-Z])/g, ' $1').trim()}
              </div>
              <div className="text-xs text-gray-600">
                {key === 'dailyReminder' && 'Daily practice reminder'}
                {key === 'streakReminder' && 'Alert before streak breaks'}
                {key === 'achievementNotifications' && 'Celebrate achievements'}
                {key === 'socialNotifications' && 'Friend activities'}
                {key === 'lessonReminders' && 'Upcoming lesson alerts'}
              </div>
            </div>
            <button
              onClick={() => handleToggle(key as keyof typeof notifications)}
              disabled={permission !== 'granted'}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                value ? 'bg-primary-600' : 'bg-gray-200'
              } ${permission !== 'granted' ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  value ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}