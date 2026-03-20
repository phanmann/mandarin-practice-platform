# Analytics & Tracking Implementation Guide

## Overview
This guide provides step-by-step implementation of comprehensive analytics and tracking for MandarinPro to measure marketing effectiveness, user engagement, and business growth metrics.

## Analytics Stack

### Primary Analytics Platform: Google Analytics 4 (GA4)
- **Property ID**: To be configured
- **Measurement Protocol**: Enhanced e-commerce + custom events
- **Data Retention**: 14 months
- **Sampling**: Minimal (<1%)

### Marketing Attribution: Google Tag Manager (GTM)
- **Container ID**: To be configured
- **Tags**: GA4, LinkedIn Insight, Facebook Pixel, conversion tracking
- **Triggers**: Page views, form submissions, button clicks, custom events
- **Variables**: User properties, campaign parameters, custom dimensions

### Product Analytics: Mixpanel (Supplemental)
- **Project Token**: To be configured
- **Focus**: User journey, feature adoption, retention analysis
- **Events**: 50+ custom events for detailed user behavior

### Heatmaps & Session Recording: Hotjar
- **Site ID**: To be configured
- **Recording Rate**: 10% of sessions
- **Heatmaps**: Key landing pages, onboarding flow, pricing page

## Implementation Steps

### Step 1: Google Analytics 4 Setup

```javascript
// app/layout.tsx - Add GA4 measurement script
import Script from 'next/script'

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        {/* Google Analytics 4 */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=GA_MEASUREMENT_ID"
          strategy="afterInteractive"
        />
        <Script id="ga4-script" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'GA_MEASUREMENT_ID', {
              send_page_view: false,
              user_properties: {
                user_type: 'guest',
                subscription_tier: 'free'
              }
            });
          `}
        </Script>
      </head>
      <body>{children}</body>
    </html>
  )
}
```

### Step 2: Custom Analytics Hook

```typescript
// lib/analytics.ts - Custom analytics hook for React components
'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

declare global {
  interface Window {
    gtag: any
    mixpanel: any
  }
}

export const analytics = {
  // Page view tracking
  pageView: (url: string, title?: string) => {
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('event', 'page_view', {
        page_title: title,
        page_location: url,
        page_path: url,
      })
    }
    
    if (typeof window !== 'undefined' && window.mixpanel) {
      window.mixpanel.track('Page View', {
        url,
        title,
      })
    }
  },

  // Custom event tracking
  event: (eventName: string, parameters?: Record<string, any>) => {
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('event', eventName, parameters)
    }
    
    if (typeof window !== 'undefined' && window.mixpanel) {
      window.mixpanel.track(eventName, parameters)
    }
  },

  // User identification
  identify: (userId: string, properties?: Record<string, any>) => {
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('config', 'GA_MEASUREMENT_ID', {
        user_id: userId,
        user_properties: properties
      })
    }
    
    if (typeof window !== 'undefined' && window.mixpanel) {
      window.mixpanel.identify(userId)
      if (properties) {
        window.mixpanel.people.set(properties)
      }
    }
  },

  // E-commerce tracking
  purchase: (transactionId: string, value: number, currency: string, items: any[]) => {
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('event', 'purchase', {
        transaction_id: transactionId,
        value,
        currency,
        items
      })
    }
    
    if (typeof window !== 'undefined' && window.mixpanel) {
      window.mixpanel.track('Purchase', {
        transaction_id: transactionId,
        value,
        currency,
        items
      })
    }
  }
}

// Custom hook for page view tracking
export function useAnalytics() {
  const pathname = usePathname()
  
  useEffect(() => {
    analytics.pageView(pathname, document.title)
  }, [pathname])
  
  return analytics
}
```

### Step 3: Event Tracking Implementation

```typescript
// types/analytics.ts - TypeScript definitions for analytics events
export interface AnalyticsEvent {
  name: string
  parameters?: Record<string, any>
}

export interface UserProperties {
  user_id: string
  user_type: 'guest' | 'free' | 'premium' | 'enterprise'
  subscription_tier?: string
  company_size?: string
  industry?: string
  signup_date?: string
  last_login_date?: string
  lessons_completed?: number
  pronunciation_score?: number
}

// Marketing funnel events
export const MarketingEvents = {
  LANDING_PAGE_VIEW: 'landing_page_view',
  PRICING_PAGE_VIEW: 'pricing_page_view',
  DEMO_REQUEST: 'demo_request',
  FREE_TRIAL_START: 'free_trial_start',
  NEWSLETTER_SIGNUP: 'newsletter_signup',
  CONTENT_DOWNLOAD: 'content_download',
  WEBINAR_REGISTRATION: 'webinar_registration',
  CONTACT_FORM_SUBMIT: 'contact_form_submit'
} as const

