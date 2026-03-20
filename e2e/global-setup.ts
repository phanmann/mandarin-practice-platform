// e2e/global-setup.ts
import { chromium, FullConfig } from '@playwright/test'

async function globalSetup(config: FullConfig) {
  console.log('🚀 Starting global setup for E2E tests...')
  
  // Launch browser for setup
  const browser = await chromium.launch()
  const page = await browser.newPage()
  
  try {
    // Navigate to the app to ensure it's running
    await page.goto(process.env.BASE_URL || 'http://localhost:3000')
    await page.waitForSelector('text=Mandarin Practice', { timeout: 30000 })
    
    console.log('✅ Application is running and accessible')
    
    // You can add database seeding, user setup, or other global setup here
    // For example, creating test users, setting up test data, etc.
    
  } catch (error) {
    console.error('❌ Global setup failed:', error)
    throw error
  } finally {
    await browser.close()
  }
  
  console.log('✅ Global setup completed successfully')
}

export default globalSetup