// accessibility/homepage.spec.ts
import { test, expect } from '@playwright/test'
import { injectAxe, checkA11y } from '@axe-core/playwright'

test.describe('Homepage Accessibility', () => {
  test('homepage should be accessible', async ({ page }) => {
    await page.goto('/')
    await injectAxe(page)
    
    // Check for accessibility violations
    await checkA11y(page, null, {
      detailedReport: true,
      detailedReportOptions: {
        html: true
      }
    })
  })

  test('homepage navigation should be keyboard accessible', async ({ page }) => {
    await page.goto('/')
    
    // Test keyboard navigation
    await page.keyboard.press('Tab')
    
    // First focusable element should be accessible
    const focusedElement = await page.evaluate(() => document.activeElement?.tagName)
    expect(focusedElement).toBeTruthy()
    
    // Tab through navigation
    await page.keyboard.press('Tab')
    await page.keyboard.press('Tab')
    
    // Should be able to navigate through main elements
    const currentElement = await page.evaluate(() => document.activeElement?.tagName)
    expect(currentElement).toBeTruthy()
  })

  test('homepage should have proper heading hierarchy', async ({ page }) => {
    await page.goto('/')
    await injectAxe(page)
    
    // Check heading structure
    const h1Elements = await page.locator('h1').all()
    const h2Elements = await page.locator('h2').all()
    const h3Elements = await page.locator('h3').all()
    
    // Should have at least one h1
    expect(h1Elements.length).toBeGreaterThan(0)
    
    // Check that headings are not empty
    for (const h1 of h1Elements) {
      const text = await h1.textContent()
      expect(text?.trim()).toBeTruthy()
    }
  })

  test('homepage should have proper link text', async ({ page }) => {
    await page.goto('/')
    await injectAxe(page)
    
    // Check for links with meaningful text
    const links = await page.locator('a').all()
    
    for (const link of links) {
      const text = await link.textContent()
      const href = await link.getAttribute('href')
      
      // Links should have meaningful text
      expect(text?.trim()).toBeTruthy()
      
      // Should not have generic link text like "click here"
      const genericTexts = ['click here', 'read more', 'more']
      expect(text?.toLowerCase()).not.toContain('click here')
      expect(text?.toLowerCase()).not.toContain('read more')
    }
  })

  test('homepage should have proper color contrast', async ({ page }) => {
    await page.goto('/')
    await injectAxe(page)
    
    // Check for color contrast violations
    await checkA11y(page, null, {
      rules: {
        'color-contrast': { enabled: true }
      }
    })
  })

  test('homepage should have skip navigation link', async ({ page }) => {
    await page.goto('/')
    
    // Look for skip link
    const skipLink = await page.locator('a[href^="#"]').filter({ hasText: /skip/i }).first()
    
    // If skip link exists, test it
    if (await skipLink.isVisible()) {
      await skipLink.focus()
      await skipLink.press('Enter')
      
      // Should focus on main content
      const focusedElement = await page.evaluate(() => document.activeElement)
      expect(focusedElement).toBeTruthy()
    }
  })

  test('homepage images should have alt text', async ({ page }) => {
    await page.goto('/')
    await injectAxe(page)
    
    // Check images for alt text
    const images = await page.locator('img').all()
    
    for (const img of images) {
      const alt = await img.getAttribute('alt')
      const ariaLabel = await img.getAttribute('aria-label')
      const role = await img.getAttribute('role')
      
      // Should have meaningful alt text or be marked as decorative
      const hasAltText = alt !== null && alt.trim().length > 0
      const hasAriaLabel = ariaLabel !== null && ariaLabel.trim().length > 0
      const isDecorative = role === 'presentation' || alt === ''
      
      expect(hasAltText || hasAriaLabel || isDecorative).toBe(true)
    }
  })

  test('homepage should be screen reader friendly', async ({ page }) => {
    await page.goto('/')
    await injectAxe(page)
    
    // Check for landmark regions
    const landmarks = await page.locator('[role="banner"], [role="main"], [role="contentinfo"], header, main, footer, nav').all()
    expect(landmarks.length).toBeGreaterThan(0)
    
    // Check for proper semantic structure
    const semanticElements = await page.locator('header, main, footer, nav, section, article').all()
    expect(semanticElements.length).toBeGreaterThan(0)
  })

  test('homepage should handle focus management', async ({ page }) => {
    await page.goto('/')
    
    // Test focus management on interactive elements
    const interactiveElements = await page.locator('button, a, input, select, textarea').all()
    
    for (const element of interactiveElements.slice(0, 5)) { // Test first 5 elements
      await element.focus()
      const isFocused = await element.evaluate(el => document.activeElement === el)
      expect(isFocused).toBe(true)
    }
  })
})

