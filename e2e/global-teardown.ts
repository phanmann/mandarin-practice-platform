// e2e/global-teardown.ts
import { FullConfig } from '@playwright/test'

async function globalTeardown(config: FullConfig) {
  console.log('🧹 Starting global teardown for E2E tests...')
  
  // Clean up any global resources, test data, etc.
  // For example: clearing test database, closing connections, etc.
  
  console.log('✅ Global teardown completed successfully')
}

export default globalTeardown