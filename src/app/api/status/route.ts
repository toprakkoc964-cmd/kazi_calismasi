import { NextRequest, NextResponse } from "next/server";
import { checkAndRecordIp } from "@/lib/ip-guard";

export async function GET(req: NextRequest) {
  const apiKey = process.env.AI_API_KEY?.trim();
  const baseUrl = (process.env.AI_BASE_URL || "https://api.deploy.com/api/v1").trim();
  const model = (process.env.AI_MODEL || "gpt-4o-mini").trim();

  const guard = await checkAndRecordIp(req);

  const isConfigured =
    !guard.locked &&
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
    apiLocked: guard.locked,
    providerHost: isConfigured ? providerHost : null,
    modelHint: isConfigured ? model : null,
  });
}