// User engagement events
export const UserEvents = {
  SIGNUP_COMPLETE: 'signup_complete',
  LOGIN_COMPLETE: 'login_complete',
  LESSON_STARTED: 'lesson_started',
  LESSON_COMPLETED: 'lesson_completed',
  PRONUNCIATION_ATTEMPT: 'pronunciation_attempt',
  PRONUNCIATION_SCORED: 'pronunciation_scored',
  STREAK_ACHIEVED: 'streak_achieved',
  LEVEL_UP: 'level_up',
  ACHIEVEMENT_UNLOCKED: 'achievement_unlocked',
  PREMIUM_UPGRADE: 'premium_upgrade',
  SUBSCRIPTION_CANCELLED: 'subscription_cancelled'
} as const

// Enterprise events
export const EnterpriseEvents = {
  ENTERPRISE_DEMO_BOOKED: 'enterprise_demo_booked',
  ENTERPRISE_DEMO_ATTENDED: 'enterprise_demo_attended',
  ENTERPRISE_TRIAL_STARTED: 'enterprise_trial_started',
  ENTERPRISE_CONTRACT_SIGNED: 'enterprise_contract_signed',
  ENTERPRISE_USER_INVITED: 'enterprise_user_invited',
  ENTERPRISE_REPORT_VIEWED: 'enterprise_report_viewed'
} as const
```

### Step 4: Component Integration

```typescript
// components/analytics/TrackedButton.tsx - Reusable tracked button component
'use client'

import { ButtonHTMLAttributes, FC } from 'react'
import { analytics } from '@/lib/analytics'

interface TrackedButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  eventName: string
  eventParameters?: Record<string, any>
  children: React.ReactNode
}

export const TrackedButton: FC<TrackedButtonProps> = ({ 
  eventName, 
  eventParameters, 
  children, 
  onClick,
  ...props 
}) => {
  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    // Track the event
    analytics.event(eventName, eventParameters)
    
    // Call original onClick if provided
    if (onClick) {
      onClick(e)
    }
  }

  return (
    <button onClick={handleClick} {...props}>
      {children}
    </button>
  )
}
```

```typescript
// components/analytics/TrackedLink.tsx - Tracked link component
'use client'

import Link, { LinkProps } from 'next/link'
import { FC } from 'react'
import { analytics } from '@/lib/analytics'

interface TrackedLinkProps extends LinkProps {
  eventName: string
  eventParameters?: Record<string, any>
  children: React.ReactNode
  className?: string
}

export const TrackedLink: FC<TrackedLinkProps> = ({ 
  eventName, 
  eventParameters, 
  children, 
  href,
  className,
  ...props 
}) => {
  const handleClick = () => {
    analytics.event(eventName, {
      ...eventParameters,
      destination_url: href.toString()
    })
  }

  return (
    <Link href={href} onClick={handleClick} className={className} {...props}>
      {children}
    </Link>
  )
}
```

### Step 5: Page-Specific Tracking

```typescript
// app/page.tsx - Enhanced landing page with tracking
'use client'

import { useAnalytics } from '@/lib/analytics'
import { TrackedButton } from '@/components/analytics/TrackedButton'
import { TrackedLink } from '@/components/analytics/TrackedLink'
import { MarketingEvents } from '@/types/analytics'

export default function HomePage() {
  const analytics = useAnalytics()
  
  // Track landing page view with specific parameters
  useEffect(() => {
    analytics.event(MarketingEvents.LANDING_PAGE_VIEW, {
      page_type: 'homepage',
      traffic_source: 'organic', // This would be dynamic based on UTM parameters
      user_agent: navigator.userAgent
    })
  }, [])

  return (
    <div>
      {/* Hero section with tracked CTA */}
      <section className="hero">
        <h1>Master Business Mandarin with AI Coaching</h1>
        <TrackedButton
          eventName={MarketingEvents.FREE_TRIAL_START}
          eventParameters={{
            cta_location: 'hero',
            user_type: 'visitor'
          }}
          className="cta-button"
        >
          Start Free Trial
        </TrackedButton>
      </section>

      {/* Tracked pricing link */}
      <TrackedLink
        href="/pricing"
        eventName={MarketingEvents.PRICING_PAGE_VIEW}
        eventParameters={{
          source_page: 'homepage',
          link_location: 'navigation'
        }}
        className="pricing-link"
      >
        View Pricing
      </TrackedLink>
    </div>
  )
}
```

### Step 6: User Authentication Tracking

```typescript
// app/login/page.tsx - Enhanced login page with user tracking
'use client'

