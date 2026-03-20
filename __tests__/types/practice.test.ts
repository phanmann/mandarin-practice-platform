// __tests__/types/practice.test.ts
import { describe, expect, it } from '@jest/globals'
import { 
  DifficultyLevel, 
  WordCategory, 
  PartOfSpeech, 
  PracticeType 
} from '../../types/index'

describe('Practice Types', () => {
  describe('DifficultyLevel enum', () => {
    it('should have correct numeric values', () => {
      expect(DifficultyLevel.VERY_EASY).toBe(1)
      expect(DifficultyLevel.EASY).toBe(2)
      expect(DifficultyLevel.MEDIUM).toBe(3)
      expect(DifficultyLevel.HARD).toBe(4)
      expect(DifficultyLevel.VERY_HARD).toBe(5)
    })

    it('should provide all difficulty levels', () => {
      const difficulties = Object.values(DifficultyLevel).filter(v => typeof v === 'number')
      expect(difficulties).toHaveLength(5)
      expect(Math.min(...difficulties)).toBe(1)
      expect(Math.max(...difficulties)).toBe(5)
    })
  })

  describe('WordCategory enum', () => {
    it('should include essential vocabulary categories', () => {
      const expectedCategories = [
        'animals', 'colors', 'family', 'food', 'numbers',
        'time', 'weather', 'emotions', 'transportation', 'clothing',
        'body_parts', 'professions', 'hobbies', 'technology', 'business',
        'academic', 'daily_life', 'travel'
      ]

      expectedCategories.forEach(category => {
        expect(Object.values(WordCategory)).toContain(category)
      })
    })

    it('should have consistent naming convention', () => {
      Object.values(WordCategory).forEach(category => {
        expect(category).toMatch(/^[a-z]+(_[a-z]+)*$/)
        expect(category).not.toContain(' ')
        expect(category).not.toContain('-')
      })
    })
  })

  describe('PartOfSpeech enum', () => {
    it('should include all major parts of speech', () => {
      const expectedParts = [
        'noun', 'verb', 'adjective', 'adverb', 'pronoun',
        'preposition', 'conjunction', 'interjection', 'measure_word', 'particle'
      ]

      expectedParts.forEach(part => {
        expect(Object.values(PartOfSpeech)).toContain(part)
      })
    })

    it('should include Chinese-specific parts of speech', () => {
      expect(Object.values(PartOfSpeech)).toContain('measure_word')
      expect(Object.values(PartOfSpeech)).toContain('particle')
    })
  })

  describe('PracticeType enum', () => {
    it('should include all practice methods', () => {
      const expectedTypes = [
        'flashcards', 'multiple_choice', 'typing_practice',
        'listening_practice', 'pronunciation_practice',
        'sentence_building', 'translation'
      ]

      expectedTypes.forEach(type => {
        expect(Object.values(PracticeType)).toContain(type)
      })
    })

    it('should use consistent naming convention', () => {
      Object.values(PracticeType).forEach(type => {
        expect(type).toMatch(/^[a-z]+(_[a-z]+)*$/)
        expect(type).not.toContain(' ')
        expect(type).not.toContain('-')
      })
    })
  })

  describe('PracticeWord structure', () => {
    it('should validate required fields for practice words', () => {
      const mockWord = global.createMockPracticeWord()

      expect(mockWord).toHaveProperty('id')
      expect(mockWord).toHaveProperty('simplified')
      expect(mockWord).toHaveProperty('pinyin')
      expect(mockWord).toHaveProperty('pronunciation')
      expect(mockWord).toHaveProperty('meanings')
      expect(mockWord).toHaveProperty('difficulty')
      expect(mockWord).toHaveProperty('category')

      expect(typeof mockWord.id).toBe('string')
      expect(typeof mockWord.simplified).toBe('string')
      expect(typeof mockWord.pinyin).toBe('string')
      expect(Array.isArray(mockWord.meanings)).toBe(true)
    })

    it('should validate Chinese characters in simplified field', () => {
      const mockWord = global.createMockPracticeWord()
      expect(mockWord.simplified).toBeValidChineseCharacters()
    })

    it('should validate pinyin format', () => {
      const mockWord = global.createMockPracticeWord()
      expect(mockWord.pinyin).toBeValidPinyin()
    })

    it('should have valid difficulty level', () => {
      const mockWord = global.createMockPracticeWord()
      expect(mockWord.difficulty).toBeGreaterThanOrEqual(1)
      expect(mockWord.difficulty).toBeLessThanOrEqual(5)
      expect(Object.values(DifficultyLevel)).toContain(mockWord.difficulty)
    })

    it('should have valid HSK level when present', () => {
      const mockWord = global.createMockPracticeWord()
      if (mockWord.hskLevel) {
        expect(mockWord.hskLevel).toBeGreaterThanOrEqual(1)
        expect(mockWord.hskLevel).toBeLessThanOrEqual(6)
      }
    })
  })

  describe('WordMeaning structure', () => {
    it('should validate meaning structure', () => {
      const mockWord = global.createMockPracticeWord()
      const meaning = mockWord.meanings[0]

      expect(meaning).toHaveProperty('definition')
      expect(meaning).toHaveProperty('partOfSpeech')
      expect(typeof meaning.definition).toBe('string')
      expect(Object.values(PartOfSpeech)).toContain(meaning.partOfSpeech)
    })
  })

  describe('PracticeExample structure', () => {
    it('should validate example structure', () => {
      const mockWord = global.createMockPracticeWord()
      const example = mockWord.examples[0]

      expect(example).toHaveProperty('id')
      expect(example).toHaveProperty('sentence')
      expect(example).toHaveProperty('pinyinSentence')
      expect(example).toHaveProperty('translation')
      expect(example).toHaveProperty('difficulty')

      expect(typeof example.id).toBe('string')
      expect(typeof example.sentence).toBe('string')
      expect(typeof example.pinyinSentence).toBe('string')
      expect(typeof example.translation).toBe('string')
    })

    it('should have valid sentence in Chinese', () => {
      const mockWord = global.createMockPracticeWord()
      const example = mockWord.examples[0]
      expect(example.sentence).toBeValidChineseCharacters()
    })

    it('should have valid pinyin sentence', () => {
      const mockWord = global.createMockPracticeWord()
      const example = mockWord.examples[0]
      expect(example.pinyinSentence).toBeValidPinyin()
    })
  })

  describe('Practice session validation', () => {
    it('should validate accuracy percentage', () => {
      const validAccuracies = [0, 25.5, 50, 75.8, 100]
      const invalidAccuracies = [-10, 110, -0.1, 100.1]

      validAccuracies.forEach(accuracy => {
        expect(accuracy).toBeGreaterThanOrEqual(0)
        expect(accuracy).toBeLessThanOrEqual(100)
      })

      invalidAccuracies.forEach(accuracy => {
        expect(accuracy < 0 || accuracy > 100).toBe(true)
      })
    })

    it('should validate practice settings', () => {
      const mockSettings = {
        duration: 1800, // 30 minutes in seconds
        wordCount: 20,
        difficulty: [DifficultyLevel.EASY, DifficultyLevel.MEDIUM],
        categories: [WordCategory.DAILY_LIFE, WordCategory.FOOD],
        includeAudio: true,
        showPinyin: true,
        showTraditional: false,
        practiceMode: 'flashcard' as const
      }

      expect(mockSettings.wordCount).toBeGreaterThan(0)
      expect(Array.isArray(mockSettings.difficulty)).toBe(true)
      expect(Array.isArray(mockSettings.categories)).toBe(true)
      expect(typeof mockSettings.includeAudio).toBe('boolean')
      expect(['flashcard', 'quiz', 'typing', 'listening']).toContain(mockSettings.practiceMode)
    })
  })

  describe('Data consistency', () => {
    it('should maintain consistent data relationships', () => {
      const mockWord = global.createMockPracticeWord()
      
      // Difficulty should be consistent between word and examples
      mockWord.examples.forEach(example => {
        expect(example.difficulty).toBeLessThanOrEqual(mockWord.difficulty + 1)
        expect(example.difficulty).toBeGreaterThanOrEqual(mockWord.difficulty - 1)
      })
    })

    it('should have reasonable frequency scores', () => {
      const mockWord = global.createMockPracticeWord()
      expect(mockWord.frequency).toBeGreaterThan(0)
      expect(mockWord.frequency).toBeLessThanOrEqual(1000)
    })
  })
})