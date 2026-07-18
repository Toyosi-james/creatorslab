export const OAUTH_PROVIDERS = {
  instagram: {
    authUrl: "https://api.instagram.com/oauth/authorize",
    tokenUrl: "https://api.instagram.com/oauth/access_token",
    profileUrl: "https://graph.instagram.com/me",
    scope: "instagram_business_basic",
    profileFields: "id,username,account_type,media_count",
    envClientId: "INSTAGRAM_CLIENT_ID",
    envClientSecret: "INSTAGRAM_CLIENT_SECRET",
  },
  tiktok: {
    authUrl: "https://www.tiktok.com/v2/auth/authorize",
    tokenUrl: "https://open.tiktokapis.com/v2/oauth/token/",
    profileUrl: "https://open.tiktokapis.com/v2/user/info/",
    scope: "user.info.basic",
    envClientId: "TIKTOK_CLIENT_KEY",
    envClientSecret: "TIKTOK_CLIENT_SECRET",
  },
  linkedin: {
    authUrl: "https://www.linkedin.com/oauth/v2/authorization",
    tokenUrl: "https://www.linkedin.com/oauth/v2/accessToken",
    profileUrl: "https://api.linkedin.com/v2/userinfo",
    scope: "openid profile",
    envClientId: "LINKEDIN_CLIENT_ID",
    envClientSecret: "LINKEDIN_CLIENT_SECRET",
  },
  facebook: {
    authUrl: "https://www.facebook.com/v21.0/dialog/oauth",
    tokenUrl: "https://graph.facebook.com/v21.0/oauth/access_token",
    profileUrl: "https://graph.facebook.com/me",
    scope: "public_profile,pages_show_list",
    profileFields: "id,name,picture",
    envClientId: "FACEBOOK_APP_ID",
    envClientSecret: "FACEBOOK_APP_SECRET",
  },
  twitter: {
    authUrl: "https://twitter.com/i/oauth2/authorize",
    tokenUrl: "https://api.x.com/2/oauth2/token",
    profileUrl: "https://api.x.com/2/users/me",
    scope: "tweet.read users.read",
    envClientId: "TWITTER_CLIENT_ID",
    envClientSecret: "TWITTER_CLIENT_SECRET",
    usePKCE: true,
  },
};

export function getCallbackUrl(platformId) {
  const base = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  return `${base}/api/oauth/${platformId}/callback`;
}

export function getProviderCredentials(platformId) {
  const config = OAUTH_PROVIDERS[platformId];
  if (!config) return null;

  const clientId = process.env[config.envClientId];
  const clientSecret = process.env[config.envClientSecret];

  return { clientId, clientSecret, ...config };
}
