const { Server } = require('socket.io');
const { createServer } = require('http');
const Redis = require('ioredis');
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();
const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');

// Create HTTP server
const server = createServer();

// Create Socket.IO server with CORS
const io = new Server(server, {
  cors: {
    origin: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
    methods: ["GET", "POST"],
    credentials: true
  },
  transports: ['websocket', 'polling']
});

// Authentication middleware
io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth.token;
    if (!token) {
      return next(new Error('Authentication error: No token provided'));
    }

    // Verify JWT token
    const decoded = jwt.verify(token, process.env.NEXTAUTH_SECRET);
    const userId = decoded.sub;

    // Get user from database
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        tenant: true,
        teamMemberships: {
          include: {
            team: true
          }
        }
      }
    });

    if (!user || user.status !== 'ACTIVE') {
      return next(new Error('Authentication error: Invalid user'));
    }

    socket.userId = user.id;
    socket.user = user;
    socket.tenantId = user.tenantId;
    
    next();
  } catch (error) {
    console.error('Socket authentication error:', error);
    next(new Error('Authentication error'));
  }
});

// Connection handler
io.on('connection', async (socket) => {
  const userId = socket.userId;
  const user = socket.user;
  
  console.log(`User ${user.email} connected with socket ${socket.id}`);

  try {
    // Store session in database
    await prisma.userSession.upsert({
      where: { sessionId: socket.id },
      update: {
        socketId: socket.id,
        isActive: true,
        lastActivity: new Date(),
        deviceInfo: socket.handshake.headers
      },
      create: {
        sessionId: socket.id,
        socketId: socket.id,
        userId: userId,
        isActive: true,
        lastActivity: new Date(),
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
        deviceInfo: socket.handshake.headers
      }
    });

    // Join user-specific room
    socket.join(`user:${userId}`);
    
    // Join tenant room if applicable
    if (user.tenantId) {
      socket.join(`tenant:${user.tenantId}`);
    }

    // Join team rooms
    user.teamMemberships?.forEach(membership => {
      socket.join(`team:${membership.teamId}`);
    });

    // Store socket info in Redis for real-time features
    await redis.setex(`socket:${socket.id}`, 3600, JSON.stringify({
      userId: userId,
      tenantId: user.tenantId,
      connectedAt: new Date().toISOString()
    }));

    // Update user online status
    await redis.setex(`user:${userId}:online`, 300, 'true'); // 5 minutes TTL

    // Emit connection success
    socket.emit('connected', {
      userId: userId,
      sessionId: socket.id,
      timestamp: new Date().toISOString()
    });

    // Handle real-time pronunciation feedback
    socket.on('pronunciation-practice', async (data) => {
      try {
        const { text, audioData, lessonId } = data;
        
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

        // Emit processing status
        socket.emit('pronunciation-feedback', {
          sessionId: feedbackSession.id,
          status: 'processing',
          message: 'Analyzing your pronunciation...'
        });

        // Process audio in background (simulate AI processing)
        setTimeout(async () => {
          try {
            // Simulate AI analysis
            const pronunciationScore = Math.random() * 40 + 60; // 60-100
            const toneAccuracy = Math.random() * 30 + 70; // 70-100
            const fluencyScore = Math.random() * 35 + 65; // 65-100
            const overallScore = (pronunciationScore + toneAccuracy + fluencyScore) / 3;

            const feedback = {
              pronunciationScore,
              toneAccuracy,
              fluencyScore,
              overallScore,
              detailedFeedback: {
                strengths: ['Clear vowel pronunciation', 'Good rhythm'],
                improvements: ['Work on tone 3 accuracy', 'Practice consonant clusters'],
                specificWords: [
                  { word: '你好', feedback: 'Excellent tone control' },
                  { word: '谢谢', feedback: 'Practice the falling tone' }
                ]
              },
              suggestions: [
                'Practice tone pairs: má (mother) vs mǎ (horse)',
                'Record yourself saying each tone separately',
                'Use a tone practice app for 10 minutes daily'
              ]
            };

            // Update feedback session
            await prisma.feedbackSession.update({
              where: { id: feedbackSession.id },
              data: {
                ...feedback,
                status: 'COMPLETED',
                processedAt: new Date()
              }
            });

            // Emit feedback results
            socket.emit('pronunciation-feedback', {
              sessionId: feedbackSession.id,
              status: 'completed',
              feedback
            });

            // Update user progress
            if (lessonId) {
              await updateLearningProgress(userId, lessonId, overallScore);
            }

            // Update real-time analytics
            await updateRealtimeAnalytics(userId, 'pronunciation_practice', overallScore);

          } catch (error) {
            console.error('Error processing pronunciation feedback:', error);
            socket.emit('pronunciation-feedback', {
              sessionId: feedbackSession.id,
              status: 'error',
              message: 'Failed to process audio feedback'
            });
          }
        }, 2000); // Simulate 2 second processing time

      } catch (error) {
        console.error('Error handling pronunciation practice:', error);
        socket.emit('error', { message: 'Failed to process pronunciation practice' });
      }
    });

    // Handle real-time conversation
    socket.on('conversation-message', async (data) => {
      try {
        const { conversationId, message, audioData } = data;
        
        // Save user message
        const userMessage = await prisma.conversationMessage.create({
          data: {
            conversationId: conversationId,
            role: 'USER',
            content: message,
            audioUrl: audioData ? `audio/${Date.now()}.webm` : null
          }
        });

        // Simulate AI response generation
        setTimeout(async () => {
          // Generate AI response (simulate)
          const aiResponses = [
            "很好！你的发音很清楚。让我们继续练习。",
            "不错！你可以再试试这个句子。",
            "你说得很好。现在让我们学习一个新的词汇。",
            "这个发音需要多练习。让我示范一下。"
          ];
          
          const aiResponse = aiResponses[Math.floor(Math.random() * aiResponses.length)];
          
          // Save AI message
          const aiMessage = await prisma.conversationMessage.create({
            data: {
              conversationId: conversationId,
              role: 'AI',
              content: aiResponse
            }
          });

          // Update conversation stats
          await prisma.conversation.update({
            where: { id: conversationId },
            data: {
              messageCount: { increment: 2 }, // User + AI message
              duration: { increment: 30 } // Assume 30 seconds per exchange
            }
          });

          // Emit AI response
          socket.emit('conversation-response', {
            messageId: aiMessage.id,
            content: aiResponse,
            timestamp: aiMessage.createdAt
          });

          // Update real-time analytics
          await updateRealtimeAnalytics(userId, 'conversation_practice', null);
          
        }, 1500); // Simulate AI thinking time

      } catch (error) {
        console.error('Error handling conversation message:', error);
        socket.emit('error', { message: 'Failed to process conversation message' });
      }
    });

    // Handle progress updates
    socket.on('progress-update', async (data) => {
      try {
        const { lessonId, progress, timeSpent, scores } = data;
        
        await updateLearningProgress(userId, lessonId, scores?.overall || 0, progress, timeSpent);
        
        // Emit progress confirmation
        socket.emit('progress-saved', {
          lessonId,
          progress,
          timestamp: new Date().toISOString()
        });

        // Broadcast to team members if applicable
        if (user.tenantId) {
          socket.to(`tenant:${user.tenantId}`).emit('team-progress-update', {
            userId: userId,
            userName: user.name,
            lessonId: lessonId,
            progress: progress
          });
        }

      } catch (error) {
        console.error('Error handling progress update:', error);
        socket.emit('error', { message: 'Failed to update progress' });
      }
    });

    // Handle live analytics requests
    socket.on('get-live-analytics', async () => {
      try {
        const analytics = await getLiveAnalytics(userId);
        socket.emit('live-analytics', analytics);
      } catch (error) {
        console.error('Error getting live analytics:', error);
        socket.emit('error', { message: 'Failed to get analytics' });
      }
    });

    // Handle team progress requests
    socket.on('get-team-progress', async (teamId) => {
      try {
        // Verify user is member of the team
        const membership = user.teamMemberships?.find(m => m.teamId === teamId);
        if (!membership) {
          socket.emit('error', { message: 'Access denied to team data' });
          return;
        }

        const teamProgress = await getTeamProgress(teamId);
        socket.emit('team-progress', teamProgress);
      } catch (error) {
        console.error('Error getting team progress:', error);
        socket.emit('error', { message: 'Failed to get team progress' });
      }
    });

  } catch (error) {
    console.error('Error in socket connection handler:', error);
  }

  // Handle disconnection
  socket.on('disconnect', async () => {
    console.log(`User ${user.email} disconnected`);
    
    try {
      // Update session status
      await prisma.userSession.updateMany({
        where: { socketId: socket.id },
        data: { isActive: false }
      });

      // Remove from Redis
      await redis.del(`socket:${socket.id}`);
      
      // Check if user has other active sessions
      const activeSessions = await redis.keys(`socket:*`);
      const userSessions = [];
      
      for (const key of activeSessions) {
        const data = await redis.get(key);
        if (data) {
          const sessionData = JSON.parse(data);
          if (sessionData.userId === userId) {
            userSessions.push(sessionData);
          }
        }
      }

      // If no other sessions, mark user as offline
      if (userSessions.length === 0) {
        await redis.del(`user:${userId}:online`);
      }

    } catch (error) {
      console.error('Error handling disconnect:', error);
    }
  });
});

