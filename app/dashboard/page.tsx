'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useSession, signOut } from 'next-auth/react'
import { Play, Target, Trophy, Calendar, Mic, BookOpen, Users, TrendingUp, LogOut } from 'lucide-react'

export default function DashboardPage() {
  const { data: session, status } = useSession()
  const router = useRouter()

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login')
    }
  }, [status, router])

  const handleLogout = async () => {
    await signOut({ redirect: false })
    router.push('/')
  }

  if (status === 'loading') {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>
  }

  if (!session) {
    return <div className="min-h-screen flex items-center justify-center">Redirecting...</div>
  }

  const stats = [
    { icon: Trophy, label: 'XP Points', value: '1,247', color: 'text-yellow-600' },
    { icon: Target, label: 'Lessons Complete', value: '23', color: 'text-green-600' },
    { icon: Calendar, label: 'Day Streak', value: '12', color: 'text-blue-600' },
    { icon: TrendingUp, label: 'This Week', value: '4hrs', color: 'text-purple-600' },
  ]

  const lessons = [
    { title: 'Business Greetings', description: 'Professional introductions and formal greetings', progress: 85, duration: '15 min', difficulty: 'Beginner' },
    { title: 'Meeting Vocabulary', description: 'Essential terms for business meetings', progress: 65, duration: '20 min', difficulty: 'Intermediate' },
    { title: 'Cultural Etiquette', description: 'Business customs and cultural intelligence', progress: 40, duration: '25 min', difficulty: 'Advanced' },
    { title: 'Tone Practice', description: 'Master the four Mandarin tones with AI feedback', progress: 90, duration: '10 min', difficulty: 'Beginner' },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-8">
              <Link href="/" className="text-2xl font-bold text-primary-600">MandarinPro</Link>
              <div className="hidden md:flex space-x-6">
                <Link href="/dashboard" className="text-gray-900 font-medium">Dashboard</Link>
                <Link href="/practice" className="text-gray-600 hover:text-gray-900">Practice</Link>
                <Link href="#" className="text-gray-600 hover:text-gray-900">Lessons</Link>
                <Link href="#" className="text-gray-600 hover:text-gray-900">Progress</Link>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-gray-700">Welcome, {session.user?.name}!</span>
              <button 
                onClick={handleLogout}
                className="text-gray-600 hover:text-gray-900 flex items-center"
              >
                <LogOut className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-6 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome back, {session.user?.name}!</h1>
          <p className="text-gray-600">Continue your journey to Mandarin mastery</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => (
            <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">{stat.label}</p>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                </div>
                <stat.icon className={`h-8 w-8 ${stat.color}`} />
              </div>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Current Lessons */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900">Continue Learning</h2>
                <Link href="/practice" className="text-primary-600 hover:text-primary-700 font-medium">View All</Link>
              </div>
              
              <div className="space-y-4">
                {lessons.map((lesson, index) => (
                  <div key={index} className="border border-gray-100 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-semibold text-gray-900">{lesson.title}</h3>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            lesson.difficulty === 'Beginner' ? 'bg-green-100 text-green-800' :
                            lesson.difficulty === 'Intermediate' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            {lesson.difficulty}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mb-2">{lesson.description}</p>
                        <div className="flex items-center space-x-4 text-sm text-gray-500">
                          <span>{lesson.duration}</span>
                          <span>•</span>
                          <span>{lesson.progress}% complete</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                          <div 
                            className="bg-primary-600 h-2 rounded-full transition-all"
                            style={{ width: `${lesson.progress}%` }}
                          ></div>
                        </div>
                      </div>
                      <Link href="/practice" className="ml-4 bg-primary-600 hover:bg-primary-700 text-white p-2 rounded-full transition-colors">
                        <Play className="h-5 w-5" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Quick Actions & Progress */}
          <div className="space-y-6">
            {/* Quick Practice */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="font-bold text-gray-900 mb-4">Quick Practice</h3>
              <div className="space-y-3">
                <Link href="/practice" className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                  <Mic className="h-6 w-6 text-primary-600 mr-3" />
                  <div>
                    <p className="font-medium">Pronunciation</p>
                    <p className="text-sm text-gray-600">5 min session</p>
                  </div>
                </Link>
                <Link href="#" className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                  <BookOpen className="h-6 w-6 text-green-600 mr-3" />
                  <div>
                    <p className="font-medium">Vocabulary</p>
                    <p className="text-sm text-gray-600">10 min quiz</p>
                  </div>
                </Link>
                <Link href="#" className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                  <Users className="h-6 w-6 text-blue-600 mr-3" />
                  <div>
                    <p className="font-medium">Live Session</p>
                    <p className="text-sm text-gray-600">Join now</p>
                  </div>
                </Link>
              </div>
            </div>

            {/* Weekly Goal */}
            <div className="bg-gradient-to-br from-primary-500 to-secondary-600 text-white rounded-xl shadow-sm p-6">
              <h3 className="font-bold mb-2">Weekly Goal</h3>
              <p className="text-primary-100 text-sm mb-4">5 hours of practice</p>
              <div className="bg-white bg-opacity-20 rounded-full h-3 mb-2">
                <div className="bg-white h-3 rounded-full" style={{ width: '80%' }}></div>
              </div>
              <p className="text-primary-100 text-sm">4 of 5 hours complete</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}