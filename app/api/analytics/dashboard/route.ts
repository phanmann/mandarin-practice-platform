import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { PrismaClient } from '@prisma/client';
import { MultiTenantManager, TenantAwarePrisma } from '@/lib/multi-tenant';
import { AnalyticsCache, SessionManager } from '@/lib/redis';

const prisma = new PrismaClient();

// GET /api/analytics/dashboard
export async function GET(request: NextRequest) {
  try {
    const token = await getToken({ req: request });
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = token.sub!;
    const { searchParams } = new URL(request.url);
    const timeRange = searchParams.get('timeRange') || '30'; // days
    const view = searchParams.get('view') || 'personal'; // personal, team, tenant

    // Get user and tenant information
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        tenant: true,
        teamMemberships: {
          include: { team: true }
        }
      }
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const dateFrom = new Date();
    dateFrom.setDate(dateFrom.getDate() - parseInt(timeRange));
    const dateTo = new Date();

    let analyticsData;

    switch (view) {
      case 'personal':
        analyticsData = await getPersonalAnalytics(userId, dateFrom, dateTo);
        break;
      case 'team':
        if (user.teamMemberships.length === 0) {
          return NextResponse.json({ error: 'User not in any team' }, { status: 403 });
        }
        const teamId = searchParams.get('teamId') || user.teamMemberships[0].teamId;
        analyticsData = await getTeamAnalytics(teamId, userId, dateFrom, dateTo);
        break;
      case 'tenant':
        if (!user.tenantId || !['TENANT_ADMIN', 'ADMIN'].includes(user.role)) {
          return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
        }
        analyticsData = await getTenantAnalytics(user.tenantId, dateFrom, dateTo);
        break;
      default:
        return NextResponse.json({ error: 'Invalid view parameter' }, { status: 400 });
    }

    return NextResponse.json(analyticsData);

  } catch (error) {
    console.error('Analytics dashboard error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// Personal analytics
async function getPersonalAnalytics(userId: string, dateFrom: Date, dateTo: Date) {
  try {
    // Check cache first
    const today = new Date().toISOString().split('T')[0];
    const cachedToday = await AnalyticsCache.getUserAnalytics(userId, today);

    // Get historical data from database
    const [
      analyticsData,
      progressData,
      conversationData,
      feedbackData,
      achievementData
    ] = await Promise.all([
      prisma.userAnalytics.findMany({
        where: {
          userId: userId,
          date: { gte: dateFrom, lte: dateTo }
        },
        orderBy: { date: 'asc' }
      }),
      prisma.learningProgress.findMany({
        where: {
          userId: userId,
          createdAt: { gte: dateFrom, lte: dateTo }
        }
      }),
      prisma.conversation.findMany({
        where: {
          userId: userId,
          createdAt: { gte: dateFrom, lte: dateTo }
        },
        include: {
          messages: true
        }
      }),
      prisma.feedbackSession.findMany({
        where: {
          userId: userId,
          createdAt: { gte: dateFrom, lte: dateTo },
          status: 'COMPLETED'
        }
      }),
      prisma.userAchievement.findMany({
        where: {
          userId: userId,
          earnedAt: { gte: dateFrom, lte: dateTo }
        },
        include: {
          achievement: true
        }
      })
    ]);

    // Calculate metrics
    const totalLessons = progressData.length;
    const completedLessons = progressData.filter(p => p.status === 'COMPLETED').length;
    const totalTime = progressData.reduce((sum, p) => sum + p.timeSpent, 0);
    const avgScore = progressData.length > 0 
      ? progressData.reduce((sum, p) => sum + (p.overallScore || 0), 0) / progressData.length 
      : 0;

    // Daily activity data
    const dailyActivity = analyticsData.map(day => ({
      date: day.date.toISOString().split('T')[0],
      lessonsCompleted: day.lessonsCompleted,
      timeSpent: day.timeSpent,
      averageScore: day.averageScore || 0,
      streakDays: day.streakDays
    }));

    // Add today's data if available
    if (cachedToday) {
      const todayEntry = dailyActivity.find(d => d.date === today);
      if (todayEntry) {
        Object.assign(todayEntry, cachedToday);
      } else {
        dailyActivity.push({
          date: today,
          lessonsCompleted: cachedToday.lessonsCompleted || 0,
          timeSpent: cachedToday.timeSpent || 0,
          averageScore: cachedToday.averageScore || 0,
          streakDays: 0
        });
      }
    }

    // Performance by lesson type
    const lessonTypePerformance = progressData.reduce((acc, lesson) => {
      const type = lesson.lessonType;
      if (!acc[type]) {
        acc[type] = { count: 0, totalScore: 0, avgScore: 0 };
      }
      acc[type].count++;
      acc[type].totalScore += lesson.overallScore || 0;
      acc[type].avgScore = acc[type].totalScore / acc[type].count;
      return acc;
    }, {} as Record<string, { count: number; totalScore: number; avgScore: number }>);

    // Recent achievements
    const recentAchievements = achievementData.map(ua => ({
      id: ua.achievement.id,
      name: ua.achievement.name,
      description: ua.achievement.description,
      icon: ua.achievement.icon,
      earnedAt: ua.earnedAt,
      points: ua.achievement.points
    }));

    // Learning streak calculation
    const sortedDays = dailyActivity.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    let currentStreak = 0;
    let longestStreak = 0;
    let tempStreak = 0;

    for (const day of sortedDays) {
      if (day.lessonsCompleted > 0) {
        if (currentStreak === 0) currentStreak = tempStreak + 1;
        tempStreak++;
        longestStreak = Math.max(longestStreak, tempStreak);
      } else {
        if (currentStreak === 0) break;
        tempStreak = 0;
      }
    }

    // Pronunciation and conversation insights
    const pronunciationScores = feedbackData.map(f => f.pronunciationScore).filter(Boolean);
    const avgPronunciation = pronunciationScores.length > 0 
      ? pronunciationScores.reduce((sum, score) => sum + score!, 0) / pronunciationScores.length 
      : 0;

    const conversationStats = {
      totalConversations: conversationData.length,
      totalMessages: conversationData.reduce((sum, conv) => sum + conv.messageCount, 0),
      avgScore: conversationData.length > 0 
        ? conversationData.reduce((sum, conv) => sum + (conv.overallScore || 0), 0) / conversationData.length 
        : 0
    };

    return {
      overview: {
        totalLessons,
        completedLessons,
        completionRate: totalLessons > 0 ? (completedLessons / totalLessons) * 100 : 0,
        totalTimeMinutes: Math.round(totalTime / 60),
        averageScore: Math.round(avgScore * 10) / 10,
        currentStreak,
        longestStreak,
        totalAchievements: recentAchievements.length
      },
      dailyActivity,
      lessonTypePerformance: Object.entries(lessonTypePerformance).map(([type, data]) => ({
        type,
        count: data.count,
        averageScore: Math.round(data.avgScore * 10) / 10
      })),
      pronunciationInsights: {
        averageScore: Math.round(avgPronunciation * 10) / 10,
        totalSessions: feedbackData.length,
        improvement: calculateImprovement(feedbackData.map(f => f.pronunciationScore).filter(Boolean))
      },
      conversationInsights: conversationStats,
      recentAchievements: recentAchievements.slice(0, 5),
      recommendations: await generatePersonalRecommendations(userId, progressData, conversationData)
    };

  } catch (error) {
    console.error('Error getting personal analytics:', error);
    throw error;
  }
}

// Team analytics
async function getTeamAnalytics(teamId: string, requestUserId: string, dateFrom: Date, dateTo: Date) {
  try {
    // Verify user is team member
    const membership = await prisma.teamMember.findFirst({
      where: {
        teamId: teamId,
        userId: requestUserId
      }
    });

    if (!membership) {
      throw new Error('Access denied to team analytics');
    }

    // Get team data
    const team = await prisma.team.findUnique({
      where: { id: teamId },
      include: {
        members: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                proficiencyLevel: true,
                totalLessonsCompleted: true,
                totalPracticeMinutes: true,
                currentStreak: true
              }
            }
          }
        }
      }
    });

    if (!team) {
      throw new Error('Team not found');
    }

    // Get aggregated progress data
    const teamProgress = await prisma.learningProgress.findMany({
      where: {
        userId: { in: team.members.map(m => m.userId) },
        createdAt: { gte: dateFrom, lte: dateTo }
      },
      include: {
        user: {
          select: { id: true, name: true }
        }
      }
    });

    // Calculate team metrics
    const totalMembers = team.members.length;
    const activeMembers = team.members.filter(m => 
      m.user.totalLessonsCompleted > 0 && 
      teamProgress.some(p => p.userId === m.userId)
    ).length;

    const teamTotalLessons = teamProgress.length;
    const teamCompletedLessons = teamProgress.filter(p => p.status === 'COMPLETED').length;
    const teamAvgScore = teamProgress.length > 0 
      ? teamProgress.reduce((sum, p) => sum + (p.overallScore || 0), 0) / teamProgress.length 
      : 0;
    const teamTotalTime = teamProgress.reduce((sum, p) => sum + p.timeSpent, 0);

    // Member performance
    const memberPerformance = team.members.map(member => {
      const memberProgress = teamProgress.filter(p => p.userId === member.userId);
      const memberCompletedLessons = memberProgress.filter(p => p.status === 'COMPLETED').length;
      const memberAvgScore = memberProgress.length > 0 
        ? memberProgress.reduce((sum, p) => sum + (p.overallScore || 0), 0) / memberProgress.length 
        : 0;
      const memberTime = memberProgress.reduce((sum, p) => sum + p.timeSpent, 0);

      return {
        userId: member.userId,
        name: member.user.name,
        proficiencyLevel: member.user.proficiencyLevel,
        lessonsCompleted: memberCompletedLessons,
        averageScore: Math.round(memberAvgScore * 10) / 10,
        timeSpentMinutes: Math.round(memberTime / 60),
        currentStreak: member.user.currentStreak,
        role: member.role
      };
    });

    // Team leaderboard
    const leaderboard = memberPerformance
      .sort((a, b) => b.averageScore - a.averageScore)
      .slice(0, 10)
      .map((member, index) => ({
        rank: index + 1,
        ...member
      }));

    return {
      team: {
        id: team.id,
        name: team.name,
        description: team.description,
        totalMembers,
        activeMembers
      },
      overview: {
        totalLessons: teamTotalLessons,
        completedLessons: teamCompletedLessons,
        completionRate: teamTotalLessons > 0 ? (teamCompletedLessons / teamTotalLessons) * 100 : 0,
        averageScore: Math.round(teamAvgScore * 10) / 10,
        totalTimeMinutes: Math.round(teamTotalTime / 60),
        engagementRate: totalMembers > 0 ? (activeMembers / totalMembers) * 100 : 0
      },
      memberPerformance,
      leaderboard,
      progressTrends: calculateTeamProgressTrends(teamProgress, dateFrom, dateTo),
      insights: generateTeamInsights(memberPerformance)
    };

  } catch (error) {
    console.error('Error getting team analytics:', error);
    throw error;
  }
}