// Helper functions
async function updateLearningProgress(userId, lessonId, overallScore, completionPercentage = null, timeSpent = null) {
  try {
    await prisma.learningProgress.upsert({
      where: {
        userId_lessonId: {
          userId: userId,
          lessonId: lessonId
        }
      },
      update: {
        overallScore: overallScore,
        completionPercentage: completionPercentage || undefined,
        timeSpent: timeSpent ? { increment: timeSpent } : undefined,
        attemptsCount: { increment: 1 },
        lastReviewedAt: new Date()
      },
      create: {
        userId: userId,
        lessonId: lessonId,
        lessonType: 'PRONUNCIATION', // Default type
        difficulty: 0.5,
        overallScore: overallScore,
        completionPercentage: completionPercentage || 0,
        timeSpent: timeSpent || 0,
        attemptsCount: 1,
        status: completionPercentage >= 100 ? 'COMPLETED' : 'IN_PROGRESS'
      }
    });
  } catch (error) {
    console.error('Error updating learning progress:', error);
  }
}

async function updateRealtimeAnalytics(userId, activity, score) {
  try {
    const today = new Date().toISOString().split('T')[0];
    
    await prisma.userAnalytics.upsert({
      where: {
        userId_date: {
          userId: userId,
          date: new Date(today)
        }
      },
      update: {
        timeSpent: { increment: 30 }, // Assume 30 seconds per activity
        averageScore: score || undefined
      },
      create: {
        userId: userId,
        date: new Date(today),
        timeSpent: 30,
        averageScore: score
      }
    });

    // Update Redis cache for real-time display
    const cacheKey = `analytics:${userId}:${today}`;
    const cached = await redis.get(cacheKey);
    const analytics = cached ? JSON.parse(cached) : { timeSpent: 0, activitiesCount: 0 };
    
    analytics.timeSpent += 30;
    analytics.activitiesCount += 1;
    if (score) {
      analytics.lastScore = score;
    }
    
    await redis.setex(cacheKey, 3600, JSON.stringify(analytics));
    
  } catch (error) {
    console.error('Error updating real-time analytics:', error);
  }
}

