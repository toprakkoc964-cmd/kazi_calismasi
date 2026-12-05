import { NextResponse } from "next/server";

export async function GET() {
  const apiKey = process.env.AI_API_KEY?.trim();
  const baseUrl = (process.env.AI_BASE_URL || "https://api.deploy.com/api/v1").trim();
  const model = (process.env.AI_MODEL || "gpt-4o-mini").trim();

  const isConfigured =
    Boolean(apiKey) &&
    apiKey !== "your-api-key-here" &&
    apiKey!.length > 6;

  let providerHost = "deploy.com";
  try {
    providerHost = new URL(baseUrl).host;
  } catch {
    providerHost = "custom-api";
  }

  return NextResponse.json({
    aiConfigured: isConfigured,
    providerHost: isConfigured ? providerHost : null,
    modelHint: isConfigured ? model : null,
  });
}
