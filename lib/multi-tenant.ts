import { PrismaClient } from '@prisma/client';
import { NextRequest } from 'next/server';
import { getToken } from 'next-auth/jwt';
import jwt from 'jsonwebtoken';
import { redis } from './redis';

const prisma = new PrismaClient();

// Tenant context interface
export interface TenantContext {
  tenantId: string;
  slug: string;
  name: string;
  domain?: string;
  subscriptionTier: string;
  features: string[];
  customBranding?: any;
  ssoConfig?: any;
  settings?: any;
  status: string;
}

// Multi-tenant manager
export class MultiTenantManager {
  
  // Extract tenant from request (subdomain, domain, or header)
  static async getTenantFromRequest(request: NextRequest): Promise<TenantContext | null> {
    try {
      // Check for tenant in header first (for API requests)
      const tenantHeader = request.headers.get('x-tenant-id');
      if (tenantHeader) {
        return await this.getTenantById(tenantHeader);
      }

      // Extract from subdomain or custom domain
      const host = request.headers.get('host');
      if (!host) return null;

      // Remove port if present
      const hostname = host.split(':')[0];

      // Check for custom domain first
      let tenant = await this.getTenantByDomain(hostname);
      if (tenant) return tenant;

      // Check for subdomain pattern (subdomain.app.com)
      const subdomainMatch = hostname.match(/^([^.]+)\.(.+)$/);
      if (subdomainMatch) {
        const subdomain = subdomainMatch[1];
        // Skip 'www' and other common prefixes
        if (!['www', 'api', 'admin', 'app'].includes(subdomain)) {
          tenant = await this.getTenantBySlug(subdomain);
          if (tenant) return tenant;
        }
      }

      return null;
    } catch (error) {
      console.error('Error extracting tenant from request:', error);
      return null;
    }
  }

  // Get tenant by ID with caching
  static async getTenantById(tenantId: string): Promise<TenantContext | null> {
    try {
      // Check Redis cache first
      const cacheKey = `tenant:${tenantId}`;
      const cached = await redis.get(cacheKey);
      if (cached) {
        return JSON.parse(cached);
      }

      // Fetch from database
      const tenant = await prisma.tenant.findUnique({
        where: { id: tenantId, status: 'ACTIVE' }
      });

      if (!tenant) return null;

      const tenantContext: TenantContext = {
        tenantId: tenant.id,
        slug: tenant.slug,
        name: tenant.name,
        domain: tenant.domain || undefined,
        subscriptionTier: tenant.subscriptionTier,
        features: tenant.features,
        customBranding: tenant.customBranding || undefined,
        ssoConfig: tenant.ssoConfig || undefined,
        settings: tenant.settings || undefined,
        status: tenant.status
      };

      // Cache for 30 minutes
      await redis.setex(cacheKey, 1800, JSON.stringify(tenantContext));

      return tenantContext;
    } catch (error) {
      console.error('Error getting tenant by ID:', error);
      return null;
    }
  }

  // Get tenant by slug
  static async getTenantBySlug(slug: string): Promise<TenantContext | null> {
    try {
      const cacheKey = `tenant:slug:${slug}`;
      const cached = await redis.get(cacheKey);
      if (cached) {
        return JSON.parse(cached);
      }

      const tenant = await prisma.tenant.findUnique({
        where: { slug: slug, status: 'ACTIVE' }
      });

      if (!tenant) return null;

      const tenantContext: TenantContext = {
        tenantId: tenant.id,
        slug: tenant.slug,
        name: tenant.name,
        domain: tenant.domain || undefined,
        subscriptionTier: tenant.subscriptionTier,
        features: tenant.features,
        customBranding: tenant.customBranding || undefined,
        ssoConfig: tenant.ssoConfig || undefined,
        settings: tenant.settings || undefined,
        status: tenant.status
      };

      await redis.setex(cacheKey, 1800, JSON.stringify(tenantContext));
      return tenantContext;
    } catch (error) {
      console.error('Error getting tenant by slug:', error);
      return null;
    }
  }

  // Get tenant by custom domain
  static async getTenantByDomain(domain: string): Promise<TenantContext | null> {
    try {
      const cacheKey = `tenant:domain:${domain}`;
      const cached = await redis.get(cacheKey);
      if (cached) {
        return JSON.parse(cached);
      }

      const tenant = await prisma.tenant.findFirst({
        where: { domain: domain, status: 'ACTIVE' }
      });

      if (!tenant) return null;

      const tenantContext: TenantContext = {
        tenantId: tenant.id,
        slug: tenant.slug,
        name: tenant.name,
        domain: tenant.domain || undefined,
        subscriptionTier: tenant.subscriptionTier,
        features: tenant.features,
        customBranding: tenant.customBranding || undefined,
        ssoConfig: tenant.ssoConfig || undefined,
        settings: tenant.settings || undefined,
        status: tenant.status
      };

      await redis.setex(cacheKey, 1800, JSON.stringify(tenantContext));
      return tenantContext;
    } catch (error) {
      console.error('Error getting tenant by domain:', error);
      return null;
    }
  }

