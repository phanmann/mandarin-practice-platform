import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { PrismaClient } from '@prisma/client';
import { OpenAI } from 'openai';
import { RateLimiter, ConversationCache } from '@/lib/redis';
import { AdaptiveLearningEngine } from '@/lib/learning-engine';

const prisma = new PrismaClient();
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// POST /api/realtime/conversation
export async function POST(request: NextRequest) {
  try {
    const token = await getToken({ req: request });
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = token.sub!;

    // Rate limiting
    const rateLimit = await RateLimiter.checkRateLimit(userId, 'conversation', 30, 60); // 30 requests per minute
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
    const { action, conversationId, message, scenario, difficulty, audioData } = body;

    switch (action) {
      case 'start':
        return await startConversation(userId, scenario, difficulty);
      case 'message':
        return await sendMessage(userId, conversationId, message, audioData);
      case 'end':
        return await endConversation(userId, conversationId);
      default:
        return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }

  } catch (error) {
    console.error('Conversation API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// Start a new conversation
async function startConversation(userId: string, scenario: string, difficulty: number = 0.5) {
  try {
    // Get user profile for personalization
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        proficiencyLevel: true,
        preferredLearningStyle: true,
        learningGoals: true
      }
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Create conversation record
    const conversation = await prisma.conversation.create({
      data: {
        userId: userId,
        title: getConversationTitle(scenario),
        scenario: scenario as any,
        aiTutorPersonality: selectAIPersonality(user.proficiencyLevel),
        difficulty: difficulty,
        status: 'ACTIVE'
      }
    });

    // Generate opening message from AI tutor
    const openingMessage = await generateOpeningMessage(scenario, difficulty, user.proficiencyLevel);

    // Save AI opening message
    await prisma.conversationMessage.create({
      data: {
        conversationId: conversation.id,
        role: 'AI',
        content: openingMessage.chinese,
        audioUrl: null // Could generate TTS audio here
      }
    });

    // Cache active conversation
    await ConversationCache.setActiveConversation(userId, {
      conversationId: conversation.id,
      scenario: scenario,
      difficulty: difficulty,
      messageCount: 1,
      startedAt: new Date()
    });

    return NextResponse.json({
      conversationId: conversation.id,
      scenario: scenario,
      difficulty: difficulty,
      aiPersonality: conversation.aiTutorPersonality,
      openingMessage: {
        chinese: openingMessage.chinese,
        pinyin: openingMessage.pinyin,
        english: openingMessage.english,
        audioUrl: null
      },
      status: 'active'
    });

  } catch (error) {
    console.error('Error starting conversation:', error);
    throw error;
  }
}

// Send message in conversation
async function sendMessage(userId: string, conversationId: string, message: string, audioData?: string) {
  try {
    // Verify conversation belongs to user
    const conversation = await prisma.conversation.findFirst({
      where: {
        id: conversationId,
        userId: userId,
        status: 'ACTIVE'
      }
    });

    if (!conversation) {
      return NextResponse.json({ error: 'Conversation not found' }, { status: 404 });
    }

    // Save user message
    const userMessage = await prisma.conversationMessage.create({
      data: {
        conversationId: conversationId,
        role: 'USER',
        content: message,
        audioUrl: audioData ? `audio/${Date.now()}.webm` : null
      }
    });

    // Analyze user message (pronunciation, grammar, etc.)
    const analysis = audioData ? await analyzeUserMessage(message, audioData) : null;

    // Update user message with analysis
    if (analysis) {
      await prisma.conversationMessage.update({
        where: { id: userMessage.id },
        data: {
          pronunciationScore: analysis.pronunciationScore,
          fluencyScore: analysis.fluencyScore,
          accuracyScore: analysis.accuracyScore,
          feedback: analysis.feedback
        }
      });
    }

    // Generate AI response
    const aiResponse = await generateAIResponse(conversationId, message, conversation.scenario, conversation.difficulty);

    // Save AI response
    const aiMessage = await prisma.conversationMessage.create({
      data: {
        conversationId: conversationId,
        role: 'AI',
        content: aiResponse.chinese
      }
    });

    // Update conversation stats
    await prisma.conversation.update({
      where: { id: conversationId },
      data: {
        messageCount: { increment: 2 },
        duration: { increment: 30 } // Estimate 30 seconds per exchange
      }
    });

    // Update cache
    const cachedConversation = await ConversationCache.getActiveConversation(userId);
    if (cachedConversation) {
      cachedConversation.messageCount += 2;
      await ConversationCache.setActiveConversation(userId, cachedConversation);
    }

    return NextResponse.json({
      userMessage: {
        id: userMessage.id,
        content: message,
        analysis: analysis,
        timestamp: userMessage.createdAt
      },
      aiResponse: {
        id: aiMessage.id,
        chinese: aiResponse.chinese,
        pinyin: aiResponse.pinyin,
        english: aiResponse.english,
        timestamp: aiMessage.createdAt
      }
    });

  } catch (error) {
    console.error('Error sending message:', error);
    throw error;
  }
}

// End conversation
async function endConversation(userId: string, conversationId: string) {
  try {
    const conversation = await prisma.conversation.findFirst({
      where: {
        id: conversationId,
        userId: userId
      },
      include: {
        messages: true
      }
    });

    if (!conversation) {
      return NextResponse.json({ error: 'Conversation not found' }, { status: 404 });
    }

    // Generate conversation summary and feedback
    const summary = await generateConversationSummary(conversation.messages, conversation.scenario);

    // Update conversation status
    await prisma.conversation.update({
      where: { id: conversationId },
      data: {
        status: 'COMPLETED',
        endedAt: new Date(),
        overallScore: summary.overallScore,
        pronunciationFeedback: summary.pronunciationFeedback,
        fluencyFeedback: summary.fluencyFeedback,
        vocabularyUsed: summary.vocabularyUsed,
        grammarIssues: summary.grammarIssues
      }
    });

    // Update learning progress
    await AdaptiveLearningEngine.updateDetailedProgress(userId, {
      lessonId: `conversation_${conversationId}`,
      lessonType: 'CONVERSATION',
      timeSpent: conversation.duration,
      scores: {
        overall: summary.overallScore,
        fluency: summary.fluencyScore,
        pronunciation: summary.pronunciationScore
      },
      mistakes: summary.mistakes || [],
      newVocabulary: summary.newVocabulary || [],
      achievements: summary.achievements || []
    });

    // Clear cached conversation
    await ConversationCache.endActiveConversation(userId);

    return NextResponse.json({
      conversationId: conversationId,
      duration: conversation.duration,
      messageCount: conversation.messageCount,
      summary: {
        overallScore: summary.overallScore,
        strengths: summary.strengths,
        improvements: summary.improvements,
        vocabularyUsed: summary.vocabularyUsed.length,
        achievements: summary.achievements
      },
      nextSteps: summary.nextSteps
    });

  } catch (error) {
    console.error('Error ending conversation:', error);
    throw error;
  }
}

// Helper functions
function getConversationTitle(scenario: string): string {
  const titles: Record<string, string> = {
    'GENERAL_CHAT': '日常对话 (Daily Conversation)',
    'BUSINESS_MEETING': '商务会议 (Business Meeting)',
    'RESTAURANT_ORDER': '餐厅点餐 (Restaurant Order)',
    'SHOPPING': '购物 (Shopping)',
    'TRAVEL': '旅行 (Travel)',
    'INTERVIEW': '面试 (Interview)',
    'PRESENTATION': '演示 (Presentation)',
    'NEGOTIATION': '谈判 (Negotiation)',
    'CUSTOMER_SERVICE': '客户服务 (Customer Service)',
    'SOCIAL_EVENT': '社交活动 (Social Event)'
  };

  return titles[scenario] || '对话练习 (Conversation Practice)';
}

function selectAIPersonality(proficiencyLevel: string): string {
  const personalities: Record<string, string> = {
    'BEGINNER': 'patient_teacher',
    'ELEMENTARY': 'encouraging_friend',
    'INTERMEDIATE': 'conversation_partner',
    'UPPER_INTERMEDIATE': 'business_colleague',
    'ADVANCED': 'native_speaker',
    'PROFICIENT': 'cultural_expert'
  };

  return personalities[proficiencyLevel] || 'patient_teacher';
}

async function generateOpeningMessage(scenario: string, difficulty: number, proficiencyLevel: string) {
  try {
    const prompt = `
      Generate an opening message for a Mandarin conversation practice session:
      
      Scenario: ${scenario}
      Difficulty: ${difficulty} (0.1 = very easy, 1.0 = very hard)
      Student Level: ${proficiencyLevel}
      
      Create a natural opening in Chinese with pinyin and English translation.
      Make it appropriate for the scenario and difficulty level.
      Keep it conversational and engaging.
      
      Respond in JSON format:
      {
        "chinese": "Chinese text",
        "pinyin": "pinyin with tones",
        "english": "English translation"
      }
    `;

    const response = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
      max_tokens: 200
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error('No response from AI');
    }

    try {
      return JSON.parse(content);
    } catch (parseError) {
      // Fallback if JSON parsing fails
      return {
        chinese: "你好！欢迎来到中文对话练习。",
        pinyin: "nǐ hǎo! huān yíng lái dào zhōng wén duì huà liàn xí.",
        english: "Hello! Welcome to Chinese conversation practice."
      };
    }

  } catch (error) {
    console.error('Error generating opening message:', error);
    // Fallback opening message
    return {
      chinese: "你好！我们开始对话练习吧。",
      pinyin: "nǐ hǎo! wǒ men kāi shǐ duì huà liàn xí ba.",
      english: "Hello! Let's start our conversation practice."
    };
  }
}

async function generateAIResponse(conversationId: string, userMessage: string, scenario: string, difficulty: number) {
  try {
    // Get recent conversation context
    const recentMessages = await prisma.conversationMessage.findMany({
      where: { conversationId: conversationId },
      orderBy: { createdAt: 'desc' },
      take: 10
    });

    const context = recentMessages
      .reverse()
      .map(msg => `${msg.role === 'USER' ? 'Student' : 'Teacher'}: ${msg.content}`)
      .join('\n');

    const prompt = `
      You are a Mandarin teacher having a conversation with a student.
      
      Scenario: ${scenario}
      Difficulty: ${difficulty}
      
      Context:
      ${context}
      Student: ${userMessage}
      
      Respond as the teacher in Chinese. Keep it:
      - Natural and conversational
      - Appropriate for the scenario
      - At the right difficulty level
      - Encouraging and helpful
      - 1-2 sentences maximum
      
      Provide response in JSON format:
      {
        "chinese": "Chinese response",
        "pinyin": "pinyin with tones",
        "english": "English translation"
      }
    `;

    const response = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.8,
      max_tokens: 300
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error('No response from AI');
    }

    try {
      return JSON.parse(content);
    } catch (parseError) {
      // Fallback response
      return {
        chinese: "很好！请继续说。",
        pinyin: "hěn hǎo! qǐng jì xù shuō.",
        english: "Very good! Please continue."
      };
    }

  } catch (error) {
    console.error('Error generating AI response:', error);
    return {
      chinese: "我明白了。请继续我们的对话。",
      pinyin: "wǒ míng bái le. qǐng jì xù wǒ men de duì huà.",
      english: "I understand. Please continue our conversation."
    };
  }
}

