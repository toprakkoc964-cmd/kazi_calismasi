import { NextRequest, NextResponse } from "next/server";
import { callChatCompletion, getAiConfig } from "@/lib/ai-client";
import { EXAM_SYSTEM_PROMPT } from "@/lib/exam-syllabus";
import { guardAiEndpoint } from "@/lib/ip-guard";

export const maxDuration = 60;

interface EvaluateRequest {
  cardTitle: string;
  cardType: "eser_inceleme" | "mulakat";
  promptText: string;
  referenceAnswer: string;
  userAnswer: string;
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
    return NextResponse.json({ error: "AI_NOT_CONFIGURED" }, { status: 503 });
  }

  try {
    const body = (await req.json()) as EvaluateRequest;
    if (!body.userAnswer || body.userAnswer.trim().length < 5) {
      return NextResponse.json(
        { error: "EMPTY_ANSWER", message: "Lütfen en az birkaç kelimelik bir değerlendirme yaz." },
        { status: 400 }
      );
    }

    const prompt = `Bir arkeoloji adayı Milli Saraylar Edirne Müze/Kazı Görevlisi sınavına hazırlanıyor.
Kart: "${body.cardTitle}" (${body.cardType === "eser_inceleme" ? "Uygulamalı Sınav: Eser Değerlendirme" : "Sözlü Mülakat"})
Soru/Görev: ${body.promptText}
Referans Uzman Çerçevesi: ${body.referenceAnswer}

Adayın yazdığı cevap:
"""
${body.userAnswer.slice(0, 1500)}
"""

Bir Milli Saraylar sınav komisyonu üyesi gibi yapıcı, cesaretlendirici ama net bir değerlendirme yap. Sadece şu JSON formatında yanıt dön:
{
  "score": 78,
  "strengths": ["<doğru yakaladığı 1. nokta>", "<2. nokta>"],
  "improvements": ["<sınavda eklerse tam puan alacağı 1. eksiklik>", "<2. eksiklik>"],
  "summary": "<2 cümlelik genel komisyon geri bildirimi>"
}`;

    const aiResult = await callChatCompletion({
      systemPrompt: EXAM_SYSTEM_PROMPT,
      userPrompt: prompt,
      temperature: 0.4,
      timeoutMs: 25000,
    });

    if (!aiResult.ok || !aiResult.content) {
      return NextResponse.json({ error: "AI_UPSTREAM_ERROR" }, { status: 502 });
    }

    const raw = aiResult.content
      .trim()
      .replace(/^```(?:json)?/i, "")
      .replace(/```$/i, "")
      .trim();

    const parsed = JSON.parse(raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1)) as {
      score?: number;
      strengths?: string[];
      improvements?: string[];
      summary?: string;
    };

    return NextResponse.json({
      feedback: {
        score: typeof parsed.score === "number" ? Math.max(0, Math.min(100, Math.round(parsed.score))) : 75,
        strengths: Array.isArray(parsed.strengths) ? parsed.strengths.slice(0, 3) : [],
        improvements: Array.isArray(parsed.improvements) ? parsed.improvements.slice(0, 3) : [],
        summary: typeof parsed.summary === "string" ? parsed.summary : "Güzel bir başlangıç!",
      },
    });
  } catch {
    return NextResponse.json({ error: "EVAL_FAILED" }, { status: 500 });
  } finally {
    access.release();
  }
}
