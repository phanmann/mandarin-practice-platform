'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Volume2, 
  Eye, 
  EyeOff, 
  Palette, 
  Type, 
  Keyboard,
  Globe,
  Accessibility,
  Settings,
  CheckCircle,
  Info
} from 'lucide-react'

interface AccessibilitySettings {
  highContrast: boolean
  largeText: boolean
  screenReaderOptimized: boolean
  keyboardNavigation: boolean
  reducedMotion: boolean
  colorBlindMode: 'none' | 'protanopia' | 'deuteranopia' | 'tritanopia'
  language: string
  rtlSupport: boolean
}

interface ScreenReaderAnnouncement {
  id: string
  message: string
  priority: 'low' | 'medium' | 'high'
  timestamp: number
}

export function ScreenReaderSupport({
  announcements,
  className = ''
}: {
  announcements: ScreenReaderAnnouncement[]
  className?: string
}) {
  const [settings, setSettings] = useState<AccessibilitySettings>({
    highContrast: false,
    largeText: false,
    screenReaderOptimized: true,
    keyboardNavigation: true,
    reducedMotion: false,
    colorBlindMode: 'none',
    language: 'en',
    rtlSupport: false
  })

  const announcementRef = useRef<HTMLDivElement>(null)

  // Announce important changes to screen readers
  const announceToScreenReader = (message: string, priority: 'low' | 'medium' | 'high' = 'medium') => {
    if (!settings.screenReaderOptimized) return

    const announcement = document.createElement('div')
    announcement.setAttribute('role', priority === 'high' ? 'alert' : 'status')
    announcement.setAttribute('aria-live', priority === 'high' ? 'assertive' : 'polite')
    announcement.setAttribute('aria-atomic', 'true')
    announcement.className = 'sr-only'
    announcement.textContent = message

    document.body.appendChild(announcement)
    
    setTimeout(() => {
      document.body.removeChild(announcement)
    }, 1000)
  }

  useEffect(() => {
    const latestAnnouncement = announcements[announcements.length - 1]
    if (latestAnnouncement) {
      announceToScreenReader(latestAnnouncement.message, latestAnnouncement.priority)
    }
  }, [announcements])

  // Apply accessibility settings to document
  useEffect(() => {
    document.documentElement.classList.toggle('high-contrast', settings.highContrast)
    document.documentElement.classList.toggle('large-text', settings.largeText)
    document.documentElement.classList.toggle('reduced-motion', settings.reducedMotion)
    document.documentElement.classList.toggle('screen-reader-optimized', settings.screenReaderOptimized)
    document.documentElement.setAttribute('lang', settings.language)
    document.documentElement.setAttribute('dir', settings.rtlSupport ? 'rtl' : 'ltr')
  }, [settings])

  return (
    <div className={`${className}`}>
      {/* Screen reader only announcements */}
      <div
        ref={announcementRef}
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
      >
        {announcements.map(announcement => (
          <div key={announcement.id}>{announcement.message}</div>
        ))}
      </div>

      {/* Skip to main content link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-primary-600 text-white px-4 py-2 rounded-lg z-50"
      >
        Skip to main content
      </a>

      {/* High contrast mode styles */}
      <style jsx global>{`
        .high-contrast {
          filter: contrast(1.5) !important;
        }
        
        .high-contrast * {
          border-color: #000 !important;
        }
        
        .large-text {
          font-size: 1.25rem !important;
        }
        
        .large-text * {
          font-size: inherit !important;
        }
        
        .reduced-motion * {
          animation-duration: 0.01ms !important;
          animation-iteration-count: 1 !important;
          transition-duration: 0.01ms !important;
        }
        
        .screen-reader-optimized *:focus {
          outline: 3px solid #3b82f6 !important;
          outline-offset: 2px !important;
        }
        
        /* Color blind modes */
        .protanopia {
          filter: url('#protanopia') !important;
        }
        
        .deuteranopia {
          filter: url('#deuteranopia') !important;
        }
        
        .tritanopia {
          filter: url('#tritanopia') !important;
        }
        
        /* RTL support */
        .rtl {
          direction: rtl;
        }
        
        .rtl .text-left {
          text-align: right !important;
        }
        
        .rtl .text-right {
          text-align: left !important;
        }
      `}</style>

      {/* SVG filters for color blindness */}
      <svg width="0" height="0" className="absolute">
        <defs>
          <filter id="protanopia">
            <feColorMatrix
              type="matrix"
              values="0.567, 0.433, 0,     0, 0
                      0.558, 0.442, 0,     0, 0
                      0,     0.242, 0.758, 0, 0
                      0,     0,     0,     1, 0"
            />
          </filter>
          <filter id="deuteranopia">
            <feColorMatrix
              type="matrix"
              values="0.625, 0.375, 0,   0, 0
                      0.7,   0.3,   0,   0, 0
                      0,     0.3,   0.7, 0, 0
                      0,     0,     0,   1, 0"
            />
          </filter>
          <filter id="tritanopia">
            <feColorMatrix
              type="matrix"
              values="0.95, 0.05,  0,     0, 0
                      0,    0.433, 0.567, 0, 0
                      0,    0.475, 0.525, 0, 0
                      0,    0,     0,     1, 0"
            />
          </filter>
        </defs>
      </svg>
    </div>
  )
}

