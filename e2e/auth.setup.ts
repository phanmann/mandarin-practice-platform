// e2e/auth.setup.ts
import { test as setup, expect } from '@playwright/test'

const authFile = 'playwright/.auth/user.json'

setup('authenticate', async ({ page }) => {
  // Navigate to login page
  await page.goto('/login')
  
  // Wait for the login form to be visible
  await expect(page.getByText('Sign In')).toBeVisible()
  
  // Fill in the demo credentials
  await page.getByLabel('Email Address').fill('steven@company.com')
  await page.getByLabel('Password').fill('password123')
  
  // Click the sign in button
  await page.getByRole('button', { name: /sign in/i }).click()
  
  // Wait for the redirect to dashboard (or successful login)
  // Note: This might need adjustment based on actual auth implementation
  await page.waitForURL('/dashboard', { timeout: 10000 })
  
  // Verify we're logged in by checking for dashboard elements
  await expect(page.getByText('Dashboard')).toBeVisible()
  
  // Save the authentication state
  await page.context().storageState({ path: authFile })
})