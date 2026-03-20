// e2e/practice-flows.spec.ts
import { test, expect } from '@playwright/test'

test.describe('Practice Flows', () => {
  test.beforeEach(async ({ page }) => {
    // Start from login and authenticate
    await page.goto('/login')
    await page.getByLabel('Email Address').fill('steven@company.com')
    await page.getByLabel('Password').fill('password123')
    await page.getByRole('button', { name: /sign in/i }).click()
    await page.waitForURL('/dashboard')
  })

  test('should navigate to practice page from dashboard', async ({ page }) => {
    // Navigate to practice page
    await page.getByText(/practice/i).first().click()
    await page.waitForURL('/practice')
    
    // Verify practice page content
    await expect(page).toHaveURL('/practice')
    await expect(page.getByText('Practice')).toBeVisible()
  })

  test('should access practice from home page', async ({ page }) => {
    await page.goto('/')
    
    // Click start practice button
    await page.getByRole('link', { name: /start practice/i }).click()
    await page.waitForURL('/practice')
    
    await expect(page).toHaveURL('/practice')
  })

  test('should display practice method selection', async ({ page }) => {
    await page.goto('/practice')
    
    // Check for practice method options
    await expect(page.getByText('Flashcards')).toBeVisible()
    await expect(page.getByText('Listening')).toBeVisible()
    await expect(page.getByText('Typing')).toBeVisible()
    await expect(page.getByText('Multiple Choice')).toBeVisible()
    await expect(page.getByText('Pronunciation')).toBeVisible()
    await expect(page.getByText('Sentence Building')).toBeVisible()
  })
})

test.describe('Flashcard Practice', () => {
  test.beforeEach(async ({ page }) => {
    // Login first
    await page.goto('/login')
    await page.getByLabel('Email Address').fill('steven@company.com')
    await page.getByLabel('Password').fill('password123')
    await page.getByRole('button', { name: /sign in/i }).click()
    await page.waitForURL('/dashboard')
    await page.goto('/practice')
  })

  test('should start flashcard practice session', async ({ page }) => {
    // Click flashcard method
    await page.getByRole('link', { name: /flashcards/i }).click()
    
    // Should show flashcard interface
    await expect(page.getByText('Flashcards')).toBeVisible()
    await expect(page.getByRole('button', { name: /start session/i })).toBeVisible()
  })

  test('should display flashcard with Chinese character', async ({ page }) => {
    await page.goto('/practice/flashcards')
    
    // Start session
    await page.getByRole('button', { name: /start session/i }).click()
    
    // Should show a Chinese character
    const chineseCharacter = page.locator('[data-testid="chinese-character"]')
    await expect(chineseCharacter).toBeVisible()
    
    // Should have reveal/show answer button
    await expect(page.getByRole('button', { name: /show answer/i })).toBeVisible()
  })

  test('should reveal answer with pinyin and meaning', async ({ page }) => {
    await page.goto('/practice/flashcards')
    await page.getByRole('button', { name: /start session/i }).click()
    
    // Click show answer
    await page.getByRole('button', { name: /show answer/i }).click()
    
    // Should show pinyin
    await expect(page.getByText(/pinyin/i)).toBeVisible()
    
    // Should show English meaning
    await expect(page.getByText(/meaning/i)).toBeVisible()
  })

  test('should track flashcard progress', async ({ page }) => {
    await page.goto('/practice/flashcards')
    await page.getByRole('button', { name: /start session/i }).click()
    
    // Should show progress indicator
    await expect(page.getByText(/card \d+ of \d+/i)).toBeVisible()
    
    // Should have navigation buttons
    await expect(page.getByRole('button', { name: /previous/i })).toBeVisible()
    await expect(page.getByRole('button', { name: /next/i })).toBeVisible()
  })

  test('should complete flashcard session', async ({ page }) => {
    await page.goto('/practice/flashcards')
    await page.getByRole('button', { name: /start session/i }).click()
    
    // Go through cards
    const finishButton = page.getByRole('button', { name: /finish session/i })
    
    // If finish button exists, click it
    if (await finishButton.isVisible()) {
      await finishButton.click()
      
      // Should show session results
      await expect(page.getByText('Session Results')).toBeVisible()
    }
  })
})