export function AccessibilityControls({
  settings,
  onSettingsChange,
  className = ''
}: {
  settings: AccessibilitySettings
  onSettingsChange: (settings: AccessibilitySettings) => void
  className?: string
}) {
  const [isExpanded, setIsExpanded] = useState(false)

  const handleSettingChange = (key: keyof AccessibilitySettings, value: any) => {
    const newSettings = { ...settings, [key]: value }
    onSettingsChange(newSettings)
  }

  const ToggleSwitch = ({ checked, onChange, label, description }: {
    checked: boolean
    onChange: (checked: boolean) => void
    label: string
    description?: string
  }) => (
    <div className="flex items-center justify-between">
      <div>
        <div className="text-sm font-medium text-gray-900">{label}</div>
        {description && <div className="text-xs text-gray-600">{description}</div>}
      </div>
      <button
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
          checked ? 'bg-primary-600' : 'bg-gray-200'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
            checked ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  )

  return (
    <div className={`bg-white rounded-xl shadow-sm border border-gray-200 ${className}`}>
      {/* Header */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full p-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
        aria-expanded={isExpanded}
        aria-controls="accessibility-controls"
      >
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-blue-100 rounded-lg">
            <Accessibility className="h-5 w-5 text-blue-600" />
          </div>
          <div className="text-left">
            <h3 className="font-semibold text-gray-900">Accessibility Settings</h3>
            <p className="text-sm text-gray-600">Customize your learning experience</p>
          </div>
        </div>
        <motion.div
          animate={{ rotate: isExpanded ? 180 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </motion.div>
      </button>

      {/* Controls */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            id="accessibility-controls"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="px-4 pb-4 space-y-4"
          >
            {/* Visual Settings */}
            <div className="space-y-3">
              <h4 className="font-medium text-gray-900 flex items-center">
                <Eye className="h-4 w-4 mr-2" />
                Visual Settings
              </h4>
              
              <ToggleSwitch
                checked={settings.highContrast}
                onChange={(checked) => handleSettingChange('highContrast', checked)}
                label="High Contrast Mode"
                description="Increase contrast for better visibility"
              />
              
              <ToggleSwitch
                checked={settings.largeText}
                onChange={(checked) => handleSettingChange('largeText', checked)}
                label="Large Text"
                description="Increase text size for better readability"
              />
            </div>

            {/* Motion Settings */}
            <div className="space-y-3">
              <h4 className="font-medium text-gray-900 flex items-center">
                <svg className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                Motion Settings
              </h4>
              
              <ToggleSwitch
                checked={settings.reducedMotion}
                onChange={(checked) => handleSettingChange('reducedMotion', checked)}
                label="Reduce Motion"
                description="Minimize animations and transitions"
              />
            </div>

            {/* Screen Reader Settings */}
            <div className="space-y-3">
              <h4 className="font-medium text-gray-900 flex items-center">
                <Volume2 className="h-4 w-4 mr-2" />
                Screen Reader
              </h4>
              
              <ToggleSwitch
                checked={settings.screenReaderOptimized}
                onChange={(checked) => handleSettingChange('screenReaderOptimized', checked)}
                label="Screen Reader Optimization"
                description="Enhance compatibility with screen readers"
              />
              
              <ToggleSwitch
                checked={settings.keyboardNavigation}
                onChange={(checked) => handleSettingChange('keyboardNavigation', checked)}
                label="Keyboard Navigation"
                description="Enable full keyboard navigation"
              />
            </div>

            {/* Language & Layout */}
            <div className="space-y-3">
              <h4 className="font-medium text-gray-900 flex items-center">
                <Globe className="h-4 w-4 mr-2" />
                Language & Layout
              </h4>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Interface Language
                </label>
                <select
                  value={settings.language}
                  onChange={(e) => handleSettingChange('language', e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  <option value="en">English</option>
                  <option value="zh">中文 (Chinese)</option>
                  <option value="es">Español (Spanish)</option>
                  <option value="fr">Français (French)</option>
                  <option value="de">Deutsch (German)</option>
                  <option value="ja">日本語 (Japanese)</option>
                  <option value="ko">한국어 (Korean)</option>
                  <option value="ar">العربية (Arabic)</option>
                </select>
              </div>
              
              <ToggleSwitch
                checked={settings.rtlSupport}
                onChange={(checked) => handleSettingChange('rtlSupport', checked)}
                label="Right-to-Left Support"
                description="Enable RTL layout for Arabic and Hebrew"
              />
            </div>

            {/* Color Blind Support */}
            <div className="space-y-3">
              <h4 className="font-medium text-gray-900 flex items-center">
                <Palette className="h-4 w-4 mr-2" />
                Color Blind Support
              </h4>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Color Blind Mode
                </label>
                <select
                  value={settings.colorBlindMode}
                  onChange={(e) => handleSettingChange('colorBlindMode', e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  <option value="none">None</option>
                  <option value="protanopia">Protanopia (Red-blind)</option>
                  <option value="deuteranopia">Deuteranopia (Green-blind)</option>
                  <option value="tritanopia">Tritanopia (Blue-blind)</option>
                </select>
              </div>
            </div>

            {/* Keyboard Shortcuts */}
            <div className="p-3 bg-gray-50 rounded-lg">
              <h4 className="font-medium text-gray-900 flex items-center mb-2">
                <Keyboard className="h-4 w-4 mr-2" />
                Keyboard Shortcuts
              </h4>
              <div className="text-xs text-gray-600 space-y-1">
                <div className="flex justify-between">
                  <span>Space</span>
                  <span>Play/Pause audio</span>
                </div>
                <div className="flex justify-between">
                  <span>R</span>
                  <span>Start/Stop recording</span>
                </div>
                <div className="flex justify-between">
                  <span>←/→</span>
                  <span>Previous/Next word</span>
                </div>
                <div className="flex justify-between">
                  <span>Tab</span>
                  <span>Navigate interface</span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export function LanguageSelector({
  currentLanguage,
  availableLanguages,
  onLanguageChange,
  className = ''
}: {
  currentLanguage: string
  availableLanguages: Array<{ code: string; name: string; nativeName: string; rtl?: boolean }>
  onLanguageChange: (language: string) => void
  className?: string
}) {
  const [isOpen, setIsOpen] = useState(false)

  const currentLang = availableLanguages.find(lang => lang.code === currentLanguage)

  return (
    <div className={`relative ${className}`}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
        aria-haspopup="true"
        aria-expanded={isOpen}
      >
        <Globe className="h-4 w-4" />
        <span className="text-sm font-medium">{currentLang?.name}</span>
        <svg className={`h-4 w-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute top-full left-0 mt-2 w-64 bg-white rounded-xl shadow-lg border border-gray-200 z-50"
          >
            <div className="p-2">
              {availableLanguages.map((language) => (
                <button
                  key={language.code}
                  onClick={() => {
                    onLanguageChange(language.code)
                    setIsOpen(false)
                  }}
                  className={`w-full text-left px-3 py-2 rounded-lg hover:bg-gray-50 transition-colors ${
                    currentLanguage === language.code ? 'bg-primary-50 text-primary-700' : ''
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-sm">{language.name}</div>
                      <div className="text-xs text-gray-600">{language.nativeName}</div>
                    </div>
                    {currentLanguage === language.code && (
                      <CheckCircle className="h-4 w-4 text-primary-600" />
                    )}
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}