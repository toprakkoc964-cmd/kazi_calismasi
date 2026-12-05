"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  X,
  Bookmark,
  CheckCircle2,
  XCircle,
  Trash2,
  ClipboardList,
  ChevronDown,
  ChevronUp,
  History,
  RotateCcw,
} from "lucide-react";
import {
  CARD_TYPE_META,
  CardInteraction,
  StudyCard,
  TOPICS,
} from "@/types/card";

export type HistoryFilter = "tumu" | "dogru" | "yanlis" | "favori" | "eser";

interface HistoryDrawerProps {
  open: boolean;
  initialFilter?: HistoryFilter;
  onClose: () => void;
  cards: StudyCard[];
  interactions: Record<string, CardInteraction>;
  activeCardId?: string;
  onJumpToCard: (cardId: string) => void;
  onRetryCard: (cardId: string) => void;
  onResetProgress: () => void;
}

export default function HistoryDrawer({
  open,
  initialFilter = "tumu",
  onClose,
  cards,
  interactions,
  activeCardId,
  onJumpToCard,
  onRetryCard,
  onResetProgress,
}: HistoryDrawerProps) {
  const [filter, setFilter] = useState<HistoryFilter>(initialFilter);
  const [showRubric, setShowRubric] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (open) {
      setFilter(initialFilter);
    }
  }, [open, initialFilter]);

  const stats = useMemo(() => {
    const viewedCards = cards.filter((c) => interactions[c.id]?.viewedAt);
    const quizCards = cards.filter(
      (c) => c.type === "soru" && typeof interactions[c.id]?.selectedOption === "number"
    );
    const correctCards = quizCards.filter((c) => interactions[c.id]?.isCorrect);
    const wrongCards = quizCards.filter((c) => !interactions[c.id]?.isCorrect);
    const bookmarkedCards = cards.filter((c) => interactions[c.id]?.bookmarked);
    const artifactCards = viewedCards.filter((c) => c.type === "eser_inceleme");

    const byTopic = TOPICS.filter((t) => t.id !== "tumu").map((t) => {
      const count = viewedCards.filter((c) => c.topic === t.id).length;
      return { id: t.id, label: t.shortLabel, count };
    });

    return {
      viewedCount: viewedCards.length,
      quizTotal: quizCards.length,
      correctCount: correctCards.length,
      wrongCount: wrongCards.length,
      accuracy:
        quizCards.length > 0
          ? Math.round((correctCards.length / quizCards.length) * 100)
          : null,
      bookmarkedCount: bookmarkedCards.length,
      artifactCount: artifactCards.length,
      byTopic,
    };
  }, [cards, interactions]);

  const filteredList = useMemo(() => {
    const viewed = cards
      .filter((c) => interactions[c.id]?.viewedAt)
      .sort(
        (a, b) =>
          (interactions[b.id]?.viewedAt || 0) - (interactions[a.id]?.viewedAt || 0)
      );

    if (filter === "dogru") {
      return viewed.filter(
        (c) =>
          c.type === "soru" &&
          typeof interactions[c.id]?.selectedOption === "number" &&
          Boolean(interactions[c.id]?.isCorrect)
      );
    }
    if (filter === "yanlis") {
      return viewed.filter(
        (c) =>
          c.type === "soru" &&
          typeof interactions[c.id]?.selectedOption === "number" &&
          !interactions[c.id]?.isCorrect
      );
    }
    if (filter === "favori") {
      return viewed.filter((c) => interactions[c.id]?.bookmarked);
    }
    if (filter === "eser") {
      return viewed.filter((c) => c.type === "eser_inceleme");
    }
    return viewed;
  }, [cards, interactions, filter]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-ink/45 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <aside
        className="flex h-dvh w-full max-w-md flex-col bg-[#FAF6EE] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-ink/10 px-5 py-4">
          <div className="flex items-center gap-2">
            <History className="h-5 w-5 text-clay" />
            <div>
              <h2 className="font-serif text-lg font-semibold text-ink">
                Test & Çalışma Geçmişi
              </h2>
              <p className="text-[11px] text-ink/55">
                Doğru ve yanlışlarını incele, yanlışlarını tek tıkla tekrar çöz
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-ink/10 bg-white text-ink/70 hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
          {/* 4-Card KPI Grid */}
          <div className="grid grid-cols-4 gap-2">
            <button
              type="button"
              onClick={() => setFilter("dogru")}
              className={`rounded-2xl border p-2.5 text-center transition ${
                filter === "dogru"
                  ? "border-olive bg-olive/10"
                  : "border-ink/8 bg-white hover:border-olive/40"
              }`}
            >
              <div className="font-serif text-xl font-bold text-olive">
                {stats.correctCount}
              </div>
              <div className="text-[10px] font-semibold text-olive">Doğru</div>
            </button>

            <button
              type="button"
              onClick={() => setFilter("yanlis")}
              className={`rounded-2xl border p-2.5 text-center transition ${
                filter === "yanlis"
                  ? "border-red-500 bg-red-50"
                  : "border-ink/8 bg-white hover:border-red-300"
              }`}
            >
              <div className="font-serif text-xl font-bold text-red-600">
                {stats.wrongCount}
              </div>
              <div className="text-[10px] font-semibold text-red-600">Yanlış</div>
            </button>

            <button
              type="button"
              onClick={() => setFilter("favori")}
              className={`rounded-2xl border p-2.5 text-center transition ${
                filter === "favori"
                  ? "border-clay bg-clay/10"
                  : "border-ink/8 bg-white hover:border-clay/40"
              }`}
            >
              <div className="font-serif text-xl font-bold text-clay">
                {stats.bookmarkedCount}
              </div>
              <div className="text-[10px] font-semibold text-clay">Kayıtlı</div>
            </button>

            <button
              type="button"
              onClick={() => setFilter("tumu")}
              className={`rounded-2xl border p-2.5 text-center transition ${
                filter === "tumu"
                  ? "border-ink bg-ink/[0.06]"
                  : "border-ink/8 bg-white hover:border-ink/30"
              }`}
            >
              <div className="font-serif text-xl font-bold text-ink">
                {stats.accuracy !== null ? `%${stats.accuracy}` : stats.viewedCount}
              </div>
              <div className="text-[10px] font-semibold text-ink/60">
                {stats.accuracy !== null ? "Başarı" : "Kart"}
              </div>
            </button>
          </div>

          {/* Filter Tabs with Exact Counts */}
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: "tumu", label: `Tümü (${stats.viewedCount})` },
                { id: "dogru", label: `Doğrularım (${stats.correctCount})` },
                { id: "yanlis", label: `Yanlışlarım (${stats.wrongCount})` },
                { id: "favori", label: `Favoriler (${stats.bookmarkedCount})` },
                { id: "eser", label: `Eser (${stats.artifactCount})` },
              ] as { id: HistoryFilter; label: string }[]
            ).map((tab) => {
              const active = filter === tab.id;
              const activeClass =
                tab.id === "dogru"
                  ? "bg-olive text-white"
                  : tab.id === "yanlis"
                  ? "bg-red-600 text-white"
                  : tab.id === "favori"
                  ? "bg-clay text-white"
                  : "bg-ink text-parchment";

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                    active
                      ? activeClass
                      : "border border-ink/10 bg-white text-ink/70 hover:text-ink"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* History List */}
          <div className="space-y-2.5">
            {filteredList.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-ink/15 bg-white/60 px-4 py-8 text-center text-xs leading-relaxed text-ink/55">
                {filter === "dogru" && "Henüz doğru çözülmüş test sorusu yok. Test moduna geçip çözmeye başla!"}
                {filter === "yanlis" && "Harika! Şu an yanlış cevaplanmış bir soru bulunmuyor."}
                {filter === "favori" && "Kaydettiğin bir kart yok. Kartların sağ üstündeki bayrak ikonuyla kaydedebilirsin."}
                {filter === "eser" && "Henüz eser inceleme kartı açılmadı."}
                {filter === "tumu" && "Sola kaydırarak kartları incelemeye başla!"}
              </div>
            ) : (
              filteredList.map((card) => {
                const inter = interactions[card.id];
                const isCurrent = card.id === activeCardId;
                const meta = CARD_TYPE_META[card.type];
                const isQuiz = card.type === "soru";
                const answeredQuiz =
                  isQuiz && typeof inter?.selectedOption === "number";
                const selectedText =
                  answeredQuiz && card.options
                    ? card.options[inter.selectedOption!]
                    : null;
                const correctText =
                  answeredQuiz && card.options && typeof card.correctIndex === "number"
                    ? card.options[card.correctIndex]
                    : null;

                return (
                  <div
                    key={card.id}
                    className={`rounded-2xl border p-3 transition ${
                      isCurrent
                        ? "border-clay bg-clay/[0.06]"
                        : "border-ink/8 bg-white hover:border-ink/20"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onJumpToCard(card.id);
                        onClose();
                      }}
                      className="flex w-full items-start justify-between gap-2 text-left"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${meta.badgeClass}`}
                          >
                            {meta.label}
                          </span>
                          <span className="truncate text-[10px] text-ink/50">
                            {card.topicLabel}
                          </span>
                        </div>
                        <div className="mt-1 text-[13px] font-semibold leading-snug text-ink">
                          {card.title}
                        </div>
                        {isQuiz && card.question && (
                          <p className="mt-1 line-clamp-2 text-[11.5px] leading-snug text-ink/65">
                            {card.question}
                          </p>
                        )}
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5 pt-0.5">
                        {inter?.bookmarked && (
                          <Bookmark className="h-3.5 w-3.5 fill-clay text-clay" />
                        )}
                        {answeredQuiz &&
                          (inter.isCorrect ? (
                            <CheckCircle2 className="h-4 w-4 text-olive" />
                          ) : (
                            <XCircle className="h-4 w-4 text-red-500" />
                          ))}
                      </div>
                    </button>

                    {/* Detailed Right / Wrong Answer Preview */}
                    {answeredQuiz && (
                      <div className="mt-2 space-y-1 border-t border-ink/[0.06] pt-2 text-[11.5px]">
                        {inter.isCorrect ? (
                          <div className="text-olive">
                            <strong>Doğru cevabın:</strong> {selectedText}
                          </div>
                        ) : (
                          <>
                            <div className="text-red-700">
                              <strong>Senin cevabın:</strong> {selectedText}
                            </div>
                            <div className="text-olive">
                              <strong>Doğrusu:</strong> {correctText}
                            </div>
                            <div className="pt-1">
                              <button
                                type="button"
                                onClick={() => {
                                  onRetryCard(card.id);
                                  onClose();
                                }}
                                className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-red-700"
                              >
                                <RotateCcw className="h-3 w-3" />
                                Bu Soruyu Tekrar Çöz
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    )}

                    {inter?.aiFeedback && (
                      <div className="mt-1.5 text-[11px] font-medium text-olive">
                        Komisyon AI Puanı: {inter.aiFeedback.score}/100
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Topic Breakdown */}
          <div className="rounded-2xl border border-ink/8 bg-white p-3.5">
            <div className="mb-2.5 text-xs font-bold uppercase tracking-wider text-ink/55">
              Konu Bazlı Çalışma
            </div>
            <div className="space-y-2">
              {stats.byTopic.map((item) => {
                const max = Math.max(4, ...stats.byTopic.map((x) => x.count));
                const pct = Math.min(100, Math.round((item.count / max) * 100));
                return (
                  <div key={item.id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-ink/80">{item.label}</span>
                      <span className="font-semibold text-ink/60">{item.count} kart</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-limestone">
                      <div
                        className="h-full rounded-full bg-clay/80 transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Official Exam Scoring Rubric Accordion */}
          <div className="overflow-hidden rounded-2xl border border-bronze/25 bg-bronze/[0.06]">
            <button
              type="button"
              onClick={() => setShowRubric((v) => !v)}
              className="flex w-full items-center justify-between px-3.5 py-3 text-left text-xs font-bold text-[#75561E]"
            >
              <span className="inline-flex items-center gap-1.5">
                <ClipboardList className="h-4 w-4" />
                Milli Saraylar Edirne Sınav Puanlama Tablosu
              </span>
              {showRubric ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </button>
            {showRubric && (
              <div className="space-y-2.5 border-t border-bronze/15 px-3.5 pb-3.5 pt-2.5 text-xs text-ink/80">
                <div>
                  <div className="font-bold text-ink">
                    1. Uygulamalı Sınav (Baraj 60 · 5 × 20 Puan)
                  </div>
                  <p className="mt-0.5 leading-relaxed">
                    İşi kavrama (20) · Araç-gereç bilgisi (20) · İş sağlığı ve güvenliği
                    (20) · Zamanı kullanma (20) · İşin niteliğine uygun yapma (20).
                  </p>
                </div>
                <div>
                  <div className="font-bold text-ink">
                    2. Sözlü Sınav (Baraj 60 · 50 + 5 × 10 Puan)
                  </div>
                  <p className="mt-0.5 leading-relaxed">
                    Alan bilgi düzeyi (50) · Özetleme/muhakeme (10) · Liyakat/temsil (10) ·
                    Özgüven/ikna (10) · Genel yetenek & genel kültür (10) · Bilimsel ve
                    teknolojik gelişmelere açıklık (10).
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer Reset */}
        <div className="border-t border-ink/10 px-5 py-3">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-ink/50 hover:text-red-600"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Geçmişi ve ilerlemeyi sıfırla
            </button>
          ) : (
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-red-700">
                Tüm geçmiş silinsin mi?
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="rounded-lg border border-ink/15 bg-white px-2.5 py-1 text-xs font-semibold text-ink"
                >
                  Vazgeç
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onResetProgress();
                    setConfirmReset(false);
                  }}
                  className="rounded-lg bg-red-600 px-2.5 py-1 text-xs font-semibold text-white"
                >
                  Evet, Sıfırla
                </button>
              </div>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