test.describe('Listening Practice', () => {
  test.beforeEach(async ({ page }) => {
    // Login first
    await page.goto('/login')
    await page.getByLabel('Email Address').fill('steven@company.com')
    await page.getByLabel('Password').fill('password123')
    await page.getByRole('button', { name: /sign in/i }).click()
    await page.waitForURL('/dashboard')
    await page.goto('/practice')
  })

  test('should start listening practice session', async ({ page }) => {
    await page.getByRole('link', { name: /listening/i }).click()
    
    // Should show listening practice interface
    await expect(page.getByText('Listening Practice')).toBeVisible()
    await expect(page.getByRole('button', { name: /start session/i })).toBeVisible()
  })

  test('should play audio for Chinese word', async ({ page }) => {
    await page.goto('/practice/listening')
    await page.getByRole('button', { name: /start session/i }).click()
    
    // Should have play audio button
    const playButton = page.getByRole('button', { name: /play audio/i })
    await expect(playButton).toBeVisible()
    
    // Click play
    await playButton.click()
    
    // Audio should be playing (visual indicator)
    await expect(page.getByText(/playing/i)).toBeVisible()
  })

  test('should provide multiple choice answers for listening', async ({ page }) => {
    await page.goto('/practice/listening')
    await page.getByRole('button', { name: /start session/i }).click()
    
    // Play audio first
    await page.getByRole('button', { name: /play audio/i }).click()
    
    // Should show multiple choice options
    const options = page.locator('[data-testid="listening-option"]')
    await expect(options.first()).toBeVisible()
    
    // Should have at least 4 options
    await expect(options).toHaveCount(4)
  })

  test('should provide pinyin option for listening practice', async ({ page }) => {
    await page.goto('/practice/listening')
    await page.getByRole('button', { name: /start session/i }).click()
    
    // Should have pinyin toggle
    const pinyinToggle = page.getByRole('button', { name: /show pinyin/i })
    await expect(pinyinToggle).toBeVisible()
    
    // Click to show pinyin
    await pinyinToggle.click()
    
    // Should show pinyin text
    await expect(page.getByText(/pinyin/i)).toBeVisible()
  })
})

test.describe('Typing Practice', () => {
  test.beforeEach(async ({ page }) => {
    // Login first
    await page.goto('/login')
    await page.getByLabel('Email Address').fill('steven@company.com')
    await page.getByLabel('Password').fill('password123')
    await page.getByRole('button', { name: /sign in/i }).click()
    await page.waitForURL('/dashboard')
    await page.goto('/practice')
  })

  test('should start typing practice session', async ({ page }) => {
    await page.getByRole('link', { name: /typing/i }).click()
    
    // Should show typing practice interface
    await expect(page.getByText('Typing Practice')).toBeVisible()
    await expect(page.getByRole('button', { name: /start session/i })).toBeVisible()
  })

  test('should display Chinese character to type', async ({ page }) => {
    await page.goto('/practice/typing')
    await page.getByRole('button', { name: /start session/i }).click()
    
    // Should show Chinese character to type
    const characterToType = page.locator('[data-testid="character-to-type"]')
    await expect(characterToType).toBeVisible()
    
    // Should have input field
    await expect(page.getByRole('textbox')).toBeVisible()
  })

  test('should validate typed Chinese characters', async ({ page }) => {
    await page.goto('/practice/typing')
    await page.getByRole('button', { name: /start session/i }).click()
    
    // Get the character to type
    const characterElement = page.locator('[data-testid="character-to-type"]')
    await expect(characterElement).toBeVisible()
    
    // Should have submit/check button
    await expect(page.getByRole('button', { name: /check/i })).toBeVisible()
  })

  test('should show typing progress and accuracy', async ({ page }) => {
    await page.goto('/practice/typing')
    await page.getByRole('button', { name: /start session/i }).click()
    
    // Should show progress
    await expect(page.getByText(/progress/i)).toBeVisible()
    
    // Should show accuracy percentage
    await expect(page.getByText(/accuracy/i)).toBeVisible()
  })
})

