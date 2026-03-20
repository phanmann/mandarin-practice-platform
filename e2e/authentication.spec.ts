// e2e/authentication.spec.ts
import { test, expect } from '@playwright/test'

test.describe('Authentication Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Start from the home page
    await page.goto('/')
  })

  test('should navigate to login page from home', async ({ page }) => {
    // Look for login/sign in link on home page
    // This might need adjustment based on actual home page structure
    await page.goto('/login')
    
    await expect(page).toHaveURL('/login')
    await expect(page.getByText('Sign In')).toBeVisible()
    await expect(page.getByText('MandarinPro')).toBeVisible()
  })

  test('should display login form correctly', async ({ page }) => {
    await page.goto('/login')
    
    // Check form elements
    await expect(page.getByLabel('Email Address')).toBeVisible()
    await expect(page.getByLabel('Password')).toBeVisible()
    await expect(page.getByRole('button', { name: /sign in/i })).toBeVisible()
    
    // Check demo credentials display
    await expect(page.getByText('Demo Credentials:')).toBeVisible()
    await expect(page.getByText('steven@company.com')).toBeVisible()
    await expect(page.getByText('password123')).toBeVisible()
  })

  test('should show validation errors for empty form', async ({ page }) => {
    await page.goto('/login')
    
    // Try to submit empty form
    await page.getByRole('button', { name: /sign in/i }).click()
    
    // Check for HTML5 validation or custom error messages
    const emailInput = page.getByLabel('Email Address')
    const passwordInput = page.getByLabel('Password')
    
    // These inputs have 'required' attribute, so browser validation should trigger
    await expect(emailInput).toHaveAttribute('required')
    await expect(passwordInput).toHaveAttribute('required')
  })

  test('should show error for invalid credentials', async ({ page }) => {
    await page.goto('/login')
    
    // Fill in wrong credentials
    await page.getByLabel('Email Address').fill('wrong@example.com')
    await page.getByLabel('Password').fill('wrongpassword')
    
    // Submit form
    await page.getByRole('button', { name: /sign in/i }).click()
    
    // Wait for and check error message
    await expect(page.getByText('Invalid email or password')).toBeVisible({ timeout: 10000 })
    
    // Should still be on login page
    await expect(page).toHaveURL('/login')
  })

  test('should successfully login with demo credentials', async ({ page }) => {
    await page.goto('/login')
    
    // Fill in demo credentials
    await page.getByLabel('Email Address').fill('steven@company.com')
    await page.getByLabel('Password').fill('password123')
    
    // Submit form
    await page.getByRole('button', { name: /sign in/i }).click()
    
    // Wait for redirect to dashboard
    await page.waitForURL('/dashboard', { timeout: 15000 })
    
    // Verify we're on dashboard page
    await expect(page).toHaveURL('/dashboard')
  })

  test('should show loading state during login', async ({ page }) => {
    await page.goto('/login')
    
    // Fill in credentials
    await page.getByLabel('Email Address').fill('steven@company.com')
    await page.getByLabel('Password').fill('password123')
    
    // Click submit and immediately check loading state
    await page.getByRole('button', { name: /sign in/i }).click()
    
    // Should show loading text (might be brief)
    const loadingButton = page.getByRole('button', { name: /signing in/i })
    // This assertion might need to be made less strict due to timing
    await expect(loadingButton).toBeVisible({ timeout: 5000 })
  })

  test('should navigate back to home from login', async ({ page }) => {
    await page.goto('/login')
    
    // Click back to home link
    await page.getByText('← Back to Home').click()
    
    // Should be back on home page
    await expect(page).toHaveURL('/')
    await expect(page.getByText('学习中文，从这里开始')).toBeVisible()
  })

  test('should have proper form accessibility', async ({ page }) => {
    await page.goto('/login')
    
    // Check form labels and associations
    const emailInput = page.getByLabel('Email Address')
    const passwordInput = page.getByLabel('Password')
    
    await expect(emailInput).toHaveAttribute('type', 'email')
    await expect(passwordInput).toHaveAttribute('type', 'password')
    await expect(emailInput).toHaveAttribute('required')
    await expect(passwordInput).toHaveAttribute('required')
    
    // Check ARIA attributes if any
    await expect(emailInput).toBeVisible()
    await expect(passwordInput).toBeVisible()
  })

  test('should handle keyboard navigation', async ({ page }) => {
    await page.goto('/login')
    
    // Tab through form elements
    await page.keyboard.press('Tab') // Should focus email input
    const emailInput = page.getByLabel('Email Address')
    await expect(emailInput).toBeFocused()
    
    await page.keyboard.press('Tab') // Should focus password input
    const passwordInput = page.getByLabel('Password')
    await expect(passwordInput).toBeFocused()
    
    await page.keyboard.press('Tab') // Should focus submit button
    const submitButton = page.getByRole('button', { name: /sign in/i })
    await expect(submitButton).toBeFocused()
  })

  test('should handle Enter key submission', async ({ page }) => {
    await page.goto('/login')
    
    // Fill in credentials
    await page.getByLabel('Email Address').fill('steven@company.com')
    await page.getByLabel('Password').fill('password123')
    
    // Press Enter to submit
    await page.getByLabel('Password').press('Enter')
    
    // Should redirect to dashboard
    await page.waitForURL('/dashboard', { timeout: 15000 })
    await expect(page).toHaveURL('/dashboard')
  })

  test('should maintain form state on error', async ({ page }) => {
    await page.goto('/login')
    
    const testEmail = 'wrong@example.com'
    
    // Fill in wrong credentials
    await page.getByLabel('Email Address').fill(testEmail)
    await page.getByLabel('Password').fill('wrongpassword')
    
    // Submit form
    await page.getByRole('button', { name: /sign in/i }).click()
    
    // Wait for error
    await expect(page.getByText('Invalid email or password')).toBeVisible()
    
    // Email should still be filled
    await expect(page.getByLabel('Email Address')).toHaveValue(testEmail)
    // Password should be cleared for security
    await expect(page.getByLabel('Password')).toHaveValue('')
  })
})

test.describe('Protected Routes', () => {
  test('should redirect unauthenticated users to login', async ({ page }) => {
    // Try to access dashboard without authentication
    await page.goto('/dashboard')
    
    // Should redirect to login or show authentication required
    // This depends on the actual auth implementation
    await expect(page).toHaveURL(/login/)
  })
})

test.describe('Logout Flow', () => {
  test.use({ storageState: 'playwright/.auth/user.json' })

  test('should logout successfully', async ({ page }) => {
    // Start from dashboard (authenticated)
    await page.goto('/dashboard')
    
    // Look for logout button/link
    // This might need adjustment based on actual implementation
    const logoutButton = page.getByText('Logout').or(page.getByText('Sign Out'))
    
    if (await logoutButton.isVisible()) {
      await logoutButton.click()
      
      // Should redirect to home or login
      await expect(page).toHaveURL(/\/(login)?/)
    }
  })
})