import { useState } from 'react'
import { useAnalytics } from '@/lib/analytics'
import { UserEvents } from '@/types/analytics'
import { signIn } from 'next-auth/react'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const analytics = useAnalytics()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      const result = await signIn('credentials', {
        email,
        password,
        redirect: false,
      })

      if (result?.ok) {
        // Track successful login
        analytics.event(UserEvents.LOGIN_COMPLETE, {
          user_email: email,
          login_method: 'credentials',
          timestamp: new Date().toISOString()
        })
        
        // Identify user for cross-session tracking
        analytics.identify(email, {
          user_type: 'authenticated',
          last_login_date: new Date().toISOString()
        })
        
        // Redirect to dashboard
        window.location.href = '/dashboard'
      } else {
        // Track failed login attempt
        analytics.event('login_failed', {
          user_email: email,
          error: result?.error
        })
      }
    } catch (error) {
      console.error('Login error:', error)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Email"
        required
      />
      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Password"
        required
      />
      <button type="submit">Sign In</button>
    </form>
  )
}
```

### Step 7: E-commerce Tracking

```typescript
// lib/subscription.ts - Subscription tracking for premium upgrades
import { analytics } from './analytics'
import { UserEvents } from '@/types/analytics'

export async function upgradeToPremium(userId: string, subscriptionData: any) {
  try {
    // Process the subscription upgrade
    const result = await processSubscription(userId, subscriptionData)
    
    if (result.success) {
      // Track the purchase event
      analytics.purchase(
        result.transactionId,
        result.amount,
        result.currency,
        [{
          item_id: 'premium_subscription',
          item_name: 'Premium Monthly Subscription',
          price: result.amount,
          quantity: 1
        }]
      )
      
      // Track user upgrade event
      analytics.event(UserEvents.PREMIUM_UPGRADE, {
        user_id: userId,
        subscription_tier: 'premium',
        amount: result.amount,
        currency: result.currency,
        timestamp: new Date().toISOString()
      })
      
      // Update user properties
      analytics.identify(userId, {
        user_type: 'premium',
        subscription_tier: 'premium',
        upgrade_date: new Date().toISOString()
      })
    }
    
    return result
  } catch (error) {
    console.error('Subscription upgrade error:', error)
    throw error
  }
}
```

## Key Performance Indicators (KPIs) Dashboard

### Marketing KPIs
```typescript
// lib/analytics/kpis.ts - KPI calculation utilities
export interface MarketingKPIs {
  // Traffic metrics
  totalVisitors: number
  uniqueVisitors: number
  pageViews: number
  bounceRate: number
  averageSessionDuration: number
  
  // Conversion metrics
  landingPageConversionRate: number
  pricingPageConversionRate: number
  freeTrialConversionRate: number
  demoBookingRate: number
  
  // Acquisition metrics
  customerAcquisitionCost: number
  costPerLead: number
  returnOnAdSpend: number
  
  // Channel performance
  organicTraffic: number
  paidTraffic: number
  socialTraffic: number
  referralTraffic: number
  directTraffic: number
}

export interface UserKPIs {
  // User growth
  totalUsers: number
  monthlyActiveUsers: number
  weeklyActiveUsers: number
  dailyActiveUsers: number
  
  // Engagement metrics
  averageSessionDuration: number
  lessonsPerUser: number
  pronunciationAttemptsPerUser: number
  streakCompletionRate: number
  
  // Retention metrics
  day1Retention: number
  day7Retention: number
  day30Retention: number
  churnRate: number
  
  // Conversion metrics
  freeToPremiumConversionRate: number
  trialToPaidConversionRate: number
  averageRevenuePerUser: number
  customerLifetimeValue: number
}

export interface EnterpriseKPIs {
  // Sales metrics
  totalEnterpriseCustomers: number
  monthlyRecurringRevenue: number
  averageContractValue: number
  salesCycleLength: number
  
  // Lead generation
  qualifiedLeadsPerMonth: number
  demoBookingRate: number
  demoAttendanceRate: number
  demoToCloseRate: number
  
  // Customer success
  netRevenueRetention: number
  grossRevenueRetention: number
  expansionRevenue: number
  customerSatisfactionScore: number
}
```

## A/B Testing Framework

### Test Implementation
```typescript
// lib/analytics/ab-test.ts - A/B testing framework
export interface ABTest {
  id: string
  name: string
  description: string
  variants: ABTestVariant[]
  trafficAllocation: number
  duration: number
  successMetric: string
}

export interface ABTestVariant {
  id: string
  name: string
  trafficPercentage: number
  changes: Record<string, any>
}

export class ABTestingFramework {
  private activeTests: Map<string, ABTest> = new Map()
  
  // Get variant for user
  getVariant(testId: string, userId: string): ABTestVariant | null {
    const test = this.activeTests.get(testId)
    if (!test) return null
    
    // Deterministic variant assignment based on user ID
    const userHash = this.hashUserId(userId)
    const variantIndex = userHash % test.variants.length
    
    return test.variants[variantIndex]
  }
  