test.describe('Login Page Accessibility', () => {
  test('login page should be accessible', async ({ page }) => {
    await page.goto('/login')
    await injectAxe(page)
    
    await checkA11y(page, null, {
      detailedReport: true,
      detailedReportOptions: {
        html: true
      }
    })
  })

  test('login form should have proper labels', async ({ page }) => {
    await page.goto('/login')
    
    // Check form labels
    const emailLabel = page.getByLabel('Email Address')
    const passwordLabel = page.getByLabel('Password')
    
    await expect(emailLabel).toBeVisible()
    await expect(passwordLabel).toBeVisible()
    
    // Check that labels are associated with inputs
    const emailId = await emailLabel.getAttribute('id')
    const emailAriaLabelledBy = await emailLabel.getAttribute('aria-labelledby')
    
    expect(emailId || emailAriaLabelledBy).toBeTruthy()
  })

  test('login form should have proper error messages', async ({ page }) => {
    await page.goto('/login')
    
    // Submit empty form to trigger errors
    await page.getByRole('button', { name: /sign in/i }).click()
    
    // Check for error messaging (HTML5 validation or custom)
    const emailInput = page.getByLabel('Email Address')
    const passwordInput = page.getByLabel('Password')
    
    // Should have required attributes
    await expect(emailInput).toHaveAttribute('required')
    await expect(passwordInput).toHaveAttribute('required')
  })

  test('login page should be keyboard navigable', async ({ page }) => {
    await page.goto('/login')
    
    // Tab through form elements
    await page.keyboard.press('Tab')
    
    // Should focus email input first
    const emailInput = page.getByLabel('Email Address')
    const isEmailFocused = await emailInput.evaluate(el => document.activeElement === el)
    expect(isEmailFocused).toBe(true)
    
    // Tab to password
    await page.keyboard.press('Tab')
    const passwordInput = page.getByLabel('Password')
    const isPasswordFocused = await passwordInput.evaluate(el => document.activeElement === el)
    expect(isPasswordFocused).toBe(true)
  })
})

test.describe('Practice Pages Accessibility', () => {
  test('practice page should be accessible', async ({ page }) => {
    await page.goto('/practice')
    await injectAxe(page)
    
    await checkA11y(page, null, {
      detailedReport: true,
      detailedReportOptions: {
        html: true
      }
    })
  })

  test('practice methods should be keyboard accessible', async ({ page }) => {
    await page.goto('/practice')
    
    // Find practice method buttons/links
    const practiceMethods = await page.getByRole('link', { name: /flashcards|listening|typing|pronunciation/i }).all()
    
    for (const method of practiceMethods) {
      await method.focus()
      const isFocused = await method.evaluate(el => document.activeElement === el)
      expect(isFocused).toBe(true)
      
      // Should be able to activate with Enter
      await method.press('Enter')
      await expect(page).toHaveURL(/practice/)
      await page.goBack()
    }
  })

  test('practice pages should have proper ARIA labels', async ({ page }) => {
    await page.goto('/practice')
    
    // Check for ARIA landmarks
    const main = await page.locator('main, [role="main"]').first()
    await expect(main).toBeVisible()
    
    // Check for proper heading structure
    const h1 = await page.locator('h1').first()
    await expect(h1).toBeVisible()
    
    // Check buttons have proper labels
    const buttons = await page.getByRole('button').all()
    for (const button of buttons) {
      const text = await button.textContent()
      const ariaLabel = await button.getAttribute('aria-label')
      
      // Should have meaningful text or aria-label
      expect((text && text.trim().length > 0) || (ariaLabel && ariaLabel.trim().length > 0)).toBe(true)
    }
  })
})

test.describe('Dashboard Accessibility', () => {
  test('dashboard should be accessible after login', async ({ page }) => {
    // Login first
    await page.goto('/login')
    await page.getByLabel('Email Address').fill('steven@company.com')
    await page.getByLabel('Password').fill('password123')
    await page.getByRole('button', { name: /sign in/i }).click()
    await page.waitForURL('/dashboard')
    
    // Check dashboard accessibility
    await injectAxe(page)
    await checkA11y(page, null, {
      detailedReport: true,
      detailedReportOptions: {
        html: true
      }
    })
  })

  test('dashboard should have proper data table structure', async ({ page }) => {
    // Login first
    await page.goto('/login')
    await page.getByLabel('Email Address').fill('steven@company.com')
    await page.getByLabel('Password').fill('password123')
    await page.getByRole('button', { name: /sign in/i }).click()
    await page.waitForURL('/dashboard')
    
    // Check for proper table structure if stats are displayed as tables
    const tables = await page.locator('table').all()
    
    for (const table of tables) {
      // Should have proper table structure
      const headers = await table.locator('th').all()
      const data = await table.locator('td').all()
      
      expect(headers.length).toBeGreaterThan(0)
      expect(data.length).toBeGreaterThan(0)
    }
  })
})

test.describe('Global Accessibility', () => {
  test('should maintain consistent focus indicators', async ({ page }) => {
    await page.goto('/')
    
    // Focus different interactive elements
    const interactiveElements = await page.locator('button, a, input').all()
    
    for (const element of interactiveElements.slice(0, 3)) {
      await element.focus()
      
      // Check if element has visible focus indicator
      const hasFocusIndicator = await element.evaluate(el => {
        const style = window.getComputedStyle(el)
        return style.outline !== 'none' || style.boxShadow !== 'none'
      })
      
      // Focus indicators are important for keyboard navigation
      // This test might need adjustment based on actual focus styles
      expect(hasFocusIndicator).toBe(true)
    }
  })

  test('should have consistent language attributes', async ({ page }) => {
    await page.goto('/')
    
    // Check HTML lang attribute
    const htmlLang = await page.locator('html').getAttribute('lang')
    expect(htmlLang).toBeTruthy()
    
    // Check for mixed language content
    const mixedLangElements = await page.locator('[lang]').all()
    
    for (const element of mixedLangElements) {
      const lang = await element.getAttribute('lang')
      expect(lang).toMatch(/^[a-z]{2}(-[A-Z]{2})?$/)
    }
  })

  test('should handle page titles correctly', async ({ page }) => {
    await page.goto('/')
    
    // Check page title
    const title = await page.title()
    expect(title).toBeTruthy()
    expect(title.length).toBeGreaterThan(0)
    
    // Navigate to other pages
    await page.goto('/login')
    const loginTitle = await page.title()
    expect(loginTitle).toBeTruthy()
    expect(loginTitle).not.toBe(title) // Should be different
  })
})