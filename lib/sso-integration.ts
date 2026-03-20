import { PrismaClient } from '@prisma/client';
import { TenantContext } from './multi-tenant';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { redis } from './redis';

const prisma = new PrismaClient();

// SSO Configuration types
export interface SSOConfig {
  provider: 'saml' | 'oauth2' | 'oidc';
  enabled: boolean;
  settings: SAMLSettings | OAuth2Settings | OIDCSettings;
}

export interface SAMLSettings {
  entityId: string;
  ssoUrl: string;
  x509Cert: string;
  signatureAlgorithm: string;
  digestAlgorithm: string;
  authnRequestsSigned: boolean;
  wantAssertionsSigned: boolean;
  attributeMapping: {
    email: string;
    firstName: string;
    lastName: string;
    department?: string;
    employeeId?: string;
  };
}

export interface OAuth2Settings {
  clientId: string;
  clientSecret: string;
  authorizationUrl: string;
  tokenUrl: string;
  userInfoUrl: string;
  scopes: string[];
  attributeMapping: {
    email: string;
    firstName: string;
    lastName: string;
    department?: string;
    employeeId?: string;
  };
}

export interface OIDCSettings {
  issuer: string;
  clientId: string;
  clientSecret: string;
  discoveryUrl: string;
  scopes: string[];
  attributeMapping: {
    email: string;
    firstName: string;
    lastName: string;
    department?: string;
    employeeId?: string;
  };
}

export interface SSOUserInfo {
  email: string;
  firstName?: string;
  lastName?: string;
  department?: string;
  employeeId?: string;
  attributes: Record<string, any>;
}

// SSO Integration Manager
export class SSOIntegrationManager {
  
  // Initialize SSO for tenant
  static async initiateSSOLogin(tenant: TenantContext, returnUrl?: string): Promise<{
    redirectUrl: string;
    state: string;
  }> {
    try {
      if (!tenant.ssoConfig) {
        throw new Error('SSO not configured for tenant');
      }

      const ssoConfig = tenant.ssoConfig as SSOConfig;
      
      if (!ssoConfig.enabled) {
        throw new Error('SSO not enabled for tenant');
      }

      // Generate state parameter for security
      const state = crypto.randomBytes(32).toString('hex');
      
      // Store state and return URL in Redis with expiration
      const stateKey = `sso:state:${state}`;
      await redis.setex(stateKey, 600, JSON.stringify({ // 10 minutes
        tenantId: tenant.tenantId,
        returnUrl: returnUrl || '/',
        createdAt: new Date().toISOString()
      }));

      let redirectUrl: string;

      switch (ssoConfig.provider) {
        case 'oauth2':
          redirectUrl = await this.buildOAuth2AuthUrl(ssoConfig.settings as OAuth2Settings, state);
          break;
        case 'oidc':
          redirectUrl = await this.buildOIDCAuthUrl(ssoConfig.settings as OIDCSettings, state);
          break;
        case 'saml':
          redirectUrl = await this.buildSAMLAuthUrl(tenant.tenantId, ssoConfig.settings as SAMLSettings, state);
          break;
        default:
          throw new Error(`Unsupported SSO provider: ${ssoConfig.provider}`);
      }

      return { redirectUrl, state };
    } catch (error) {
      console.error('Error initiating SSO login:', error);
      throw error;
    }
  }

  // Handle SSO callback
  static async handleSSOCallback(
    provider: 'oauth2' | 'oidc' | 'saml',
    callbackData: any,
    state: string
  ): Promise<{
    user: any;
    tenant: TenantContext;
    returnUrl: string;
  }> {
    try {
      // Validate state parameter
      const stateKey = `sso:state:${state}`;
      const stateData = await redis.get(stateKey);
      
      if (!stateData) {
        throw new Error('Invalid or expired SSO state');
      }

      const { tenantId, returnUrl } = JSON.parse(stateData);
      
      // Delete state to prevent replay
      await redis.del(stateKey);

      // Get tenant
      const tenant = await prisma.tenant.findUnique({
        where: { id: tenantId }
      });

      if (!tenant || !tenant.ssoConfig) {
        throw new Error('Invalid tenant or SSO configuration');
      }

      const ssoConfig = tenant.ssoConfig as SSOConfig;
      
      // Extract user info based on provider
      let userInfo: SSOUserInfo;
      
      switch (provider) {
        case 'oauth2':
          userInfo = await this.extractOAuth2UserInfo(callbackData, ssoConfig.settings as OAuth2Settings);
          break;
        case 'oidc':
          userInfo = await this.extractOIDCUserInfo(callbackData, ssoConfig.settings as OIDCSettings);
          break;
        case 'saml':
          userInfo = await this.extractSAMLUserInfo(callbackData, ssoConfig.settings as SAMLSettings);
          break;
        default:
          throw new Error(`Unsupported SSO provider: ${provider}`);
      }

      // Create or update user
      const user = await this.createOrUpdateSSOUser(tenantId, userInfo, provider);

      return {
        user,
        tenant: {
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
        },
        returnUrl
      };
    } catch (error) {
      console.error('Error handling SSO callback:', error);
      throw error;
    }
  }

