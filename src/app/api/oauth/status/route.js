import { NextResponse } from "next/server";
import { OAUTH_PROVIDERS } from "@/lib/oauth-config";

export async function GET() {
  const configured = {};

  for (const [platformId, config] of Object.entries(OAUTH_PROVIDERS)) {
    const clientId = process.env[config.envClientId];
    configured[platformId] = !!clientId;
  }

  return NextResponse.json({ configured });
}
