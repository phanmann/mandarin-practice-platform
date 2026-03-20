'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  TrendingUp, 
  TrendingDown, 
  Calendar, 
  Target, 
  Award, 
  Clock, 
  BookOpen, 
  Mic, 
  Users,
  BarChart3,
  PieChart,
  Activity,
  ChevronRight,
  ChevronDown
} from 'lucide-react'

interface LearningMetric {
  label: string
  value: number | string
  change: number
  trend: 'up' | 'down' | 'neutral'
  icon: React.ComponentType<any>
  color: string
}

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

export function ProgressDashboard({
  progressData,
  skillBreakdown,
  recentSessions,
  className = ''
}: {
  progressData: ProgressData
  skillBreakdown: SkillBreakdown
  recentSessions: StudySession[]
  className?: string
}) {
  const [selectedTimeframe, setSelectedTimeframe] = useState<'week' | 'month' | 'year'>('week')
  const [expandedSection, setExpandedSection] = useState<string | null>(null)

  const metrics: LearningMetric[] = [
    {
      label: 'Total XP',
      value: progressData.totalXP.toLocaleString(),
      change: 12,
      trend: 'up',
      icon: Award,
      color: 'text-yellow-600'
    },
    {
      label: 'Weekly Goal',
      value: `${Math.round((progressData.weeklyProgress / progressData.weeklyGoal) * 100)}%`,
      change: 8,
      trend: 'up',
      icon: Target,
      color: 'text-blue-600'
    },
    {
      label: 'Streak',
      value: `${progressData.streakDays} days`,
      change: 0,
      trend: 'neutral',
      icon: Calendar,
      color: 'text-red-600'
    },
    {
      label: 'Accuracy',
      value: `${progressData.accuracyRate}%`,
      change: -2,
      trend: 'down',
      icon: Activity,
      color: 'text-green-600'
    }
  ]

  const skillColors = {
    pronunciation: '#3b82f6',
    vocabulary: '#10b981',
    grammar: '#f59e0b',
    listening: '#8b5cf6',
    speaking: '#ef4444',
    cultural: '#06b6d4'
  }

  const SkillProgress = ({ skill, value, maxValue = 100 }: { skill: string, value: number, maxValue?: number }) => {
    const percentage = (value / maxValue) * 100
    const color = skillColors[skill as keyof typeof skillColors] || '#6b7280'

    return (
      <div className="mb-4">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-gray-700 capitalize">{skill}</span>
          <span className="text-sm text-gray-500">{value}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${percentage}%` }}
            transition={{ duration: 1, ease: "easeOut" }}
            className="h-2 rounded-full"
            style={{ backgroundColor: color }}
          />
        </div>
      </div>
    )
  }

  const MetricCard = ({ metric }: { metric: LearningMetric }) => {
    const Icon = metric.icon
    
    return (
      <motion.div
        whileHover={{ scale: 1.02 }}
        className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
      >
        <div className="flex items-center justify-between mb-4">
          <div className={`p-2 rounded-lg ${metric.color} bg-opacity-10`}>
            <Icon className={`h-6 w-6 ${metric.color}`} />
          </div>
          <div className={`flex items-center text-sm ${
            metric.trend === 'up' ? 'text-green-600' :
            metric.trend === 'down' ? 'text-red-600' : 'text-gray-600'
          }`}>
            {metric.trend === 'up' && <TrendingUp className="h-4 w-4 mr-1" />}
            {metric.trend === 'down' && <TrendingDown className="h-4 w-4 mr-1" />}
            {metric.change !== 0 && `${Math.abs(metric.change)}%`}
          </div>
        </div>
        <div className="text-2xl font-bold text-gray-900 mb-1">{metric.value}</div>
        <div className="text-sm text-gray-600">{metric.label}</div>
      </motion.div>
    )
  }

  const SessionCard = ({ session }: { session: StudySession }) => {
    const date = new Date(session.date)
    const isToday = date.toDateString() === new Date().toDateString()
    
    return (
      <div className="flex items-center justify-between p-4 bg-white rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors">
        <div className="flex items-center space-x-4">
          <div className="flex-shrink-0">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
              isToday ? 'bg-primary-100 text-primary-600' : 'bg-gray-100 text-gray-600'
            }`}>
              <BookOpen className="h-5 w-5" />
            </div>
          </div>
          <div>
            <div className="font-medium text-gray-900">
              {isToday ? 'Today' : date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
            </div>
            <div className="text-sm text-gray-600">
              {session.skill} • {session.duration} min • {session.xpEarned} XP
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <div className={`px-2 py-1 rounded-full text-xs font-medium ${
            session.accuracy >= 80 ? 'bg-green-100 text-green-800' :
            session.accuracy >= 60 ? 'bg-yellow-100 text-yellow-800' :
            'bg-red-100 text-red-800'
          }`}>
            {session.accuracy}%
          </div>
          <ChevronRight className="h-4 w-4 text-gray-400" />
        </div>
      </div>
    )
  }

  const SectionHeader = ({ title, subtitle, onExpand, isExpanded }: {
    title: string
    subtitle?: string
    onExpand: () => void
    isExpanded: boolean
  }) => (
    <div 
      className="flex items-center justify-between cursor-pointer py-2"
      onClick={onExpand}
    >
      <div>
        <h2 className="text-xl font-bold text-gray-900">{title}</h2>
        {subtitle && <p className="text-sm text-gray-600">{subtitle}</p>}
      </div>
      <ChevronDown 
        className={`h-5 w-5 text-gray-400 transition-transform ${
          isExpanded ? 'rotate-180' : ''
        }`} 
      />
    </div>
  )

  return (
    <div className={`space-y-8 ${className}`}>
      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Learning Progress</h1>
            <p className="text-gray-600">Track your Mandarin learning journey</p>
          </div>
          <div className="flex space-x-2">
            {(['week', 'month', 'year'] as const).map((timeframe) => (
              <button
                key={timeframe}
                onClick={() => setSelectedTimeframe(timeframe)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  selectedTimeframe === timeframe
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {timeframe.charAt(0).toUpperCase() + timeframe.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {metrics.map((metric, index) => (
            <MetricCard key={index} metric={metric} />
          ))}
        </div>
      </div>

      {/* Progress Overview */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <SectionHeader
          title="Weekly Goal Progress"
          subtitle={`${progressData.weeklyProgress} of ${progressData.weeklyGoal} hours completed`}
          onExpand={() => setExpandedSection(expandedSection === 'weekly' ? null : 'weekly')}
          isExpanded={expandedSection === 'weekly'}
        />
        
        <AnimatePresence>
          {expandedSection === 'weekly' && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-6 space-y-4"
            >
              <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
                <span>Progress</span>
                <span>{Math.round((progressData.weeklyProgress / progressData.weeklyGoal) * 100)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min((progressData.weeklyProgress / progressData.weeklyGoal) * 100, 100)}%` }}
                  transition={{ duration: 1, ease: "easeOut" }}
                  className="bg-gradient-to-r from-primary-500 to-secondary-600 h-3 rounded-full"
                />
              </div>
              <div className="grid grid-cols-3 gap-4 mt-4">
                <div className="text-center p-3 bg-gray-50 rounded-lg">
                  <div className="text-lg font-semibold text-gray-900">{progressData.totalLessons}</div>
                  <div className="text-sm text-gray-600">Lessons</div>
                </div>
                <div className="text-center p-3 bg-gray-50 rounded-lg">
                  <div className="text-lg font-semibold text-gray-900">{progressData.speakingTime}h</div>
                  <div className="text-sm text-gray-600">Speaking Time</div>
                </div>
                <div className="text-center p-3 bg-gray-50 rounded-lg">
                  <div className="text-lg font-semibold text-gray-900">#{progressData.weeklyRank}</div>
                  <div className="text-sm text-gray-600">Weekly Rank</div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Skills Breakdown */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <SectionHeader
          title="Skills Breakdown"
          subtitle="Your proficiency across different language skills"
          onExpand={() => setExpandedSection(expandedSection === 'skills' ? null : 'skills')}
          isExpanded={expandedSection === 'skills'}
        />
        
        <AnimatePresence>
          {expandedSection === 'skills' && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-6 space-y-4"
            >
              {Object.entries(skillBreakdown).map(([skill, value]) => (
                <SkillProgress key={skill} skill={skill} value={value} />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Recent Sessions */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <SectionHeader
          title="Recent Study Sessions"
          subtitle="Your latest learning activities"
          onExpand={() => setExpandedSection(expandedSection === 'sessions' ? null : 'sessions')}
          isExpanded={expandedSection === 'sessions'}
        />
        
        <AnimatePresence>
          {expandedSection === 'sessions' && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-6 space-y-3"
            >
              {recentSessions.slice(0, 5).map((session, index) => (
                <SessionCard key={index} session={session} />
              ))}
              {recentSessions.length > 5 && (
                <button className="w-full p-3 text-center text-primary-600 hover:text-primary-700 font-medium border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                  View All Sessions ({recentSessions.length})
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}