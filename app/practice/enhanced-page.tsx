'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { ArrowLeft, Settings, MoreVertical } from 'lucide-react'
import Link from 'next/link'

// Import our new advanced components
import { InteractivePronunciationWaveform } from '@/components/pronunciation/InteractivePronunciationWaveform'
import { ToneVisualization } from '@/components/pronunciation/ToneVisualization'
import { MobileOptimizedPractice, OfflineIndicator, PushNotificationSettings } from '@/components/mobile/MobileOptimizedPractice'
import { AccessibilityControls, ScreenReaderSupport } from '@/components/accessibility/AccessibilityControls'

interface PracticeWord {
  chinese: string
  pinyin: string
  english: string
  tone: number[]
  difficulty: 'beginner' | 'intermediate' | 'advanced'
  category: 'business' | 'daily' | 'cultural'
}

interface ToneData {
  tone: number
  accuracy: number
  confidence: number
  waveform: number[]
  pitch: number[]
}

interface AccessibilitySettings {
  highContrast: boolean
  largeText: boolean
  screenReaderOptimized: boolean
  keyboardNavigation: boolean
  reducedMotion: boolean
  colorBlindMode: 'none' | 'protanopia' | 'deuteranopia' | 'tritanopia'
  language: string
  rtlSupport: boolean
}

