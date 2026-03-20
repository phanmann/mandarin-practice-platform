import Redis from 'ioredis';

// Redis client configuration
const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
  maxRetriesPerRequest: 3,
  retryDelayOnFailover: 100,
  enableReadyCheck: false,
  lazyConnect: true,
  connectTimeout: 60000,
  commandTimeout: 5000,
});

// Connection event handlers
redis.on('connect', () => {
  console.log('Redis client connected');
});

redis.on('ready', () => {
  console.log('Redis client ready');
});

redis.on('error', (err) => {
  console.error('Redis client error:', err);
});

redis.on('close', () => {
  console.log('Redis client connection closed');
});

redis.on('reconnecting', () => {
  console.log('Redis client reconnecting');
});

// Cache key patterns
export const CACHE_KEYS = {
  USER_SESSION: (userId: string) => `session:${userId}`,
  USER_PROGRESS: (userId: string) => `progress:${userId}`,
  LEARNING_DATA: (userId: string, lessonId: string) => `learning:${userId}:${lessonId}`,
  ANALYTICS: (userId: string, date: string) => `analytics:${userId}:${date}`,
  TEAM_PROGRESS: (teamId: string) => `team:${teamId}:progress`,
  TENANT_CACHE: (tenantId: string) => `tenant:${tenantId}:cache`,
  RATE_LIMIT: (userId: string, action: string) => `ratelimit:${userId}:${action}`,
  NOTIFICATION_QUEUE: (userId: string) => `notifications:${userId}`,
  FEEDBACK_QUEUE: 'feedback:processing',
  ACTIVE_CONVERSATIONS: (userId: string) => `conversations:${userId}:active`,
  SPACED_REPETITION: (userId: string) => `spaced:${userId}`,
} as const;

// Cache TTL values (in seconds)
export const CACHE_TTL = {
  SHORT: 300,     // 5 minutes
  MEDIUM: 1800,   // 30 minutes  
  LONG: 3600,     // 1 hour
  DAY: 86400,     // 24 hours
  WEEK: 604800,   // 7 days
} as const;

// Session management
export class SessionManager {
  static async setUserSession(userId: string, sessionData: any, ttl = CACHE_TTL.DAY) {
    const key = CACHE_KEYS.USER_SESSION(userId);
    await redis.setex(key, ttl, JSON.stringify(sessionData));
  }

  static async getUserSession(userId: string) {
    const key = CACHE_KEYS.USER_SESSION(userId);
    const data = await redis.get(key);
    return data ? JSON.parse(data) : null;
  }

  static async deleteUserSession(userId: string) {
    const key = CACHE_KEYS.USER_SESSION(userId);
    await redis.del(key);
  }

  static async isUserOnline(userId: string): Promise<boolean> {
    const exists = await redis.exists(`user:${userId}:online`);
    return exists === 1;
  }

  static async setUserOnline(userId: string, ttl = CACHE_TTL.SHORT) {
    await redis.setex(`user:${userId}:online`, ttl, 'true');
  }

  static async getOnlineUsers(userIds: string[]): Promise<string[]> {
    if (userIds.length === 0) return [];
    
    const pipeline = redis.pipeline();
    userIds.forEach(userId => {
      pipeline.exists(`user:${userId}:online`);
    });
    
    const results = await pipeline.exec();
    const onlineUsers: string[] = [];
    
    results?.forEach((result, index) => {
      if (result && result[1] === 1) {
        onlineUsers.push(userIds[index]);
      }
    });
    
    return onlineUsers;
  }
}

// Progress caching
export class ProgressCache {
  static async getUserProgress(userId: string) {
    const key = CACHE_KEYS.USER_PROGRESS(userId);
    const data = await redis.get(key);
    return data ? JSON.parse(data) : null;
  }

  static async setUserProgress(userId: string, progressData: any, ttl = CACHE_TTL.MEDIUM) {
    const key = CACHE_KEYS.USER_PROGRESS(userId);
    await redis.setex(key, ttl, JSON.stringify(progressData));
  }

  static async invalidateUserProgress(userId: string) {
    const key = CACHE_KEYS.USER_PROGRESS(userId);
    await redis.del(key);
  }