  // Check if user has access to tenant
  static async userHasAccessToTenant(userId: string, tenantId: string): Promise<boolean> {
    try {
      const user = await prisma.user.findFirst({
        where: {
          id: userId,
          tenantId: tenantId,
          status: 'ACTIVE'
        }
      });

      return !!user;
    } catch (error) {
      console.error('Error checking user tenant access:', error);
      return false;
    }
  }

  // Get tenant features
  static hasTenantFeature(tenant: TenantContext, feature: string): boolean {
    return tenant.features.includes(feature) || this.getDefaultFeaturesByTier(tenant.subscriptionTier).includes(feature);
  }

  // Get default features by subscription tier
  static getDefaultFeaturesByTier(tier: string): string[] {
    const featureMap: Record<string, string[]> = {
      'BASIC': [
        'basic_lessons',
        'pronunciation_feedback',
        'progress_tracking'
      ],
      'PREMIUM': [
        'basic_lessons',
        'pronunciation_feedback',
        'progress_tracking',
        'ai_conversations',
        'advanced_analytics',
        'spaced_repetition',
        'business_scenarios'
      ],
      'ENTERPRISE': [
        'basic_lessons',
        'pronunciation_feedback',
        'progress_tracking',
        'ai_conversations',
        'advanced_analytics',
        'spaced_repetition',
        'business_scenarios',
        'sso_integration',
        'team_management',
        'custom_branding',
        'api_access',
        'priority_support',
        'bulk_user_management',
        'advanced_reporting'
      ],
      'CUSTOM': [
        'all_features'
      ]
    };

    return featureMap[tier] || featureMap['BASIC'];
  }

  // Create new tenant
  static async createTenant(data: {
    name: string;
    slug: string;
    domain?: string;
    subscriptionTier: string;
    adminEmail: string;
    adminName: string;
    features?: string[];
    customBranding?: any;
    settings?: any;
  }): Promise<{ tenant: TenantContext; adminUser: any }> {
    try {
      // Check if slug is available
      const existingTenant = await prisma.tenant.findUnique({
        where: { slug: data.slug }
      });

      if (existingTenant) {
        throw new Error('Tenant slug already exists');
      }

      // Create tenant
      const tenant = await prisma.tenant.create({
        data: {
          name: data.name,
          slug: data.slug,
          domain: data.domain,
          subscriptionTier: data.subscriptionTier as any,
          features: data.features || this.getDefaultFeaturesByTier(data.subscriptionTier),
          customBranding: data.customBranding,
          settings: data.settings,
          status: 'ACTIVE'
        }
      });

      // Create admin user
      const adminUser = await prisma.user.create({
        data: {
          email: data.adminEmail,
          name: data.adminName,
          password: 'temp_password_' + Math.random().toString(36), // Should be changed on first login
          role: 'TENANT_ADMIN',
          status: 'ACTIVE',
          tenantId: tenant.id,
          proficiencyLevel: 'BEGINNER',
          preferredLearningStyle: 'VISUAL'
        }
      });

      const tenantContext: TenantContext = {
        tenantId: tenant.id,
        slug: tenant.slug,
        name: tenant.name,
        domain: tenant.domain || undefined,
        subscriptionTier: tenant.subscriptionTier,
        features: tenant.features,
        customBranding: tenant.customBranding || undefined,
        ssoConfig: tenant.ssoConfig || undefined,
        settings: tenant.settings || undefined,
        status: tenant.status
      };

      // Clear related caches
      await this.invalidateTenantCache(tenant.id);

      return { tenant: tenantContext, adminUser };
    } catch (error) {
      console.error('Error creating tenant:', error);
      throw error;
    }
  }

  // Update tenant
  static async updateTenant(tenantId: string, updates: Partial<{
    name: string;
    domain: string;
    features: string[];
    customBranding: any;
    ssoConfig: any;
    settings: any;
    subscriptionTier: string;
    status: string;
  }>): Promise<TenantContext | null> {
    try {
      const tenant = await prisma.tenant.update({
        where: { id: tenantId },
        data: updates
      });

      const tenantContext: TenantContext = {
        tenantId: tenant.id,
        slug: tenant.slug,
        name: tenant.name,
        domain: tenant.domain || undefined,
        subscriptionTier: tenant.subscriptionTier,
        features: tenant.features,
        customBranding: tenant.customBranding || undefined,
        ssoConfig: tenant.ssoConfig || undefined,
        settings: tenant.settings || undefined,
        status: tenant.status
      };

      // Clear caches
      await this.invalidateTenantCache(tenantId);

      return tenantContext;
    } catch (error) {
      console.error('Error updating tenant:', error);
      throw error;
    }
  }

