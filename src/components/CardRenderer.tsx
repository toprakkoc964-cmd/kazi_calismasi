"use client";

import React, { useState } from "react";
import {
  Bookmark,
  CheckCircle2,
  XCircle,
  Sparkles,
  Eye,
  Lightbulb,
  Maximize2,
  X,
  Send,
  Loader2,
  BookOpen,
  Award,
  MessageSquare,
  RotateCcw,
} from "lucide-react";
import { CARD_TYPE_META, CardInteraction, StudyCard } from "@/types/card";

interface CardRendererProps {
  card: StudyCard;
  interaction?: CardInteraction;
  imageLoading?: boolean;
  aiConfigured: boolean;
  onToggleBookmark: (cardId: string) => void;
  onSelectOption: (cardId: string, optionIndex: number, isCorrect: boolean) => void;
  onRetryQuestion: (cardId: string) => void;
  onReveal: (cardId: string) => void;
  onSaveWriteup: (
    cardId: string,
    text: string,
    feedback?: CardInteraction["aiFeedback"]
  ) => void;
}

export default function CardRenderer({
  card,
  interaction,
  imageLoading,
  aiConfigured,
  onToggleBookmark,
  onSelectOption,
  onRetryQuestion,
  onReveal,
  onSaveWriteup,
}: CardRendererProps) {
  const [draft, setDraft] = useState(interaction?.userWriteup || "");
  const [evaluating, setEvaluating] = useState(false);
  const [evalError, setEvalError] = useState<string | null>(null);
  const [zoomed, setZoomed] = useState(false);
  const [imgBroken, setImgBroken] = useState(false);

  // Sync draft & reset image error state when card changes
  React.useEffect(() => {
    setDraft(interaction?.userWriteup || "");
    setEvalError(null);
    setImgBroken(false);
  }, [card.id, card.image?.url, interaction?.userWriteup]);

  const meta = CARD_TYPE_META[card.type];
  const isBookmarked = Boolean(interaction?.bookmarked);
  const answered = typeof interaction?.selectedOption === "number";
  const revealed = Boolean(interaction?.revealed);

  const handleEvaluate = async () => {
    if (!draft.trim()) {
      setEvalError("Önce birkaç cümleyle değerlendirmeni yaz.");
      return;
    }
    setEvalError(null);

    if (!aiConfigured) {
      onSaveWriteup(card.id, draft.trim());
      onReveal(card.id);
      return;
    }

    setEvaluating(true);
    try {
      const referenceAnswer =
        card.type === "eser_inceleme"
          ? [
              card.sampleWriteup,
              ...(card.evaluationCriteria || []).map((c) => `${c.label}: ${c.detail}`),
            ]
              .filter(Boolean)
              .join("\n")
          : [card.modelAnswer, ...(card.keyPoints || [])].filter(Boolean).join("\n");

      const res = await fetch("/api/evaluate-answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cardTitle: card.title,
          cardType: card.type === "eser_inceleme" ? "eser_inceleme" : "mulakat",
          promptText: card.artifactPrompt || card.interviewQuestion || card.title,
          referenceAnswer,
          userAnswer: draft.trim(),
        }),
      });

      if (!res.ok) {
        onSaveWriteup(card.id, draft.trim());
        onReveal(card.id);
        setEvalError("AI değerlendirmesi şu an yanıt vermedi; uzman rehberi açıldı.");
        return;
      }

      const data = (await res.json()) as {
        feedback?: CardInteraction["aiFeedback"];
      };
      onSaveWriteup(card.id, draft.trim(), data.feedback);
      onReveal(card.id);
    } catch {
      onSaveWriteup(card.id, draft.trim());
      onReveal(card.id);
      setEvalError("Bağlantı hatası; uzman rehberi açıldı.");
    } finally {
      setEvaluating(false);
    }
  };

  return (
    <>
      <article className="relative flex flex-col overflow-hidden rounded-[26px] border border-ink/10 bg-[#FFFDF9] shadow-card">
        {/* Top Metadata Bar */}
        <div className="flex items-center justify-between gap-2 border-b border-ink/[0.06] px-5 pb-3 pt-4">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ${meta.badgeClass}`}
            >
              {card.type === "hap_bilgi" && <BookOpen className="h-3 w-3" />}
              {card.type === "soru" && <Award className="h-3 w-3" />}
              {card.type === "eser_inceleme" && <Eye className="h-3 w-3" />}
              {card.type === "mulakat" && <MessageSquare className="h-3 w-3" />}
              {meta.label}
            </span>
            {card.topicLabel.toLowerCase() !== meta.label.toLowerCase() &&
              card.type !== "eser_inceleme" && (
                <span className="rounded-full bg-limestone px-2.5 py-0.5 text-[11px] font-medium text-ink/70">
                  {card.topicLabel}
                </span>
              )}
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleBookmark(card.id);
            }}
            aria-label={isBookmarked ? "Kayıttan çıkar" : "Kartı kaydet"}
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition ${
              isBookmarked
                ? "border-clay/30 bg-clay/10 text-clay"
                : "border-ink/10 bg-parchment/70 text-ink/50 hover:text-ink"
            }`}
          >
            <Bookmark className={`h-4 w-4 ${isBookmarked ? "fill-current" : ""}`} />
          </button>
        </div>

        {/* Authentic Archaeological / Museum Photograph — ALWAYS uncropped (object-contain) */}
        {((card.image?.url && !imgBroken) || imageLoading) && (
          <div className="relative mx-4 mt-3.5 overflow-hidden rounded-2xl border border-ink/10 bg-[#F2ECE0]">
            {card.image?.url && !imgBroken ? (
              <div className="group relative">
                <div className="flex min-h-[200px] w-full items-center justify-center bg-[#F2ECE0] p-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    key={card.image.url}
                    src={card.image.url}
                    alt={card.image.caption || card.title}
                    referrerPolicy="no-referrer"
                    onError={() => setImgBroken(true)}
                    className="max-h-[300px] w-auto max-w-full rounded-lg object-contain sm:max-h-[340px]"
                    loading="eager"
                  />
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setZoomed(true);
                  }}
                  aria-label="Görseli büyüt"
                  className="absolute right-2.5 top-2.5 flex items-center gap-1 rounded-full bg-ink/75 px-2.5 py-1 text-[11px] font-medium text-parchment backdrop-blur-sm transition hover:bg-ink"
                >
                  <Maximize2 className="h-3 w-3" />
                  Büyüt
                </button>
                {card.image.caption && (
                  <div className="border-t border-ink/[0.06] bg-white/80 px-3 py-1.5 text-[11px] text-ink/70">
                    <span className="block truncate font-medium">{card.image.caption}</span>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex h-48 animate-pulse flex-col items-center justify-center gap-2 text-xs text-ink/45">
                <Sparkles className="h-5 w-5 text-bronze/60" />
                <span>Müze / Wikimedia görseli getiriliyor...</span>
              </div>
            )}
          </div>
        )}

        {/* Main Card Body */}
        <div className="flex flex-col gap-4 px-5 py-4">
          {/* Heading */}
          <div>
            <h2 className="font-serif text-[21px] font-semibold leading-snug tracking-tight text-ink sm:text-[23px]">
              {card.title}
            </h2>
            {card.subtitle && (
              <p className="mt-1 text-xs font-medium text-ink/60">{card.subtitle}</p>
            )}
          </div>

          {/* === TYPE 1: HAP BİLGİ === */}
          {card.type === "hap_bilgi" && (
            <div className="flex flex-col gap-3.5">
              {card.summary && (
                <p className="text-[14.5px] leading-relaxed text-ink/85">{card.summary}</p>
              )}
              {card.keyPoints && card.keyPoints.length > 0 && (
                <ul className="space-y-2 rounded-2xl border border-ink/[0.07] bg-parchment/75 p-3.5">
                  {card.keyPoints.map((pt, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-[13.5px] leading-snug text-ink/85"
                    >
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-clay" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* === TYPE 2: SORU (TEST) === */}
          {card.type === "soru" && (
            <div className="flex flex-col gap-3">
              {card.question && (
                <p className="rounded-2xl border border-ink/[0.08] bg-parchment/60 p-3.5 text-[14.5px] font-medium leading-relaxed text-ink">
                  {card.question}
                </p>
              )}

              {card.options && (
                <div className="flex flex-col gap-2">
                  {card.options.map((opt, idx) => {
                    const isSelected = interaction?.selectedOption === idx;
                    const isCorrectOpt = card.correctIndex === idx;
                    const letter = String.fromCharCode(65 + idx);

                    let btnStyle =
                      "border-ink/12 bg-white hover:border-clay/50 hover:bg-parchment/60 text-ink/90";
                    if (answered) {
                      if (isCorrectOpt) {
                        btnStyle =
                          "border-olive bg-olive/12 text-olive font-medium";
                      } else if (isSelected && !isCorrectOpt) {
                        btnStyle =
                          "border-red-500/60 bg-red-50 text-red-800";
                      } else {
                        btnStyle = "border-ink/8 bg-white/60 text-ink/45";
                      }
                    }

                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={answered}
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectOption(card.id, idx, idx === card.correctIndex);
                        }}
                        className={`flex w-full items-start gap-3 rounded-xl border px-3.5 py-2.5 text-left text-[13.5px] leading-snug transition ${btnStyle}`}
                      >
                        <span
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                            answered && isCorrectOpt
                              ? "bg-olive text-white"
                              : answered && isSelected && !isCorrectOpt
                              ? "bg-red-600 text-white"
                              : "bg-limestone text-ink/70"
                          }`}
                        >
                          {letter}
                        </span>
                        <span className="flex-1">{opt}</span>
                        {answered && isCorrectOpt && (
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-olive" />
                        )}
                        {answered && isSelected && !isCorrectOpt && (
                          <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              {answered && card.explanation && (
                <div
                  className={`rounded-2xl border p-3.5 text-[13.5px] leading-relaxed text-ink/90 ${
                    interaction?.isCorrect
                      ? "border-olive/25 bg-olive/[0.07]"
                      : "border-red-300/60 bg-red-50/70"
                  }`}
                >
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <span
                      className={`text-xs font-bold uppercase tracking-wider ${
                        interaction?.isCorrect ? "text-olive" : "text-red-700"
                      }`}
                    >
                      {interaction?.isCorrect ? "Doğru Bildin!" : "Yanlış Cevap — Açıklama"}
                    </span>
                    {!interaction?.isCorrect && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onRetryQuestion(card.id);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-red-300 bg-white px-2 py-0.5 text-[11px] font-semibold text-red-700 transition hover:bg-red-50"
                      >
                        <RotateCcw className="h-3 w-3" />
                        Tekrar Çöz
                      </button>
                    )}
                  </div>
                  {card.explanation}
                </div>
              )}
            </div>
          )}

          {/* === TYPE 3: ESER İNCELEME (UYGULAMALI SINAV) === */}
          {card.type === "eser_inceleme" && (
            <div className="flex flex-col gap-3.5">
              {card.artifactPrompt && (
                <div className="rounded-2xl border border-bronze/25 bg-bronze/[0.08] p-3.5 text-[13.5px] leading-relaxed text-ink/90">
                  <span className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#75561E]">
                    Uygulamalı Sınav Görevi
                  </span>
                  {card.artifactPrompt}
                </div>
              )}

              {/* Quick practice note input */}
              <div
                className="flex flex-col gap-2"
                onPointerDown={(e) => e.stopPropagation()}
              >
                <textarea
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  rows={3}
                  placeholder="İstersen sınav kâğıdına yazacağın kısa değerlendirmeyi buraya not al (dönem, malzeme, teknik, koruma)..."
                  className="w-full resize-none rounded-xl border border-ink/15 bg-parchment/50 p-3 text-[13px] leading-relaxed text-ink placeholder:text-ink/40 focus:border-clay focus:bg-white focus:outline-none"
                />
                {evalError && (
                  <p className="text-xs font-medium text-clay-dark">{evalError}</p>
                )}
                <div className="flex flex-wrap items-center gap-2">
                  {aiConfigured && (
                    <button
                      type="button"
                      disabled={evaluating}
                      onClick={handleEvaluate}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-clay px-3.5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-clay-dark disabled:opacity-60"
                    >
                      {evaluating ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Send className="h-3.5 w-3.5" />
                      )}
                      {evaluating ? "Değerlendiriliyor..." : "Komisyon Gibi Puanla (AI)"}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      if (draft.trim()) onSaveWriteup(card.id, draft.trim(), interaction?.aiFeedback);
                      onReveal(card.id);
                    }}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition ${
                      aiConfigured
                        ? "border-ink/15 bg-white text-ink hover:bg-parchment"
                        : "flex-1 border-clay/30 bg-clay text-white hover:bg-clay-dark"
                    }`}
                  >
                    <Eye className="h-3.5 w-3.5" />
                    {revealed ? "Uzman Rehberi Açık" : "Uzman Değerlendirmesini Gör"}
                  </button>
                </div>
              </div>

              {/* AI Commission Feedback */}
              {interaction?.aiFeedback && (
                <div className="rounded-2xl border border-olive/30 bg-olive/[0.08] p-3.5 text-[13px]">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-olive">Komisyon Geri Bildirimi</span>
                    <span className="rounded-full bg-olive px-2.5 py-0.5 text-xs font-bold text-white">
                      {interaction.aiFeedback.score} / 100
                    </span>
                  </div>
                  <p className="mt-1.5 leading-relaxed text-ink/85">
                    {interaction.aiFeedback.summary}
                  </p>
                  {interaction.aiFeedback.strengths.length > 0 && (
                    <div className="mt-2">
                      <span className="text-[11px] font-bold uppercase text-olive">
                        Güçlü Yönler:
                      </span>
                      <ul className="mt-0.5 space-y-0.5 text-ink/80">
                        {interaction.aiFeedback.strengths.map((s, i) => (
                          <li key={i}>• {s}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {interaction.aiFeedback.improvements.length > 0 && (
                    <div className="mt-2">
                      <span className="text-[11px] font-bold uppercase text-clay-dark">
                        Eklersen Tam Puan:
                      </span>
                      <ul className="mt-0.5 space-y-0.5 text-ink/80">
                        {interaction.aiFeedback.improvements.map((s, i) => (
                          <li key={i}>• {s}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {/* Expert Evaluation Reveal */}
              {revealed && (
                <div className="flex flex-col gap-3 rounded-2xl border border-ink/10 bg-parchment/80 p-3.5">
                  <div className="text-xs font-bold uppercase tracking-wider text-ink/60">
                    Uzman Değerlendirme & Envanter Rehberi
                  </div>
                  {card.evaluationCriteria && (
                    <div className="grid gap-2">
                      {card.evaluationCriteria.map((c, idx) => (
                        <div
                          key={idx}
                          className="rounded-xl border border-ink/[0.06] bg-white px-3 py-2"
                        >
                          <div className="text-[11px] font-bold uppercase tracking-wide text-clay">
                            {c.label}
                          </div>
                          <p className="mt-0.5 text-[13px] leading-snug text-ink/85">
                            {c.detail}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                  {card.sampleWriteup && (
                    <div className="rounded-xl border border-olive/20 bg-olive/[0.06] p-3 text-[13px] leading-relaxed text-ink/90">
                      <span className="mb-1 block text-[11px] font-bold uppercase tracking-wide text-olive">
                        Örnek Sınav Yazımı
                      </span>
                      “{card.sampleWriteup}”
                    </div>
                  )}
                  {card.keywords && card.keywords.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {card.keywords.map((kw, i) => (
                        <span
                          key={i}
                          className="rounded-full border border-bronze/30 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#75561E]"
                        >
                          #{kw}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* === TYPE 4: SÖZLÜ MÜLAKAT === */}
          {card.type === "mulakat" && (
            <div className="flex flex-col gap-3.5">
              {card.interviewQuestion && (
                <div className="rounded-2xl border border-ink/15 bg-ink/[0.04] p-3.5 text-[14.5px] font-medium leading-relaxed text-ink">
                  {card.interviewQuestion}
                </div>
              )}
              {card.commissionExpects && (
                <p className="text-xs text-ink/65">
                  <strong className="text-ink/85">Ölçülen Kriter:</strong>{" "}
                  {card.commissionExpects}
                </p>
              )}

              {!revealed ? (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onReveal(card.id);
                  }}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-ink px-4 py-2.5 text-xs font-semibold text-parchment transition hover:bg-ink/90"
                >
                  <Eye className="h-3.5 w-3.5" />
                  Örnek Komisyon Cevabını Göster
                </button>
              ) : (
                <div className="flex flex-col gap-3 rounded-2xl border border-olive/25 bg-olive/[0.06] p-3.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-olive">
                    30 Saniyelik Güçlü Cevap Çerçevesi
                  </div>
                  {card.modelAnswer && (
                    <p className="text-[13.5px] leading-relaxed text-ink/90">
                      “{card.modelAnswer}”
                    </p>
                  )}
                  {card.keyPoints && card.keyPoints.length > 0 && (
                    <ul className="space-y-1 border-t border-olive/15 pt-2.5 text-[12.5px] text-ink/80">
                      {card.keyPoints.map((pt, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-olive" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Exam Tip Box */}
          {card.examTip &&
            (card.type === "hap_bilgi" ||
              (card.type === "soru" && answered) ||
              ((card.type === "eser_inceleme" || card.type === "mulakat") &&
                revealed)) && (
              <div className="flex items-start gap-2.5 rounded-2xl border border-clay/20 bg-clay/[0.06] p-3.5 text-[13px] leading-snug text-ink/90">
                <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-clay" />
                <div>
                  <span className="font-bold text-clay-dark">Sınav İpucu: </span>
                  {card.examTip}
                </div>
              </div>
            )}
        </div>

        {/* Card Footer */}
        <div className="flex items-center justify-end border-t border-ink/[0.06] bg-parchment/50 px-5 py-2.5 text-[11px] text-ink/55">
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white px-2.5 py-0.5 font-medium text-ink/65">
            {card.generatedBy === "ai" ? (
              <>
                <Sparkles className="h-3 w-3 text-clay" /> AI Özel Üretim
              </>
            ) : (
              "Çalışma Kartı"
            )}
          </span>
        </div>
      </article>

      {/* Image Lightbox Modal */}
      {zoomed && card.image?.url && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/85 p-4 backdrop-blur-sm"
          onClick={() => setZoomed(false)}
        >
          <div
            className="relative max-h-[90dvh] max-w-2xl overflow-hidden rounded-2xl bg-ink shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setZoomed(false)}
              className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-ink/70 text-white hover:bg-ink"
              aria-label="Kapat"
            >
              <X className="h-5 w-5" />
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={card.image.url}
              alt={card.image.caption}
              className="max-h-[78dvh] w-full object-contain"
            />
            {card.image.caption && (
              <div className="bg-ink px-4 py-3 text-xs text-parchment/85">
                <span>{card.image.caption}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
