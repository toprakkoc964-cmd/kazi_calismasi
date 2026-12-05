import { NextRequest, NextResponse } from "next/server";
import { callChatCompletion, getAiConfig } from "@/lib/ai-client";
import { buildBatchUserPrompt, EXAM_SYSTEM_PROMPT } from "@/lib/exam-syllabus";
import { guardAiEndpoint } from "@/lib/ip-guard";
import { resolveArchaeologyImage } from "@/lib/museum-images";
import { getSharedCards, saveSharedCards } from "@/lib/shared-cards";
import { CardType, StudyCard, TopicId } from "@/types/card";

export const maxDuration = 60;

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
  const access = await guardAiEndpoint(req);
  if (!access.allowed) {
    return NextResponse.json(
      { error: access.errorCode, message: access.message },
      { status: access.status }
    );
  }

  const { isConfigured } = getAiConfig();
  if (!isConfigured) {
    access.release();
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

  const sharedExisting = await getSharedCards();
  const mergedSeen = Array.from(
    new Set([
      ...seenTitles,
      ...sharedExisting.cards.map((c) => c.title).slice(0, 50),
    ])
  ).slice(-60);

  const userPrompt = buildBatchUserPrompt({
    count,
    topic,
    mode,
    seenTitles: mergedSeen,
    customFocus,
  });

  try {
    const aiResult = await callChatCompletion({
      systemPrompt: EXAM_SYSTEM_PROMPT,
      userPrompt,
      temperature: 0.85,
      timeoutMs: 32000,
    });

    if (!aiResult.ok || !aiResult.content) {
      return NextResponse.json(
        {
          error: "AI_UPSTREAM_ERROR",
          status: aiResult.status,
          message: `Yapay zekâ servisinden yanıt alınamadı (${aiResult.errorDetail || "bağlantı hatası"}).`,
        },
        { status: 502 }
      );
    }

    const content = aiResult.content;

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

    // Resolve images for the batch in parallel so every visitor sees complete cards
    await Promise.all(
      normalizedCards.map(async (c) => {
        if (c.imageQuery && c.image === undefined) {
          c.image = await resolveArchaeologyImage(c.imageQuery, c.imageSource);
        }
      })
    );

    // Save to shared pool so all visitors/devices immediately see these cards!
    await saveSharedCards(normalizedCards);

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
  } finally {
    access.release();
  }
}
