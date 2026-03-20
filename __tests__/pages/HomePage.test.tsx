// __tests__/pages/HomePage.test.tsx
import React from 'react'
import { render, screen } from '@testing-library/react'
import HomePage from '../../app/page'
import { LanguageLevel, PracticeType } from '../../types'

describe('HomePage', () => {
  it('renders the main heading correctly', () => {
    render(<HomePage />)
    
    expect(screen.getByText('普通话练习')).toBeInTheDocument()
    expect(screen.getByText('Mandarin Practice')).toBeInTheDocument()
  })

  it('displays hero section with Chinese greeting', () => {
    render(<HomePage />)
    
    expect(screen.getByText('学习中文，从这里开始')).toBeInTheDocument()
    expect(screen.getByText(/Learn Chinese with AI-powered practice sessions/)).toBeInTheDocument()
  })

  it('shows call-to-action buttons', () => {
    render(<HomePage />)
    
    const startPracticeButton = screen.getByText('开始练习 Start Practice')
    const viewDemoButton = screen.getByText('查看演示 View Demo')
    
    expect(startPracticeButton).toBeInTheDocument()
    expect(viewDemoButton).toBeInTheDocument()
    
    expect(startPracticeButton.closest('a')).toHaveAttribute('href', '/practice')
    expect(viewDemoButton.closest('a')).toHaveAttribute('href', '/demo')
  })

  it('displays statistics cards', () => {
    render(<HomePage />)
    
    expect(screen.getByText('Words Learned')).toBeInTheDocument()
    expect(screen.getByText('Current Streak')).toBeInTheDocument()
    expect(screen.getByText('Accuracy')).toBeInTheDocument()
    expect(screen.getByText('Level')).toBeInTheDocument()
  })

  it('shows correct demo statistics', () => {
    render(<HomePage />)
    
    expect(screen.getByText('156')).toBeInTheDocument() // Words learned
    expect(screen.getByText('7 days')).toBeInTheDocument() // Current streak
    expect(screen.getByText('87.5%')).toBeInTheDocument() // Accuracy
    expect(screen.getByText('Intermediate')).toBeInTheDocument() // Level
  })

  it('displays all practice methods', () => {
    render(<HomePage />)
    
    // Check for practice method titles (both Chinese and English)
    expect(screen.getByText('闪卡 Flashcards')).toBeInTheDocument()
    expect(screen.getByText('听力 Listening')).toBeInTheDocument()
    expect(screen.getByText('输入 Typing')).toBeInTheDocument()
    expect(screen.getByText('选择题 Multiple Choice')).toBeInTheDocument()
    expect(screen.getByText('发音 Pronunciation')).toBeInTheDocument()
    expect(screen.getByText('造句 Sentence Building')).toBeInTheDocument()
  })

  it('includes practice method descriptions', () => {
    render(<HomePage />)
    
    expect(screen.getByText('Review vocabulary with spaced repetition')).toBeInTheDocument()
    expect(screen.getByText('Improve pronunciation recognition')).toBeInTheDocument()
    expect(screen.getByText('Practice writing characters')).toBeInTheDocument()
    expect(screen.getByText('Test your knowledge with quizzes')).toBeInTheDocument()
    expect(screen.getByText('Perfect your spoken Chinese')).toBeInTheDocument()
    expect(screen.getByText('Construct meaningful sentences')).toBeInTheDocument()
  })

  it('displays features section', () => {
    render(<HomePage />)
    
    expect(screen.getByText('为什么选择我们 Why Choose Us')).toBeInTheDocument()
    expect(screen.getByText('AI-Powered Learning')).toBeInTheDocument()
    expect(screen.getByText('Progress Tracking')).toBeInTheDocument()
    expect(screen.getByText('HSK Preparation')).toBeInTheDocument()
  })

  it('shows navigation links in header', () => {
    render(<HomePage />)
    
    const practiceLink = screen.getByText('练习 Practice')
    const lessonsLink = screen.getByText('课程 Lessons')
    const progressLink = screen.getByText('进度 Progress')
    
    expect(practiceLink.closest('a')).toHaveAttribute('href', '/practice')
    expect(lessonsLink.closest('a')).toHaveAttribute('href', '/lessons')
    expect(progressLink.closest('a')).toHaveAttribute('href', '/progress')
  })

  it('includes footer with company information', () => {
    render(<HomePage />)
    
    expect(screen.getByText('© 2025 Mandarin Practice. All rights reserved.')).toBeInTheDocument()
    expect(screen.getByText('Your comprehensive platform for learning Mandarin Chinese with modern technology and traditional methods.')).toBeInTheDocument()
  })

  it('displays footer navigation sections', () => {
    render(<HomePage />)
    
    // Features section
    expect(screen.getByText('Practice Sessions')).toBeInTheDocument()
    expect(screen.getByText('Progress Tracking')).toBeInTheDocument()
    expect(screen.getByText('HSK Preparation')).toBeInTheDocument()
    expect(screen.getByText('Audio Practice')).toBeInTheDocument()
    
    // Support section
    expect(screen.getByText('Help Center')).toBeInTheDocument()
    expect(screen.getByText('Contact Us')).toBeInTheDocument()
    expect(screen.getByText('Privacy Policy')).toBeInTheDocument()
    expect(screen.getByText('Terms of Service')).toBeInTheDocument()
  })

  it('has proper semantic HTML structure', () => {
    render(<HomePage />)
    
    expect(screen.getByRole('banner')).toBeInTheDocument() // header
    expect(screen.getByRole('main')).toBeInTheDocument() // main content
    expect(screen.getByRole('contentinfo')).toBeInTheDocument() // footer
  })

  it('uses proper heading hierarchy', () => {
    render(<HomePage />)
    
    const h1Elements = screen.getAllByRole('heading', { level: 1 })
    const h2Elements = screen.getAllByRole('heading', { level: 2 })
    
    expect(h1Elements.length).toBeGreaterThan(0)
    expect(h2Elements.length).toBeGreaterThan(0)
  })

  it('contains Chinese characters that pass validation', () => {
    render(<HomePage />)
    
    const chineseTexts = [
      '普通话练习',
      '学习中文，从这里开始',
      '练习方式',
      '为什么选择我们',
      '闪卡',
      '听力',
      '输入',
      '选择题',
      '发音',
      '造句'
    ]
    
    chineseTexts.forEach(text => {
      expect(screen.getByText(text)).toBeValidChineseCharacters()
    })
  })

  it('includes emojis for visual appeal', () => {
    render(<HomePage />)
    
    // Stat card emojis
    expect(screen.getByText('📚')).toBeInTheDocument()
    expect(screen.getByText('🔥')).toBeInTheDocument()
    expect(screen.getByText('🎯')).toBeInTheDocument()
    expect(screen.getByText('⭐')).toBeInTheDocument()
  })
})