// Tenant analytics (for admins)
async function getTenantAnalytics(tenantId: string, dateFrom: Date, dateTo: Date) {
  try {
    const tenantPrisma = new TenantAwarePrisma(tenantId);

    // Get tenant data
    const [
      users,
      teams,
      analytics
    ] = await Promise.all([
      tenantPrisma.getUsers(),
      tenantPrisma.getTeams(),
      tenantPrisma.getAnalytics(dateFrom, dateTo)
    ]);

    const totalUsers = users.length;
    const activeUsers = users.filter(u => u.lastActiveDate && u.lastActiveDate >= dateFrom).length;

    // Aggregate metrics
    const totalLessons = analytics.reduce((sum, a) => sum + a.lessonsCompleted, 0);
    const totalTime = analytics.reduce((sum, a) => sum + a.timeSpent, 0);
    const avgScore = analytics.length > 0 
      ? analytics.reduce((sum, a) => sum + (a.averageScore || 0), 0) / analytics.length 
      : 0;

    // User engagement metrics
    const userEngagement = users.map(user => {
      const userAnalytics = analytics.filter(a => a.userId === user.id);
      const userLessons = userAnalytics.reduce((sum, a) => sum + a.lessonsCompleted, 0);
      const userTime = userAnalytics.reduce((sum, a) => sum + a.timeSpent, 0);
      const userAvgScore = userAnalytics.length > 0 
        ? userAnalytics.reduce((sum, a) => sum + (a.averageScore || 0), 0) / userAnalytics.length 
        : 0;

      return {
        userId: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        proficiencyLevel: user.proficiencyLevel,
        lessonsCompleted: userLessons,
        timeSpentMinutes: Math.round(userTime / 60),
        averageScore: Math.round(userAvgScore * 10) / 10,
        lastActive: user.lastActiveDate,
        isActive: user.lastActiveDate && user.lastActiveDate >= dateFrom
      };
    });

    // Team performance
    const teamPerformance = teams.map(team => {
      const teamUserIds = team.members.map(m => m.user.id);
      const teamAnalytics = analytics.filter(a => teamUserIds.includes(a.userId));
      const teamLessons = teamAnalytics.reduce((sum, a) => sum + a.lessonsCompleted, 0);
      const teamTime = teamAnalytics.reduce((sum, a) => sum + a.timeSpent, 0);
      const teamAvgScore = teamAnalytics.length > 0 
        ? teamAnalytics.reduce((sum, a) => sum + (a.averageScore || 0), 0) / teamAnalytics.length 
        : 0;

      return {
        teamId: team.id,
        name: team.name,
        memberCount: team.members.length,
        activeMemberCount: team.members.filter(m => 
          userEngagement.find(u => u.userId === m.user.id)?.isActive
        ).length,
        lessonsCompleted: teamLessons,
        timeSpentMinutes: Math.round(teamTime / 60),
        averageScore: Math.round(teamAvgScore * 10) / 10
      };
    });

    return {
      overview: {
        totalUsers,
        activeUsers,
        userEngagementRate: totalUsers > 0 ? (activeUsers / totalUsers) * 100 : 0,
        totalTeams: teams.length,
        totalLessons,
        totalTimeHours: Math.round(totalTime / 3600),
        averageScore: Math.round(avgScore * 10) / 10
      },
      userEngagement: userEngagement.sort((a, b) => b.lessonsCompleted - a.lessonsCompleted),
      teamPerformance: teamPerformance.sort((a, b) => b.averageScore - a.averageScore),
      dailyUsage: calculateDailyUsage(analytics, dateFrom, dateTo),
      insights: generateTenantInsights(userEngagement, teamPerformance)
    };

  } catch (error) {
    console.error('Error getting tenant analytics:', error);
    throw error;
  }
}