  // Track test event
  trackEvent(testId: string, variantId: string, eventName: string, parameters?: Record<string, any>) {
    analytics.event(eventName, {
      ...parameters,
      ab_test_id: testId,
      ab_test_variant: variantId
    })
  }
  
  private hashUserId(userId: string): number {
    let hash = 0
    for (let i = 0; i < userId.length; i++) {
      const char = userId.charCodeAt(i)
      hash = ((hash << 5) - hash) + char
      hash = hash & hash // Convert to 32-bit integer
    }
    return Math.abs(hash)
  }
}
```

### Current A/B Tests
```typescript
// Active tests for launch
export const ACTIVE_TESTS = [
  {
    id: 'landing_hero_headline',
    name: 'Landing Page Hero Headline',
    variants: [
      {
        id: 'control',
        name: 'Control: "Master Business Mandarin"',
        headline: 'Master Business Mandarin with Real-Time AI Coaching'
      },
      {
        id: 'variant_b',
        name: 'Variant B: "Enterprise AI Platform"',
        headline: 'Enterprise AI Platform for Mandarin Learning at Scale'
      },
      {
        id: 'variant_c', 
        name: 'Variant C: "Accelerate China Readiness"',
        headline: 'Accelerate Your Team\'s China Market Readiness'
      }
    ]
  },
  {
    id: 'pricing_presentation',
    name: 'Pricing Page Presentation',
    variants: [
      {
        id: 'control',
        name: 'Control: Monthly pricing first',
        pricing_order: ['individual', 'team', 'enterprise']
      },
      {
        id: 'variant_b',
        name: 'Variant B: Enterprise first',
        pricing_order: ['enterprise', 'team', 'individual']
      }
    ]
  },
  {
    id: 'cta_button_color',
    name: 'CTA Button Color',
    variants: [
      {
        id: 'control',
        name: 'Control: Primary blue',
        button_color: 'bg-primary-600'
      },
      {
        id: 'variant_b',
        name: 'Variant B: Green accent',
        button_color: 'bg-green-600'
      },
      {
        id: 'variant_c',
        name: 'Variant C: Orange accent',
        button_color: 'bg-orange-600'
      }
    ]
  }
]
```

## Reporting & Dashboards

### Daily Dashboard Metrics
```typescript
// Automated daily reporting
export interface DailyReport {
  date: string
  
  // Marketing performance
  websiteTraffic: number
  leadGeneration: number
  conversionRates: Record<string, number>
  
  // User engagement
  newUsers: number
  activeUsers: number
  engagementScore: number
  
  // Revenue
  newSubscriptions: number
  revenue: number
  churn: number
  
  // Enterprise
  demoBookings: number
  enterpriseLeads: number
  contractClosures: number
}
```

### Weekly Growth Report
```typescript
// Weekly growth analysis
export interface WeeklyGrowthReport {
  week: string
  
  // Growth metrics
  userGrowth: number
  revenueGrowth: number
  trafficGrowth: number
  
  // Channel performance
  channelMetrics: Record<string, ChannelMetrics>
  
  // A/B test results
  testResults: ABTestResult[]
  
  // Recommendations
  recommendations: string[]
}
```

## Privacy & Compliance

### GDPR Compliance
```typescript
// Privacy-compliant tracking
export const privacySettings = {
  // Consent management
  requiredConsent: ['analytics', 'marketing'],
  
  // Data anonymization
  anonymizeIp: true,
  
  // Data retention
  dataRetentionPeriod: 14, // months
  
  // User rights
  allowDataExport: true,
  allowDataDeletion: true
}
```

### Data Security
- All tracking data encrypted in transit and at rest
- Regular security audits of analytics implementations
- Compliance with SOC 2 Type II requirements
- Regular deletion of old tracking data

## Implementation Checklist

### Phase 1: Basic Implementation (Week 1)
- [ ] Set up Google Analytics 4 property
- [ ] Configure Google Tag Manager container
- [ ] Implement basic page view tracking
- [ ] Add custom analytics hook to app
- [ ] Test tracking across all pages

### Phase 2: Event Tracking (Week 2)
- [ ] Implement user authentication events
- [ ] Add conversion event tracking
- [ ] Set up e-commerce tracking for subscriptions
- [ ] Configure enterprise demo tracking
- [ ] Test all event tracking

### Phase 3: Advanced Features (Week 3)
- [ ] Implement A/B testing framework
- [ ] Add user property tracking
- [ ] Set up cohort analysis
- [ ] Configure funnel tracking
- [ ] Create custom dashboards

### Phase 4: Optimization (Week 4)
- [ ] Set up automated reporting
- [ ] Implement privacy controls
- [ ] Add advanced segmentation
- [ ] Configure alerts and notifications
- [ ] Train team on analytics usage

This comprehensive analytics implementation will provide the data foundation needed to optimize marketing campaigns, improve user experience, and drive business growth for MandarinPro.