  static async getLearningData(userId: string, lessonId: string) {
    const key = CACHE_KEYS.LEARNING_DATA(userId, lessonId);
    const data = await redis.get(key);
    return data ? JSON.parse(data) : null;
  }

  static async setLearningData(userId: string, lessonId: string, data: any, ttl = CACHE_TTL.LONG) {
    const key = CACHE_KEYS.LEARNING_DATA(userId, lessonId);
    await redis.setex(key, ttl, JSON.stringify(data));
  }
}

// Analytics caching
export class AnalyticsCache {
  static async getUserAnalytics(userId: string, date: string) {
    const key = CACHE_KEYS.ANALYTICS(userId, date);
    const data = await redis.get(key);
    return data ? JSON.parse(data) : null;
  }

  static async setUserAnalytics(userId: string, date: string, analytics: any, ttl = CACHE_TTL.DAY) {
    const key = CACHE_KEYS.ANALYTICS(userId, date);
    await redis.setex(key, ttl, JSON.stringify(analytics));
  }

  static async incrementAnalytics(userId: string, date: string, field: string, value: number = 1) {
    const key = CACHE_KEYS.ANALYTICS(userId, date);
    const existing = await this.getUserAnalytics(userId, date) || {};
    
    existing[field] = (existing[field] || 0) + value;
    existing.lastUpdated = new Date().toISOString();
    
    await this.setUserAnalytics(userId, date, existing);
    return existing;
  }

  static async getTeamProgress(teamId: string) {
    const key = CACHE_KEYS.TEAM_PROGRESS(teamId);
    const data = await redis.get(key);
    return data ? JSON.parse(data) : null;
  }

  static async setTeamProgress(teamId: string, progressData: any, ttl = CACHE_TTL.MEDIUM) {
    const key = CACHE_KEYS.TEAM_PROGRESS(teamId);
    await redis.setex(key, ttl, JSON.stringify(progressData));
  }
}

// Rate limiting
export class RateLimiter {
  static async checkRateLimit(userId: string, action: string, maxRequests: number, windowSeconds: number): Promise<{ allowed: boolean; remaining: number; resetTime: number }> {
    const key = CACHE_KEYS.RATE_LIMIT(userId, action);
    const current = await redis.get(key);
    
    if (!current) {
      await redis.setex(key, windowSeconds, '1');
      return { allowed: true, remaining: maxRequests - 1, resetTime: Date.now() + windowSeconds * 1000 };
    }
    
    const count = parseInt(current);
    if (count >= maxRequests) {
      const ttl = await redis.ttl(key);
      return { allowed: false, remaining: 0, resetTime: Date.now() + ttl * 1000 };
    }
    
    const newCount = await redis.incr(key);
    const ttl = await redis.ttl(key);
    
    return { 
      allowed: true, 
      remaining: maxRequests - newCount, 
      resetTime: Date.now() + ttl * 1000 
    };
  }

  static async resetRateLimit(userId: string, action: string) {
    const key = CACHE_KEYS.RATE_LIMIT(userId, action);
    await redis.del(key);
  }
}

// Notification queue
export class NotificationQueue {
  static async queueNotification(userId: string, notification: any) {
    const key = CACHE_KEYS.NOTIFICATION_QUEUE(userId);
    await redis.lpush(key, JSON.stringify(notification));
    await redis.expire(key, CACHE_TTL.WEEK);
  }

  static async getNotifications(userId: string, count: number = 10): Promise<any[]> {
    const key = CACHE_KEYS.NOTIFICATION_QUEUE(userId);
    const notifications = await redis.lrange(key, 0, count - 1);
    return notifications.map(n => JSON.parse(n));
  }

  static async markNotificationRead(userId: string, notificationId: string) {
    // Implementation would depend on notification structure
    const key = CACHE_KEYS.NOTIFICATION_QUEUE(userId);
    // This is a simplified version - in production, you'd need more sophisticated notification tracking
    await redis.expire(key, CACHE_TTL.WEEK);
  }
}

