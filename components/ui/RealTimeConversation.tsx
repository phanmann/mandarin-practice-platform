'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  MessageCircle, 
  Send, 
  Mic, 
  MicOff, 
  Volume2, 
  User, 
  Bot,
  Clock,
  CheckCircle,
  XCircle,
  RefreshCw,
  Settings,
  ChevronDown,
  ChevronUp
} from 'lucide-react'

interface ConversationMessage {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp: Date
  pronunciationScore?: number
  toneFeedback?: string[]
  suggestions?: string[]
  isLoading?: boolean
}

interface ConversationScenario {
  id: string
  title: string
  description: string
  difficulty: 'beginner' | 'intermediate' | 'advanced'
  category: 'business' | 'travel' | 'daily' | 'academic'
  context: string
  initialPrompt: string
  expectedResponses: string[]
  culturalNotes: string[]
}

interface RealTimeFeedback {
  isRecording: boolean
  audioLevel: number
  transcription: string
  pronunciationScore?: number
  toneAccuracy?: number
  fluencyScore?: number
}

export function RealTimeConversationInterface({
  scenario,
  onScenarioComplete,
  onBack,
  className = ''
}: {
  scenario: ConversationScenario
  onScenarioComplete: (score: number, feedback: string[]) => void
  onBack: () => void
  className?: string
}) {
  const [messages, setMessages] = useState<ConversationMessage[]>([])
  const [inputText, setInputText] = useState('')
  const [isRecording, setIsRecording] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [feedback, setFeedback] = useState<RealTimeFeedback>({
    isRecording: false,
    audioLevel: 0,
    transcription: ''
  })
  
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // Initialize conversation
  useEffect(() => {
    const initialMessage: ConversationMessage = {
      id: '1',
      role: 'assistant',
      content: scenario.initialPrompt,
      timestamp: new Date(),
      culturalNotes: scenario.culturalNotes
    }
    setMessages([initialMessage])
  }, [scenario])

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Simulate real-time audio level monitoring
  useEffect(() => {
    if (feedback.isRecording) {
      const interval = setInterval(() => {
        setFeedback(prev => ({
          ...prev,
          audioLevel: Math.random() * 100
        }))
      }, 100)
      return () => clearInterval(interval)
    }
  }, [feedback.isRecording])

  const handleSendMessage = async () => {
    if (!inputText.trim() || isLoading) return

    const userMessage: ConversationMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: inputText,
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setInputText('')
    setIsLoading(true)

    // Simulate AI response with analysis
    setTimeout(() => {
      const mockPronunciationScore = Math.floor(Math.random() * 30) + 70
      const mockToneFeedback = [
        'Good tone on first syllable',
        'Second tone could be more rising',
        'Overall pronunciation is clear'
      ]
      const mockSuggestions = [
        'Try to emphasize the rising tone more',
        'Practice the tone contour slowly',
        'Listen to the native pronunciation again'
      ]

      const assistantMessage: ConversationMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `很好！ (Hěn hǎo!) Good attempt. Let me provide some feedback on your pronunciation:`,
        timestamp: new Date(),
        pronunciationScore: mockPronunciationScore,
        toneFeedback: mockToneFeedback,
        suggestions: mockSuggestions
      }

      setMessages(prev => [...prev, assistantMessage])
      setIsLoading(false)
    }, 2000)
  }

  const handleRecordingToggle = () => {
    setIsRecording(!isRecording)
    setFeedback(prev => ({
      ...prev,
      isRecording: !isRecording
    }))

    if (!isRecording) {
      // Simulate speech recognition
      setTimeout(() => {
        setFeedback(prev => ({
          ...prev,
          transcription: '你好，我是学生',
          pronunciationScore: 85,
          toneAccuracy: 78,
          fluencyScore: 82
        }))
      }, 3000)
    }
  }

  const handleCompleteScenario = () => {
    const averageScore = messages
      .filter(m => m.role === 'assistant' && m.pronunciationScore)
      .reduce((acc, m) => acc + (m.pronunciationScore || 0), 0) / 
      messages.filter(m => m.role === 'assistant' && m.pronunciationScore).length || 75

    const feedback = [
      'Good engagement with the conversation scenario',
      'Pronunciation shows steady improvement',
      'Cultural context was well understood',
      'Keep practicing tone variations'
    ]

    onScenarioComplete(Math.round(averageScore), feedback)
  }

  const MessageBubble = ({ message }: { message: ConversationMessage }) => {
    const isUser = message.role === 'user'
    const hasFeedback = message.pronunciationScore || message.toneFeedback

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}
      >
        <div className={`flex ${isUser ? 'flex-row-reverse' : 'flex-row'} items-start max-w-xs`}>
          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
            isUser ? 'bg-primary-100 ml-2' : 'bg-gray-100 mr-2'
          }`}>
            {isUser ? (
              <User className="h-4 w-4 text-primary-600" />
            ) : (
              <Bot className="h-4 w-4 text-gray-600" />
            )}
          </div>
          
          <div className={`rounded-2xl px-4 py-2 ${
            isUser 
              ? 'bg-primary-600 text-white' 
              : 'bg-white border border-gray-200 text-gray-900'
          }`}>
            <p className="text-sm">{message.content}</p>
            
            {message.timestamp && (
              <p className={`text-xs mt-1 ${
                isUser ? 'text-primary-100' : 'text-gray-500'
              }`}>
                {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            )}

            {/* Pronunciation Feedback */}
            {hasFeedback && (
              <div className={`mt-2 p-2 rounded-lg ${
                isUser ? 'bg-primary-700' : 'bg-gray-50'
              }`}>
                {message.pronunciationScore && (
                  <div className="flex items-center justify-between mb-2">
                    <span className={`text-xs ${
                      isUser ? 'text-primary-100' : 'text-gray-600'
                    }`}>
                      Pronunciation Score
                    </span>
                    <span className={`text-sm font-bold ${
                      message.pronunciationScore >= 80 ? 'text-green-400' :
                      message.pronunciationScore >= 60 ? 'text-yellow-400' : 'text-red-400'
                    }`}>
                      {message.pronunciationScore}/100
                    </span>
                  </div>
                )}
                
                {message.toneFeedback && (
                  <div className="space-y-1">
                    <p className={`text-xs font-medium ${
                      isUser ? 'text-primary-100' : 'text-gray-700'
                    }`}>
                      Tone Feedback:
                    </p>
                    {message.toneFeedback.map((feedback, index) => (
                      <p key={index} className={`text-xs ${
                        isUser ? 'text-primary-100' : 'text-gray-600'
                      }`}>
                        • {feedback}
                      </p>
                    ))}
                  </div>
                )}
                
                {message.suggestions && (
                  <div className="mt-2 space-y-1">
                    <p className={`text-xs font-medium ${
                      isUser ? 'text-primary-100' : 'text-gray-700'
                    }`}>
                      Suggestions:
                    </p>
                    {message.suggestions.map((suggestion, index) => (
                      <p key={index} className={`text-xs ${
                        isUser ? 'text-primary-100' : 'text-gray-600'
                      }`}>
                        • {suggestion}
                      </p>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Cultural Notes */}
            {message.culturalNotes && (
              <div className="mt-2 p-2 bg-blue-50 rounded-lg border border-blue-200">
                <p className="text-xs font-medium text-blue-900 mb-1">Cultural Context:</p>
                {message.culturalNotes.map((note, index) => (
                  <p key={index} className="text-xs text-blue-700">
                    • {note}
                  </p>
                ))}
              </div>
            )}
          </div>
        </div>
      </motion.div>
    )
  }

  const AudioVisualizer = () => {
    if (!feedback.isRecording) return null

    return (
      <div className="flex items-center justify-center space-x-1 h-8">
        {[...Array(7)].map((_, i) => (
          <motion.div
            key={i}
            animate={{
              height: feedback.isRecording ? [8, 24 + (feedback.audioLevel / 100) * 16, 8] : 8,
            }}
            transition={{
              duration: 0.6,
              repeat: Infinity,
              delay: i * 0.1,
            }}
            className="w-1 bg-primary-500 rounded-full"
          />
        ))}
      </div>
    )
  }

  return (
    <div className={`min-h-screen bg-gray-50 ${className}`}>
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-4 py-3">
        <div className="flex items-center justify-between">
          <button
            onClick={onBack}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-900"
          >
            <ChevronDown className="h-5 w-5 rotate-90" />
            <span className="text-sm font-medium">Back</span>
          </button>
          
          <div className="text-center">
            <h1 className="text-lg font-semibold text-gray-900">{scenario.title}</h1>
            <p className="text-sm text-gray-600">{scenario.description}</p>
          </div>
          
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="p-2 text-gray-600 hover:text-gray-900"
          >
            <Settings className="h-5 w-5" />
          </button>
        </div>

        {/* Scenario Context */}
        <div className="mt-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
          <p className="text-sm text-blue-900">
            <strong>Context:</strong> {scenario.context}
          </p>
          <div className="flex items-center justify-between mt-2">
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
              scenario.difficulty === 'beginner' ? 'bg-green-100 text-green-800' :
              scenario.difficulty === 'intermediate' ? 'bg-yellow-100 text-yellow-800' :
              'bg-red-100 text-red-800'
            }`}>
              {scenario.difficulty}
            </span>
            <span className="text-xs text-blue-700">
              {scenario.category}
            </span>
          </div>
        </div>
      </div>

      {/* Settings Panel */}
      <AnimatePresence>
        {showSettings && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-white border-b border-gray-200 p-4"
          >
            <div className="grid grid-cols-2 gap-4">
              <button className="p-3 bg-gray-50 rounded-lg text-center hover:bg-gray-100 transition-colors">
                <Volume2 className="h-5 w-5 mx-auto mb-2 text-gray-600" />
                <span className="text-sm text-gray-700">Audio Settings</span>
              </button>
              <button className="p-3 bg-gray-50 rounded-lg text-center hover:bg-gray-100 transition-colors">
                <MessageCircle className="h-5 w-5 mx-auto mb-2 text-gray-600" />
                <span className="text-sm text-gray-700">Conversation History</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4">
        {messages.map((message) => (
          <MessageBubble key={message.id} message={message} />
        ))}
        
        {isLoading && (
          <div className="flex justify-start mb-4">
            <div className="flex items-start max-w-xs">
              <div className="w-8 h-8 rounded-full flex items-center justify-center bg-gray-100 mr-2">
                <Bot className="h-4 w-4 text-gray-600" />
              </div>
              <div className="bg-white border border-gray-200 rounded-2xl px-4 py-2">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                </div>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Real-time Feedback */}
      {feedback.isRecording && (
        <div className="px-4 py-3 bg-white border-t border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-900">Recording...</span>
            <AudioVisualizer />
          </div>
          {feedback.transcription && (
            <p className="text-sm text-gray-600 italic">{feedback.transcription}</p>
          )}
        </div>
      )}

      {/* Input Area */}
      <div className="bg-white border-t border-gray-200 px-4 py-4">
        <div className="flex items-end space-x-3">
          <button
            onClick={handleRecordingToggle}
            className={`p-3 rounded-full transition-colors ${
              isRecording
                ? 'bg-red-500 text-white animate-pulse'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {isRecording ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
          </button>
          
          <div className="flex-1">
            <input
              ref={inputRef}
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder="Type your response in Chinese..."
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              disabled={isLoading}
            />
          </div>
          
          <button
            onClick={handleSendMessage}
            disabled={!inputText.trim() || isLoading}
            className="p-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Send className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="bg-white border-t border-gray-200 px-4 py-3">
        <div className="flex space-x-3">
          <button
            onClick={handleCompleteScenario}
            className="flex-1 flex items-center justify-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            <CheckCircle className="h-4 w-4" />
            <span>Complete Scenario</span>
          </button>
          
          <button
            onClick={() => {
              setMessages([messages[0]])
              setInputText('')
            }}
            className="flex items-center justify-center space-x-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Restart</span>
          </button>
        </div>
      </div>
    </div>
  )
}

// Predefined conversation scenarios
export const conversationScenarios: ConversationScenario[] = [
  {
    id: 'business-intro',
    title: 'Business Introduction',
    description: 'Practice introducing yourself in a business context',
    difficulty: 'beginner',
    category: 'business',
    context: 'You are at a business conference in Shanghai. You need to introduce yourself to a potential business partner.',
    initialPrompt: '你好！欢迎来到上海。请问您贵姓？ (Hello! Welcome to Shanghai. May I ask your honorable surname?)',
    expectedResponses: ['我姓...', '我叫...', '我是...公司的'],
    culturalNotes: [
      'In Chinese business culture, it\'s polite to ask for someone\'s surname first',
      'Use formal language when meeting business partners',
      'Business cards are exchanged with both hands'
    ]
  },
  {
    id: 'restaurant-order',
    title: 'Restaurant Ordering',
    description: 'Order food at a Chinese restaurant',
    difficulty: 'intermediate',
    category: 'daily',
    context: 'You are at a traditional Chinese restaurant and need to order food for your table.',
    initialPrompt: '您好！请问您想点什么菜？ (Hello! What dishes would you like to order?)',
    expectedResponses: ['我要...', '请给我...', '有没有...'],
    culturalNotes: [
      'It\'s common to order several dishes to share',
      'Ask about recommendations if unsure',
      'Tea is usually served first'
    ]
  },
  {
    id: 'meeting-discussion',
    title: 'Meeting Discussion',
    description: 'Participate in a business meeting discussion',
    difficulty: 'advanced',
    category: 'business',
    context: 'You are in a business meeting discussing a new project proposal.',
    initialPrompt: '关于这个新项目，大家有什么看法？ (Regarding this new project, what are everyone\'s thoughts?)',
    expectedResponses: ['我认为...', '我建议...', '我同意...'],
    culturalNotes: [
      'Express opinions respectfully in meetings',
      'Use diplomatic language when disagreeing',
      'Hierarchy is important in Chinese business culture'
    ]
  }
]