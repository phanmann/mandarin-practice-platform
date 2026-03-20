'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Trophy, 
  Star, 
  Award, 
  Medal, 
  Crown, 
  Flame, 
  Target,
  Zap,
  Shield,
  Gem,
  CheckCircle,
  Lock,
  Sparkles,
  TrendingUp
} from 'lucide-react'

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

interface XPProgression {
  currentLevel: number
  currentXP: number
  xpToNextLevel: number
  totalXP: number
  levelProgress: number
}

const achievementCategories = {
  pronunciation: { name: 'Pronunciation Master', color: 'text-blue-600', bgColor: 'bg-blue-50' },
  vocabulary: { name: 'Word Wizard', color: 'text-green-600', bgColor: 'bg-green-50' },
  streak: { name: 'Consistency King', color: 'text-orange-600', bgColor: 'bg-orange-50' },
  social: { name: 'Social Learner', color: 'text-purple-600', bgColor: 'bg-purple-50' },
  special: { name: 'Special Achievements', color: 'text-red-600', bgColor: 'bg-red-50' }
}

const tierColors = {
  bronze: { border: 'border-orange-400', bg: 'bg-orange-50', text: 'text-orange-600' },
  silver: { border: 'border-gray-400', bg: 'bg-gray-50', text: 'text-gray-600' },
  gold: { border: 'border-yellow-400', bg: 'bg-yellow-50', text: 'text-yellow-600' },
  platinum: { border: 'border-blue-400', bg: 'bg-blue-50', text: 'text-blue-600' },
  diamond: { border: 'border-purple-400', bg: 'bg-purple-50', text: 'text-purple-600' }
}

