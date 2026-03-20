import { test, expect } from '@playwright/test'

test.describe('Authentication Flow', () => {
  test('should redirect to login when accessing protected route', async ({ page }) => {
    await page.goto('/dashboard')
    await expect(page).toHaveURL('/login')
  })

  test('should allow login with valid credentials', async ({ page }) => {
    await page.goto('/login')
    
    // Fill in login form
    await page.fill('input[type="email"]', 'steven@company.com')
    await page.fill('input[type="password"]', 'password123')
    
    // Submit form
    await page.click('button[type="submit"]')
    
    // Should redirect to dashboard
    await expect(page).toHaveURL('/dashboard')
    
    // Should show user content
    await expect(page.locator('text=Welcome back')).toBeVisible()
  })

  test('should show error with invalid credentials', async ({ page }) => {
    await page.goto('/login')
    
    // Fill in invalid credentials
    await page.fill('input[type="email"]', 'invalid@example.com')
    await page.fill('input[type="password"]', 'wrongpassword')
    
    // Submit form
    await page.click('button[type="submit"]')
    
    // Should show error message
    await expect(page.locator('text=Invalid email or password')).toBeVisible()
    
    // Should stay on login page
    await expect(page).toHaveURL('/login')
  })

  test('should protect practice route when not logged in', async ({ page }) => {
    await page.goto('/practice')
    await expect(page).toHaveURL('/login')
  })

  test('should allow access to practice route when logged in', async ({ page }) => {
    // Login first
    await page.goto('/login')
    await page.fill('input[type="email"]', 'steven@company.com')
    await page.fill('input[type="password"]', 'password123')
    await page.click('button[type="submit"]')
    
    // Navigate to practice
    await page.goto('/practice')
    await expect(page).toHaveURL('/practice')
    
    // Should show practice content
    await expect(page.locator('text=Pronunciation Practice')).toBeVisible()
  })

  test('should display loading state during login', async ({ page }) => {
    await page.goto('/login')
    
    await page.fill('input[type="email"]', 'steven@company.com')
    await page.fill('input[type="password"]', 'password123')
    
    // Intercept the login request to add delay
    await page.route('/api/auth/callback/credentials', async route => {
      await new Promise(resolve => setTimeout(resolve, 1000))
      await route.continue()
    })
    
    // Click submit and check for loading state
    await page.click('button[type="submit"]')
    await expect(page.locator('text=Signing In...')).toBeVisible()
    await expect(page.locator('.animate-spin')).toBeVisible()
  })
})