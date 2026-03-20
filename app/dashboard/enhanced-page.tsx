'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useSession, signOut } from 'next-auth/react'
import { 
  LogOut, 
  Settings, 
  Bell, 
  User,
  Zap,
  TrendingUp,
  Calendar,
  MessageCircle,
  Gamepad2,
  Trophy
} from 'lucide-react'

// Import our new advanced components
import { ProgressDashboard } from '@/components/dashboard/ProgressDashboard'
import { AchievementSystem, Leaderboard } from '@/components/gamification/AchievementSystem'
import { RealTimeConversationInterface, conversationScenarios } from '@/components/ui/RealTimeConversation'
import { PWAInstallPrompt, OfflineIndicator } from '@/components/mobile/MobileOptimizedPractice'
import { ScreenReaderSupport } from '@/components/accessibility/AccessibilityControls'

interface ProgressData {
  totalXP: number
  weeklyGoal: number
  weeklyProgress: number
  streakDays: number
  totalLessons: number
  accuracyRate: number
  speakingTime: number
  weeklyRank: number
}

interface SkillBreakdown {
  pronunciation: number
  vocabulary: number
  grammar: number
  listening: number
  speaking: number
  cultural: number
}

interface StudySession {
  date: string
  duration: number
  xpEarned: number
  accuracy: number
  skill: string
}

interface Achievement {
  id: string
  title: string
  description: string
  icon: React.ComponentType<any>
  category: 'pronunciation' | 'vocabulary' | 'streak' | 'social' | 'special'
  tier: 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond'
  progress: number
  maxProgress: number
  unlocked: boolean
  unlockedAt?: string
  xpReward: number
  requirements?: string[]
}

interface LeaderboardEntry {
  rank: number
  username: string
  avatar?: string
  xp: number
  streak: number
  accuracy: number
  lessonsCompleted: number
  isCurrentUser?: boolean
}

