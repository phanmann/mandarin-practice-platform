'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { TrendingUp, TrendingDown, Minus, CornerDownRight } from 'lucide-react'

interface ToneData {
  tone: number // 1-4 for Mandarin tones
  accuracy: number // 0-100
  confidence: number // 0-100
  waveform: number[] // Audio waveform data
  pitch: number[] // Pitch contour data
}

interface ToneVisualizationProps {
  toneData: ToneData
  currentTone?: number
  showComparison?: boolean
  interactive?: boolean
  onToneSelect?: (tone: number) => void
  className?: string
}

export function ToneVisualization({
  toneData,
  currentTone,
  showComparison = false,
  interactive = false,
  onToneSelect,
  className = ''
}: ToneVisualizationProps) {
  const [selectedTone, setSelectedTone] = useState<number | null>(currentTone || null)
  const [animationProgress, setAnimationProgress] = useState(0)

  const tones = [
    { number: 1, name: 'First Tone', description: 'High level', icon: Minus, color: '#10b981' },
    { number: 2, name: 'Second Tone', description: 'Rising', icon: TrendingUp, color: '#f59e0b' },
    { number: 3, name: 'Third Tone', description: 'Dipping', icon: CornerDownRight, color: '#8b5cf6' },
    { number: 4, name: 'Fourth Tone', description: 'Falling', icon: TrendingDown, color: '#ef4444' }
  ]

  // Tone contour data for visualization
  const toneContours = {
    1: [50, 50, 50, 50, 50, 50, 50, 50, 50, 50], // High level
    2: [30, 35, 40, 45, 50, 55, 60, 65, 70, 75], // Rising
    3: [50, 45, 40, 35, 30, 25, 30, 35, 40, 45], // Dipping
    4: [70, 65, 60, 55, 50, 45, 40, 35, 30, 25]  // Falling
  }

  useEffect(() => {
    if (currentTone) {
      setSelectedTone(currentTone)
    }
  }, [currentTone])

  useEffect(() => {
    const interval = setInterval(() => {
      setAnimationProgress(prev => (prev + 1) % 100)
    }, 50)

    return () => clearInterval(interval)
  }, [])

  const handleToneClick = (tone: number) => {
    if (interactive) {
      setSelectedTone(tone)
      onToneSelect?.(tone)
    }
  }

  const drawToneContour = (tone: number, canvas: HTMLCanvasElement, isUserContour = false) => {
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const width = canvas.width
    const height = canvas.height
    const contour = toneContours[tone as keyof typeof toneContours] || toneContours[1]
    const userContour = isUserContour ? toneData.pitch : contour

    ctx.clearRect(0, 0, width, height)

    // Draw grid
    ctx.strokeStyle = '#e5e7eb'
    ctx.lineWidth = 1
    ctx.setLineDash([5, 5])
    
    for (let i = 0; i <= 10; i++) {
      const x = (i / 10) * width
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, height)
      ctx.stroke()
    }

    for (let i = 0; i <= 5; i++) {
      const y = (i / 5) * height
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(width, y)
      ctx.stroke()
    }

    ctx.setLineDash([])

    // Draw reference contour
    if (!isUserContour || showComparison) {
      ctx.strokeStyle = tones[tone - 1].color
      ctx.lineWidth = 3
      ctx.globalAlpha = 0.6

      ctx.beginPath()
      contour.forEach((point, index) => {
        const x = (index / (contour.length - 1)) * width
        const y = height - (point / 100) * height
        if (index === 0) {
          ctx.moveTo(x, y)
        } else {
          ctx.lineTo(x, y)
        }
      })
      ctx.stroke()
    }

    // Draw user contour
    if (isUserContour) {
      ctx.strokeStyle = '#3b82f6'
      ctx.lineWidth = 4
      ctx.globalAlpha = 1

      ctx.beginPath()
      userContour.forEach((point, index) => {
        const x = (index / (userContour.length - 1)) * width
        const y = height - (point / 100) * height
        if (index === 0) {
          ctx.moveTo(x, y)
        } else {
          ctx.lineTo(x, y)
        }
      })
      ctx.stroke()

      // Add accuracy indicators
      if (toneData.accuracy > 0) {
        const accuracyColor = toneData.accuracy >= 80 ? '#10b981' :
                             toneData.accuracy >= 60 ? '#f59e0b' : '#ef4444'
        
        ctx.fillStyle = accuracyColor
        ctx.globalAlpha = 0.3
        
        userContour.forEach((point, index) => {
          const x = (index / (userContour.length - 1)) * width
          const y = height - (point / 100) * height
          const radius = 3 + (toneData.accuracy / 100) * 5
          
          ctx.beginPath()
          ctx.arc(x, y, radius, 0, 2 * Math.PI)
          ctx.fill()
        })
      }
    }

    ctx.globalAlpha = 1
  }

  const ToneContourCanvas = ({ tone, isUserContour = false }: { tone: number, isUserContour?: boolean }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null)

    useEffect(() => {
      const canvas = canvasRef.current
      if (!canvas) return

      drawToneContour(tone, canvas, isUserContour)
    }, [tone, isUserContour, toneData])

    return (
      <canvas
        ref={canvasRef}
        width={300}
        height={150}
        className="w-full h-auto border border-gray-200 rounded-lg"
      />
    )
  }

  const ToneCard = ({ tone }: { tone: typeof tones[0] }) => {
    const isSelected = selectedTone === tone.number
    const accuracy = toneData.tone === tone.number ? toneData.accuracy : 0

    return (
      <motion.div
        whileHover={{ scale: interactive ? 1.02 : 1 }}
        whileTap={{ scale: interactive ? 0.98 : 1 }}
        className={`
          p-4 rounded-xl border-2 transition-all cursor-pointer
          ${isSelected 
            ? `border-2 shadow-lg` 
            : 'border-gray-200 hover:border-gray-300'
          }
        `}
        style={{
          borderColor: isSelected ? tone.color : undefined,
          backgroundColor: isSelected ? `${tone.color}10` : undefined
        }}
        onClick={() => handleToneClick(tone.number)}
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2">
            <tone.icon 
              className="h-5 w-5" 
              style={{ color: tone.color }}
            />
            <span className="font-semibold text-gray-900">{tone.name}</span>
          </div>
          {accuracy > 0 && (
            <div className={`px-2 py-1 rounded-full text-xs font-medium ${
              accuracy >= 80 ? 'bg-green-100 text-green-800' :
              accuracy >= 60 ? 'bg-yellow-100 text-yellow-800' :
              'bg-red-100 text-red-800'
            }`}>
              {accuracy}%
            </div>
          )}
        </div>
        
        <p className="text-sm text-gray-600 mb-3">{tone.description}</p>
        
        <div className="mb-3">
          <ToneContourCanvas tone={tone.number} />
        </div>

        {isUserContour && toneData.tone === tone.number && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Accuracy</span>
              <span className="font-medium">{toneData.accuracy}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className={`h-2 rounded-full ${
                  toneData.accuracy >= 80 ? 'bg-green-500' :
                  toneData.accuracy >= 60 ? 'bg-yellow-500' :
                  'bg-red-500'
                }`}
                style={{ width: `${toneData.accuracy}%` }}
              />
            </div>
          </div>
        )}
      </motion.div>
    )
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Tone Grid */}
      <div className="grid md:grid-cols-2 gap-4">
        {tones.map(tone => (
          <ToneCard key={tone.number} tone={tone} />
        ))}
      </div>

      {/* User Performance Visualization */}
      {toneData.tone && (
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Your Performance - {tones[toneData.tone - 1].name}
          </h3>
          
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-gray-700 mb-3">Your Pronunciation</h4>
              <ToneContourCanvas tone={toneData.tone} isUserContour={true} />
            </div>
            
            {showComparison && (
              <div>
                <h4 className="font-medium text-gray-700 mb-3">Reference (Native Speaker)</h4>
                <ToneContourCanvas tone={toneData.tone} isUserContour={false} />
              </div>
            )}
          </div>

          <div className="mt-6 grid grid-cols-3 gap-4">
            <div className="text-center p-3 bg-gray-50 rounded-lg">
              <div className="text-2xl font-bold text-gray-900">{toneData.accuracy}%</div>
              <div className="text-sm text-gray-600">Accuracy</div>
            </div>
            <div className="text-center p-3 bg-gray-50 rounded-lg">
              <div className="text-2xl font-bold text-gray-900">{toneData.confidence}%</div>
              <div className="text-sm text-gray-600">Confidence</div>
            </div>
            <div className="text-center p-3 bg-gray-50 rounded-lg">
              <div className="text-2xl font-bold text-gray-900">{toneData.tone}</div>
              <div className="text-sm text-gray-600">Tone Number</div>
            </div>
          </div>
        </div>
      )}

      {/* Real-time Feedback */}
      <AnimatePresence>
        {toneData.accuracy > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`p-4 rounded-lg border ${
              toneData.accuracy >= 80
                ? 'bg-green-50 border-green-200'
                : toneData.accuracy >= 60
                ? 'bg-yellow-50 border-yellow-200'
                : 'bg-red-50 border-red-200'
            }`}
          >
            <div className="flex items-center">
              {toneData.accuracy >= 80 ? (
                <TrendingUp className="h-5 w-5 text-green-600 mr-2" />
              ) : (
                <TrendingDown className="h-5 w-5 text-orange-600 mr-2" />
              )}
              <div>
                <div className="font-medium text-gray-900">
                  {toneData.accuracy >= 80 ? 'Excellent!' :
                   toneData.accuracy >= 60 ? 'Good effort!' : 'Keep practicing!'}
                </div>
                <div className="text-sm text-gray-600">
                  {toneData.accuracy >= 80
                    ? 'Your tone pronunciation is very accurate.'
                    : toneData.accuracy >= 60
                    ? 'You\'re getting close. Focus on the tone contour.'
                    : 'Try to match the reference tone pattern more closely.'}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}