import { NextRequest, NextResponse } from "next/server";
import { callChatCompletion, getAiConfig } from "@/lib/ai-client";
import { buildCardUserPrompt, EXAM_SYSTEM_PROMPT } from "@/lib/exam-syllabus";
import { guardAiEndpoint } from "@/lib/ip-guard";
import { fetchMetArtifact, resolveArchaeologyImage } from "@/lib/museum-images";
import { saveSharedCards } from "@/lib/shared-cards";
import { CardType, StudyCard, TopicId } from "@/types/card";

export const maxDuration = 60;

interface GenerateRequest {
  topic?: TopicId;
  preferredType?: CardType;
  seenTitles?: string[];
  customFocus?: string;
}

function extractJsonObject(raw: string): Record<string, unknown> | null {
  const cleaned = raw
    .trim()
    .replace(/^```(?:json)?/i, "")
    .replace(/```$/i, "")
    .trim();

  try {
    return JSON.parse(cleaned) as Record<string, unknown>;
  } catch {
    const firstBrace = cleaned.indexOf("{");
    const lastBrace = cleaned.lastIndexOf("}");
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      try {
        return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1)) as Record<
          string,
          unknown
        >;
      } catch {
        return null;
      }
    }
    return null;
  }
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
        message:
          "Sunucu tarafında AI_API_KEY tanımlı değil. Hazır müfredat kartlarıyla devam edebilirsin.",
      },
      { status: 503 }
    );
  }

  let body: GenerateRequest = {};
  try {
    body = (await req.json()) as GenerateRequest;
  } catch {
    body = {};
  }

  const topic: TopicId = body.topic || "tumu";
  const seenTitles = Array.isArray(body.seenTitles) ? body.seenTitles.slice(-30) : [];
  const customFocus = typeof body.customFocus === "string" ? body.customFocus.slice(0, 200) : "";

  // Choose card type upfront so if it's eser_inceleme we can pre-fetch a REAL museum artifact!
  const chosenType: CardType =
    body.preferredType ||
    (topic === "eser_inceleme"
      ? "eser_inceleme"
      : (["hap_bilgi", "soru", "hap_bilgi", "mulakat", "eser_inceleme"] as CardType[])[
          Math.floor(Math.random() * 5)
        ]);

  let preFetchedArtifact = null;
  if (chosenType === "eser_inceleme") {
    preFetchedArtifact = await fetchMetArtifact(customFocus || undefined);
  }

  const userPrompt = buildCardUserPrompt({
    topic,
    preferredType: chosenType,
    seenTitles,
    customFocus,
    artifactContext: preFetchedArtifact?.artifactMeta?.title
      ? {
          title: preFetchedArtifact.artifactMeta.title,
          culture: preFetchedArtifact.artifactMeta.culture,
          period: preFetchedArtifact.artifactMeta.period,
          medium: preFetchedArtifact.artifactMeta.medium,
          dimensions: preFetchedArtifact.artifactMeta.dimensions,
        }
      : undefined,
  });

  try {
    const aiResult = await callChatCompletion({
      systemPrompt: EXAM_SYSTEM_PROMPT,
      userPrompt,
      temperature: 0.75,
      timeoutMs: 25000,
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

    const parsed = extractJsonObject(content);
    if (!parsed || typeof parsed.title !== "string") {
      return NextResponse.json(
        { error: "AI_PARSE_ERROR", message: "Kart formatı okunamadı." },
        { status: 502 }
      );
    }

    // Resolve authentic archaeological / museum image server-side
    const imageQuery =
      typeof parsed.imageQuery === "string" ? parsed.imageQuery : undefined;
    const imageSource =
      parsed.imageSource === "met" ||
      parsed.imageSource === "wikimedia" ||
      parsed.imageSource === "wikipedia"
        ? parsed.imageSource
        : chosenType === "eser_inceleme"
        ? "met"
        : "wikimedia";

    const resolvedImage =
      preFetchedArtifact || (await resolveArchaeologyImage(imageQuery, imageSource));

    const validTopics: Exclude<TopicId, "tumu">[] = [
      "kazi_teknikleri",
      "arac_kayit",
      "eser_inceleme",
      "isg_mevzuat",
      "edirne_saraylar",
      "sozlu_kultur",
    ];
    const resolvedTopic = validTopics.includes(parsed.topic as Exclude<TopicId, "tumu">)
      ? (parsed.topic as Exclude<TopicId, "tumu">)
      : topic === "tumu"
      ? "kazi_teknikleri"
      : topic;

    const card: StudyCard = {
      id: `ai-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      type:
        parsed.type === "hap_bilgi" ||
        parsed.type === "soru" ||
        parsed.type === "eser_inceleme" ||
        parsed.type === "mulakat"
          ? parsed.type
          : chosenType,
      topic: resolvedTopic,
      topicLabel:
        typeof parsed.topicLabel === "string" ? parsed.topicLabel : "Arkeoloji Sınav",
      title: parsed.title,
      subtitle: typeof parsed.subtitle === "string" ? parsed.subtitle : undefined,
      summary: typeof parsed.summary === "string" ? parsed.summary : undefined,
      keyPoints: Array.isArray(parsed.keyPoints)
        ? parsed.keyPoints.filter((x): x is string => typeof x === "string").slice(0, 6)
        : undefined,
      examTip: typeof parsed.examTip === "string" ? parsed.examTip : undefined,
      question: typeof parsed.question === "string" ? parsed.question : undefined,
      options: Array.isArray(parsed.options)
        ? parsed.options.filter((x): x is string => typeof x === "string").slice(0, 4)
        : undefined,
      correctIndex:
        typeof parsed.correctIndex === "number"
          ? Math.max(0, Math.min(3, parsed.correctIndex))
          : 0,
      explanation:
        typeof parsed.explanation === "string" ? parsed.explanation : undefined,
      artifactPrompt:
        typeof parsed.artifactPrompt === "string" ? parsed.artifactPrompt : undefined,
      evaluationCriteria: Array.isArray(parsed.evaluationCriteria)
        ? (parsed.evaluationCriteria as { label: string; detail: string }[]).filter(
            (c) => c && typeof c.label === "string" && typeof c.detail === "string"
          )
        : undefined,
      sampleWriteup:
        typeof parsed.sampleWriteup === "string" ? parsed.sampleWriteup : undefined,
      keywords: Array.isArray(parsed.keywords)
        ? parsed.keywords.filter((x): x is string => typeof x === "string").slice(0, 6)
        : undefined,
      interviewQuestion:
        typeof parsed.interviewQuestion === "string"
          ? parsed.interviewQuestion
          : undefined,
      commissionExpects:
        typeof parsed.commissionExpects === "string"
          ? parsed.commissionExpects
          : undefined,
      modelAnswer:
        typeof parsed.modelAnswer === "string" ? parsed.modelAnswer : undefined,
      imageQuery,
      imageSource,
      image: resolvedImage,
      generatedBy: "ai",
      createdAt: Date.now(),
    };

    await saveSharedCards([card]);

    return NextResponse.json({ card });
  } catch (err) {
    console.error("Generate card error:", err);
    return NextResponse.json(
      {
        error: "AI_REQUEST_FAILED",
        message: "Kart üretilirken bağlantı zaman aşımına uğradı.",
      },
      { status: 504 }
    );
  } finally {
    access.release();
  }
}