  // Build OAuth2 authorization URL
  private static async buildOAuth2AuthUrl(settings: OAuth2Settings, state: string): Promise<string> {
    const params = new URLSearchParams({
      response_type: 'code',
      client_id: settings.clientId,
      redirect_uri: `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/sso/oauth2/callback`,
      scope: settings.scopes.join(' '),
      state: state
    });

    return `${settings.authorizationUrl}?${params.toString()}`;
  }

  // Build OIDC authorization URL
  private static async buildOIDCAuthUrl(settings: OIDCSettings, state: string): Promise<string> {
    // In a real implementation, you would fetch the discovery document
    // For now, we'll construct the URL assuming standard endpoints
    const authUrl = settings.discoveryUrl.replace('/.well-known/openid_configuration', '/auth');
    
    const params = new URLSearchParams({
      response_type: 'code',
      client_id: settings.clientId,
      redirect_uri: `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/sso/oidc/callback`,
      scope: settings.scopes.join(' '),
      state: state
    });

    return `${authUrl}?${params.toString()}`;
  }

  // Build SAML authorization URL
  private static async buildSAMLAuthUrl(tenantId: string, settings: SAMLSettings, state: string): Promise<string> {
    // Generate SAML AuthnRequest
    const requestId = `_${crypto.randomUUID()}`;
    const issueInstant = new Date().toISOString();
    
    const authnRequest = `
      <saml2p:AuthnRequest 
        xmlns:saml2p="urn:oasis:names:tc:SAML:2.0:protocol"
        xmlns:saml2="urn:oasis:names:tc:SAML:2.0:assertion"
        ID="${requestId}"
        Version="2.0"
        IssueInstant="${issueInstant}"
        Destination="${settings.ssoUrl}"
        AssertionConsumerServiceURL="${process.env.NEXT_PUBLIC_APP_URL}/api/auth/sso/saml/callback"
        ProtocolBinding="urn:oasis:names:tc:SAML:2.0:bindings:HTTP-POST">
        <saml2:Issuer>${settings.entityId}</saml2:Issuer>
        <saml2p:NameIDPolicy Format="urn:oasis:names:tc:SAML:1.1:nameid-format:emailAddress" AllowCreate="true"/>
      </saml2p:AuthnRequest>
    `;

    // Base64 encode the request
    const encodedRequest = Buffer.from(authnRequest).toString('base64');
    
    const params = new URLSearchParams({
      SAMLRequest: encodedRequest,
      RelayState: state
    });

    return `${settings.ssoUrl}?${params.toString()}`;
  }

  // Extract user info from OAuth2 response
  private static async extractOAuth2UserInfo(callbackData: any, settings: OAuth2Settings): Promise<SSOUserInfo> {
    try {
      const { code } = callbackData;
      
      // Exchange code for access token
      const tokenResponse = await fetch(settings.tokenUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Accept': 'application/json'
        },
        body: new URLSearchParams({
          grant_type: 'authorization_code',
          client_id: settings.clientId,
          client_secret: settings.clientSecret,
          code: code,
          redirect_uri: `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/sso/oauth2/callback`
        })
      });

      const tokenData = await tokenResponse.json();
      
      if (!tokenData.access_token) {
        throw new Error('No access token received');
      }

      // Fetch user info
      const userResponse = await fetch(settings.userInfoUrl, {
        headers: {
          'Authorization': `Bearer ${tokenData.access_token}`,
          'Accept': 'application/json'
        }
      });

