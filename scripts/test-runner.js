// scripts/test-runner.js
const { execSync } = require('child_process')
const fs = require('fs')
const path = require('path')

/**
 * Custom test runner for comprehensive testing
 */
class TestRunner {
  constructor() {
    this.results = {
      unit: { passed: 0, failed: 0, skipped: 0 },
      e2e: { passed: 0, failed: 0, skipped: 0 },
      accessibility: { passed: 0, failed: 0, skipped: 0 },
      coverage: { percentage: 0, threshold: 60 }
    }
    this.startTime = Date.now()
  }

  /**
   * Run all tests
   */
  async runAll() {
    console.log('🚀 Starting comprehensive test suite...\n')
    
    try {
      // Run unit tests
      await this.runUnitTests()
      
      // Run E2E tests
      await this.runE2ETests()
      
      // Run accessibility tests
      await this.runAccessibilityTests()
      
      // Generate coverage report
      await this.generateCoverageReport()
      
      // Generate final report
      this.generateFinalReport()
      
    } catch (error) {
      console.error('❌ Test suite failed:', error.message)
      process.exit(1)
    }
  }

  /**
   * Run unit tests
   */
  async runUnitTests() {
    console.log('🧪 Running unit tests...')
    
    try {
      // Run Jest with coverage
      execSync('npm run test:coverage', { stdio: 'inherit' })
      this.results.unit.passed++
      console.log('✅ Unit tests passed\n')
    } catch (error) {
      this.results.unit.failed++
      console.error('❌ Unit tests failed:', error.message)
      throw error
    }
  }

  /**
   * Run E2E tests
   */
  async runE2ETests() {
    console.log('🎭 Running E2E tests...')
    
    try {
      // Install Playwright browsers if needed
      execSync('npx playwright install', { stdio: 'inherit' })
      
      // Run Playwright tests
      execSync('npm run test:e2e', { stdio: 'inherit' })
      this.results.e2e.passed++
      console.log('✅ E2E tests passed\n')
    } catch (error) {
      this.results.e2e.failed++
      console.error('❌ E2E tests failed:', error.message)
      throw error
    }
  }

  /**
   * Run accessibility tests
   */
  async runAccessibilityTests() {
    console.log('♿ Running accessibility tests...')
    
    try {
      // Run accessibility tests
      execSync('npm run test:a11y', { stdio: 'inherit' })
      this.results.accessibility.passed++
      console.log('✅ Accessibility tests passed\n')
    } catch (error) {
      this.results.accessibility.failed++
      console.error('❌ Accessibility tests failed:', error.message)
      throw error
    }
  }

  /**
   * Generate coverage report
   */
  async generateCoverageReport() {
    console.log('📊 Generating coverage report...')
    
    try {
      // Read coverage summary
      const coveragePath = path.join(process.cwd(), 'coverage', 'coverage-summary.json')
      
      if (fs.existsSync(coveragePath)) {
        const coverageData = JSON.parse(fs.readFileSync(coveragePath, 'utf8'))
        const total = coverageData.total
        
        // Calculate overall coverage percentage
        const linesCoverage = total.lines.pct
        const statementsCoverage = total.statements.pct
        const functionsCoverage = total.functions.pct
        const branchesCoverage = total.branches.pct
        
        this.results.coverage.percentage = Math.round(
          (linesCoverage + statementsCoverage + functionsCoverage + branchesCoverage) / 4
        )
        
        console.log(`📈 Coverage: ${this.results.coverage.percentage}%`)
        console.log(`   Lines: ${linesCoverage}%`)
        console.log(`   Statements: ${statementsCoverage}%`)
        console.log(`   Functions: ${functionsCoverage}%`)
        console.log(`   Branches: ${branchesCoverage}%`)
      } else {
        console.log('⚠️  Coverage data not found')
      }
      
      console.log('✅ Coverage report generated\n')
    } catch (error) {
      console.error('❌ Coverage report generation failed:', error.message)
    }
  }

  /**
   * Generate final test report
   */
  generateFinalReport() {
    const endTime = Date.now()
    const duration = (endTime - this.startTime) / 1000
    
    console.log('📋 Test Suite Summary')
    console.log('=' .repeat(50))
    console.log(`Unit Tests: ${this.results.unit.passed} passed, ${this.results.unit.failed} failed`)
    console.log(`E2E Tests: ${this.results.e2e.passed} passed, ${this.results.e2e.failed} failed`)
    console.log(`Accessibility Tests: ${this.results.accessibility.passed} passed, ${this.results.accessibility.failed} failed`)
    console.log(`Coverage: ${this.results.coverage.percentage}% (target: ${this.results.coverage.threshold}%)`)
    console.log(`Duration: ${duration.toFixed(2)}s`)
    console.log('=' .repeat(50))
    
    // Check if we met the coverage target
    if (this.results.coverage.percentage >= this.results.coverage.threshold) {
      console.log('🎉 Coverage target met!')
    } else {
      console.log(`⚠️  Coverage target not met. Target: ${this.results.coverage.threshold}%, Actual: ${this.results.coverage.percentage}%`)
    }
    
    // Overall result
    const totalFailed = this.results.unit.failed + this.results.e2e.failed + this.results.accessibility.failed
    if (totalFailed === 0) {
      console.log('✅ All tests passed!')
      process.exit(0)
    } else {
      console.log(`❌ ${totalFailed} test suites failed`)
      process.exit(1)
    }
  }
}

// Run the test runner if this script is executed directly
if (require.main === module) {
  const runner = new TestRunner()
  runner.runAll().catch(error => {
    console.error('Fatal error:', error)
    process.exit(1)
  })
}

module.exports = TestRunner