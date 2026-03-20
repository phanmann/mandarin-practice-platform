'use client'

import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Volume2, Mic, CheckCircle, XCircle } from 'lucide-react'

interface WaveformData {
  amplitude: number
  frequency: number
  time: number
}

interface InteractivePronunciationWaveformProps {
  isRecording: boolean
  isPlaying: boolean
  audioLevel: number
  pronunciationScore?: number
  feedback?: string
  onRecordStart: () => void
  onRecordStop: () => void
  onPlayAudio: () => void
  className?: string
}

export function InteractivePronunciationWaveform({
  isRecording,
  isPlaying,
  audioLevel,
  pronunciationScore,
  feedback,
  onRecordStart,
  onRecordStop,
  onPlayAudio,
  className = ''
}: InteractivePronunciationWaveformProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animationRef = useRef<number>()
  const [waveformData, setWaveformData] = useState<WaveformData[]>([])

  // Generate realistic waveform data
  const generateWaveform = (level: number, time: number) => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const width = canvas.width
    const height = canvas.height
    const centerY = height / 2

    // Clear canvas
    ctx.clearRect(0, 0, width, height)

    // Set up gradient
    const gradient = ctx.createLinearGradient(0, 0, width, 0)
    if (isRecording) {
      gradient.addColorStop(0, '#ef4444')
      gradient.addColorStop(0.5, '#f87171')
      gradient.addColorStop(1, '#ef4444')
    } else if (pronunciationScore !== undefined) {
      if (pronunciationScore >= 80) {
        gradient.addColorStop(0, '#10b981')
        gradient.addColorStop(0.5, '#34d399')
        gradient.addColorStop(1, '#10b981')
      } else if (pronunciationScore >= 60) {
        gradient.addColorStop(0, '#f59e0b')
        gradient.addColorStop(0.5, '#fbbf24')
        gradient.addColorStop(1, '#f59e0b')
      } else {
        gradient.addColorStop(0, '#ef4444')
        gradient.addColorStop(0.5, '#f87171')
        gradient.addColorStop(1, '#ef4444')
      }
    } else {
      gradient.addColorStop(0, '#3b82f6')
      gradient.addColorStop(0.5, '#60a5fa')
      gradient.addColorStop(1, '#3b82f6')
    }

    ctx.strokeStyle = gradient
    ctx.lineWidth = 3
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'

    // Draw waveform
    ctx.beginPath()
    
    const amplitude = level * 0.8
    const frequency = 0.02
    const speed = time * 0.001

    for (let x = 0; x < width; x++) {
      const y = centerY + Math.sin((x * frequency) + speed) * amplitude * Math.sin(x * 0.01)
      if (x === 0) {
        ctx.moveTo(x, y)
      } else {
        ctx.lineTo(x, y)
      }
    }

    ctx.stroke()

    // Add frequency bars for visual richness
    if (isRecording && level > 0.1) {
      ctx.fillStyle = 'rgba(239, 68, 68, 0.3)'
      const barCount = 32
      const barWidth = width / barCount
      
      for (let i = 0; i < barCount; i++) {
        const barHeight = Math.random() * level * 50
        const x = i * barWidth
        const y = centerY - barHeight / 2
        
        ctx.fillRect(x, y, barWidth - 2, barHeight)
      }
    }
  }

  // Animation loop
  useEffect(() => {
    let startTime = Date.now()

    const animate = () => {
      const currentTime = Date.now() - startTime
      generateWaveform(audioLevel, currentTime)
      animationRef.current = requestAnimationFrame(animate)
    }

    animate()

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [isRecording, audioLevel, pronunciationScore])

  // Handle canvas resize
  useEffect(() => {
    const handleResize = () => {
      const canvas = canvasRef.current
      if (!canvas) return

      const container = canvas.parentElement
      if (!container) return

      canvas.width = container.clientWidth
      canvas.height = 200
    }

    handleResize()
    window.addEventListener('resize', handleResize)

    return () => window.removeEventListener('resize', handleResize)
  }, [])

  const handleRecordClick = () => {
    if (isRecording) {
      onRecordStop()
    } else {
      onRecordStart()
    }
  }

  return (
    <div className={`bg-white rounded-2xl shadow-lg border border-gray-200 p-6 ${className}`}>
      {/* Waveform Display */}
      <div className="relative mb-6">
        <canvas
          ref={canvasRef}
          className="w-full h-48 rounded-lg bg-gray-50"
          width={800}
          height={200}
        />
        
        {/* Recording Indicator */}
        <AnimatePresence>
          {isRecording && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="absolute top-4 right-4 bg-red-500 text-white px-3 py-1 rounded-full text-sm font-medium flex items-center"
            >
              <div className="w-2 h-2 bg-white rounded-full mr-2 animate-pulse" />
              Recording
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Control Buttons */}
      <div className="flex justify-center space-x-4 mb-6">
        <button
          onClick={onPlayAudio}
          disabled={isPlaying}
          className={`p-3 rounded-full transition-all ${
            isPlaying
              ? 'bg-blue-200 text-blue-800'
              : 'bg-blue-100 hover:bg-blue-200 text-blue-700'
          }`}
        >
          <Volume2 className="h-6 w-6" />
        </button>

        <button
          onClick={handleRecordClick}
          disabled={isPlaying}
          className={`relative p-4 rounded-full transition-all ${
            isRecording
              ? 'bg-red-500 hover:bg-red-600 text-white animate-pulse'
              : 'bg-primary-600 hover:bg-primary-700 text-white'
          }`}
        >
          {isRecording ? <MicOff className="h-8 w-8" /> : <Mic className="h-8 w-8" />}
          {isRecording && (
            <div className="absolute inset-0 rounded-full border-4 border-red-200 animate-ping" />
          )}
        </button>
      </div>

      {/* Status Text */}
      <div className="text-center mb-4">
        <p className="text-sm text-gray-600">
          {isRecording ? 'Recording... Speak clearly into your microphone' :
           isPlaying ? 'Playing native pronunciation...' :
           pronunciationScore !== undefined ? 'Analysis complete!' :
           'Click the microphone to start recording'}
        </p>
      </div>

      {/* Feedback Display */}
      <AnimatePresence>
        {pronunciationScore !== undefined && feedback && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`p-4 rounded-lg border ${
              pronunciationScore >= 80
                ? 'bg-green-50 border-green-200'
                : pronunciationScore >= 60
                ? 'bg-yellow-50 border-yellow-200'
                : 'bg-red-50 border-red-200'
            }`}
          >
            <div className="flex items-center mb-2">
              {pronunciationScore >= 80 ? (
                <CheckCircle className="h-5 w-5 text-green-600 mr-2" />
              ) : (
                <XCircle className="h-5 w-5 text-orange-600 mr-2" />
              )}
              <span className="font-semibold text-gray-900">
                Score: {pronunciationScore}/100
              </span>
            </div>
            <p className="text-sm text-gray-700">{feedback}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}