async function analyzeUserMessage(message: string, audioData: string) {
  // Mock analysis - in production, this would use speech recognition and analysis APIs
  const pronunciationScore = 70 + Math.random() * 25; // 70-95
  const fluencyScore = 65 + Math.random() * 30; // 65-95
  const accuracyScore = 75 + Math.random() * 20; // 75-95

  return {
    pronunciationScore: Math.round(pronunciationScore),
    fluencyScore: Math.round(fluencyScore),
    accuracyScore: Math.round(accuracyScore),
    feedback: {
      pronunciation: pronunciationScore > 80 ? 'Great pronunciation!' : 'Focus on tone accuracy',
      fluency: fluencyScore > 80 ? 'Good fluency' : 'Try to speak more smoothly',
      accuracy: accuracyScore > 80 ? 'Accurate usage' : 'Check your grammar'
    }
  };
}

async function generateConversationSummary(messages: any[], scenario: string) {
  try {
    const userMessages = messages.filter(m => m.role === 'USER');
    const totalMessages = userMessages.length;
    
    // Calculate average scores from user messages
    const avgPronunciation = userMessages.reduce((sum, m) => sum + (m.pronunciationScore || 0), 0) / totalMessages || 0;
    const avgFluency = userMessages.reduce((sum, m) => sum + (m.fluencyScore || 0), 0) / totalMessages || 0;
    const avgAccuracy = userMessages.reduce((sum, m) => sum + (m.accuracyScore || 0), 0) / totalMessages || 0;
    
    const overallScore = (avgPronunciation + avgFluency + avgAccuracy) / 3;

    // Extract vocabulary used (simplified)
    const allText = userMessages.map(m => m.content).join(' ');
    const vocabularyUsed = [...new Set(allText.split(' ').filter(w => w.trim()))].slice(0, 10);

    return {
      overallScore: Math.round(overallScore),
      pronunciationScore: Math.round(avgPronunciation),
      fluencyScore: Math.round(avgFluency),
      pronunciationFeedback: avgPronunciation > 80 ? { strengths: ['Clear pronunciation'] } : { improvements: ['Practice tone accuracy'] },
      fluencyFeedback: avgFluency > 80 ? { strengths: ['Good flow'] } : { improvements: ['Improve speaking rhythm'] },
      vocabularyUsed: vocabularyUsed,
      grammarIssues: [], // Would be populated by grammar analysis
      strengths: ['Active participation', 'Good effort'],
      improvements: overallScore > 80 ? ['Keep up the great work!'] : ['Practice more conversation scenarios'],
      mistakes: [],
      newVocabulary: vocabularyUsed.slice(0, 5),
      achievements: overallScore > 85 ? ['Conversation Master'] : [],
      nextSteps: [
        'Review new vocabulary',
        'Practice similar scenarios',
        'Focus on identified improvement areas'
      ]
    };

  } catch (error) {
    console.error('Error generating conversation summary:', error);
    return {
      overallScore: 75,
      pronunciationScore: 75,
      fluencyScore: 75,
      pronunciationFeedback: {},
      fluencyFeedback: {},
      vocabularyUsed: [],
      grammarIssues: [],
      strengths: ['Good participation'],
      improvements: ['Continue practicing'],
      mistakes: [],
      newVocabulary: [],
      achievements: [],
      nextSteps: ['Keep practicing conversations']
    };
  }
}