// test-utils/mocks.ts
import { PracticeWord, DifficultyLevel, WordCategory, PartOfSpeech, PracticeType } from '../types'

export const mockPracticeWords: PracticeWord[] = [
  {
    id: 'word-1',
    simplified: '你好',
    traditional: '你好',
    pinyin: 'nǐ hǎo',
    pronunciation: '/ni˨˩˦ hau˨˩˦/',
    meanings: [{
      definition: 'hello',
      partOfSpeech: PartOfSpeech.INTERJECTION,
      context: 'greeting',
      examples: ['你好，很高兴见到你！']
    }],
    difficulty: DifficultyLevel.VERY_EASY,
    category: WordCategory.DAILY_LIFE,
    hskLevel: 1,
    frequency: 100,
    tags: ['greeting', 'basic'],
    examples: [{
      id: 'example-1',
      sentence: '你好，很高兴见到你！',
      sentenceTraditional: '你好，很高興見到你！',
      pinyinSentence: 'nǐ hǎo, hěn gāo xìng jiàn dào nǐ!',
      translation: 'Hello, nice to meet you!',
      difficulty: DifficultyLevel.VERY_EASY
    }],
    audioUrl: '/audio/ni-hao.mp3',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01')
  },
  {
    id: 'word-2',
    simplified: '谢谢',
    traditional: '謝謝',
    pinyin: 'xiè xie',
    pronunciation: '/ɕjɛ˥˩ ɕjɛ˥/',
    meanings: [{
      definition: 'thank you',
      partOfSpeech: PartOfSpeech.INTERJECTION,
      context: 'politeness',
      examples: ['谢谢你的帮助！']
    }],
    difficulty: DifficultyLevel.VERY_EASY,
    category: WordCategory.DAILY_LIFE,
    hskLevel: 1,
    frequency: 95,
    tags: ['politeness', 'basic'],
    examples: [{
      id: 'example-2',
      sentence: '谢谢你的帮助！',
      sentenceTraditional: '謝謝你的幫助！',
      pinyinSentence: 'xiè xie nǐ de bāng zhù!',
      translation: 'Thank you for your help!',
      difficulty: DifficultyLevel.VERY_EASY
    }],
    audioUrl: '/audio/xie-xie.mp3',
    createdAt: new Date('2024-01-02'),
    updatedAt: new Date('2024-01-02')
  },
  {
    id: 'word-3',
    simplified: '学习',
    traditional: '學習',
    pinyin: 'xué xí',
    pronunciation: '/ɕɥɛ˧˥ ɕi˧˥/',
    meanings: [{
      definition: 'to study',
      partOfSpeech: PartOfSpeech.VERB,
      context: 'education',
      examples: ['我喜欢学习中文。']
    }],
    difficulty: DifficultyLevel.EASY,
    category: WordCategory.ACADEMIC,
    hskLevel: 2,
    frequency: 80,
    tags: ['education', 'study'],
    examples: [{
      id: 'example-3',
      sentence: '我喜欢学习中文。',
      sentenceTraditional: '我喜歡學習中文。',
      pinyinSentence: 'wǒ xǐ huān xué xí zhōng wén.',
      translation: 'I like studying Chinese.',
      difficulty: DifficultyLevel.EASY
    }],
    audioUrl: '/audio/xue-xi.mp3',
    createdAt: new Date('2024-01-03'),
    updatedAt: new Date('2024-01-03')
  }
]

export const mockUser = {
  id: 'user-1',
  email: 'steven@company.com',
  name: 'Steven Chen',
  image: null,
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01')
}

export const mockSession = {
  user: mockUser,
  expires: '2024-12-31T23:59:59.999Z'
}

export const mockPracticeSession = {
  id: 'session-1',
  userId: 'user-1',
  type: PracticeType.FLASHCARDS,
  words: mockPracticeWords,
  startTime: new Date('2024-01-15T10:00:00Z'),
  settings: {
    wordCount: 3,
    difficulty: [DifficultyLevel.VERY_EASY, DifficultyLevel.EASY],
    categories: [WordCategory.DAILY_LIFE, WordCategory.ACADEMIC],
    includeAudio: true,
    showPinyin: true,
    showTraditional: true,
    practiceMode: 'flashcard' as const
  }
}

export const mockPracticeResults = {
  totalQuestions: 3,
  correctAnswers: 2,
  accuracy: 66.67,
  duration: 300, // 5 minutes
  wordsReviewed: ['word-1', 'word-2', 'word-3'],
  averageResponseTime: 1000, // 1 second
  mistakesByWord: {
    'word-1': 0,
    'word-2': 1,
    'word-3': 0
  }
}

// Mock API responses
export const mockApiResponses = {
  createPracticeSession: {
    success: true,
    data: mockPracticeSession
  },
  
  submitPracticeResults: {
    success: true,
    data: {
      sessionId: 'session-1',
      results: mockPracticeResults
    }
  },
  
  getPracticeWords: {
    success: true,
    data: mockPracticeWords
  },
  
  getUserProgress: {
    success: true,
    data: {
      totalWordsLearned: 156,
      currentStreak: 7,
      longestStreak: 21,
      totalPracticeTime: 2340,
      averageAccuracy: 87.5,
      level: 'intermediate',
      experiencePoints: 2150
    }
  }
}

// Mock TTS responses
export const mockTtsResponses = {
  success: {
    success: true,
    audioUrl: 'https://example.com/audio/ni-hao.mp3',
    duration: 2.5,
    format: 'mp3'
  },
  
  error: {
    success: false,
    error: 'Text parameter is required'
  }
}

// Mock speech recognition
export const mockSpeechRecognition = {
  supported: true,
  language: 'zh-CN',
  interimResults: true,
  continuous: false,
  maxAlternatives: 1
}

// Mock browser APIs
export const mockBrowserAPIs = {
  speechSynthesis: {
    voices: [
      { name: 'zh-CN-XiaoxiaoNeural', lang: 'zh-CN' },
      { name: 'zh-CN-YunxiNeural', lang: 'zh-CN' }
    ],
    speaking: false,
    paused: false
  },
  
  speechRecognition: {
    supported: true,
    languages: ['zh-CN', 'zh-TW', 'en-US']
  },
  
  webAudio: {
    supported: true,
    sampleRate: 44100,
    channels: 2
  }
}