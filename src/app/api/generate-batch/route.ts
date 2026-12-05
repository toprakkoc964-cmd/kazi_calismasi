import { NextRequest, NextResponse } from "next/server";
import { buildBatchUserPrompt, EXAM_SYSTEM_PROMPT } from "@/lib/exam-syllabus";
import { checkAndRecordIp } from "@/lib/ip-guard";
import { resolveArchaeologyImage } from "@/lib/museum-images";
import { CardType, StudyCard, TopicId } from "@/types/card";

interface BatchRequest {
  count?: number;
  topic?: TopicId;
  mode?: CardType | "karisik";
  seenTitles?: string[];
  customFocus?: string;
}

function extractJson(raw: string): Record<string, unknown> | null {
  const cleaned = raw
    .trim()
    .replace(/^```(?:json)?/i, "")
    .replace(/```$/i, "")
    .trim();

  try {
    return JSON.parse(cleaned) as Record<string, unknown>;
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start !== -1 && end > start) {
      try {
        return JSON.parse(cleaned.slice(start, end + 1)) as Record<string, unknown>;
      } catch {
        return null;
      }
    }
    return null;
  }
}

const VALID_TOPICS: Exclude<TopicId, "tumu">[] = [
  "kazi_teknikleri",
  "arac_kayit",
  "eser_inceleme",
  "isg_mevzuat",
  "edirne_saraylar",
  "sozlu_kultur",
];

function normalizeCard(
  raw: Record<string, unknown>,
  fallbackTopic: TopicId,
  fallbackMode: CardType | "karisik",
  index: number
): StudyCard | null {
  if (typeof raw.title !== "string" || !raw.title.trim()) return null;

  const validTypes: CardType[] = ["hap_bilgi", "soru", "eser_inceleme", "mulakat"];
  const type: CardType = validTypes.includes(raw.type as CardType)
    ? (raw.type as CardType)
    : fallbackMode !== "karisik"
    ? fallbackMode
    : typeof raw.question === "string"
    ? "soru"
    : "hap_bilgi";

  // Reject broken quiz cards without valid options
  if (type === "soru") {
    const opts = Array.isArray(raw.options)
      ? raw.options.filter((x): x is string => typeof x === "string" && x.trim().length > 0)
      : [];
    if (typeof raw.question !== "string" || opts.length < 2) return null;
  }

  const topic = VALID_TOPICS.includes(raw.topic as Exclude<TopicId, "tumu">)
    ? (raw.topic as Exclude<TopicId, "tumu">)
    : fallbackTopic === "tumu"
    ? "kazi_teknikleri"
    : fallbackTopic;

  const imageQuery = typeof raw.imageQuery === "string" ? raw.imageQuery : undefined;
  const imageSource =
    raw.imageSource === "met" || raw.imageSource === "wikimedia" || raw.imageSource === "wikipedia"
      ? raw.imageSource
      : type === "eser_inceleme"
      ? "met"
      : "wikimedia";

  return {
    id: `ai-${Date.now()}-${index}-${Math.random().toString(36).slice(2, 6)}`,
    type,
    topic,
    topicLabel:
      typeof raw.topicLabel === "string" && raw.topicLabel.trim()
        ? raw.topicLabel.trim()
        : "Arkeoloji Sınav",
    title: raw.title.trim(),
    subtitle: typeof raw.subtitle === "string" ? raw.subtitle : undefined,
    summary: typeof raw.summary === "string" ? raw.summary : undefined,
    keyPoints: Array.isArray(raw.keyPoints)
      ? raw.keyPoints.filter((x): x is string => typeof x === "string").slice(0, 6)
      : undefined,
    examTip: typeof raw.examTip === "string" ? raw.examTip : undefined,
    question: typeof raw.question === "string" ? raw.question : undefined,
    options: Array.isArray(raw.options)
      ? raw.options.filter((x): x is string => typeof x === "string").slice(0, 4)
      : undefined,
    correctIndex:
      typeof raw.correctIndex === "number"
        ? Math.max(0, Math.min(3, Math.floor(raw.correctIndex)))
        : 0,
    explanation: typeof raw.explanation === "string" ? raw.explanation : undefined,
    artifactPrompt: typeof raw.artifactPrompt === "string" ? raw.artifactPrompt : undefined,
    evaluationCriteria: Array.isArray(raw.evaluationCriteria)
      ? (raw.evaluationCriteria as { label: string; detail: string }[]).filter(
          (c) => c && typeof c.label === "string" && typeof c.detail === "string"
        )
      : undefined,
    sampleWriteup: typeof raw.sampleWriteup === "string" ? raw.sampleWriteup : undefined,
    keywords: Array.isArray(raw.keywords)
      ? raw.keywords.filter((x): x is string => typeof x === "string").slice(0, 6)
      : undefined,
    interviewQuestion:
      typeof raw.interviewQuestion === "string" ? raw.interviewQuestion : undefined,
    commissionExpects:
      typeof raw.commissionExpects === "string" ? raw.commissionExpects : undefined,
    modelAnswer: typeof raw.modelAnswer === "string" ? raw.modelAnswer : undefined,
    imageQuery,
    imageSource,
    generatedBy: "ai",
    createdAt: Date.now() + index,
  };
}

