import { PrismaClient } from '@prisma/client';
import { OpenAI } from 'openai';
import { redis, ProgressCache, SpacedRepetitionCache, AnalyticsCache } from './redis';

const prisma = new PrismaClient();
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Types for the learning engine
interface LearningProfile {
  userId: string;
  proficiencyLevel: string;
  learningStyle: string;
  strengths: string[];
  weaknesses: string[];
  adaptiveDifficulty: number;
  learningGoals: string[];
  preferredScenarios: string[];
}

interface ContentRecommendation {
  lessonId: string;
  type: string;
  title: string;
  difficulty: number;
  estimatedTime: number;
  priority: number;
  reasoning: string;
  prerequisites: string[];
}

interface ProgressAnalysis {
  overallProgress: number;
  strengths: string[];
  improvements: string[];
  nextMilestone: string;
  recommendedFocus: string[];
  difficultyAdjustment: number;
}

export class AdaptiveLearningEngine {
  
  // Analyze user progress and adapt difficulty
  static async analyzeUserProgress(userId: string): Promise<ProgressAnalysis> {
    try {
      // Get recent progress data
      const recentProgress = await prisma.learningProgress.findMany({
        where: {
          userId: userId,
          createdAt: {
            gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) // Last 30 days
          }
        },
        orderBy: { createdAt: 'desc' },
        take: 50
      });

      if (recentProgress.length === 0) {
        return {
          overallProgress: 0,
          strengths: [],
          improvements: ['Start with basic vocabulary and pronunciation'],
          nextMilestone: 'Complete your first lesson',
          recommendedFocus: ['Basic greetings', 'Numbers 1-10', 'Common phrases'],
          difficultyAdjustment: 0
        };
      }

      // Calculate metrics
      const averageScore = recentProgress.reduce((sum, p) => sum + (p.overallScore || 0), 0) / recentProgress.length;
      const completionRate = recentProgress.filter(p => p.status === 'COMPLETED').length / recentProgress.length;
      const pronunciationScores = recentProgress.filter(p => p.pronunciationScore).map(p => p.pronunciationScore!);
      const fluencyScores = recentProgress.filter(p => p.fluencyScore).map(p => p.fluencyScore!);
      
      // Identify strengths and weaknesses
      const lessonTypes = recentProgress.reduce((acc, p) => {
        acc[p.lessonType] = acc[p.lessonType] || [];
        acc[p.lessonType].push(p.overallScore || 0);
        return acc;
      }, {} as Record<string, number[]>);

      const strengths: string[] = [];
      const improvements: string[] = [];

      Object.entries(lessonTypes).forEach(([type, scores]) => {
        const avgScore = scores.reduce((sum, score) => sum + score, 0) / scores.length;
        if (avgScore >= 80) {
          strengths.push(type);
        } else if (avgScore < 60) {
          improvements.push(type);
        }
      });

      // Determine difficulty adjustment
      let difficultyAdjustment = 0;
      if (averageScore >= 85 && completionRate >= 0.8) {
        difficultyAdjustment = 0.1; // Increase difficulty
      } else if (averageScore < 60 || completionRate < 0.5) {
        difficultyAdjustment = -0.1; // Decrease difficulty
      }

      // Determine next milestone
      const totalCompleted = await prisma.learningProgress.count({
        where: { userId: userId, status: 'COMPLETED' }
      });

      const nextMilestone = this.getNextMilestone(totalCompleted, averageScore);

      // Cache the analysis
      await AnalyticsCache.setUserAnalytics(userId, new Date().toISOString().split('T')[0], {
        analysisDate: new Date().toISOString(),
        overallProgress: averageScore,
        completionRate,
        strengths,
        improvements,
        nextMilestone
      });

      return {
        overallProgress: averageScore,
        strengths,
        improvements: improvements.length > 0 ? improvements : ['Continue practicing to identify areas for improvement'],
        nextMilestone,
        recommendedFocus: this.getRecommendedFocus(improvements, strengths),
        difficultyAdjustment
      };

    } catch (error) {
      console.error('Error analyzing user progress:', error);
      throw error;
    }
  }

  // Generate personalized content recommendations
  static async generateRecommendations(userId: string, count: number = 5): Promise<ContentRecommendation[]> {
    try {
      // Get user profile and progress analysis
      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
          progress: {
            orderBy: { createdAt: 'desc' },
            take: 20
          }
        }
      });

      if (!user) throw new Error('User not found');

      const progressAnalysis = await this.analyzeUserProgress(userId);
      
      // Get spaced repetition items that are due
      const dueItems = await SpacedRepetitionCache.getDueItems(userId);
      
      // Generate AI-powered recommendations
      const aiRecommendations = await this.getAIRecommendations(user, progressAnalysis, dueItems);
      
      // Combine with rule-based recommendations
      const ruleBasedRecommendations = this.getRuleBasedRecommendations(user, progressAnalysis);
      
      // Merge and prioritize recommendations
      const allRecommendations = [...aiRecommendations, ...ruleBasedRecommendations];
      
      // Sort by priority and return top recommendations
      return allRecommendations
        .sort((a, b) => b.priority - a.priority)
        .slice(0, count);

    } catch (error) {
      console.error('Error generating recommendations:', error);
      throw error;
    }
  }

  // AI-powered recommendation generation
  private static async getAIRecommendations(
    user: any, 
    analysis: ProgressAnalysis, 
    dueItems: any[]
  ): Promise<ContentRecommendation[]> {
    try {
      const prompt = `
        As a Mandarin learning expert, recommend personalized lessons for this user:
        
        User Profile:
        - Proficiency Level: ${user.proficiencyLevel}
        - Learning Style: ${user.preferredLearningStyle}
        - Learning Goals: ${user.learningGoals.join(', ')}
        - Current Progress: ${analysis.overallProgress}%
        - Strengths: ${analysis.strengths.join(', ')}
        - Areas to Improve: ${analysis.improvements.join(', ')}
        - Due Review Items: ${dueItems.length}
        
        Provide 3 specific lesson recommendations in JSON format:
        [{
          "lessonId": "unique-id",
          "type": "VOCABULARY|PRONUNCIATION|CONVERSATION|GRAMMAR|BUSINESS_SCENARIO",
          "title": "Lesson title",
          "difficulty": 0.1-1.0,
          "estimatedTime": minutes,
          "priority": 1-10,
          "reasoning": "Why this lesson is recommended",
          "prerequisites": ["prerequisite1", "prerequisite2"]
        }]
        
        Focus on the user's weaknesses while building on their strengths.
      `;

      const response = await openai.chat.completions.create({
        model: "gpt-4",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.7,
        max_tokens: 1000
      });

      const content = response.choices[0]?.message?.content;
      if (!content) return [];

      try {
        const recommendations = JSON.parse(content);
        return Array.isArray(recommendations) ? recommendations : [];
      } catch (parseError) {
        console.error('Error parsing AI recommendations:', parseError);
        return [];
      }

    } catch (error) {
      console.error('Error getting AI recommendations:', error);
      return [];
    }
  }

  // Rule-based recommendation system
  private static getRuleBasedRecommendations(user: any, analysis: ProgressAnalysis): ContentRecommendation[] {
    const recommendations: ContentRecommendation[] = [];

    // If user struggles with pronunciation, recommend pronunciation lessons
    if (analysis.improvements.includes('PRONUNCIATION')) {
      recommendations.push({
        lessonId: 'pronunciation-tones-' + Date.now(),
        type: 'PRONUNCIATION',
        title: 'Mastering Mandarin Tones',
        difficulty: Math.max(0.3, user.adaptiveDifficulty - 0.1),
        estimatedTime: 15,
        priority: 8,
        reasoning: 'Pronunciation needs improvement based on recent performance',
        prerequisites: []
      });
    }

    // If user is good at vocabulary but weak in conversation, recommend conversation practice
    if (analysis.strengths.includes('VOCABULARY') && analysis.improvements.includes('CONVERSATION')) {
      recommendations.push({
        lessonId: 'conversation-practice-' + Date.now(),
        type: 'CONVERSATION',
        title: 'Real-world Conversation Practice',
        difficulty: user.adaptiveDifficulty,
        estimatedTime: 20,
        priority: 7,
        reasoning: 'Apply vocabulary knowledge in conversation contexts',
        prerequisites: ['Basic vocabulary']
      });
    }

    // Business scenario recommendations for corporate users
    if (user.learningGoals.includes('Business Mandarin') || user.department) {
      recommendations.push({
        lessonId: 'business-scenario-' + Date.now(),
        type: 'BUSINESS_SCENARIO',
        title: 'Business Meeting Conversations',
        difficulty: Math.min(0.8, user.adaptiveDifficulty + 0.1),
        estimatedTime: 25,
        priority: 6,
        reasoning: 'Business-focused learning aligns with your goals',
        prerequisites: ['Intermediate conversation skills']
      });
    }

    return recommendations;
  }

  // Spaced repetition algorithm implementation
  static async scheduleSpacedRepetition(
    userId: string, 
    itemId: string, 
    difficulty: number, 
    userResponse: 'easy' | 'good' | 'hard' | 'again'
  ): Promise<Date> {
    try {
      // Get current spaced repetition data
      const items = await SpacedRepetitionCache.getReviewItems(userId);
      const existingItem = items.find((item: any) => item.id === itemId);

      // SuperMemo 2 algorithm implementation
      let easeFactor = existingItem?.easeFactor || 2.5;
      let interval = existingItem?.interval || 1;
      let repetitionCount = existingItem?.repetitionCount || 0;

      // Adjust ease factor based on user response
      switch (userResponse) {
        case 'again':
          easeFactor = Math.max(1.3, easeFactor - 0.2);
          interval = 1;
          repetitionCount = 0;
          break;
        case 'hard':
          easeFactor = Math.max(1.3, easeFactor - 0.15);
          interval = Math.max(1, Math.round(interval * 1.2));
          repetitionCount += 1;
          break;
        case 'good':
          if (repetitionCount === 0) {
            interval = 1;
          } else if (repetitionCount === 1) {
            interval = 6;
          } else {
            interval = Math.round(interval * easeFactor);
          }
          repetitionCount += 1;
          break;
        case 'easy':
          easeFactor = easeFactor + 0.15;
          interval = Math.round(interval * easeFactor * 1.3);
          repetitionCount += 1;
          break;
      }

      // Calculate next review date
      const nextReviewDate = new Date();
      nextReviewDate.setDate(nextReviewDate.getDate() + interval);

      // Update cache
      await SpacedRepetitionCache.updateReviewItem(
        userId, 
        itemId, 
        difficulty, 
        new Date(), 
        nextReviewDate
      );

      return nextReviewDate;

    } catch (error) {
      console.error('Error scheduling spaced repetition:', error);
      throw error;
    }
  }

  // Business scenario simulation engine
  static async generateBusinessScenario(
    userId: string, 
    scenario: string, 
    difficulty: number
  ): Promise<{
    title: string;
    description: string;
    objectives: string[];
    vocabulary: string[];
    dialogue: Array<{ speaker: string; text: string; pinyin: string; english: string }>;
    exercises: Array<{ type: string; question: string; options?: string[]; answer: string }>;
  }> {
    try {
      const prompt = `
        Generate a Mandarin business scenario simulation:
        
        Scenario: ${scenario}
        Difficulty Level: ${difficulty} (0.1 = beginner, 1.0 = advanced)
        
        Create a realistic business scenario with:
        1. Title and description
        2. Learning objectives (3-5)
        3. Key vocabulary (10-15 words/phrases)
        4. Sample dialogue (6-8 exchanges)
        5. Practice exercises (5 questions)
        
        Format as JSON with pinyin and English translations.
        Make it culturally appropriate and business-relevant.
      `;

      const response = await openai.chat.completions.create({
        model: "gpt-4",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.8,
        max_tokens: 2000
      });

      const content = response.choices[0]?.message?.content;
      if (!content) throw new Error('No AI response received');

      try {
        return JSON.parse(content);
      } catch (parseError) {
        console.error('Error parsing business scenario:', parseError);
        throw new Error('Failed to parse AI response');
      }

    } catch (error) {
      console.error('Error generating business scenario:', error);
      throw error;
    }
  }

  // Progress tracking with detailed analytics
  static async updateDetailedProgress(
    userId: string,
    sessionData: {
      lessonId: string;
      lessonType: string;
      timeSpent: number;
      scores: {
        pronunciation?: number;
        fluency?: number;
        accuracy?: number;
        overall: number;
      };
      mistakes: Array<{ word: string; error: string; correction: string }>;
      newVocabulary: string[];
      achievements: string[];
    }
  ): Promise<void> {
    try {
      // Update main progress record
      await prisma.learningProgress.upsert({
        where: {
          userId_lessonId: {
            userId: userId,
            lessonId: sessionData.lessonId
          }
        },
        update: {
          timeSpent: { increment: sessionData.timeSpent },
          overallScore: sessionData.scores.overall,
          pronunciationScore: sessionData.scores.pronunciation,
          fluencyScore: sessionData.scores.fluency,
          accuracyScore: sessionData.scores.accuracy,
          attemptsCount: { increment: 1 },
          lastReviewedAt: new Date(),
          status: sessionData.scores.overall >= 80 ? 'COMPLETED' : 'IN_PROGRESS'
        },
        create: {
          userId: userId,
          lessonId: sessionData.lessonId,
          lessonType: sessionData.lessonType as any,
          difficulty: 0.5, // Default difficulty
          timeSpent: sessionData.timeSpent,
          overallScore: sessionData.scores.overall,
          pronunciationScore: sessionData.scores.pronunciation,
          fluencyScore: sessionData.scores.fluency,
          accuracyScore: sessionData.scores.accuracy,
          attemptsCount: 1,
          status: sessionData.scores.overall >= 80 ? 'COMPLETED' : 'IN_PROGRESS'
        }
      });

      // Update user statistics
      await prisma.user.update({
        where: { id: userId },
        data: {
          totalPracticeMinutes: { increment: Math.round(sessionData.timeSpent / 60) },
          totalLessonsCompleted: sessionData.scores.overall >= 80 ? { increment: 1 } : undefined,
          lastActiveDate: new Date(),
          adaptiveDifficulty: { increment: sessionData.scores.overall >= 85 ? 0.02 : -0.01 }
        }
      });

      // Update daily analytics
      const today = new Date().toISOString().split('T')[0];
      await AnalyticsCache.incrementAnalytics(userId, today, 'lessonsCompleted', sessionData.scores.overall >= 80 ? 1 : 0);
      await AnalyticsCache.incrementAnalytics(userId, today, 'timeSpent', sessionData.timeSpent);
      await AnalyticsCache.setUserAnalytics(userId, today, {
        lastScore: sessionData.scores.overall,
        newVocabularyCount: sessionData.newVocabulary.length,
        mistakeCount: sessionData.mistakes.length
      });

      // Schedule spaced repetition for mistakes
      for (const mistake of sessionData.mistakes) {
        await this.scheduleSpacedRepetition(userId, mistake.word, 0.8, 'again');
      }

      // Schedule spaced repetition for new vocabulary
      for (const word of sessionData.newVocabulary) {
        await this.scheduleSpacedRepetition(userId, word, 0.5, 'good');
      }

    } catch (error) {
      console.error('Error updating detailed progress:', error);
      throw error;
    }
  }

  // Helper methods
  private static getNextMilestone(totalCompleted: number, averageScore: number): string {
    if (totalCompleted < 5) return 'Complete 5 lessons';
    if (totalCompleted < 10) return 'Complete 10 lessons';
    if (totalCompleted < 25) return 'Complete 25 lessons';
    if (averageScore < 70) return 'Achieve 70% average score';
    if (averageScore < 80) return 'Achieve 80% average score';
    if (totalCompleted < 50) return 'Complete 50 lessons';
    return 'Maintain excellence and explore advanced topics';
  }

  private static getRecommendedFocus(improvements: string[], strengths: string[]): string[] {
    const focusAreas: string[] = [];
    
    if (improvements.includes('PRONUNCIATION')) {
      focusAreas.push('Tone practice', 'Pinyin drills', 'Pronunciation exercises');
    }
    
    if (improvements.includes('VOCABULARY')) {
      focusAreas.push('Daily vocabulary review', 'Word association games', 'Contextual learning');
    }
    
    if (improvements.includes('CONVERSATION')) {
      focusAreas.push('Role-playing exercises', 'Real-time chat practice', 'Listening comprehension');
    }
    
    if (improvements.includes('GRAMMAR')) {
      focusAreas.push('Sentence structure practice', 'Grammar pattern drills', 'Writing exercises');
    }

    // If no specific improvements, suggest general focus areas
    if (focusAreas.length === 0) {
      focusAreas.push('Expand vocabulary', 'Practice conversations', 'Review fundamentals');
    }

    return focusAreas;
  }
}

export { AdaptiveLearningEngine };