      const userData = await userResponse.json();

      // Map attributes
      return {
        email: userData[settings.attributeMapping.email],
        firstName: userData[settings.attributeMapping.firstName],
        lastName: userData[settings.attributeMapping.lastName],
        department: settings.attributeMapping.department ? userData[settings.attributeMapping.department] : undefined,
        employeeId: settings.attributeMapping.employeeId ? userData[settings.attributeMapping.employeeId] : undefined,
        attributes: userData
      };
    } catch (error) {
      console.error('Error extracting OAuth2 user info:', error);
      throw error;
    }
  }

  // Extract user info from OIDC response
  private static async extractOIDCUserInfo(callbackData: any, settings: OIDCSettings): Promise<SSOUserInfo> {
    try {
      const { code } = callbackData;
      
      // Exchange code for tokens
      const tokenResponse = await fetch(settings.issuer + '/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Accept': 'application/json'
        },
        body: new URLSearchParams({
          grant_type: 'authorization_code',
          client_id: settings.clientId,
          client_secret: settings.clientSecret,
          code: code,
          redirect_uri: `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/sso/oidc/callback`
        })
      });

      const tokenData = await tokenResponse.json();
      
      if (!tokenData.access_token) {
        throw new Error('No access token received');
      }

      // Decode ID token to get user info
      const idTokenPayload = jwt.decode(tokenData.id_token) as any;
      
      // Also fetch from userinfo endpoint if available
      let userInfoData = {};
      try {
        const userInfoResponse = await fetch(settings.issuer + '/userinfo', {
          headers: {
            'Authorization': `Bearer ${tokenData.access_token}`,
            'Accept': 'application/json'
          }
        });
        userInfoData = await userInfoResponse.json();
      } catch (error) {
        console.warn('Could not fetch from userinfo endpoint:', error);
      }

      // Combine token payload and userinfo
      const userData = { ...idTokenPayload, ...userInfoData };

      // Map attributes
      return {
        email: userData[settings.attributeMapping.email] || userData.email,
        firstName: userData[settings.attributeMapping.firstName] || userData.given_name,
        lastName: userData[settings.attributeMapping.lastName] || userData.family_name,
        department: settings.attributeMapping.department ? userData[settings.attributeMapping.department] : undefined,
        employeeId: settings.attributeMapping.employeeId ? userData[settings.attributeMapping.employeeId] : undefined,
        attributes: userData
      };
    } catch (error) {
      console.error('Error extracting OIDC user info:', error);
      throw error;
    }
  }

  // Extract user info from SAML response
  private static async extractSAMLUserInfo(callbackData: any, settings: SAMLSettings): Promise<SSOUserInfo> {
    try {
      // In a real implementation, you would parse and validate the SAML response
      // This is a simplified version
      const { SAMLResponse } = callbackData;
      
      if (!SAMLResponse) {
        throw new Error('No SAML response received');
      }

      // Decode base64 SAML response
      const decodedResponse = Buffer.from(SAMLResponse, 'base64').toString('utf8');
      
      // Parse SAML XML (in production, use a proper SAML library)
      // For demo purposes, we'll simulate extracting attributes
      const userData: any = {
        // These would be extracted from SAML attributes
        email: 'user@example.com', // Extract from NameID or email attribute
        given_name: 'John',
        family_name: 'Doe',
        department: 'Engineering',
        employee_id: 'EMP123'
      };

      // Map attributes
      return {
        email: userData[settings.attributeMapping.email] || userData.email,
        firstName: userData[settings.attributeMapping.firstName] || userData.given_name,
        lastName: userData[settings.attributeMapping.lastName] || userData.family_name,
        department: settings.attributeMapping.department ? userData[settings.attributeMapping.department] : undefined,
        employeeId: settings.attributeMapping.employeeId ? userData[settings.attributeMapping.employeeId] : undefined,
        attributes: userData
      };
    } catch (error) {
      console.error('Error extracting SAML user info:', error);
      throw error;
    }
  }

  // Create or update SSO user
  private static async createOrUpdateSSOUser(
    tenantId: string,
    userInfo: SSOUserInfo,
    ssoProvider: string
  ): Promise<any> {
    try {
      if (!userInfo.email) {
        throw new Error('Email is required for SSO user creation');
      }

      // Check if user already exists
      const existingUser = await prisma.user.findFirst({
        where: {
          email: userInfo.email,
          tenantId: tenantId
        }
      });

      if (existingUser) {
        // Update existing user
        return await prisma.user.update({
          where: { id: existingUser.id },
          data: {
            name: userInfo.firstName && userInfo.lastName 
              ? `${userInfo.firstName} ${userInfo.lastName}` 
              : existingUser.name,
            department: userInfo.department || existingUser.department,
            employeeId: userInfo.employeeId || existingUser.employeeId,
            ssoProvider: ssoProvider,
            ssoUserId: userInfo.attributes.sub || userInfo.attributes.id || userInfo.email,
            lastLoginAt: new Date(),
            status: 'ACTIVE'
          }
        });
      } else {
        // Create new user
        const tempPassword = crypto.randomBytes(32).toString('hex'); // SSO users don't use password
        
        return await prisma.user.create({
          data: {
            email: userInfo.email,
            name: userInfo.firstName && userInfo.lastName 
              ? `${userInfo.firstName} ${userInfo.lastName}` 
              : userInfo.email.split('@')[0],
            password: tempPassword, // Will be ignored for SSO users
            tenantId: tenantId,
            role: 'LEARNER',
            status: 'ACTIVE',
            department: userInfo.department,
            employeeId: userInfo.employeeId,
            ssoProvider: ssoProvider,
            ssoUserId: userInfo.attributes.sub || userInfo.attributes.id || userInfo.email,
            proficiencyLevel: 'BEGINNER',
            preferredLearningStyle: 'VISUAL',
            lastLoginAt: new Date()
          }
        });
      }
    } catch (error) {
      console.error('Error creating/updating SSO user:', error);
      throw error;
    }
  }

  // Validate SSO configuration
  static validateSSOConfig(ssoConfig: SSOConfig): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!ssoConfig.provider) {
      errors.push('SSO provider is required');
    }

    if (!['saml', 'oauth2', 'oidc'].includes(ssoConfig.provider)) {
      errors.push('Invalid SSO provider');
    }

    switch (ssoConfig.provider) {
      case 'oauth2':
        const oauth2Settings = ssoConfig.settings as OAuth2Settings;
        if (!oauth2Settings.clientId) errors.push('OAuth2 client ID is required');
        if (!oauth2Settings.clientSecret) errors.push('OAuth2 client secret is required');
        if (!oauth2Settings.authorizationUrl) errors.push('OAuth2 authorization URL is required');
        if (!oauth2Settings.tokenUrl) errors.push('OAuth2 token URL is required');
        if (!oauth2Settings.userInfoUrl) errors.push('OAuth2 user info URL is required');
        break;

      case 'oidc':
        const oidcSettings = ssoConfig.settings as OIDCSettings;
        if (!oidcSettings.clientId) errors.push('OIDC client ID is required');
        if (!oidcSettings.clientSecret) errors.push('OIDC client secret is required');
        if (!oidcSettings.issuer) errors.push('OIDC issuer is required');
        break;

      case 'saml':
        const samlSettings = ssoConfig.settings as SAMLSettings;
        if (!samlSettings.entityId) errors.push('SAML entity ID is required');
        if (!samlSettings.ssoUrl) errors.push('SAML SSO URL is required');
        if (!samlSettings.x509Cert) errors.push('SAML X.509 certificate is required');
        break;
    }

    return { valid: errors.length === 0, errors };
  }

  // Test SSO configuration
  static async testSSOConfiguration(tenantId: string): Promise<{ success: boolean; error?: string }> {
    try {
      const tenant = await prisma.tenant.findUnique({
        where: { id: tenantId }
      });

      if (!tenant || !tenant.ssoConfig) {
        return { success: false, error: 'SSO configuration not found' };
      }

      const ssoConfig = tenant.ssoConfig as SSOConfig;
      const validation = this.validateSSOConfig(ssoConfig);

      if (!validation.valid) {
        return { success: false, error: validation.errors.join(', ') };
      }

      // Additional connectivity tests could be added here
      // For example, testing if the SSO endpoints are reachable

      return { success: true };
    } catch (error) {
      console.error('Error testing SSO configuration:', error);
      return { success: false, error: 'Failed to test SSO configuration' };
    }
  }
}

export { SSOIntegrationManager };