export default function EnhancedPracticePage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  
  const [currentWordIndex, setCurrentWordIndex] = useState(0)
  const [isRecording, setIsRecording] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [audioLevel, setAudioLevel] = useState(0)
  const [pronunciationScore, setPronunciationScore] = useState<number | undefined>(undefined)
  const [feedback, setFeedback] = useState('')
  const [showSettings, setShowSettings] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const [screenReaderAnnouncements, setScreenReaderAnnouncements] = useState<any[]>([])
  
  // Tone visualization data
  const [toneData, setToneData] = useState<ToneData>({
    tone: 1,
    accuracy: 0,
    confidence: 0,
    waveform: [],
    pitch: []
  })

  // Accessibility settings
  const [accessibilitySettings, setAccessibilitySettings] = useState<AccessibilitySettings>({
    highContrast: false,
    largeText: false,
    screenReaderOptimized: true,
    keyboardNavigation: true,
    reducedMotion: false,
    colorBlindMode: 'none',
    language: 'en',
    rtlSupport: false
  })

  const practiceWords: PracticeWord[] = [
    { chinese: '你好', pinyin: 'nǐ hǎo', english: 'Hello', tone: [3, 3], difficulty: 'beginner', category: 'daily' },
    { chinese: '谢谢', pinyin: 'xiè xiè', english: 'Thank you', tone: [4, 4], difficulty: 'beginner', category: 'daily' },
    { chinese: '会议', pinyin: 'huì yì', english: 'Meeting', tone: [4, 4], difficulty: 'intermediate', category: 'business' },
    { chinese: '合作', pinyin: 'hé zuò', english: 'Cooperation', tone: [2, 4], difficulty: 'intermediate', category: 'business' },
    { chinese: '商务', pinyin: 'shāng wù', english: 'Business', tone: [1, 4], difficulty: 'advanced', category: 'business' },
  ]

  // Mobile detection
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768)
    }
    
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  // Auth check
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login')
    }
  }, [status, router])

  // Register service worker for PWA
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js')
        .then((registration) => {
          console.log('SW registered: ', registration)
        })
        .catch((registrationError) => {
          console.log('SW registration failed: ', registrationError)
        })
    }
  }, [])

  // Keyboard navigation
  useEffect(() => {
    if (!accessibilitySettings.keyboardNavigation) return

    const handleKeyPress = (e: KeyboardEvent) => {
      switch (e.code) {
        case 'Space':
          e.preventDefault()
          handlePlayAudio()
          break
        case 'KeyR':
          e.preventDefault()
          handleRecordToggle()
          break
        case 'ArrowLeft':
          e.preventDefault()
          handlePreviousWord()
          break
        case 'ArrowRight':
          e.preventDefault()
          handleNextWord()
          break
      }
    }

    window.addEventListener('keydown', handleKeyPress)
    return () => window.removeEventListener('keydown', handleKeyPress)
  }, [accessibilitySettings.keyboardNavigation])

  const currentWord = practiceWords[currentWordIndex]

  const handleRecordToggle = () => {
    setIsRecording(!isRecording)
    setPronunciationScore(undefined)
    setFeedback('')
    
    if (!isRecording) {
      // Start recording simulation
      const interval = setInterval(() => {
        setAudioLevel(Math.random() * 100)
      }, 100)

      // Stop recording after 3 seconds and simulate AI analysis
      setTimeout(() => {
        clearInterval(interval)
        setIsRecording(false)
        setAudioLevel(0)
        
        // Simulate AI analysis
        setTimeout(() => {
          const mockScore = Math.floor(Math.random() * 25) + 70
          const mockToneAccuracy = Math.floor(Math.random() * 30) + 65
          
          setPronunciationScore(mockScore)
          setToneData({
            tone: currentWord.tone[0],
            accuracy: mockToneAccuracy,
            confidence: Math.floor(Math.random() * 20) + 75,
            waveform: Array.from({ length: 50 }, () => Math.random() * 100),
            pitch: Array.from({ length: 10 }, (_, i) => 30 + Math.sin(i * 0.5) * 20 + Math.random() * 10)
          })
          
          if (mockScore >= 85) {
            setFeedback('Excellent pronunciation! Your tones are very accurate.')
          } else if (mockScore >= 75) {
            setFeedback('Good attempt! Try to emphasize the tone changes more clearly.')
          } else {
            setFeedback('Keep practicing! Focus on the tone pattern for this word.')
          }

          // Screen reader announcement
          setScreenReaderAnnouncements(prev => [...prev, {
            id: Date.now().toString(),
            message: `Pronunciation score: ${mockScore} out of 100. ${feedback}`,
            priority: 'medium',
            timestamp: Date.now()
          }])
        }, 1000)
      }, 3000)
    }
  }

  const handlePlayAudio = async () => {
    setIsPlaying(true)
    
    // Screen reader announcement
    setScreenReaderAnnouncements(prev => [...prev, {
      id: Date.now().toString(),
      message: `Playing pronunciation for ${currentWord.chinese}`,
      priority: 'low',
      timestamp: Date.now()
    }])

    try {
      // Try to use Web Speech API for pronunciation
      if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(currentWord.chinese)
        utterance.lang = 'zh-CN'
        utterance.rate = 0.7
        utterance.pitch = 1.0
        utterance.volume = 0.9
        
        utterance.onend = () => setIsPlaying(false)
        utterance.onerror = () => setIsPlaying(false)
        
        window.speechSynthesis.speak(utterance)
      } else {
        // Fallback - just simulate playing
        setTimeout(() => setIsPlaying(false), 2000)
      }
    } catch (error) {
      console.error('Audio playback failed:', error)
      setIsPlaying(false)
    }
  }

  const handleNextWord = () => {
    if (currentWordIndex < practiceWords.length - 1) {
      setCurrentWordIndex(currentWordIndex + 1)
      resetPracticeState()
    }
  }

  const handlePreviousWord = () => {
    if (currentWordIndex > 0) {
      setCurrentWordIndex(currentWordIndex - 1)
      resetPracticeState()
    }
  }

  const resetPracticeState = () => {
    setPronunciationScore(undefined)
    setFeedback('')
    setToneData({
      tone: 1,
      accuracy: 0,
      confidence: 0,
      waveform: [],
      pitch: []
    })
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Redirecting...</h2>
          <p className="text-gray-600">Please wait while we redirect you to login.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Accessibility Support Components */}
      <ScreenReaderSupport
        announcements={screenReaderAnnouncements}
      />
      
      {/* Offline Indicator */}
      <OfflineIndicator />

      {/* Navigation Header */}
      <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-40">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link 
                href="/dashboard" 
                className="flex items-center text-gray-600 hover:text-gray-900 transition-colors"
                aria-label="Back to dashboard"
              >
                <ArrowLeft className="h-5 w-5 mr-1" />
                <span className="hidden sm:inline">Dashboard</span>
              </Link>
              <div>
                <h1 className="text-lg font-semibold text-primary-600">
                  {isMobile ? 'Practice' : 'AI Pronunciation Practice'}
                </h1>
                {!isMobile && (
                  <p className="text-sm text-gray-600">
                    Word {currentWordIndex + 1} of {practiceWords.length}
                  </p>
                )}
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              {isMobile && (
                <div className="text-sm text-gray-600">
                  {currentWordIndex + 1}/{practiceWords.length}
                </div>
              )}
              <button
                onClick={() => setShowSettings(!showSettings)}
                className="p-2 text-gray-600 hover:text-gray-900 rounded-lg hover:bg-gray-100 transition-colors"
                aria-label="Settings"
              >
                <Settings className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Progress Bar */}
      <div className="bg-white border-b border-gray-200">
        <div className="container mx-auto px-4 py-2">
          <div className="flex justify-between text-sm text-gray-600 mb-1">
            <span>Progress</span>
            <span>{Math.round(((currentWordIndex + 1) / practiceWords.length) * 100)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-gradient-to-r from-primary-500 to-secondary-600 h-2 rounded-full transition-all duration-500"
              style={{ width: `${((currentWordIndex + 1) / practiceWords.length) * 100}%` }}
            ></div>
          </div>
        </div>
      </div>

      <main id="main-content" className="container mx-auto px-4 py-6 space-y-6">
        {/* Settings Panel */}
        {showSettings && (
          <div className="space-y-4">
            <AccessibilityControls
              settings={accessibilitySettings}
              onSettingsChange={setAccessibilitySettings}
            />
            <PushNotificationSettings />
          </div>
        )}

        {/* Mobile-Optimized Practice Interface */}
        {isMobile ? (
          <MobileOptimizedPractice
            currentWord={currentWord}
            isRecording={isRecording}
            isPlaying={isPlaying}
            audioLevel={audioLevel}
            pronunciationScore={pronunciationScore}
            onRecordToggle={handleRecordToggle}
            onPlayAudio={handlePlayAudio}
            onNextWord={handleNextWord}
            onPreviousWord={handlePreviousWord}
          />
        ) : (
          /* Desktop Interface */
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              {/* Word Display */}
              <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8 text-center">
                <div className="mb-6">
                  <div className="text-6xl font-bold text-gray-900 mb-4">{currentWord.chinese}</div>
                  <div className="text-2xl text-gray-600 mb-2">{currentWord.pinyin}</div>
                  <div className="text-lg text-gray-500 mb-4">{currentWord.english}</div>
                  <div className="flex items-center justify-center space-x-4 text-sm">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      currentWord.difficulty === 'beginner' ? 'bg-green-100 text-green-800' :
                      currentWord.difficulty === 'intermediate' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {currentWord.difficulty}
                    </span>
                    <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      {currentWord.category}
                    </span>
                  </div>
                </div>
              </div>

              {/* Interactive Pronunciation Waveform */}
              <InteractivePronunciationWaveform
                isRecording={isRecording}
                isPlaying={isPlaying}
                audioLevel={audioLevel}
                pronunciationScore={pronunciationScore}
                feedback={feedback}
                onRecordStart={() => setIsRecording(true)}
                onRecordStop={() => setIsRecording(false)}
                onPlayAudio={handlePlayAudio}
              />

              {/* Tone Visualization */}
              <ToneVisualization
                toneData={toneData}
                currentTone={currentWord.tone[0]}
                showComparison={pronunciationScore !== undefined}
                interactive={true}
              />
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Word List */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 className="font-bold text-gray-900 mb-4">Today's Vocabulary</h3>
                <div className="space-y-3">
                  {practiceWords.map((word, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentWordIndex(index)}
                      className={`w-full text-left p-3 rounded-lg transition-colors ${
                        index === currentWordIndex 
                          ? 'bg-primary-50 border border-primary-200' 
                          : 'bg-gray-50 hover:bg-gray-100'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                          index === currentWordIndex 
                            ? 'bg-primary-600 text-white' 
                            : 'bg-gray-300 text-gray-600'
                        }`}>
                          {index + 1}
                        </div>
                        <div className="flex-1">
                          <div className="font-medium text-gray-900">
                            {word.chinese} ({word.pinyin})
                          </div>
                          <div className="text-sm text-gray-600">{word.english}</div>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Practice Tips */}
              <div className="bg-blue-50 rounded-xl border border-blue-200 p-6">
                <h3 className="font-bold text-blue-900 mb-3">Practice Tips</h3>
                <div className="space-y-2 text-sm text-blue-800">
                  <p>• Listen carefully to the native pronunciation</p>
                  <p>• Focus on tone accuracy over speed</p>
                  <p>• Record yourself multiple times for improvement</p>
                  <p>• Use keyboard shortcuts for faster navigation</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}