// Spaced repetition system
export class SpacedRepetitionCache {
  static async getReviewItems(userId: string) {
    const key = CACHE_KEYS.SPACED_REPETITION(userId);
    const data = await redis.get(key);
    return data ? JSON.parse(data) : [];
  }

  static async updateReviewItem(userId: string, itemId: string, difficulty: number, lastReviewed: Date, nextReview: Date) {
    const key = CACHE_KEYS.SPACED_REPETITION(userId);
    const items = await this.getReviewItems(userId);
    
    const existingIndex = items.findIndex((item: any) => item.id === itemId);
    const reviewItem = {
      id: itemId,
      difficulty,
      lastReviewed: lastReviewed.toISOString(),
      nextReview: nextReview.toISOString(),
      reviewCount: existingIndex >= 0 ? items[existingIndex].reviewCount + 1 : 1
    };
    
    if (existingIndex >= 0) {
      items[existingIndex] = reviewItem;
    } else {
      items.push(reviewItem);
    }
    
    await redis.setex(key, CACHE_TTL.WEEK, JSON.stringify(items));
  }

  static async getDueItems(userId: string): Promise<any[]> {
    const items = await this.getReviewItems(userId);
    const now = new Date();
    
    return items.filter((item: any) => new Date(item.nextReview) <= now);
  }
}

// Conversation management
export class ConversationCache {
  static async setActiveConversation(userId: string, conversationData: any, ttl = CACHE_TTL.LONG) {
    const key = CACHE_KEYS.ACTIVE_CONVERSATIONS(userId);
    await redis.setex(key, ttl, JSON.stringify(conversationData));
  }

  static async getActiveConversation(userId: string) {
    const key = CACHE_KEYS.ACTIVE_CONVERSATIONS(userId);
    const data = await redis.get(key);
    return data ? JSON.parse(data) : null;
  }

  static async endActiveConversation(userId: string) {
    const key = CACHE_KEYS.ACTIVE_CONVERSATIONS(userId);
    await redis.del(key);
  }
}

// Background job queue for heavy AI processing
export class BackgroundQueue {
  static async addFeedbackJob(jobData: any) {
    await redis.lpush(CACHE_KEYS.FEEDBACK_QUEUE, JSON.stringify({
      ...jobData,
      createdAt: new Date().toISOString(),
      id: `job_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    }));
  }

  static async getFeedbackJob(): Promise<any | null> {
    const job = await redis.rpop(CACHE_KEYS.FEEDBACK_QUEUE);
    return job ? JSON.parse(job) : null;
  }

  static async getFeedbackQueueLength(): Promise<number> {
    return await redis.llen(CACHE_KEYS.FEEDBACK_QUEUE);
  }
}

// Utility functions
export async function clearUserCache(userId: string) {
  const patterns = [
    CACHE_KEYS.USER_SESSION(userId),
    CACHE_KEYS.USER_PROGRESS(userId),
    CACHE_KEYS.SPACED_REPETITION(userId),
    CACHE_KEYS.NOTIFICATION_QUEUE(userId),
    CACHE_KEYS.ACTIVE_CONVERSATIONS(userId),
    `user:${userId}:online`,
    `${CACHE_KEYS.LEARNING_DATA(userId, '*')}`,
    `${CACHE_KEYS.ANALYTICS(userId, '*')}`,
    `${CACHE_KEYS.RATE_LIMIT(userId, '*')}`
  ];

  const pipeline = redis.pipeline();
  patterns.forEach(pattern => {
    if (pattern.includes('*')) {
      // For patterns with wildcards, we need to find and delete matching keys
      redis.keys(pattern).then(keys => {
        keys.forEach(key => pipeline.del(key));
      });
    } else {
      pipeline.del(pattern);
    }
  });
  
  await pipeline.exec();
}

export async function getRedisInfo() {
  const info = await redis.info();
  const memory = await redis.memory('usage');
  const dbsize = await redis.dbsize();
  
  return {
    connected: redis.status === 'ready',
    version: info.match(/redis_version:(.*)\r/)?.[1],
    memory: memory,
    keyCount: dbsize,
    uptime: info.match(/uptime_in_seconds:(.*)\r/)?.[1]
  };
}

export { redis };
export default redis;