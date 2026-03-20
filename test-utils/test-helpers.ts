// test-utils/test-helpers.ts
import { PracticeWord, PracticeSession, PracticeSessionResults } from '../types'

/**
 * Helper function to create a mock practice word for testing
 */
export function createMockPracticeWord(overrides?: Partial<PracticeWord>): PracticeWord {
  return {
    id: `word-${Math.random().toString(36).substr(2, 9)}`,
    simplified: '你好',
    traditional: '你好',
    pinyin: 'nǐ hǎo',
    pronunciation: '/ni˨˩˦ hau˨˩˦/',
    meanings: [{
      definition: 'hello',
      partOfSpeech: 'interjection',
      context: 'greeting',
      examples: ['你好，很高兴见到你！']
    }],
    difficulty: 1,
    category: 'daily_life',
    hskLevel: 1,
    frequency: 100,
    tags: ['greeting', 'basic'],
    examples: [{
      id: 'example-1',
      sentence: '你好，很高兴见到你！',
      sentenceTraditional: '你好，很高興見到你！',
      pinyinSentence: 'nǐ hǎo, hěn gāo xìng jiàn dào nǐ!',
      translation: 'Hello, nice to meet you!',
      difficulty: 1
    }],
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides
  }
}

/**
 * Helper function to create a mock practice session for testing
 */
export function createMockPracticeSession(overrides?: Partial<PracticeSession>): PracticeSession {
  return {
    id: `session-${Math.random().toString(36).substr(2, 9)}`,
    userId: 'test-user',
    type: 'flashcards',
    words: [
      createMockPracticeWord(),
      createMockPracticeWord({ simplified: '谢谢', pinyin: 'xiè xie' }),
      createMockPracticeWord({ simplified: '再见', pinyin: 'zài jiàn' })
    ],
    startTime: new Date(),
    settings: {
      wordCount: 3,
      difficulty: [1, 2],
      categories: ['daily_life'],
      includeAudio: true,
      showPinyin: true,
      showTraditional: true,
      practiceMode: 'flashcard'
    },
    ...overrides
  }
}

/**
 * Helper function to create mock practice results for testing
 */
export function createMockPracticeResults(overrides?: Partial<PracticeSessionResults>): PracticeSessionResults {
  return {
    totalQuestions: 10,
    correctAnswers: 7,
    accuracy: 70,
    duration: 300, // 5 minutes
    wordsReviewed: ['word-1', 'word-2', 'word-3'],
    averageResponseTime: 1500, // 1.5 seconds
    mistakesByWord: {
      'word-1': 1,
      'word-2': 0,
      'word-3': 2
    },
    ...overrides
  }
}

/**
 * Helper function to validate Chinese characters
 */
export function isValidChineseCharacters(text: string): boolean {
  const chineseRegex = /^[\u4e00-\u9fff\u3400-\u4dbf\s]+$/
  return chineseRegex.test(text)
}

/**
 * Helper function to validate pinyin
 */
export function isValidPinyin(text: string): boolean {
  const pinyinRegex = /^[a-züāáǎàēéěèīíǐìōóǒòūúǔùüǖǘǚǜ\s]+$/i
  return pinyinRegex.test(text)
}

/**
 * Helper function to simulate typing Chinese characters
 */
export async function typeChineseCharacters(input: HTMLInputElement, text: string): Promise<void> {
  // Simulate typing each character
  for (const char of text) {
    const event = new Event('input', { bubbles: true })
    input.value += char
    input.dispatchEvent(event)
    
    // Small delay to simulate human typing
    await new Promise(resolve => setTimeout(resolve, 50))
  }
}

/**
 * Helper function to simulate speech recognition
 */
export function mockSpeechRecognition(result: string): void {
  // Mock the SpeechRecognition API
  const mockRecognition = {
    start: jest.fn(),
    stop: jest.fn(),
    addEventListener: jest.fn((event: string, handler: Function) => {
      if (event === 'result') {
        // Simulate result event
        setTimeout(() => {
          handler({
            results: [{
              [0]: { transcript: result }
            }]
          })
        }, 100)
      }
    }),
    removeEventListener: jest.fn()
  }

  // Override global SpeechRecognition
  global.SpeechRecognition = jest.fn(() => mockRecognition as any)
}

/**
 * Helper function to mock TTS API responses
 */
export function mockTTSResponse(success: boolean, audioUrl?: string): void {
  const mockFetch = jest.fn()
  
  if (success) {
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        success: true,
        audioUrl: audioUrl || 'https://example.com/audio.mp3',
        duration: 2.5
      })
    })
  } else {
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        success: false,
        error: 'Text parameter is required'
      })
    })
  }

  global.fetch = mockFetch
}

/**
 * Helper function to calculate practice accuracy
 */
export function calculateAccuracy(correct: number, total: number): number {
  if (total === 0) return 0
  return Math.round((correct / total) * 100)
}

/**
 * Helper function to format practice duration
 */
export function formatDuration(seconds: number): string {
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds % 60
  
  if (minutes > 0) {
    return `${minutes}m ${remainingSeconds}s`
  }
  return `${remainingSeconds}s`
}

/**
 * Helper function to validate practice settings
 */
export function validatePracticeSettings(settings: any): boolean {
  const requiredFields = ['wordCount', 'difficulty', 'categories']
  
  for (const field of requiredFields) {
    if (!settings[field]) {
      return false
    }
  }
  
  // Validate word count
  if (settings.wordCount <= 0 || settings.wordCount > 100) {
    return false
  }
  
  // Validate difficulty array
  if (!Array.isArray(settings.difficulty) || settings.difficulty.length === 0) {
    return false
  }
  
  // Validate categories array
  if (!Array.isArray(settings.categories) || settings.categories.length === 0) {
    return false
  }
  
  return true
}

/**
 * Helper function to create test user data
 */
export function createTestUser(overrides?: any) {
  return {
    id: 'test-user-1',
    email: 'test@example.com',
    name: 'Test User',
    image: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides
  }
}

/**
 * Helper function to create test session data
 */
export function createTestSession(overrides?: any) {
  return {
    user: createTestUser(),
    expires: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // 24 hours from now
    ...overrides
  }
}

/**
 * Helper function to wait for element to be visible and interactive
 */
export async function waitForElement(
  selector: string,
  timeout: number = 5000
): Promise<Element> {
  return new Promise((resolve, reject) => {
    const startTime = Date.now()
    
    const checkElement = () => {
      const element = document.querySelector(selector)
      
      if (element) {
        const rect = element.getBoundingClientRect()
        const isVisible = rect.width > 0 && rect.height > 0
        const isInteractive = !element.hasAttribute('disabled') && !element.hasAttribute('aria-disabled')
        
        if (isVisible && isInteractive) {
          resolve(element)
          return
        }
      }
      
      if (Date.now() - startTime > timeout) {
        reject(new Error(`Element ${selector} not found or not interactive within ${timeout}ms`))
        return
      }
      
      setTimeout(checkElement, 100)
    }
    
    checkElement()
  })
}

/**
 * Helper function to simulate network delay
 */
export function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}

/**
 * Helper function to create mock API response
 */
export function createMockApiResponse<T>(data: T, success: boolean = true) {
  return {
    success,
    data,
    ...(success ? {} : { error: 'An error occurred' })
  }
}