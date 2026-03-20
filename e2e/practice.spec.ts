import { test, expect } from '@playwright/test'
import { injectAxe, checkA11y } from '@axe-core/playwright'

test.describe('Practice Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Login before each test
    await page.goto('/login')
    await page.fill('input[type="email"]', 'steven@company.com')
    await page.fill('input[type="password"]', 'password123')
    await page.click('button[type="submit"]')
    await page.waitForURL('/dashboard')
  })

  test('should display practice interface correctly', async ({ page }) => {
    await page.goto('/practice')
    
    // Check main elements are present
    await expect(page.locator('h1')).toContainText('Pronunciation Practice')
    await expect(page.locator('text=你好')).toBeVisible()
    await expect(page.locator('text=nǐ hǎo')).toBeVisible()
    await expect(page.locator('text=Hello')).toBeVisible()
    
    // Check practice controls
    await expect(page.locator('button:has-text("Listen")')).toBeVisible()
    await expect(page.locator('button:has-text("Record")')).toBeVisible()
  })

  test('should play audio when listen button is clicked', async ({ page }) => {
    await page.goto('/practice')
    
    // Mock successful TTS response
    await page.route('/api/tts', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'audio/mpeg',
        body: Buffer.alloc(100) // Mock audio data
      })
    })
    
    // Click listen button
    await page.click('button:has-text("Listen")')
    
    // Should show loading state briefly
    await expect(page.locator('button:has-text("Loading...")')).toBeVisible({ timeout: 1000 })
  })

  test('should handle audio recording flow', async ({ page }) => {
    await page.goto('/practice')
    
    // Grant microphone permissions
    await page.context().grantPermissions(['microphone'])
    
    // Click record button
    await page.click('button:has-text("Record")')
    
    // Should show recording state
    await expect(page.locator('button:has-text("Stop")')).toBeVisible()
    await expect(page.locator('.animate-pulse')).toBeVisible() // Recording indicator
    
    // Stop recording
    await page.click('button:has-text("Stop")')
    
    // Should show analyzing state
    await expect(page.locator('text=Analyzing...')).toBeVisible()
    
    // Should eventually show score (mocked)
    await expect(page.locator('text=Score:')).toBeVisible({ timeout: 5000 })
  })

  test('should display progress tracking', async ({ page }) => {
    await page.goto('/practice')
    
    // Check progress elements
    await expect(page.locator('text=XP:')).toBeVisible()
    await expect(page.locator('text=Streak:')).toBeVisible()
    await expect(page.locator('text=Lessons Complete:')).toBeVisible()
  })

  test('should handle next word functionality', async ({ page }) => {
    await page.goto('/practice')
    
    const initialWord = await page.locator('.chinese-text').textContent()
    
    // Click next word button (if available after practice)
    await page.click('button:has-text("Next Word")')
    
    // Word should change
    const newWord = await page.locator('.chinese-text').textContent()
    expect(newWord).not.toBe(initialWord)
  })

  test('should be accessible', async ({ page }) => {
    await page.goto('/practice')
    
    // Inject axe accessibility checker
    await injectAxe(page)
    
    // Check for accessibility violations
    await checkA11y(page, null, {
      detailedReport: true,
      detailedReportOptions: { html: true }
    })
  })

  test('should handle keyboard navigation', async ({ page }) => {
    await page.goto('/practice')
    
    // Tab through interactive elements
    await page.keyboard.press('Tab') // Listen button
    await expect(page.locator('button:has-text("Listen")')).toBeFocused()
    
    await page.keyboard.press('Tab') // Record button
    await expect(page.locator('button:has-text("Record")')).toBeFocused()
    
    // Enter should activate focused button
    await page.keyboard.press('Enter')
    // Should activate recording (test implementation dependent)
  })

  test('should display error states gracefully', async ({ page }) => {
    await page.goto('/practice')
    
    // Mock TTS API failure
    await page.route('/api/tts', async route => {
      await route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Service unavailable' })
      })
    })
    
    // Try to play audio
    await page.click('button:has-text("Listen")')
    
    // Should show error message
    await expect(page.locator('text=Audio unavailable')).toBeVisible({ timeout: 3000 })
  })
})