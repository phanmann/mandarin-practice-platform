'use client'

import Link from 'next/link'
import { CheckCircle, Users, Zap, Globe, ArrowRight } from 'lucide-react'

export default function HomePage() {
  const features = [
    { icon: Zap, title: 'AI-Powered Learning', description: 'Advanced speech recognition with real-time pronunciation feedback' },
    { icon: Users, title: 'Business Focused', description: 'Professional scenarios, meetings, and workplace communication' },
    { icon: Globe, title: 'Cultural Intelligence', description: 'Master business etiquette and cultural nuances for China' },
    { icon: CheckCircle, title: 'Micro-Learning', description: '10-30 minute lessons perfect for busy professionals' },
  ]

  const pricingTiers = [
    {
      name: 'Free',
      price: '$0',
      period: '/month',
      features: ['Basic lessons', '5 practice sessions/day', 'Progress tracking', 'Mobile app access'],
      cta: 'Get Started Free',
      highlighted: false
    },
    {
      name: 'Premium',
      price: '$9.99',
      period: '/month',
      features: ['All Free features', 'Unlimited practice', 'AI pronunciation coaching', 'Business scenarios', '1-on-1 tutoring credits'],
      cta: 'Start Premium Trial',
      highlighted: true
    },
    {
      name: 'Professional',
      price: '$19.99',
      period: '/month',
      features: ['All Premium features', 'Team management', 'Corporate reporting', 'Custom content', 'Priority support', 'SSO integration'],
      cta: 'Contact Sales',
      highlighted: false
    }
  ]

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <header className="bg-gradient-to-br from-primary-600 via-primary-700 to-secondary-800">
        <nav className="container mx-auto px-6 py-4 flex justify-between items-center">
          <div className="text-white text-2xl font-bold">MandarinPro</div>
          <div className="flex space-x-4">
            <Link href="/login" className="text-white hover:text-primary-200 transition-colors">Login</Link>
            <Link href="/login" className="bg-white text-primary-700 px-4 py-2 rounded-lg font-medium hover:bg-gray-100 transition-colors">Sign Up</Link>
          </div>
        </nav>
        
        <div className="container mx-auto px-6 py-20 text-center text-white">
          <h1 className="text-5xl font-bold mb-6">The Professional's Path to<br />Mandarin Mastery</h1>
          <p className="text-xl mb-8 text-primary-100">AI-powered learning designed for busy professionals. Master business Mandarin with cultural intelligence.</p>
          <Link href="/login" className="inline-flex items-center bg-white text-primary-700 px-8 py-4 rounded-lg font-semibold text-lg hover:bg-gray-100 transition-colors">
            Start Learning Today <ArrowRight className="ml-2 h-5 w-5" />
          </Link>
        </div>
      </header>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-12">Why Professionals Choose MandarinPro</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="text-center">
                <div className="bg-primary-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                  <feature.icon className="h-8 w-8 text-primary-600" />
                </div>
                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-12">Choose Your Learning Path</h2>
          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {pricingTiers.map((tier, index) => (
              <div key={index} className={`card relative ${tier.highlighted ? 'ring-2 ring-primary-500 scale-105' : ''}`}>
                {tier.highlighted && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 bg-primary-500 text-white px-4 py-1 rounded-full text-sm font-medium">Most Popular</div>
                )}
                <div className="text-center mb-6">
                  <h3 className="text-2xl font-bold mb-2">{tier.name}</h3>
                  <div className="text-4xl font-bold text-primary-600">{tier.price}<span className="text-lg text-gray-600">{tier.period}</span></div>
                </div>
                <ul className="space-y-3 mb-8">
                  {tier.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-center">
                      <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                <Link href="/login" className={`block text-center py-3 px-6 rounded-lg font-semibold transition-colors ${tier.highlighted ? 'btn-primary' : 'btn-secondary'}`}>
                  {tier.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary-600 text-white text-center">
        <div className="container mx-auto px-6">
          <h2 className="text-3xl font-bold mb-4">Ready to Master Business Mandarin?</h2>
          <p className="text-xl mb-8 text-primary-100">Join thousands of professionals advancing their careers with MandarinPro</p>
          <Link href="/login" className="inline-flex items-center bg-white text-primary-700 px-8 py-4 rounded-lg font-semibold text-lg hover:bg-gray-100 transition-colors">
            Start Free Trial <ArrowRight className="ml-2 h-5 w-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="container mx-auto px-6 text-center">
          <div className="text-2xl font-bold mb-4">MandarinPro</div>
          <p className="text-gray-400">The Professional's Path to Mandarin Mastery</p>
        </div>
      </footer>
    </div>
  )
}