  // Get tenant usage statistics
  static async getTenantUsage(tenantId: string): Promise<{
    userCount: number;
    activeUsers: number;
    totalLessons: number;
    totalTime: number;
    averageScore: number;
  }> {
    try {
      const [userCount, activeUsers, progressStats] = await Promise.all([
        prisma.user.count({
          where: { tenantId: tenantId }
        }),
        prisma.user.count({
          where: {
            tenantId: tenantId,
            lastActiveDate: {
              gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) // Last 30 days
            }
          }
        }),
        prisma.learningProgress.aggregate({
          where: {
            user: { tenantId: tenantId }
          },
          _count: { id: true },
          _sum: { timeSpent: true },
          _avg: { overallScore: true }
        })
      ]);

      return {
        userCount,
        activeUsers,
        totalLessons: progressStats._count.id,
        totalTime: progressStats._sum.timeSpent || 0,
        averageScore: progressStats._avg.overallScore || 0
      };
    } catch (error) {
      console.error('Error getting tenant usage:', error);
      throw error;
    }
  }

  // Invalidate tenant cache
  static async invalidateTenantCache(tenantId: string): Promise<void> {
    try {
      const tenant = await prisma.tenant.findUnique({
        where: { id: tenantId }
      });

      if (!tenant) return;

      const cacheKeys = [
        `tenant:${tenantId}`,
        `tenant:slug:${tenant.slug}`
      ];

      if (tenant.domain) {
        cacheKeys.push(`tenant:domain:${tenant.domain}`);
      }

      await Promise.all(cacheKeys.map(key => redis.del(key)));
    } catch (error) {
      console.error('Error invalidating tenant cache:', error);
    }
  }
}

// Tenant middleware for API routes
export function withTenant<T extends any[]>(
  handler: (tenant: TenantContext, ...args: T) => Promise<any>
) {
  return async (request: NextRequest, ...args: T) => {
    const tenant = await MultiTenantManager.getTenantFromRequest(request);
    
    if (!tenant) {
      return new Response(JSON.stringify({ error: 'Tenant not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    if (tenant.status !== 'ACTIVE') {
      return new Response(JSON.stringify({ error: 'Tenant not active' }), {
        status: 403,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    return handler(tenant, ...args);
  };
}

// Tenant-aware database operations
export class TenantAwarePrisma {
  private tenantId: string;

  constructor(tenantId: string) {
    this.tenantId = tenantId;
  }

  // Get users for tenant
  async getUsers(options?: { skip?: number; take?: number; where?: any }) {
    return prisma.user.findMany({
      where: {
        tenantId: this.tenantId,
        ...options?.where
      },
      skip: options?.skip,
      take: options?.take
    });
  }

  // Get teams for tenant
  async getTeams(options?: { skip?: number; take?: number; where?: any }) {
    return prisma.team.findMany({
      where: {
        tenantId: this.tenantId,
        ...options?.where
      },
      skip: options?.skip,
      take: options?.take,
      include: {
        members: {
          include: { user: true }
        }
      }
    });
  }

  // Get analytics for tenant
  async getAnalytics(dateFrom: Date, dateTo: Date) {
    return prisma.userAnalytics.findMany({
      where: {
        user: { tenantId: this.tenantId },
        date: {
          gte: dateFrom,
          lte: dateTo
        }
      },
      include: { user: true }
    });
  }

  // Create user in tenant
  async createUser(data: any) {
    return prisma.user.create({
      data: {
        ...data,
        tenantId: this.tenantId
      }
    });
  }

  // Update user in tenant
  async updateUser(userId: string, data: any) {
    // Ensure user belongs to tenant
    const user = await prisma.user.findFirst({
      where: { id: userId, tenantId: this.tenantId }
    });

    if (!user) {
      throw new Error('User not found in tenant');
    }

    return prisma.user.update({
      where: { id: userId },
      data
    });
  }

  // Delete user from tenant
  async deleteUser(userId: string) {
    const user = await prisma.user.findFirst({
      where: { id: userId, tenantId: this.tenantId }
    });

    if (!user) {
      throw new Error('User not found in tenant');
    }

    return prisma.user.delete({
      where: { id: userId }
    });
  }
}

export { TenantAwarePrisma };