import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { PrismaClient } from '@prisma/client';
import { OpenAI } from 'openai';
import { RateLimiter } from '@/lib/redis';
import { AdaptiveLearningEngine } from '@/lib/learning-engine';

const prisma = new PrismaClient();
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// POST /api/realtime/pronunciation
export async function POST(request: NextRequest) {
  try {
    // Authentication
    const token = await getToken({ req: request });
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = token.sub!;

    // Rate limiting
    const rateLimit = await RateLimiter.checkRateLimit(userId, 'pronunciation', 10, 60); // 10 requests per minute
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { 
          error: 'Rate limit exceeded',
          resetTime: rateLimit.resetTime 
        }, 
        { status: 429 }
      );
    }

    const body = await request.json();
    const { text, audioData, lessonId, difficulty } = body;

    if (!text || !audioData) {
      return NextResponse.json(
        { error: 'Text and audio data are required' },
        { status: 400 }
      );
    }

    // Create feedback session
    const feedbackSession = await prisma.feedbackSession.create({
      data: {
        userId: userId,
        type: 'PRONUNCIATION',
        content: text,
        audioData: audioData,
        status: 'PROCESSING'
      }
    });

    // Start processing in background
    processPronunciationAsync(feedbackSession.id, userId, text, audioData, lessonId, difficulty || 0.5);

    return NextResponse.json({
      sessionId: feedbackSession.id,
      status: 'processing',
      estimatedTime: 3000 // 3 seconds
    });

  } catch (error) {
    console.error('Pronunciation API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// GET /api/realtime/pronunciation/[sessionId]
export async function GET(
  request: NextRequest,
  { params }: { params: { sessionId: string } }
) {
  try {
    const token = await getToken({ req: request });
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = token.sub!;
    const sessionId = params.sessionId;

    // Get feedback session
    const session = await prisma.feedbackSession.findFirst({
      where: {
        id: sessionId,
        userId: userId
      }
    });

    if (!session) {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 });
    }

    const response = {
      sessionId: session.id,
      status: session.status.toLowerCase(),
      ...(session.status === 'COMPLETED' && {
        feedback: {
          pronunciationScore: session.pronunciationScore,
          toneAccuracy: session.toneAccuracy,
          fluencyScore: session.fluencyScore,
          overallScore: session.overallScore,
          detailedFeedback: session.detailedFeedback,
          suggestions: session.suggestions
        }
      }),
      ...(session.status === 'PROCESSING' && {
        message: 'Analyzing your pronunciation...'
      }),
      ...(session.status === 'ERROR' && {
        error: 'Failed to process audio'
      })
    };

    return NextResponse.json(response);

  } catch (error) {
    console.error('Get pronunciation feedback error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// Async processing function
async function processPronunciationAsync(
  sessionId: string,
  userId: string,
  text: string,
  audioData: string,
  lessonId?: string,
  difficulty: number = 0.5
) {
  try {
    // Simulate AI processing delay
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Analyze pronunciation using AI (mock implementation)
    const analysis = await analyzePronunciation(text, audioData, difficulty);

    // Update feedback session
    await prisma.feedbackSession.update({
      where: { id: sessionId },
      data: {
        pronunciationScore: analysis.pronunciationScore,
        toneAccuracy: analysis.toneAccuracy,
        fluencyScore: analysis.fluencyScore,
        overallScore: analysis.overallScore,
        detailedFeedback: analysis.detailedFeedback,
        suggestions: analysis.suggestions,
        practicePhrases: analysis.practicePhrases,
        status: 'COMPLETED',
        processedAt: new Date()
      }
    });

    // Update learning progress if lessonId provided
    if (lessonId) {
      await AdaptiveLearningEngine.updateDetailedProgress(userId, {
        lessonId: lessonId,
        lessonType: 'PRONUNCIATION',
        timeSpent: 30, // Approximate time for pronunciation exercise
        scores: {
          pronunciation: analysis.pronunciationScore,
          fluency: analysis.fluencyScore,
          overall: analysis.overallScore
        },
        mistakes: analysis.mistakes || [],
        newVocabulary: analysis.newVocabulary || [],
        achievements: analysis.achievements || []
      });
    }

  } catch (error) {
    console.error('Error processing pronunciation:', error);
    
    // Update session with error status
    await prisma.feedbackSession.update({
      where: { id: sessionId },
      data: {
        status: 'ERROR',
        processedAt: new Date()
      }
    });
  }
}

// Mock AI pronunciation analysis
async function analyzePronunciation(text: string, audioData: string, difficulty: number) {
  try {
    // In production, this would integrate with:
    // 1. Speech-to-text API (e.g., Google Speech-to-Text, Azure Speech)
    // 2. Pronunciation analysis API
    // 3. Tone recognition for Mandarin
    
    // For demo, we'll generate realistic-looking results
    const baseScore = 60 + Math.random() * 30; // 60-90 base score
    const difficultyAdjustment = (1 - difficulty) * 10; // Easier content gets higher scores
    
    const pronunciationScore = Math.min(100, Math.max(0, baseScore + difficultyAdjustment));
    const toneAccuracy = Math.min(100, Math.max(0, baseScore - 5 + Math.random() * 15));
    const fluencyScore = Math.min(100, Math.max(0, baseScore - 10 + Math.random() * 20));
    const overallScore = (pronunciationScore + toneAccuracy + fluencyScore) / 3;

    // Generate contextual feedback based on the text
    const words = text.split(' ').filter(w => w.trim());
    const specificFeedback = words.slice(0, 3).map(word => ({
      word: word,
      feedback: Math.random() > 0.5 ? 'Excellent pronunciation' : 'Try emphasizing the tone more',
      score: Math.random() * 40 + 60
    }));

    // Generate suggestions based on performance
    const suggestions = [];
    if (pronunciationScore < 70) {
      suggestions.push('Practice individual sounds more slowly');
      suggestions.push('Record yourself and compare with native speakers');
    }
    if (toneAccuracy < 70) {
      suggestions.push('Focus on tone patterns - try exaggerating the tones');
      suggestions.push('Use tone pair exercises to improve accuracy');
    }
    if (fluencyScore < 70) {
      suggestions.push('Practice reading the text aloud multiple times');
      suggestions.push('Work on connecting sounds smoothly');
    }

    const practicePhrases = [
      '再试一次 (zài shì yī cì) - Try again',
      '很好 (hěn hǎo) - Very good',
      '加油 (jiā yóu) - Keep it up'
    ];

    // Use OpenAI for more contextual feedback (optional)
    let aiInsights = null;
    try {
      const prompt = `
        Analyze this Mandarin pronunciation practice:
        Text: "${text}"
        Overall Score: ${overallScore.toFixed(1)}%
        
        Provide 2-3 specific, actionable improvement tips in English.
        Focus on common Mandarin pronunciation challenges.
      `;

      const response = await openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [{ role: "user", content: prompt }],
        max_tokens: 200,
        temperature: 0.7
      });

      aiInsights = response.choices[0]?.message?.content?.split('\n').filter(line => line.trim());
    } catch (aiError) {
      console.error('AI insight generation failed:', aiError);
    }

    return {
      pronunciationScore: Math.round(pronunciationScore * 10) / 10,
      toneAccuracy: Math.round(toneAccuracy * 10) / 10,
      fluencyScore: Math.round(fluencyScore * 10) / 10,
      overallScore: Math.round(overallScore * 10) / 10,
      detailedFeedback: {
        strengths: pronunciationScore > 80 ? ['Clear pronunciation', 'Good rhythm'] : ['Good effort', 'Improving'],
        improvements: suggestions.slice(0, 2),
        specificWords: specificFeedback,
        aiInsights: aiInsights || []
      },
      suggestions: suggestions,
      practicePhrases: practicePhrases,
      mistakes: specificFeedback.filter(w => w.score < 70).map(w => ({
        word: w.word,
        error: 'tone',
        correction: 'Focus on the rising tone'
      })),
      newVocabulary: words.slice(0, 2),
      achievements: overallScore > 85 ? ['Excellent Pronunciation'] : []
    };

  } catch (error) {
    console.error('Error in AI pronunciation analysis:', error);
    throw error;
  }
}