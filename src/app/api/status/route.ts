import { NextRequest, NextResponse } from "next/server";
import { checkAndRecordIp } from "@/lib/ip-guard";
import { getAiConfig } from "@/lib/ai-client";

export async function GET(req: NextRequest) {
  const { isConfigured: hasKey, baseUrl, model } = getAiConfig();
  const guard = await checkAndRecordIp(req);

  const isConfigured = !guard.locked && hasKey;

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
