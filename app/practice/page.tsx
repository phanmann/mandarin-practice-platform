'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { Mic, MicOff, Play, RotateCcw, CheckCircle, XCircle, Volume2, ArrowLeft } from 'lucide-react'

export default function PracticePage() {
  const { data: session, status } = useSession()
  const [isRecording, setIsRecording] = useState(false)
  const [currentWord, setCurrentWord] = useState(0)
  const [score, setScore] = useState<number | null>(null)
  const [feedback, setFeedback] = useState('')
  const [isPlaying, setIsPlaying] = useState(false)
  const router = useRouter()

  const practiceWords = [
    { chinese: '你好', pinyin: 'nǐ hǎo', english: 'Hello', tone: [3, 3] },
    { chinese: '谢谢', pinyin: 'xiè xiè', english: 'Thank you', tone: [4, 4] },
    { chinese: '会议', pinyin: 'huì yì', english: 'Meeting', tone: [4, 4] },
    { chinese: '合作', pinyin: 'hé zuò', english: 'Cooperation', tone: [2, 4] },
    { chinese: '商务', pinyin: 'shāng wù', english: 'Business', tone: [1, 4] },
  ]

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login')
    }
  }, [status, router])

  const handleRecording = () => {
    if (!isRecording) {
      setIsRecording(true)
      setScore(null)
      setFeedback('')
      
      // Simulate recording and AI analysis
      setTimeout(() => {
        setIsRecording(false)
        // Mock AI scoring (random score between 70-95)
        const mockScore = Math.floor(Math.random() * 25) + 70
        setScore(mockScore)
        
        if (mockScore >= 85) {
          setFeedback('Excellent pronunciation! Your tones are accurate.')
        } else if (mockScore >= 75) {
          setFeedback('Good attempt! Try to emphasize the tone changes more clearly.')
        } else {
          setFeedback('Keep practicing! Focus on the rising tone in the first syllable.')
        }
      }, 2000)
    }
  }

  const nextWord = () => {
    if (currentWord < practiceWords.length - 1) {
      setCurrentWord(currentWord + 1)
      setScore(null)
      setFeedback('')
    }
  }

  const resetPractice = () => {
    setCurrentWord(0)
    setScore(null)
    setFeedback('')
  }

  const playAudio = async () => {
    const word = practiceWords[currentWord]
    if (!word) {
      return
    }
    
    setIsPlaying(true)
    
    try {
      // Try ElevenLabs API first (premium quality)
      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          text: word.chinese,
          voice: 'chinese-female',  // or voice ID
          language: 'zh'
        })
      })
      
      if (response.ok) {
        const audioBlob = await response.blob()
        const audioUrl = URL.createObjectURL(audioBlob)
        const audio = new Audio(audioUrl)
        
        audio.onended = () => {
          setIsPlaying(false)
          URL.revokeObjectURL(audioUrl)
        }
        
        audio.onerror = () => {
          setIsPlaying(false)
          console.warn('Audio playback failed, falling back to browser TTS')
          fallbackToBuiltinTTS(word)
        }
        
        await audio.play()
      } else {
        throw new Error('API TTS failed')
      }
    } catch (error) {
      console.warn('Premium TTS failed, using browser fallback:', error)
      fallbackToBuiltinTTS(word)
    }
  }
  
  const fallbackToBuiltinTTS = (word: any) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel()
      
      const utterance = new SpeechSynthesisUtterance(word.chinese)
      utterance.lang = 'zh-CN'
      utterance.rate = 0.7
      utterance.pitch = 1.0
      utterance.volume = 0.9
      
      utterance.onstart = () => setIsPlaying(true)
      utterance.onend = () => setIsPlaying(false)
      utterance.onerror = () => {
        setIsPlaying(false)
        // Final fallback: show text
        alert(`Listen: ${word.chinese} (${word.pinyin}) - ${word.english}`)
      }
      
      window.speechSynthesis.speak(utterance)
    } else {
      setIsPlaying(false)
      alert(`Listen: ${word.chinese} (${word.pinyin}) - ${word.english}`)
    }
  }

  if (status === 'loading') {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>
  }

  if (!session) {
    return <div className="min-h-screen flex items-center justify-center">Redirecting...</div>
  }

  const word = practiceWords[currentWord]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <Link href="/dashboard" className="text-gray-600 hover:text-gray-900 flex items-center">
                <ArrowLeft className="h-5 w-5 mr-1" />
                Dashboard
              </Link>
              <div className="text-2xl font-bold text-primary-600">AI Pronunciation Practice</div>
            </div>
            <div className="text-gray-700">
              {currentWord + 1} of {practiceWords.length}
            </div>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-6 py-8 max-w-4xl">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between text-sm text-gray-600 mb-2">
            <span>Progress</span>
            <span>{Math.round(((currentWord + 1) / practiceWords.length) * 100)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-primary-600 h-2 rounded-full transition-all"
              style={{ width: `${((currentWord + 1) / practiceWords.length) * 100}%` }}
            ></div>
          </div>
        </div>

        {/* Main Practice Area */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8 text-center">
          <div className="mb-8">
            <div className="text-6xl font-bold text-gray-900 mb-4">{practiceWords[currentWord]?.chinese}</div>
            <div className="text-2xl text-gray-600 mb-2">{practiceWords[currentWord]?.pinyin}</div>
            <div className="text-lg text-gray-500">{practiceWords[currentWord]?.english}</div>
          </div>

          {/* Audio Playback */}
          <div className="mb-8">
            <button 
              onClick={playAudio}
              disabled={isPlaying}
              className={`p-4 rounded-full transition-colors ${
                isPlaying 
                  ? 'bg-blue-200 text-blue-800 animate-pulse' 
                  : 'bg-blue-100 hover:bg-blue-200 text-blue-700'
              }`}
            >
              <Volume2 className="h-6 w-6" />
            </button>
            <p className="text-sm text-gray-600 mt-2">
              {isPlaying ? 'Playing pronunciation...' : 'Listen to native pronunciation'}
            </p>
          </div>

          {/* Recording Interface */}
          <div className="mb-8">
            <div className="relative inline-block">
              <button
                onClick={handleRecording}
                disabled={isRecording}
                className={`w-20 h-20 rounded-full flex items-center justify-center transition-all ${
                  isRecording
                    ? 'bg-red-500 hover:bg-red-600 animate-pulse'
                    : 'bg-primary-600 hover:bg-primary-700'
                } text-white shadow-lg`}
              >
                {isRecording ? <MicOff className="h-8 w-8" /> : <Mic className="h-8 w-8" />}
              </button>
              {isRecording && (
                <div className="absolute inset-0 rounded-full border-4 border-red-200 animate-ping"></div>
              )}
            </div>
            <p className="text-sm text-gray-600 mt-4">
              {isRecording ? 'Recording... Speak now!' : 'Click to record your pronunciation'}
            </p>
          </div>

          {/* AI Feedback */}
          {score !== null && (
            <div className="mb-8 p-6 bg-gray-50 rounded-xl">
              <div className="flex items-center justify-center mb-4">
                {score >= 80 ? (
                  <CheckCircle className="h-8 w-8 text-green-500 mr-2" />
                ) : (
                  <XCircle className="h-8 w-8 text-orange-500 mr-2" />
                )}
                <div className="text-2xl font-bold text-gray-900">{score}/100</div>
              </div>
              <p className="text-gray-700 mb-4">{feedback}</p>
              <div className="flex justify-center space-x-4">
                <button
                  onClick={handleRecording}
                  className="flex items-center px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-lg transition-colors"
                >
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Try Again
                </button>
                {currentWord < practiceWords.length - 1 ? (
                  <button
                    onClick={nextWord}
                    className="flex items-center px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors"
                  >
                    Next Word
                  </button>
                ) : (
                  <button
                    onClick={resetPractice}
                    className="flex items-center px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
                  >
                    Practice Complete!
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Tone Guide */}
          <div className="bg-blue-50 rounded-lg p-4">
            <h3 className="font-semibold text-blue-900 mb-2">Tone Guide</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
              <div className="text-center">
                <div className="font-mono text-lg">ˉ</div>
                <div className="text-blue-800">1st Tone</div>
              </div>
              <div className="text-center">
                <div className="font-mono text-lg">ˊ</div>
                <div className="text-blue-800">2nd Tone</div>
              </div>
              <div className="text-center">
                <div className="font-mono text-lg">ˇ</div>
                <div className="text-blue-800">3rd Tone</div>
              </div>
              <div className="text-center">
                <div className="font-mono text-lg">ˋ</div>
                <div className="text-blue-800">4th Tone</div>
              </div>
            </div>
          </div>
        </div>

        {/* Word List */}
        <div className="mt-8 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="font-bold text-gray-900 mb-4">Today's Vocabulary</h3>
          <div className="grid gap-3">
            {practiceWords.map((w, index) => (
              <div 
                key={index}
                className={`flex items-center justify-between p-3 rounded-lg ${
                  index === currentWord ? 'bg-primary-50 border border-primary-200' : 
                  index < currentWord ? 'bg-green-50' : 'bg-gray-50'
                }`}
              >
                <div className="flex items-center space-x-4">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    index === currentWord ? 'bg-primary-600 text-white' :
                    index < currentWord ? 'bg-green-600 text-white' :
                    'bg-gray-300 text-gray-600'
                  }`}>
                    {index < currentWord ? <CheckCircle className="h-4 w-4" /> : index + 1}
                  </div>
                  <div>
                    <div className="font-medium text-gray-900">{w.chinese} ({w.pinyin})</div>
                    <div className="text-sm text-gray-600">{w.english}</div>
                  </div>
                </div>
                {index === currentWord && (
                  <div className="text-primary-600 font-medium">Current</div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}