export const DEFAULT_AI_BASE_URL = "https://api.deploy.com/api/v1";
export const DEFAULT_AI_MODEL = "deepseek-ai/deepseek-v4.1-flash-1017";

const FALLBACK_MODELS = [
  "deepseek-ai/deepseek-v4.1-flash-1017",
  "zai-org/glm-5.3-flash",
];

let cachedDiscoveredModel: string | null = null;

export function getAiConfig() {
  const apiKey = process.env.AI_API_KEY?.trim() || "";
  const baseUrl = (process.env.AI_BASE_URL || DEFAULT_AI_BASE_URL)
    .trim()
    .replace(/\/$/, "");
  const envModel = process.env.AI_MODEL?.trim();
  const model = envModel || cachedDiscoveredModel || DEFAULT_AI_MODEL;
  const isConfigured =
    Boolean(apiKey) && apiKey !== "your-api-key-here" && apiKey.length > 6;

  return { apiKey, baseUrl, model, hasExplicitModel: Boolean(envModel), isConfigured };
}

async function discoverFirstModel(
  baseUrl: string,
  apiKey: string
): Promise<string | null> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(`${baseUrl}/models`, {
      headers: { Authorization: `Bearer ${apiKey}` },
      signal: controller.signal,
      cache: "no-store",
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    const data = (await res.json()) as { data?: { id?: string }[] };
    const ids = (data.data || []).map((m) => m.id).filter((id): id is string => Boolean(id));
    if (ids.length === 0) return null;
    const preferred =
      ids.find((id) => /flash|mini|fast|deepseek|glm/i.test(id)) || ids[0];
    cachedDiscoveredModel = preferred;
    return preferred;
  } catch {
    return null;
  }
}

export interface ChatCompletionResult {
  ok: boolean;
  content?: string;
  modelUsed?: string;
  status?: number;
  errorDetail?: string;
}

/**
 * Calls OpenAI-compatible /chat/completions with deploy.com optimizations:
 * - Fast non-blocking reasoning_effort ("none") when on deploy.com
 * - Automatic fallback to secondary deploy.com model or /models discovery
 */
export async function callChatCompletion(params: {
  systemPrompt: string;
  userPrompt: string;
  temperature?: number;
  maxTokens?: number;
  timeoutMs?: number;
}): Promise<ChatCompletionResult> {
  const { apiKey, baseUrl, model, hasExplicitModel } = getAiConfig();
  const isDeploy = baseUrl.includes("deploy.com");
  const timeoutMs = params.timeoutMs ?? 28000;

  const tryCall = async (
    targetModel: string,
    includeReasoningEffort: boolean
  ): Promise<{ ok: boolean; status: number; content?: string; rawErr?: string }> => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const payload: Record<string, unknown> = {
        model: targetModel,
        temperature: params.temperature ?? 0.75,
        messages: [
          { role: "system", content: params.systemPrompt },
          { role: "user", content: params.userPrompt },
        ],
      };
      if (params.maxTokens) {
        payload.max_completion_tokens = params.maxTokens;
      }
      if (includeReasoningEffort) {
        payload.reasoning_effort = "none";
      }

      const res = await fetch(`${baseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
        cache: "no-store",
      });

      if (!res.ok) {
        const text = await res.text().catch(() => "");
        return { ok: false, status: res.status, rawErr: text.slice(0, 240) };
      }

      const json = (await res.json()) as {
        choices?: { message?: { content?: string | null; reasoning_content?: string | null } }[];
      };
      const content = json.choices?.[0]?.message?.content?.trim();
      if (!content) {
        return { ok: false, status: 502, rawErr: "Empty completion content" };
      }
      return { ok: true, status: 200, content };
    } catch (err) {
      return {
        ok: false,
        status: 504,
        rawErr: err instanceof Error ? err.message : "Request failed",
      };
    } finally {
      clearTimeout(timer);
    }
  };

  // Attempt 1: configured/default model (with reasoning_effort: "none" on deploy.com for 1-2s speed)
  let res = await tryCall(model, isDeploy);
  if (res.ok && res.content) {
    return { ok: true, content: res.content, modelUsed: model };
  }

  // If 400 due to unsupported reasoning_effort parameter, retry immediately without it
  if (res.status === 400 && isDeploy && /reasoning/i.test(res.rawErr || "")) {
    res = await tryCall(model, false);
    if (res.ok && res.content) {
      return { ok: true, content: res.content, modelUsed: model };
    }
  }

  // If 400/404 model issue and no explicit override (or fallback needed), try fallback models / discovery
  if ((res.status === 400 || res.status === 404 || res.status === 422) && !hasExplicitModel) {
    const candidates = new Set<string>(FALLBACK_MODELS.filter((m) => m !== model));
    const discovered = await discoverFirstModel(baseUrl, apiKey);
    if (discovered && discovered !== model) {
      candidates.add(discovered);
    }

    for (const candidate of candidates) {
      const retry = await tryCall(candidate, isDeploy);
      if (retry.ok && retry.content) {
        cachedDiscoveredModel = candidate;
        return { ok: true, content: retry.content, modelUsed: candidate };
      }
      res = retry;
    }
  }

  console.error("AI upstream error:", res.status, res.rawErr);
  return {
    ok: false,
    status: res.status,
    errorDetail: `HTTP ${res.status}`,
  };
}