export async function POST(req: NextRequest) {
  const guard = await checkAndRecordIp(req);
  if (!guard.allowed) {
    return NextResponse.json(
      {
        error: "API_LOCKED",
        message:
          "Güvenlik limiti aşıldı (farklı IP sınırı). API erişimi otomatik olarak kapatıldı.",
      },
      { status: 403 }
    );
  }

  const apiKey = process.env.AI_API_KEY?.trim();
  const baseUrl = (process.env.AI_BASE_URL || "https://api.deploy.com/api/v1")
    .trim()
    .replace(/\/$/, "");
  const model = (process.env.AI_MODEL || "gpt-4o-mini").trim();

  if (!apiKey || apiKey === "your-api-key-here") {
    return NextResponse.json(
      {
        error: "AI_NOT_CONFIGURED",
        message: "Sunucu tarafında AI_API_KEY tanımlı değil.",
      },
      { status: 503 }
    );
  }

  let body: BatchRequest = {};
  try {
    body = (await req.json()) as BatchRequest;
  } catch {
    body = {};
  }

  const count = Math.max(2, Math.min(5, Number(body.count) || 4));
  const topic: TopicId = body.topic || "tumu";
  const mode: CardType | "karisik" = body.mode || "karisik";
  const seenTitles = Array.isArray(body.seenTitles) ? body.seenTitles.slice(-60) : [];
  const customFocus = typeof body.customFocus === "string" ? body.customFocus.slice(0, 200) : "";

  const userPrompt = buildBatchUserPrompt({
    count,
    topic,
    mode,
    seenTitles,
    customFocus,
  });

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 35000);

    const aiRes = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.85,
        messages: [
          { role: "system", content: EXAM_SYSTEM_PROMPT },
          { role: "user", content: userPrompt },
        ],
      }),
      signal: controller.signal,
    });

    clearTimeout(timeout);

    if (!aiRes.ok) {
      const errText = await aiRes.text().catch(() => "");
      console.error("AI batch upstream error:", aiRes.status, errText.slice(0, 300));
      return NextResponse.json(
        {
          error: "AI_UPSTREAM_ERROR",
          status: aiRes.status,
          message:
            "Yapay zekâ servisinden yanıt alınamadı. AI_BASE_URL, AI_MODEL ve AI_API_KEY ayarlarını kontrol et.",
        },
        { status: 502 }
      );
    }

    const aiJson = (await aiRes.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const content = aiJson.choices?.[0]?.message?.content;
    if (!content) {
      return NextResponse.json(
        { error: "AI_EMPTY_RESPONSE", message: "AI servisi boş yanıt döndü." },
        { status: 502 }
      );
    }

    const parsed = extractJson(content);
    const rawList = Array.isArray(parsed?.cards)
      ? (parsed.cards as Record<string, unknown>[])
      : parsed && typeof parsed.title === "string"
      ? [parsed]
      : [];

    // Deduplicate against seenTitles and within this batch
    const seenNormalized = new Set(
      seenTitles.map((t) => t.toLowerCase().trim())
    );
    const normalizedCards: StudyCard[] = [];

    for (let i = 0; i < rawList.length; i++) {
      const card = normalizeCard(rawList[i], topic, mode, i);
      if (!card) continue;
      const key = card.title.toLowerCase().trim();
      if (seenNormalized.has(key)) continue;
      seenNormalized.add(key);
      normalizedCards.push(card);
    }

    if (normalizedCards.length === 0) {
      return NextResponse.json(
        { error: "AI_PARSE_ERROR", message: "Benzersiz kart üretilemedi, tekrar dene." },
        { status: 502 }
      );
    }

    // Resolve the first card's image immediately so the first new card appears with its visual ready;
    // the rest will hydrate lazily on the client for ultra-fast perceived speed.
    const first = normalizedCards[0];
    if (first.imageQuery) {
      first.image = await resolveArchaeologyImage(first.imageQuery, first.imageSource);
    }

    return NextResponse.json({ cards: normalizedCards });
  } catch (err) {
    console.error("Generate batch error:", err);
    return NextResponse.json(
      {
        error: "AI_REQUEST_FAILED",
        message: "Benzersiz soru paketi hazırlanırken bağlantı zaman aşımına uğradı.",
      },
      { status: 504 }
    );
  }
}