export function AchievementSystem({
  achievements,
  xpProgression,
  recentUnlocks,
  className = ''
}: {
  achievements: Achievement[]
  xpProgression: XPProgression
  recentUnlocks: Achievement[]
  className?: string
}) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [selectedTier, setSelectedTier] = useState<string>('all')
  const [showRecentUnlocks, setShowRecentUnlocks] = useState(true)

  const filteredAchievements = achievements.filter(achievement => {
    const categoryMatch = selectedCategory === 'all' || achievement.category === selectedCategory
    const tierMatch = selectedTier === 'all' || achievement.tier === selectedTier
    return categoryMatch && tierMatch
  })

  const AchievementCard = ({ achievement }: { achievement: Achievement }) => {
    const Icon = achievement.icon
    const tierColor = tierColors[achievement.tier]
    const progressPercentage = (achievement.progress / achievement.maxProgress) * 100

    return (
      <motion.div
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className={`
          relative p-4 rounded-xl border-2 transition-all
          ${achievement.unlocked 
            ? `${tierColor.border} ${tierColor.bg} shadow-md` 
            : 'border-gray-200 bg-gray-50 opacity-60'
          }
        `}
      >
        {/* Achievement Icon */}
        <div className="flex items-center justify-between mb-3">
          <div className={`p-3 rounded-full ${achievement.unlocked ? tierColor.bg : 'bg-gray-200'}`}>
            <Icon className={`h-6 w-6 ${achievement.unlocked ? tierColor.text : 'text-gray-400'}`} />
          </div>
          {!achievement.unlocked && (
            <Lock className="h-5 w-5 text-gray-400" />
          )}
        </div>

        {/* Achievement Info */}
        <div className="space-y-2">
          <div>
            <h3 className="font-semibold text-gray-900">{achievement.title}</h3>
            <p className="text-sm text-gray-600">{achievement.description}</p>
          </div>

          {/* Progress Bar */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs text-gray-500">
              <span>Progress</span>
              <span>{achievement.progress}/{achievement.maxProgress}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progressPercentage}%` }}
                transition={{ duration: 1, ease: "easeOut" }}
                className={`h-2 rounded-full ${achievement.unlocked ? tierColor.border.replace('border', 'bg') : 'bg-gray-400'}`}
              />
            </div>
          </div>

          {/* XP Reward */}
          {achievement.unlocked && (
            <div className="flex items-center justify-between pt-2 border-t border-gray-200">
              <span className="text-sm text-gray-600">XP Reward</span>
              <div className="flex items-center text-sm font-medium text-yellow-600">
                <Star className="h-4 w-4 mr-1" />
                +{achievement.xpReward}
              </div>
            </div>
          )}

          {/* Unlock Date */}
          {achievement.unlocked && achievement.unlockedAt && (
            <div className="text-xs text-gray-500 mt-2">
              Unlocked {new Date(achievement.unlockedAt).toLocaleDateString()}
            </div>
          )}
        </div>

        {/* Achievement Badge for Unlocked */}
        {achievement.unlocked && (
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
            className="absolute -top-2 -right-2 bg-white rounded-full p-1 shadow-lg"
          >
            <Sparkles className="h-4 w-4 text-yellow-500" />
          </motion.div>
        )}
      </motion.div>
    )
  }

  const XPProgressBar = () => {
    const progressPercentage = (xpProgression.currentXP / xpProgression.xpToNextLevel) * 100

    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Level {xpProgression.currentLevel}</h3>
            <p className="text-sm text-gray-600">{xpProgression.currentXP} / {xpProgression.xpToNextLevel} XP to next level</p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-primary-600">{xpProgression.totalXP.toLocaleString()}</div>
            <div className="text-sm text-gray-600">Total XP</div>
          </div>
        </div>
        
        <div className="w-full bg-gray-200 rounded-full h-3 mb-2">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progressPercentage}%` }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            className="bg-gradient-to-r from-primary-500 to-secondary-600 h-3 rounded-full"
          />
        </div>
        
        <div className="flex justify-between text-sm text-gray-600">
          <span>Level {xpProgression.currentLevel}</span>
          <span>Level {xpProgression.currentLevel + 1}</span>
        </div>
      </div>
    )
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* XP Progression */}
      <XPProgressBar />

      {/* Recent Unlocks */}
      {showRecentUnlocks && recentUnlocks.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl border border-yellow-200 p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <Sparkles className="h-5 w-5 text-yellow-600" />
              <h3 className="text-lg font-semibold text-gray-900">Recent Unlocks</h3>
            </div>
            <button
              onClick={() => setShowRecentUnlocks(false)}
              className="text-gray-400 hover:text-gray-600"
            >
              ×
            </button>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            {recentUnlocks.slice(0, 2).map((achievement, index) => (
              <AchievementCard key={index} achievement={achievement} />
            ))}
          </div>
        </motion.div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex flex-wrap gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="all">All Categories</option>
              {Object.entries(achievementCategories).map(([key, category]) => (
                <option key={key} value={key}>{category.name}</option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Tier</label>
            <select
              value={selectedTier}
              onChange={(e) => setSelectedTier(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="all">All Tiers</option>
              <option value="bronze">Bronze</option>
              <option value="silver">Silver</option>
              <option value="gold">Gold</option>
              <option value="platinum">Platinum</option>
              <option value="diamond">Diamond</option>
            </select>
          </div>
        </div>
      </div>

      {/* Achievements Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredAchievements.map((achievement, index) => (
          <AchievementCard key={achievement.id} achievement={achievement} />
        ))}
      </div>

      {filteredAchievements.length === 0 && (
        <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
          <Lock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Achievements Found</h3>
          <p className="text-gray-600">Try adjusting your filters to see more achievements.</p>
        </div>
      )}
    </div>
  )
}

export function Leaderboard({
  leaderboard,
  currentUserId,
  className = ''
}: {
  leaderboard: LeaderboardEntry[]
  currentUserId?: string
  className?: string
}) {
  const [selectedPeriod, setSelectedPeriod] = useState<'daily' | 'weekly' | 'monthly'>('weekly')

  const LeaderboardCard = ({ entry }: { entry: LeaderboardEntry }) => {
    const getRankIcon = (rank: number) => {
      switch (rank) {
        case 1: return <Crown className="h-5 w-5 text-yellow-500" />
        case 2: return <Medal className="h-5 w-5 text-gray-400" />
        case 3: return <Medal className="h-5 w-5 text-orange-600" />
        default: return <span className="text-gray-600 font-medium">#{rank}</span>
      }
    }

    const getRankStyle = (rank: number) => {
      if (entry.isCurrentUser) {
        return 'bg-primary-50 border-primary-200'
      }
      switch (rank) {
        case 1: return 'bg-gradient-to-r from-yellow-50 to-yellow-100 border-yellow-200'
        case 2: return 'bg-gradient-to-r from-gray-50 to-gray-100 border-gray-200'
        case 3: return 'bg-gradient-to-r from-orange-50 to-orange-100 border-orange-200'
        default: return 'bg-white border-gray-200'
      }
    }

    return (
      <motion.div
        whileHover={{ scale: 1.01 }}
        className={`
          p-4 rounded-xl border-2 transition-all
          ${getRankStyle(entry.rank)}
          ${entry.isCurrentUser ? 'ring-2 ring-primary-500' : ''}
        `}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center justify-center w-8 h-8">
              {getRankIcon(entry.rank)}
            </div>
            
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-secondary-600 rounded-full flex items-center justify-center text-white font-semibold">
                {entry.avatar ? (
                  <img src={entry.avatar} alt={entry.username} className="w-10 h-10 rounded-full" />
                ) : (
                  entry.username.charAt(0).toUpperCase()
                )}
              </div>
              
              <div>
                <div className={`font-semibold ${
                  entry.isCurrentUser ? 'text-primary-600' : 'text-gray-900'
                }`}>
                  {entry.username}
                  {entry.isCurrentUser && <span className="ml-2 text-xs bg-primary-100 text-primary-600 px-2 py-1 rounded-full">You</span>}
                </div>
                <div className="text-sm text-gray-600">
                  {entry.lessonsCompleted} lessons • {entry.streak} day streak
                </div>
              </div>
            </div>
          </div>
          
          <div className="text-right">
            <div className="text-lg font-bold text-gray-900">{entry.xp.toLocaleString()}</div>
            <div className="text-sm text-gray-600">XP</div>
            <div className="text-sm font-medium text-green-600">{entry.accuracy}% accuracy</div>
          </div>
        </div>
      </motion.div>
    )
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 flex items-center">
              <Trophy className="h-6 w-6 text-yellow-500 mr-2" />
              Leaderboard
            </h2>
            <p className="text-gray-600">Compete with other learners</p>
          </div>
          
          <div className="flex space-x-2">
            {(['daily', 'weekly', 'monthly'] as const).map((period) => (
              <button
                key={period}
                onClick={() => setSelectedPeriod(period)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  selectedPeriod === period
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {period.charAt(0).toUpperCase() + period.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center p-3 bg-gray-50 rounded-lg">
            <div className="text-2xl font-bold text-gray-900">{leaderboard.length}</div>
            <div className="text-sm text-gray-600">Total Learners</div>
          </div>
          <div className="text-center p-3 bg-gray-50 rounded-lg">
            <div className="text-2xl font-bold text-gray-900">
              {leaderboard.filter(e => e.isCurrentUser).length > 0 
                ? `#${leaderboard.find(e => e.isCurrentUser)?.rank || '-'}`
                : '-'}
            </div>
            <div className="text-sm text-gray-600">Your Rank</div>
          </div>
          <div className="text-center p-3 bg-gray-50 rounded-lg">
            <div className="text-2xl font-bold text-gray-900">
              {Math.round(leaderboard.reduce((sum, e) => sum + e.accuracy, 0) / leaderboard.length) || 0}%
            </div>
            <div className="text-sm text-gray-600">Avg Accuracy</div>
          </div>
          <div className="text-center p-3 bg-gray-50 rounded-lg">
            <div className="text-2xl font-bold text-gray-900">
              {leaderboard.reduce((sum, e) => sum + e.xp, 0).toLocaleString()}
            </div>
            <div className="text-sm text-gray-600">Total XP</div>
          </div>
        </div>
      </div>

      {/* Leaderboard List */}
      <div className="space-y-3">
        {leaderboard.map((entry, index) => (
          <motion.div
            key={entry.username}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <LeaderboardCard entry={entry} />
          </motion.div>
        ))}
      </div>

      {leaderboard.length === 0 && (
        <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
          <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Competitors Yet</h3>
          <p className="text-gray-600">Be the first to join the leaderboard!</p>
        </div>
      )}
    </div>
  )
}