export default function EnhancedDashboardPage() {
  const { data: session, status } = useSession()
  const router = useRouter()

  const [activeTab, setActiveTab] = useState<'overview' | 'achievements' | 'leaderboard' | 'conversation'>('overview')
  const [showPWAPrompt, setShowPWAPrompt] = useState(false)
  const [screenReaderAnnouncements, setScreenReaderAnnouncements] = useState<any[]>([])
  const [selectedConversationScenario, setSelectedConversationScenario] = useState<any>(null)

  // Mock data - in a real app, this would come from an API
  const [progressData] = useState<ProgressData>({
    totalXP: 12470,
    weeklyGoal: 5,
    weeklyProgress: 4.2,
    streakDays: 12,
    totalLessons: 23,
    accuracyRate: 87,
    speakingTime: 8.5,
    weeklyRank: 7
  })

  const [skillBreakdown] = useState<SkillBreakdown>({
    pronunciation: 85,
    vocabulary: 92,
    grammar: 76,
    listening: 88,
    speaking: 82,
    cultural: 79
  })

  const [recentSessions] = useState<StudySession[]>([
    { date: '2024-03-19', duration: 25, xpEarned: 120, accuracy: 89, skill: 'Pronunciation' },
    { date: '2024-03-18', duration: 30, xpEarned: 150, accuracy: 92, skill: 'Vocabulary' },
    { date: '2024-03-17', duration: 20, xpEarned: 100, accuracy: 85, skill: 'Grammar' },
    { date: '2024-03-16', duration: 35, xpEarned: 180, accuracy: 91, skill: 'Conversation' },
    { date: '2024-03-15', duration: 22, xpEarned: 110, accuracy: 87, skill: 'Pronunciation' }
  ])

  const [achievements] = useState<Achievement[]>([
    {
      id: 'first-week',
      title: 'First Week Complete',
      description: 'Complete your first week of practice',
      icon: Calendar,
      category: 'streak',
      tier: 'bronze',
      progress: 7,
      maxProgress: 7,
      unlocked: true,
      unlockedAt: '2024-03-12',
      xpReward: 100
    },
    {
      id: 'pronunciation-master',
      title: 'Pronunciation Master',
      description: 'Achieve 90% accuracy in pronunciation',
      icon: Zap,
      category: 'pronunciation',
      tier: 'gold',
      progress: 89,
      maxProgress: 90,
      unlocked: false,
      xpReward: 500
    },
    {
      id: 'social-learner',
      title: 'Social Learner',
      description: 'Complete 5 conversation scenarios',
      icon: MessageCircle,
      category: 'social',
      tier: 'silver',
      progress: 3,
      maxProgress: 5,
      unlocked: false,
      xpReward: 250
    }
  ])

  const [xpProgression] = useState({
    currentLevel: 15,
    currentXP: 2470,
    xpToNextLevel: 3000,
    totalXP: 12470,
    levelProgress: 82.3
  })

  const [recentUnlocks] = useState<Achievement[]>([
    achievements[0] // First week achievement
  ])

  const [leaderboard] = useState<LeaderboardEntry[]>([
    { rank: 1, username: 'DragonLearner', xp: 15600, streak: 28, accuracy: 94, lessonsCompleted: 45 },
    { rank: 2, username: 'MandarinMaster', xp: 14200, streak: 21, accuracy: 91, lessonsCompleted: 38 },
    { rank: 3, username: 'CulturalExplorer', xp: 13800, streak: 19, accuracy: 89, lessonsCompleted: 42 },
    { rank: 4, username: 'TonePerfect', xp: 13100, streak: 25, accuracy: 96, lessonsCompleted: 31 },
    { rank: 5, username: 'BusinessMandarin', xp: 12900, streak: 15, accuracy: 88, lessonsCompleted: 35 },
    { rank: 6, username: 'FluentAspirant', xp: 12650, streak: 12, accuracy: 90, lessonsCompleted: 29 },
    { rank: 7, username: session?.user?.name || 'You', xp: 12470, streak: 12, accuracy: 87, lessonsCompleted: 23, isCurrentUser: true },
    { rank: 8, username: 'LanguageLover', xp: 12200, streak: 18, accuracy: 85, lessonsCompleted: 33 }
  ])

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login')
    }
  }, [status, router])

  // PWA install prompt logic
  useEffect(() => {
    const checkPWAPrompt = () => {
      const shouldShow = !localStorage.getItem('pwa-prompt-dismissed') && 
                        !window.matchMedia('(display-mode: standalone)').matches
      setShowPWAPrompt(shouldShow)
    }

    checkPWAPrompt()
  }, [])

  const handleLogout = async () => {
    await signOut({ redirect: false })
    router.push('/')
  }

  const handlePWAInstall = () => {
    setShowPWAPrompt(false)
    // PWA installation is handled in the component
  }

  const handlePWADismiss = () => {
    setShowPWAPrompt(false)
    localStorage.setItem('pwa-prompt-dismissed', 'true')
  }

  const handleConversationComplete = (score: number, feedback: string[]) => {
    console.log('Conversation completed:', { score, feedback })
    setSelectedConversationScenario(null)
    setActiveTab('overview')
    
    // Screen reader announcement
    setScreenReaderAnnouncements(prev => [...prev, {
      id: Date.now().toString(),
      message: `Conversation scenario completed with score ${score}`,
      priority: 'medium',
      timestamp: Date.now()
    }])
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Redirecting...</h2>
          <p className="text-gray-600">Please wait while we redirect you to login.</p>
        </div>
      </div>
    )
  }

  // If conversation scenario is selected, show conversation interface
  if (selectedConversationScenario) {
    return (
      <RealTimeConversationInterface
        scenario={selectedConversationScenario}
        onScenarioComplete={handleConversationComplete}
        onBack={() => setSelectedConversationScenario(null)}
      />
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Accessibility Support */}
      <ScreenReaderSupport announcements={screenReaderAnnouncements} />
      
      {/* Offline Indicator */}
      <OfflineIndicator />
      
      {/* PWA Install Prompt */}
      {showPWAPrompt && (
        <PWAInstallPrompt
          onInstall={handlePWAInstall}
          onDismiss={handlePWADismiss}
        />
      )}

      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-8">
              <Link href="/" className="text-2xl font-bold text-primary-600">
                MandarinPro
              </Link>
              <div className="hidden md:flex space-x-6">
                <button
                  onClick={() => setActiveTab('overview')}
                  className={`font-medium transition-colors ${
                    activeTab === 'overview' ? 'text-primary-600' : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Dashboard
                </button>
                <Link href="/practice" className="text-gray-600 hover:text-gray-900 font-medium">
                  Practice
                </Link>
                <button
                  onClick={() => setActiveTab('achievements')}
                  className={`font-medium transition-colors ${
                    activeTab === 'achievements' ? 'text-primary-600' : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Achievements
                </button>
                <button
                  onClick={() => setActiveTab('leaderboard')}
                  className={`font-medium transition-colors ${
                    activeTab === 'leaderboard' ? 'text-primary-600' : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Leaderboard
                </button>
                <button
                  onClick={() => setActiveTab('conversation')}
                  className={`font-medium transition-colors ${
                    activeTab === 'conversation' ? 'text-primary-600' : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Conversation
                </button>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-3">
                <div className="hidden md:block text-right">
                  <div className="text-sm font-medium text-gray-900">
                    {session.user?.name}
                  </div>
                  <div className="text-xs text-gray-600">
                    Level {xpProgression.currentLevel} • {progressData.totalXP.toLocaleString()} XP
                  </div>
                </div>
                <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-secondary-600 rounded-full flex items-center justify-center text-white font-semibold">
                  <User className="h-5 w-5" />
                </div>
              </div>
              
              <button 
                onClick={handleLogout}
                className="text-gray-600 hover:text-gray-900 flex items-center"
                aria-label="Logout"
              >
                <LogOut className="h-5 w-5" />
              </button>
            </div>
          </div>
          
          {/* Mobile Navigation Tabs */}
          <div className="md:hidden mt-4 flex space-x-1">
            {['overview', 'achievements', 'leaderboard', 'conversation'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab as any)}
                className={`flex-1 px-3 py-2 text-xs font-medium rounded-lg transition-colors ${
                  activeTab === tab 
                    ? 'bg-primary-100 text-primary-700' 
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </nav>

      <main id="main-content" className="container mx-auto px-4 py-6">
        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Welcome Section */}
            <div className="bg-gradient-to-br from-primary-500 via-primary-600 to-secondary-700 rounded-2xl shadow-lg text-white p-8">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold mb-2">
                    Welcome back, {session.user?.name?.split(' ')[0] || 'Learner'}! 👋
                  </h1>
                  <p className="text-primary-100 text-lg">
                    Ready to continue your Mandarin journey?
                  </p>
                </div>
                <div className="hidden md:block">
                  <div className="text-right">
                    <div className="text-2xl font-bold">{progressData.streakDays}</div>
                    <div className="text-primary-200 text-sm">Day Streak</div>
                  </div>
                </div>
              </div>
              
              {/* Quick Actions */}
              <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
                <Link
                  href="/practice"
                  className="bg-white bg-opacity-20 hover:bg-opacity-30 rounded-lg p-4 transition-colors group"
                >
                  <div className="flex items-center space-x-3">
                    <Zap className="h-6 w-6 text-white" />
                    <div>
                      <div className="font-semibold">Practice</div>
                      <div className="text-primary-100 text-sm">Start session</div>
                    </div>
                  </div>
                </Link>
                
                <button
                  onClick={() => setActiveTab('conversation')}
                  className="bg-white bg-opacity-20 hover:bg-opacity-30 rounded-lg p-4 transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    <MessageCircle className="h-6 w-6 text-white" />
                    <div>
                      <div className="font-semibold">Conversation</div>
                      <div className="text-primary-100 text-sm">Real-time chat</div>
                    </div>
                  </div>
                </button>
                
                <button
                  onClick={() => setActiveTab('achievements')}
                  className="bg-white bg-opacity-20 hover:bg-opacity-30 rounded-lg p-4 transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    <Trophy className="h-6 w-6 text-white" />
                    <div>
                      <div className="font-semibold">Achievements</div>
                      <div className="text-primary-100 text-sm">View progress</div>
                    </div>
                  </div>
                </button>
                
                <button
                  onClick={() => setActiveTab('leaderboard')}
                  className="bg-white bg-opacity-20 hover:bg-opacity-30 rounded-lg p-4 transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    <TrendingUp className="h-6 w-6 text-white" />
                    <div>
                      <div className="font-semibold">Leaderboard</div>
                      <div className="text-primary-100 text-sm">Rank #{progressData.weeklyRank}</div>
                    </div>
                  </div>
                </button>
              </div>
            </div>

            {/* Progress Dashboard */}
            <ProgressDashboard
              progressData={progressData}
              skillBreakdown={skillBreakdown}
              recentSessions={recentSessions}
            />
          </div>
        )}

        {/* Achievements Tab */}
        {activeTab === 'achievements' && (
          <AchievementSystem
            achievements={achievements}
            xpProgression={xpProgression}
            recentUnlocks={recentUnlocks}
          />
        )}

        {/* Leaderboard Tab */}
        {activeTab === 'leaderboard' && (
          <Leaderboard
            leaderboard={leaderboard}
            currentUserId={session.user?.email || ''}
          />
        )}

        {/* Conversation Tab */}
        {activeTab === 'conversation' && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
                <MessageCircle className="h-6 w-6 mr-2 text-primary-600" />
                Conversation Practice
              </h2>
              <p className="text-gray-600 mb-6">
                Practice real conversations with AI in different scenarios. Perfect for building confidence and fluency.
              </p>
              
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {conversationScenarios.map((scenario) => (
                  <button
                    key={scenario.id}
                    onClick={() => setSelectedConversationScenario(scenario)}
                    className="text-left p-4 border border-gray-200 rounded-lg hover:bg-gray-50 hover:border-gray-300 transition-all group"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        scenario.difficulty === 'beginner' ? 'bg-green-100 text-green-800' :
                        scenario.difficulty === 'intermediate' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {scenario.difficulty}
                      </span>
                      <span className="text-xs text-gray-500 capitalize">{scenario.category}</span>
                    </div>
                    <h3 className="font-semibold text-gray-900 mb-2 group-hover:text-primary-600 transition-colors">
                      {scenario.title}
                    </h3>
                    <p className="text-sm text-gray-600 line-clamp-2">
                      {scenario.description}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}