// Helper functions
function calculateImprovement(scores: number[]): number {
  if (scores.length < 2) return 0;
  const firstHalf = scores.slice(0, Math.floor(scores.length / 2));
  const secondHalf = scores.slice(Math.floor(scores.length / 2));
  
  const firstAvg = firstHalf.reduce((sum, score) => sum + score, 0) / firstHalf.length;
  const secondAvg = secondHalf.reduce((sum, score) => sum + score, 0) / secondHalf.length;
  
  return Math.round((secondAvg - firstAvg) * 10) / 10;
}

async function generatePersonalRecommendations(userId: string, progressData: any[], conversationData: any[]) {
  // Simple rule-based recommendations
  const recommendations = [];

  if (progressData.length === 0) {
    recommendations.push('Start with basic vocabulary lessons');
  } else {
    const avgScore = progressData.reduce((sum, p) => sum + (p.overallScore || 0), 0) / progressData.length;
    
    if (avgScore < 70) {
      recommendations.push('Review fundamentals and practice more slowly');
    } else if (avgScore > 85) {
      recommendations.push('Try more challenging lessons and business scenarios');
    }

    if (conversationData.length === 0) {
      recommendations.push('Start practicing conversations with AI tutors');
    }
  }

  return recommendations;
}

function calculateTeamProgressTrends(progressData: any[], dateFrom: Date, dateTo: Date) {
  const dailyProgress = new Map<string, { date: string; lessons: number; avgScore: number }>();
  
  progressData.forEach(progress => {
    const date = progress.createdAt.toISOString().split('T')[0];
    if (!dailyProgress.has(date)) {
      dailyProgress.set(date, { date, lessons: 0, avgScore: 0 });
    }
    
    const dayData = dailyProgress.get(date)!;
    dayData.lessons++;
    dayData.avgScore = (dayData.avgScore * (dayData.lessons - 1) + (progress.overallScore || 0)) / dayData.lessons;
  });

  return Array.from(dailyProgress.values()).sort((a, b) => a.date.localeCompare(b.date));
}