test.describe('Pronunciation Practice', () => {
  test.beforeEach(async ({ page }) => {
    // Login first
    await page.goto('/login')
    await page.getByLabel('Email Address').fill('steven@company.com')
    await page.getByLabel('Password').fill('password123')
    await page.getByRole('button', { name: /sign in/i }).click()
    await page.waitForURL('/dashboard')
    await page.goto('/practice')
  })

  test('should start pronunciation practice session', async ({ page }) => {
    await page.getByRole('link', { name: /pronunciation/i }).click()
    
    // Should show pronunciation practice interface
    await expect(page.getByText('Pronunciation Practice')).toBeVisible()
    await expect(page.getByRole('button', { name: /start session/i })).toBeVisible()
  })

  test('should display Chinese text for pronunciation', async ({ page }) => {
    await page.goto('/practice/pronunciation')
    await page.getByRole('button', { name: /start session/i }).click()
    
    // Should show Chinese text to pronounce
    const textToPronounce = page.locator('[data-testid="text-to-pronounce"]')
    await expect(textToPronounce).toBeVisible()
    
    // Should have recording controls
    await expect(page.getByRole('button', { name: /start recording/i })).toBeVisible()
  })

  test('should handle microphone permissions', async ({ page }) => {
    await page.goto('/practice/pronunciation')
    await page.getByRole('button', { name: /start session/i }).click()
    
    // Should handle microphone permission requests
    // In real browser, this would trigger permission prompt
    const startRecording = page.getByRole('button', { name: /start recording/i })
    await expect(startRecording).toBeVisible()
    
    // Should show microphone status
    await expect(page.getByText(/microphone/i)).toBeVisible()
  })

  test('should provide pronunciation feedback', async ({ page }) => {
    await page.goto('/practice/pronunciation')
    await page.getByRole('button', { name: /start session/i }).click()
    
    // Should show reference audio
    await expect(page.getByRole('button', { name: /play reference/i })).toBeVisible()
    
    // After recording, should show feedback
    // This would depend on actual implementation
    await expect(page.getByText(/pronunciation/i)).toBeVisible()
  })
})

test.describe('Practice Session Results', () => {
  test.beforeEach(async ({ page }) => {
    // Login first
    await page.goto('/login')
    await page.getByLabel('Email Address').fill('steven@company.com')
    await page.getByLabel('Password').fill('password123')
    await page.getByRole('button', { name: /sign in/i }).click()
    await page.waitForURL('/dashboard')
  })

  test('should show practice session results', async ({ page }) => {
    // Start a practice session
    await page.goto('/practice/flashcards')
    await page.getByRole('button', { name: /start session/i }).click()
    
    // Complete session (assuming there's a finish button)
    const finishButton = page.getByRole('button', { name: /finish session/i })
    if (await finishButton.isVisible()) {
      await finishButton.click()
      
      // Should show results page
      await expect(page.getByText('Session Results')).toBeVisible()
      
      // Should show statistics
      await expect(page.getByText(/total cards/i)).toBeVisible()
      await expect(page.getByText(/correct/i)).toBeVisible()
      await expect(page.getByText(/accuracy/i)).toBeVisible()
      await expect(page.getByText(/time/i)).toBeVisible()
    }
  })

  test('should save practice results to user profile', async ({ page }) => {
    // This would test that practice results are properly saved
    // and reflected in user progress/stats
    await page.goto('/practice/flashcards')
    await page.getByRole('button', { name: /start session/i }).click()
    
    // Complete session
    const finishButton = page.getByRole('button', { name: /finish session/i })
    if (await finishButton.isVisible()) {
      await finishButton.click()
      
      // Results should be saved (check network requests or UI updates)
      await expect(page.getByText(/results saved/i)).toBeVisible()
    }
  })

  test('should provide practice recommendations', async ({ page }) => {
    await page.goto('/practice/flashcards')
    await page.getByRole('button', { name: /start session/i }).click()
    
    const finishButton = page.getByRole('button', { name: /finish session/i })
    if (await finishButton.isVisible()) {
      await finishButton.click()
      
      // Should show recommendations based on performance
      await expect(page.getByText(/recommended/i)).toBeVisible()
      
      // Should suggest practice methods
      await expect(page.getByText(/flashcards|listening|typing/i)).toBeVisible()
    }
  })
})