async function getLiveAnalytics(userId) {
  try {
    const today = new Date().toISOString().split('T')[0];
    
    // Get from cache first
    const cacheKey = `analytics:${userId}:${today}`;
    const cached = await redis.get(cacheKey);
    
    if (cached) {
      return JSON.parse(cached);
    }

    // Fallback to database
    const analytics = await prisma.userAnalytics.findUnique({
      where: {
        userId_date: {
          userId: userId,
          date: new Date(today)
        }
      }
    });

    return analytics || { timeSpent: 0, activitiesCount: 0, averageScore: 0 };
  } catch (error) {
    console.error('Error getting live analytics:', error);
    return { timeSpent: 0, activitiesCount: 0, averageScore: 0 };
  }
}

async function getTeamProgress(teamId) {
  try {
    const team = await prisma.team.findUnique({
      where: { id: teamId },
      include: {
        members: {
          include: {
            user: {
              include: {
                progress: {
                  where: {
                    createdAt: {
                      gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) // Last 7 days
                    }
                  }
                }
              }
            }
          }
        }
      }
    });

    const progressData = team.members.map(member => ({
      userId: member.userId,
      userName: member.user.name,
      totalProgress: member.user.progress.length,
      averageScore: member.user.progress.reduce((sum, p) => sum + (p.overallScore || 0), 0) / member.user.progress.length || 0,
      timeSpent: member.user.progress.reduce((sum, p) => sum + p.timeSpent, 0)
    }));

    return {
      teamId: teamId,
      teamName: team.name,
      memberProgress: progressData,
      teamAverageScore: progressData.reduce((sum, p) => sum + p.averageScore, 0) / progressData.length || 0,
      totalTimeSpent: progressData.reduce((sum, p) => sum + p.timeSpent, 0)
    };
  } catch (error) {
    console.error('Error getting team progress:', error);
    return null;
  }
}

// Error handling
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

// Start server
const PORT = process.env.SOCKET_PORT || 3001;
server.listen(PORT, () => {
  console.log(`Socket.IO server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`Redis URL: ${process.env.REDIS_URL || 'redis://localhost:6379'}`);
});

module.exports = io;