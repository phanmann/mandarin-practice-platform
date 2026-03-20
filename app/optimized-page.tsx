'use client'

import Link from 'next/link'
import { CheckCircle, Users, Zap, Globe, ArrowRight, Mic, TrendingUp, Shield, Smartphone, Brain, BarChart3, Award, Clock } from 'lucide-react'

export default function OptimizedLandingPage() {
  const advancedFeatures = [
    { 
      icon: Mic, 
      title: 'Real-Time AI Pronunciation', 
      description: 'Advanced speech recognition with instant feedback using WebSocket technology',
      enterprise: 'Reduce training time by 40% with immediate pronunciation correction'
    },
    { 
      icon: Brain, 
      title: 'Enterprise AI Engine', 
      description: 'Multi-tenant architecture with advanced machine learning personalization',
      enterprise: 'Scale training across global teams with centralized management'
    },
    { 
      icon: Smartphone, 
      title: 'Offline-First PWA', 
      description: 'Progressive Web App technology enables learning without internet connection',
      enterprise: 'Ensure consistent training delivery regardless of connectivity'
    },
    { 
      icon: BarChart3, 
      title: 'Advanced Analytics', 
      description: 'Comprehensive progress tracking with predictive learning insights',
      enterprise: 'Data-driven ROI reporting for learning and development investments'
    },
    { 
      icon: Shield, 
      title: 'Enterprise Security', 
      description: 'WCAG 2.1 AA compliance with SOC 2 Type II security standards',
      enterprise: 'Meet corporate compliance requirements with enterprise-grade security'
    },
    { 
      icon: Award, 
      title: 'Gamification Engine', 
      description: 'Advanced XP systems, streaks, and achievement-based learning motivation',
      enterprise: 'Increase completion rates by 60% with engagement-driven design'
    }
  ]

  const enterpriseFeatures = [
    {
      title: "Team Management",
      description: "Centralized user provisioning and role-based access control",
      icon: Users
    },
    {
      title: "Custom Reporting",
      description: "ROI dashboards with learning outcome metrics and compliance tracking",
      icon: TrendingUp
    },
    {
      title: "SSO Integration",
      description: "Seamless integration with Azure AD, Okta, and other enterprise systems",
      icon: Shield
    },
    {
      title: "24/7 Support",
      description: "Dedicated customer success manager and priority technical support",
      icon: Clock
    }
  ]

  const testimonials = [
    {
      quote: "MandarinPro reduced our team's time-to-proficiency by 60%. The real-time pronunciation feedback is game-changing.",
      author: "Sarah Chen",
      title: "Regional Director, TechCorp Asia",
      company: "Fortune 500 Technology Company"
    },
    {
      quote: "The enterprise analytics helped us prove ROI to leadership and scale training across 15 global offices.",
      author: "Michael Rodriguez",
      title: "Global Learning & Development Manager",
      company: "International Financial Services"
    },
    {
      quote: "Finally, a language learning platform that understands business needs. Our China market entry was seamless.",
      author: "Jennifer Liu",
      title: "VP of International Operations",
      company: "Manufacturing Enterprise"
    }
  ]

  const pricingTiers = [
    {
      name: 'Individual Professional',
      price: '$19.99',
      period: '/month',
      features: [
        'Real-time AI pronunciation feedback',
        'Unlimited business scenario lessons',
        'Advanced progress analytics',
        'Offline learning capability',
        'Priority customer support'
      ],
      cta: 'Start Professional Trial',
      highlighted: false,
      popular: false
    },
    {
      name: 'Team (10-50 users)',
      price: '$15',
      period: '/user/month',
      features: [
        'All Professional features',
        'Team management dashboard',
        'Basic reporting and analytics',
        'Email support',
        'Custom learning paths'
      ],
      cta: 'Contact Sales',
      highlighted: true,
      popular: true
    },
    {
      name: 'Enterprise (50+ users)',
      price: 'Custom',
      period: 'pricing',
      features: [
        'All Team features',
        'Advanced enterprise analytics',
        'SSO and custom integrations',
        'Dedicated customer success manager',
        '24/7 phone support',
        'Custom content development',
        'SLA guarantees'
      ],
      cta: 'Book Enterprise Demo',
      highlighted: false,
      popular: false
    }
  ]

  return (
    <div className="min-h-screen">
      {/* Navigation */}
      <nav className="fixed top-0 w-full bg-white/95 backdrop-blur-sm border-b border-gray-200 z-50">
        <div className="container mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <div className="text-2xl font-bold text-primary-600">MandarinPro</div>
            <span className="bg-primary-100 text-primary-700 px-2 py-1 rounded text-xs font-medium">AI-Powered</span>
          </div>
          <div className="flex items-center space-x-6">
            <Link href="#features" className="text-gray-600 hover:text-primary-600 transition-colors">Features</Link>
            <Link href="#enterprise" className="text-gray-600 hover:text-primary-600 transition-colors">Enterprise</Link>
            <Link href="#pricing" className="text-gray-600 hover:text-primary-600 transition-colors">Pricing</Link>
            <Link href="/login" className="text-gray-600 hover:text-primary-600 transition-colors">Login</Link>
            <Link href="/login" className="bg-primary-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-primary-700 transition-colors">
              Start Free Trial
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-24 pb-16 bg-gradient-to-br from-primary-50 via-white to-secondary-50">
        <div className="container mx-auto px-6">
          <div className="max-w-4xl mx-auto text-center">
            <div className="mb-6">
              <span className="bg-primary-100 text-primary-700 px-4 py-2 rounded-full text-sm font-medium">
                🚀 Enterprise-Grade AI Technology
              </span>
            </div>
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
              Master Business Mandarin with
              <span className="bg-gradient-to-r from-primary-600 to-secondary-600 bg-clip-text text-transparent">
                {" "}Real-Time AI Coaching
              </span>
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              The only language learning platform with WebSocket-powered pronunciation feedback, 
              enterprise multi-tenant architecture, and offline-first PWA technology. 
              Built for professionals and scaled for enterprise teams.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/login" className="inline-flex items-center bg-primary-600 text-white px-8 py-4 rounded-lg font-semibold text-lg hover:bg-primary-700 transition-colors">
                Start Free Trial <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
              <Link href="#demo" className="inline-flex items-center border-2 border-primary-600 text-primary-600 px-8 py-4 rounded-lg font-semibold text-lg hover:bg-primary-50 transition-colors">
                Book Enterprise Demo
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-3xl font-bold text-primary-600 mb-2">60%</div>
              <div className="text-gray-600">Faster Time-to-Proficiency</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-primary-600 mb-2">40%</div>
              <div className="text-gray-600">Training Cost Reduction</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-primary-600 mb-2">4.8/5</div>
              <div className="text-gray-600">Enterprise Satisfaction</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-primary-600 mb-2">99.9%</div>
              <div className="text-gray-600">Platform Uptime</div>
            </div>
          </div>
        </div>
      </section>

      {/* Advanced Features Section */}
      <section id="features" className="py-20 bg-gray-50">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Advanced Technology for Modern Learning
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Built with enterprise-grade technology that delivers measurable learning outcomes 
              and scales across global organizations.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {advancedFeatures.map((feature, index) => (
              <div key={index} className="bg-white rounded-xl p-6 shadow-sm hover:shadow-lg transition-shadow">
                <div className="bg-primary-100 rounded-full w-16 h-16 flex items-center justify-center mb-6">
                  <feature.icon className="h-8 w-8 text-primary-600" />
                </div>
                <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
                <p className="text-gray-600 mb-4">{feature.description}</p>
                <div className="bg-primary-50 rounded-lg p-3">
                  <p className="text-sm text-primary-700 font-medium">{feature.enterprise}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Trusted by Industry Leaders
            </h2>
            <p className="text-xl text-gray-600">
              See how professionals and enterprises are transforming their Mandarin learning outcomes
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div key={index} className="bg-gray-50 rounded-xl p-6">
                <div className="flex items-center mb-4">
                  {[...Array(5)].map((_, i) => (
                    <CheckCircle key={i} className="h-5 w-5 text-yellow-400 fill-current" />
                  ))}
                </div>
                <p className="text-gray-700 mb-6 italic">"{testimonial.quote}"</p>
                <div>
                  <div className="font-semibold text-gray-900">{testimonial.author}</div>
                  <div className="text-sm text-gray-600">{testimonial.title}</div>
                  <div className="text-sm text-primary-600 font-medium">{testimonial.company}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Enterprise Section */}
      <section id="enterprise" className="py-20 bg-primary-600 text-white">
        <div className="container mx-auto px-6">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-4xl font-bold mb-6">
              Enterprise Solutions for Global Teams
            </h2>
            <p className="text-xl mb-12 text-primary-100">
              Scale Mandarin learning across your organization with enterprise-grade security, 
              compliance, and dedicated support that drives measurable business outcomes.
            </p>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
              {enterpriseFeatures.map((feature, index) => (
                <div key={index} className="text-center">
                  <div className="bg-primary-500 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                    <feature.icon className="h-8 w-8" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                  <p className="text-primary-100 text-sm">{feature.description}</p>
                </div>
              ))}
            </div>
            
            <Link href="#demo" className="inline-flex items-center bg-white text-primary-600 px-8 py-4 rounded-lg font-semibold text-lg hover:bg-gray-100 transition-colors">
              Book Enterprise Demo <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 bg-gray-50">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Choose Your Learning Solution
            </h2>
            <p className="text-xl text-gray-600">
              Flexible pricing options for individuals and enterprises of all sizes
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {pricingTiers.map((tier, index) => (
              <div key={index} className={`bg-white rounded-xl p-8 shadow-sm hover:shadow-lg transition-shadow relative ${tier.highlighted ? 'ring-2 ring-primary-500 scale-105' : ''}`}>
                {tier.popular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 bg-primary-500 text-white px-4 py-1 rounded-full text-sm font-medium">
                    Most Popular
                  </div>
                )}
                <div className="text-center mb-8">
                  <h3 className="text-2xl font-bold mb-2">{tier.name}</h3>
                  <div className="text-4xl font-bold text-primary-600">
                    {tier.price}
                    {tier.period && <span className="text-lg text-gray-600">{tier.period}</span>}
                  </div>
                </div>
                <ul className="space-y-3 mb-8">
                  {tier.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-start">
                      <CheckCircle className="h-5 w-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                      <span className="text-gray-700">{feature}</span>
                    </li>
                  ))}
                </ul>
                <Link 
                  href={tier.name.includes('Enterprise') ? '#demo' : '/login'}
                  className={`block text-center py-3 px-6 rounded-lg font-semibold transition-colors ${
                    tier.highlighted 
                      ? 'bg-primary-600 text-white hover:bg-primary-700' 
                      : 'border-2 border-primary-600 text-primary-600 hover:bg-primary-50'
                  }`}
                >
                  {tier.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section id="demo" className="py-20 bg-secondary-600 text-white">
        <div className="container mx-auto px-6">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-4xl font-bold mb-6">
              Ready to Transform Your Team's Mandarin Learning?
            </h2>
            <p className="text-xl mb-8 text-secondary-100">
              Join industry leaders using AI-powered technology to accelerate Mandarin proficiency 
              and drive business success in China markets.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/login" className="inline-flex items-center bg-white text-secondary-600 px-8 py-4 rounded-lg font-semibold text-lg hover:bg-gray-100 transition-colors">
                Start Free Trial <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
              <Link href="#contact" className="inline-flex items-center border-2 border-white text-white px-8 py-4 rounded-lg font-semibold text-lg hover:bg-white hover:text-secondary-600 transition-colors">
                Schedule Enterprise Demo
              </Link>
            </div>
            <p className="text-sm text-secondary-100 mt-6">
              ✓ No credit card required ✓ 14-day free trial ✓ Enterprise demo available
            </p>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-20 bg-white">
        <div className="container mx-auto px-6">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Get Started Today
            </h2>
            <p className="text-lg text-gray-600 mb-8">
              Whether you're an individual professional or enterprise team, we have the perfect solution for your Mandarin learning needs.
            </p>
            <div className="bg-gray-50 rounded-xl p-8">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Individual Learners</h3>
                  <p className="text-gray-600 mb-4">Start your free trial and experience AI-powered learning</p>
                  <Link href="/login" className="block w-full bg-primary-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-primary-700 transition-colors">
                    Start Free Trial
                  </Link>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Enterprise Teams</h3>
                  <p className="text-gray-600 mb-4">Schedule a demo and see our enterprise features in action</p>
                  <Link href="mailto:enterprise@mandarinpro.com" className="block w-full border-2 border-primary-600 text-primary-600 px-6 py-3 rounded-lg font-medium hover:bg-primary-50 transition-colors">
                    Book Enterprise Demo
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="container mx-auto px-6">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="text-2xl font-bold mb-4">MandarinPro</div>
              <p className="text-gray-400 mb-4">The Professional's Path to Mandarin Mastery</p>
              <p className="text-sm text-gray-500">AI-powered learning for modern professionals and enterprise teams.</p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Product</h4>
              <ul className="space-y-2 text-gray-400">
                <li><Link href="#features" className="hover:text-white transition-colors">Features</Link></li>
                <li><Link href="#pricing" className="hover:text-white transition-colors">Pricing</Link></li>
                <li><Link href="#enterprise" className="hover:text-white transition-colors">Enterprise</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Security</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-gray-400">
                <li><Link href="#" className="hover:text-white transition-colors">About</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Careers</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Press</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Contact</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Support</h4>
              <ul className="space-y-2 text-gray-400">
                <li><Link href="#" className="hover:text-white transition-colors">Help Center</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Documentation</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">API Reference</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Status</Link></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2024 MandarinPro. All rights reserved. | Privacy Policy | Terms of Service</p>
          </div>
        </div>
      </footer>
    </div>
  )
}