function generateTeamInsights(memberPerformance: any[]) {
  const insights = [];
  
  const highPerformers = memberPerformance.filter(m => m.averageScore >= 80).length;
  const totalMembers = memberPerformance.length;
  
  if (highPerformers / totalMembers > 0.7) {
    insights.push('Team is performing exceptionally well');
  } else if (highPerformers / totalMembers < 0.3) {
    insights.push('Team may benefit from additional support and training');
  }

  const activeMembers = memberPerformance.filter(m => m.lessonsCompleted > 0).length;
  if (activeMembers / totalMembers < 0.5) {
    insights.push('Low engagement - consider team motivation initiatives');
  }

  return insights;
}

function calculateDailyUsage(analytics: any[], dateFrom: Date, dateTo: Date) {
  const dailyUsage = new Map<string, { date: string; activeUsers: number; lessons: number; time: number }>();
  
  analytics.forEach(analytic => {
    const date = analytic.date.toISOString().split('T')[0];
    if (!dailyUsage.has(date)) {
      dailyUsage.set(date, { date, activeUsers: 0, lessons: 0, time: 0 });
    }
    
    const dayData = dailyUsage.get(date)!;
    if (analytic.lessonsCompleted > 0) {
      dayData.activeUsers++;
    }
    dayData.lessons += analytic.lessonsCompleted;
    dayData.time += analytic.timeSpent;
  });

  return Array.from(dailyUsage.values()).sort((a, b) => a.date.localeCompare(b.date));
}

function generateTenantInsights(userEngagement: any[], teamPerformance: any[]) {
  const insights = [];
  
  const totalUsers = userEngagement.length;
  const activeUsers = userEngagement.filter(u => u.isActive).length;
  
  if (activeUsers / totalUsers < 0.3) {
    insights.push('User engagement is low - consider engagement campaigns');
  }

  const highPerformingTeams = teamPerformance.filter(t => t.averageScore >= 80).length;
  if (highPerformingTeams > 0) {
    insights.push(`${highPerformingTeams} team(s) are performing excellently`);
  }

  return insights;
}