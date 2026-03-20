// scripts/coverage-check.js
const fs = require('fs')
const path = require('path')

/**
 * Coverage threshold checker
 */
class CoverageChecker {
  constructor(threshold = 60) {
    this.threshold = threshold
    this.coverageFile = path.join(process.cwd(), 'coverage', 'coverage-summary.json')
  }

  /**
   * Check if coverage meets threshold
   */
  checkCoverage() {
    console.log(`🔍 Checking coverage threshold: ${this.threshold}%`)
    
    if (!fs.existsSync(this.coverageFile)) {
      console.error('❌ Coverage summary not found')
      return false
    }

    try {
      const coverageData = JSON.parse(fs.readFileSync(this.coverageFile, 'utf8'))
      const total = coverageData.total
      
      // Calculate overall coverage
      const linesCoverage = total.lines.pct
      const statementsCoverage = total.statements.pct
      const functionsCoverage = total.functions.pct
      const branchesCoverage = total.branches.pct
      
      const overallCoverage = Math.round(
        (linesCoverage + statementsCoverage + functionsCoverage + branchesCoverage) / 4
      )
      
      console.log(`📊 Coverage Report:`)
      console.log(`   Lines: ${linesCoverage}%`)
      console.log(`   Statements: ${statementsCoverage}%`)
      console.log(`   Functions: ${functionsCoverage}%`)
      console.log(`   Branches: ${branchesCoverage}%`)
      console.log(`   Overall: ${overallCoverage}%`)
      
      // Check if we meet the threshold
      if (overallCoverage >= this.threshold) {
        console.log(`✅ Coverage meets threshold (${overallCoverage}% >= ${this.threshold}%)`)
        return true
      } else {
        console.log(`❌ Coverage below threshold (${overallCoverage}% < ${this.threshold}%)`)
        return false
      }
    } catch (error) {
      console.error('❌ Error reading coverage data:', error.message)
      return false
    }
  }

  /**
   * Generate detailed coverage report
   */
  generateDetailedReport() {
    if (!fs.existsSync(this.coverageFile)) {
      console.log('⚠️  No coverage data available')
      return
    }

    try {
      const coverageData = JSON.parse(fs.readFileSync(this.coverageFile, 'utf8'))
      
      console.log('\n📋 Detailed Coverage Report')
      console.log('=' .repeat(60))
      
      // Report on each file
      Object.entries(coverageData).forEach(([file, data]) => {
        if (file === 'total') return // Skip total summary
        
        const coverage = Math.round(data.lines.pct)
        const status = coverage >= this.threshold ? '✅' : '❌'
        
        console.log(`${status} ${file}: ${coverage}%`)
      })
      
      console.log('=' .repeat(60))
      console.log(`Threshold: ${this.threshold}%`)
      
    } catch (error) {
      console.error('❌ Error generating detailed report:', error.message)
    }
  }
}

// Run the coverage checker if this script is executed directly
if (require.main === module) {
  const threshold = process.argv[2] ? parseInt(process.argv[2]) : 60
  const checker = new CoverageChecker(threshold)
  
  const success = checker.checkCoverage()
  checker.generateDetailedReport()
  
  process.exit(success ? 0 : 1)
}

module.exports = CoverageChecker