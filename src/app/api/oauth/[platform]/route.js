import { NextResponse } from "next/server";
import crypto from "crypto";

import {
  OAUTH_PROVIDERS,
  getCallbackUrl,
  getProviderCredentials,
} from "@/lib/oauth-config";

export async function GET(request, { params }) {
  const { platform } = await params;
  const creds = getProviderCredentials(platform);

  if (!creds || !creds.clientId) {
    return NextResponse.json(
      {
        error: "not_configured",
        message: `${platform} OAuth is not configured. Add ${OAUTH_PROVIDERS[platform]?.envClientId} to .env.local`,
      },
      { status: 400 },
    );
  }

  const state = crypto.randomBytes(16).toString("hex");
  const callbackUrl = getCallbackUrl(platform);

  const authParams = new URLSearchParams({
    client_id: creds.clientId,
    redirect_uri: callbackUrl,
    response_type: "code",
    scope: creds.scope,
    state,
  });

  if (platform === "twitter") {
    const codeVerifier = crypto.randomBytes(32).toString("base64url");
    const codeChallenge = crypto
      .createHash("sha256")
      .update(codeVerifier)
      .digest("base64url");

    authParams.set("code_challenge", codeChallenge);
    authParams.set("code_challenge_method", "S256");

    const response = NextResponse.redirect(
      `${creds.authUrl}?${authParams.toString()}`,
    );
    response.cookies.set(`oauth_state_${platform}`, state, {
      httpOnly: true,
      maxAge: 600,
      sameSite: "lax",
      path: "/",
    });
    response.cookies.set(`oauth_verifier_${platform}`, codeVerifier, {
      httpOnly: true,
      maxAge: 600,
      sameSite: "lax",
      path: "/",
    });
    return response;
  }

  if (platform === "tiktok") {
    authParams.set("client_key", creds.clientId);
    authParams.delete("client_id");
  }

  const response = NextResponse.redirect(
    `${creds.authUrl}?${authParams.toString()}`,
  );
  response.cookies.set(`oauth_state_${platform}`, state, {
    httpOnly: true,
    maxAge: 600,
    sameSite: "lax",
    path: "/",
  });

  return response;
}
