import { NextResponse } from "next/server";
import { getCallbackUrl, getProviderCredentials } from "@/lib/oauth-config";

async function exchangeCodeForToken(platform, code, creds, cookies) {
  const callbackUrl = getCallbackUrl(platform);
  const body = new URLSearchParams({
    grant_type: "authorization_code",
    code,
    redirect_uri: callbackUrl,
  });

  if (platform === "tiktok") {
    body.set("client_key", creds.clientId);
    body.set("client_secret", creds.clientSecret);
  } else if (platform === "twitter") {
    body.set("client_id", creds.clientId);
    const verifier = cookies.get(`oauth_verifier_${platform}`)?.value;
    if (verifier) body.set("code_verifier", verifier);
  } else {
    body.set("client_id", creds.clientId);
    body.set("client_secret", creds.clientSecret);
  }

  const headers = { "Content-Type": "application/x-www-form-urlencoded" };

  if (platform === "twitter") {
    headers["Authorization"] =
      "Basic " +
      Buffer.from(`${creds.clientId}:${creds.clientSecret}`).toString("base64");
  }

  const res = await fetch(creds.tokenUrl, {
    method: "POST",
    headers,
    body: body.toString(),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Token exchange failed: ${res.status} ${text}`);
  }

  return res.json();
}

async function fetchProfile(platform, accessToken, creds) {
  const headers = { Authorization: `Bearer ${accessToken}` };
  let url = creds.profileUrl;

  if (platform === "instagram") {
    url += `?fields=${creds.profileFields}&access_token=${accessToken}`;
    delete headers.Authorization;
  } else if (platform === "facebook") {
    url += `?fields=${creds.profileFields}&access_token=${accessToken}`;
    delete headers.Authorization;
  } else if (platform === "tiktok") {
    url += "?fields=open_id,display_name,avatar_url,follower_count";
  }

  const res = await fetch(url, { headers });
  if (!res.ok) return null;
  return res.json();
}

function extractProfileData(platform, profile, tokenData) {
  switch (platform) {
    case "instagram":
      return {
        username: `@${profile.username}`,
        platformUserId: profile.id,
        followers: null,
        postsCount: profile.media_count ?? 0,
      };
    case "tiktok": {
      const data = profile?.data?.user ?? profile;
      return {
        username: `@${data.display_name || "tiktok_user"}`,
        platformUserId: data.open_id,
        followers: data.follower_count ? `${(data.follower_count / 1000).toFixed(1)}K` : null,
        postsCount: null,
      };
    }
    case "linkedin":
      return {
        username: profile.name || profile.given_name || "LinkedIn User",
        platformUserId: profile.sub,
        followers: null,
        postsCount: null,
      };
    case "facebook":
      return {
        username: profile.name || "Facebook User",
        platformUserId: profile.id,
        followers: null,
        postsCount: null,
      };
    case "twitter": {
      const data = profile?.data ?? profile;
      return {
        username: `@${data.username || "user"}`,
        platformUserId: data.id,
        followers: data.public_metrics?.followers_count
          ? `${(data.public_metrics.followers_count / 1000).toFixed(1)}K`
          : null,
        postsCount: data.public_metrics?.tweet_count ?? null,
      };
    }
    default:
      return { username: "Unknown", platformUserId: null };
  }
}

export async function GET(request, { params }) {
  const { platform } = await params;
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const error = searchParams.get("error");

  if (error) {
    return NextResponse.redirect(
      new URL(`/accounts?error=${encodeURIComponent(error)}&platform=${platform}`, request.url),
    );
  }

  const savedState = request.cookies.get(`oauth_state_${platform}`)?.value;
  if (!state || state !== savedState) {
    return NextResponse.redirect(
      new URL(`/accounts?error=invalid_state&platform=${platform}`, request.url),
    );
  }

  const creds = getProviderCredentials(platform);
  if (!creds || !creds.clientId) {
    return NextResponse.redirect(
      new URL(`/accounts?error=not_configured&platform=${platform}`, request.url),
    );
  }

  try {
    const tokenData = await exchangeCodeForToken(platform, code, creds, request.cookies);
    const accessToken = tokenData.access_token;

    let profileData = { username: `@${platform}_user`, platformUserId: null };

    try {
      const profile = await fetchProfile(platform, accessToken, creds);
      if (profile) {
        profileData = extractProfileData(platform, profile, tokenData);
      }
    } catch {
      // Profile fetch is best-effort
    }

    const connectionData = encodeURIComponent(
      JSON.stringify({
        connected: true,
        connectedAt: new Date().toISOString(),
        username: profileData.username,
        platformUserId: profileData.platformUserId,
        followers: profileData.followers,
        postsCount: profileData.postsCount,
        accessToken,
        refreshToken: tokenData.refresh_token ?? null,
        expiresAt: tokenData.expires_in
          ? new Date(Date.now() + tokenData.expires_in * 1000).toISOString()
          : null,
      }),
    );

    const response = NextResponse.redirect(
      new URL(`/accounts?connected=${platform}&data=${connectionData}`, request.url),
    );

    response.cookies.delete(`oauth_state_${platform}`);
    response.cookies.delete(`oauth_verifier_${platform}`);

    return response;
  } catch (err) {
    console.error(`OAuth callback error for ${platform}:`, err);
    return NextResponse.redirect(
      new URL(`/accounts?error=exchange_failed&platform=${platform}`, request.url),
    );
  }
}
