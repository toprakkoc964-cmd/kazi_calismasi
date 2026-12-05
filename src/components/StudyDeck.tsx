"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  History,
  Sparkles,
  Compass,
  Loader2,
  SlidersHorizontal,
  X,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Bookmark,
  Award,
  BookOpen,
  Eye,
  MessageSquare,
  Layers,
} from "lucide-react";
import CardRenderer from "@/components/CardRenderer";
import HistoryDrawer, { HistoryFilter } from "@/components/HistoryDrawer";
import { SEED_CARDS } from "@/lib/seed-cards";
import {
  CardImage,
  CardInteraction,
  CardType,
  StudyCard,
  TOPICS,
  TopicId,
} from "@/types/card";

const STORAGE_CARDS_KEY = "kazi_calismasi_cards_v1";
const STORAGE_INTERACTIONS_KEY = "kazi_calismasi_interactions_v1";
const STORAGE_INDEX_KEY = "kazi_calismasi_index_v1";

type StudyMode = "karisik" | CardType;

const MODE_TABS: {
  id: StudyMode;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "karisik", label: "Karışık", icon: Layers },
  { id: "soru", label: "Test (Soru)", icon: Award },
  { id: "hap_bilgi", label: "Hap Bilgi", icon: BookOpen },
  { id: "eser_inceleme", label: "Eser İnceleme", icon: Eye },
  { id: "mulakat", label: "Mülakat", icon: MessageSquare },
];

export default function StudyDeck() {
  const [cards, setCards] = useState<StudyCard[]>(SEED_CARDS);
  const [interactions, setInteractions] = useState<Record<string, CardInteraction>>({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [studyMode, setStudyMode] = useState<StudyMode>("karisik");
  const [selectedTopic, setSelectedTopic] = useState<TopicId>("tumu");
  const [customFocus, setCustomFocus] = useState("");
  const [showFocusBar, setShowFocusBar] = useState(false);

  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyInitialFilter, setHistoryInitialFilter] =
    useState<HistoryFilter>("tumu");
  const [aiConfigured, setAiConfigured] = useState(false);
  const [apiLocked, setApiLocked] = useState(false);
  const [aiModelHint, setAiModelHint] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [prefetchingAi, setPrefetchingAi] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [loadingImages, setLoadingImages] = useState<Record<string, boolean>>({});
  const [hydrated, setHydrated] = useState(false);

  const prefetchingRef = useRef(false);
  const initialAiTriggeredRef = useRef(false);
  const imageFetchedRef = useRef<Set<string>>(new Set());

  // Swipe gesture state
  const dragStartRef = useRef<{ x: number; y: number; time: number } | null>(null);
  const isHorizontalDragRef = useRef<boolean | null>(null);
  const [dragX, setDragX] = useState(0);
  const [animatingOut, setAnimatingOut] = useState<"left" | "right" | null>(null);

  // 1. Hydrate from localStorage + check server AI status
  useEffect(() => {
    try {
      const savedCards = localStorage.getItem(STORAGE_CARDS_KEY);
      const savedInteractions = localStorage.getItem(STORAGE_INTERACTIONS_KEY);
      const savedIdx = localStorage.getItem(STORAGE_INDEX_KEY);

      if (savedCards) {
        const parsed = JSON.parse(savedCards) as StudyCard[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          // Refresh seed card queries & clear unproxied legacy images so fixed images load cleanly
          const seedMap = new Map(SEED_CARDS.map((s) => [s.id, s]));
          const upgraded = parsed.map((c) => {
            const freshSeed = seedMap.get(c.id);
            const hasLegacyUnproxiedImg =
              c.image?.url && !c.image.url.startsWith("/api/image-proxy");
            if (freshSeed) {
              return {
                ...freshSeed,
                image: hasLegacyUnproxiedImg ? undefined : c.image,
              };
            }
            return hasLegacyUnproxiedImg ? { ...c, image: undefined } : c;
          });
          setCards(upgraded);
        }
      }
      if (savedInteractions) {
        setInteractions(
          JSON.parse(savedInteractions) as Record<string, CardInteraction>
        );
      }
      if (savedIdx) {
        const idx = Number(savedIdx);
        if (!Number.isNaN(idx) && idx >= 0) {
          setCurrentIndex(idx);
        }
      }
    } catch {
      // Ignore storage parse errors
    } finally {
      setHydrated(true);
    }

    fetch("/api/status")
      .then((r) => r.json())
      .then((d: { aiConfigured?: boolean; apiLocked?: boolean; modelHint?: string | null }) => {
        setAiConfigured(Boolean(d.aiConfigured));
        setApiLocked(Boolean(d.apiLocked));
        setAiModelHint(d.modelHint || null);
      })
      .catch(() => {});
  }, []);

  // Filtered view of cards according to BOTH studyMode AND selectedTopic
  const visibleCards = useMemo(() => {
    return cards.filter((c) => {
      const modeOk = studyMode === "karisik" ? true : c.type === studyMode;
      const topicOk = selectedTopic === "tumu" ? true : c.topic === selectedTopic;
      return modeOk && topicOk;
    });
  }, [cards, studyMode, selectedTopic]);

  const safeIndex = Math.min(
    Math.max(0, currentIndex),
    Math.max(0, visibleCards.length - 1)
  );
  const activeCard = visibleCards[safeIndex];

  // Live score summary (Doğru, Yanlış, Kayıtlı, İncelenen, AI üretilen)
  const scoreSummary = useMemo(() => {
    let correct = 0;
    let wrong = 0;
    let bookmarked = 0;
    let viewed = 0;
    let aiCount = 0;

    for (const c of cards) {
      if (c.generatedBy === "ai") aiCount++;
      const inter = interactions[c.id];
      if (!inter) continue;
      if (inter.viewedAt) viewed++;
      if (inter.bookmarked) bookmarked++;
      if (c.type === "soru" && typeof inter.selectedOption === "number") {
        if (inter.isCorrect) correct++;
        else wrong++;
      }
    }
    return { correct, wrong, bookmarked, viewed, aiCount };
  }, [cards, interactions]);

  // Persist to localStorage
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_CARDS_KEY, JSON.stringify(cards.slice(-180)));
      localStorage.setItem(STORAGE_INTERACTIONS_KEY, JSON.stringify(interactions));
      localStorage.setItem(STORAGE_INDEX_KEY, String(safeIndex));
    } catch {
      // Ignore quota errors
    }
  }, [cards, interactions, safeIndex, hydrated]);

  // Mark active card as viewed
  useEffect(() => {
    if (!hydrated || !activeCard) return;
    setInteractions((prev) => {
      const existing = prev[activeCard.id];
      if (existing?.viewedAt) return prev;
      return {
        ...prev,
        [activeCard.id]: {
          ...existing,
          cardId: activeCard.id,
          viewedAt: Date.now(),
        },
      };
    });
  }, [activeCard, hydrated]);

  // Lazy-fetch real museum / Wikimedia image for active & next card
  useEffect(() => {
    const targets = [visibleCards[safeIndex], visibleCards[safeIndex + 1]].filter(
      (c): c is StudyCard => Boolean(c)
    );

    targets.forEach((card) => {
      if (card.image !== undefined || !card.imageQuery) return;
      if (imageFetchedRef.current.has(card.id)) return;
      imageFetchedRef.current.add(card.id);

      setLoadingImages((prev) => ({ ...prev, [card.id]: true }));
      const params = new URLSearchParams({
        q: card.imageQuery,
        ...(card.imageSource ? { source: card.imageSource } : {}),
      });

      fetch(`/api/image?${params.toString()}`)
        .then((r) => r.json())
        .then((data: { image?: CardImage | null }) => {
          setCards((prev) =>
            prev.map((c) =>
              c.id === card.id ? { ...c, image: data.image ?? null } : c
            )
          );
        })
        .catch(() => {
          setCards((prev) =>
            prev.map((c) => (c.id === card.id ? { ...c, image: null } : c))
          );
        })
        .finally(() => {
          setLoadingImages((prev) => ({ ...prev, [card.id]: false }));
        });
    });
  }, [visibleCards, safeIndex]);

  // Fetch a BATCH of 4 brand-new UNIQUE AI cards from our server route
  const requestUniqueBatch = useCallback(
    async (opts?: {
      count?: number;
      topic?: TopicId;
      mode?: StudyMode;
      focus?: string;
    }) => {
      const topicToUse = opts?.topic || selectedTopic;
      const modeToUse = opts?.mode || studyMode;
      const focusToUse = opts?.focus ?? customFocus;

      // Send both titles and questions so the AI NEVER repeats a question!
      const seenFingerprints = cards
        .flatMap((c) => [c.title, c.question ? `Soru: ${c.question.slice(0, 90)}` : ""])
        .filter(Boolean)
        .slice(-60);

      const res = await fetch("/api/generate-batch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          count: opts?.count || 4,
          topic: topicToUse,
          mode: modeToUse,
          seenTitles: seenFingerprints,
          customFocus: focusToUse,
        }),
      });

      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as {
          error?: string;
          message?: string;
        };
        if (err.error === "API_LOCKED") {
          setApiLocked(true);
          setAiConfigured(false);
        }
        throw new Error(err.message || "Benzersiz AI kart paketi üretilemedi.");
      }

      const data = (await res.json()) as { cards?: StudyCard[] };
      if (!Array.isArray(data.cards) || data.cards.length === 0) {
        throw new Error("Geçerli kart paketi dönmedi.");
      }
      return data.cards;
    },
    [selectedTopic, studyMode, customFocus, cards]
  );

  // When AI_API_KEY is active, generate a fresh unique batch RIGHT AWAY on startup
  // (putting fresh unique AI questions right into the active stream!)
  useEffect(() => {
    if (!aiConfigured || !hydrated || initialAiTriggeredRef.current) return;
    const hasAiCardsAlready = cards.some((c) => c.generatedBy === "ai");
    if (hasAiCardsAlready) {
      initialAiTriggeredRef.current = true;
      return;
    }

    initialAiTriggeredRef.current = true;
    prefetchingRef.current = true;
    setPrefetchingAi(true);
    requestUniqueBatch({ count: 4, mode: studyMode, topic: selectedTopic })
      .then((newCards) => {
        // Insert freshly generated unique AI cards right after current card so next swipe is live AI!
        setCards((prev) => {
          const insertAt = Math.min(prev.length, 1);
          return [...prev.slice(0, insertAt), ...newCards, ...prev.slice(insertAt)];
        });
      })
      .catch(() => {})
      .finally(() => {
        prefetchingRef.current = false;
        setPrefetchingAi(false);
      });
  }, [aiConfigured, hydrated, cards, requestUniqueBatch, studyMode, selectedTopic]);

  // Continuously prefetch the next batch of 4 unique AI cards before reaching the end
  useEffect(() => {
    if (!aiConfigured || !hydrated || prefetchingRef.current) return;
    const remaining = visibleCards.length - 1 - safeIndex;
    if (remaining <= 2) {
      prefetchingRef.current = true;
      setPrefetchingAi(true);
      requestUniqueBatch({ count: 4, mode: studyMode, topic: selectedTopic })
        .then((newCards) => {
          setCards((prev) => [...prev, ...newCards]);
        })
        .catch(() => {})
        .finally(() => {
          prefetchingRef.current = false;
          setPrefetchingAi(false);
        });
    }
  }, [
    aiConfigured,
    hydrated,
    visibleCards.length,
    safeIndex,
    requestUniqueBatch,
    studyMode,
    selectedTopic,
  ]);

  // Explicit "4 Benzersiz Yeni Kart/Soru Üret" action (jumps immediately to first newly generated card!)
  const generateFreshBatchNow = useCallback(
    async (override?: { focus?: string; mode?: StudyMode; topic?: TopicId }) => {
      if (!aiConfigured) {
        setStatusMessage(
          apiLocked
            ? "Güvenlik limiti: 3 farklı IP tespit edildiği için AI API kapatıldı."
            : "Benzersiz sınırsız AI soru üretimi için `.env.local` (veya Vercel Environment Variables) içine AI_API_KEY eklemen yeterli. Şimdilik hazır müfredat test ve kartlarıyla çalışabilirsin."
        );
        return;
      }

      const modeToUse = override?.mode || studyMode;
      const topicToUse = override?.topic || selectedTopic;

      setGenerating(true);
      setStatusMessage(null);
      try {
        const newCards = await requestUniqueBatch({
          count: 4,
          mode: modeToUse,
          topic: topicToUse,
          focus: override?.focus !== undefined ? override.focus : customFocus,
        });

        setCards((prev) => {
          const updated = [...prev, ...newCards];
          const nextVisible = updated.filter((c) => {
            const mOk = modeToUse === "karisik" ? true : c.type === modeToUse;
            const tOk = topicToUse === "tumu" ? true : c.topic === topicToUse;
            return mOk && tOk;
          });
          const firstNewIdx = nextVisible.findIndex((c) => c.id === newCards[0].id);
          if (firstNewIdx !== -1) {
            setCurrentIndex(firstNewIdx);
          }
          return updated;
        });
      } catch (err) {
        setStatusMessage(
          err instanceof Error
            ? err.message
            : "Yeni benzersiz kartlar üretilirken bir sorun oluştu."
        );
      } finally {
        setGenerating(false);
      }
    },
    [aiConfigured, apiLocked, requestUniqueBatch, customFocus, studyMode, selectedTopic]
  );

  // Sola kaydır = Yeni Kart (Next)
  const goNext = useCallback(async () => {
    setStatusMessage(null);
    if (safeIndex < visibleCards.length - 1) {
      setCurrentIndex(safeIndex + 1);
      return;
    }

    if (aiConfigured) {
      await generateFreshBatchNow();
      return;
    }

    setStatusMessage(
      "Bu filtredeki tüm hazır kartları tamamladın! Başa dönebilir veya AI API anahtarını bağlayarak sınırsız benzersiz soru üretebilirsin."
    );
  }, [safeIndex, visibleCards.length, aiConfigured, generateFreshBatchNow]);

  // Sağa kaydır = Eski / Önceki Kart (Prev)
  const goPrev = useCallback(() => {
    setStatusMessage(null);
    if (safeIndex > 0) {
      setCurrentIndex(safeIndex - 1);
    } else {
      setStatusMessage("İlk karttasın — yeni kart için sola kaydır!");
    }
  }, [safeIndex]);

  // Smooth animated transition helper
  const triggerSwipe = useCallback(
    (direction: "left" | "right") => {
      if (generating) return;
      if (direction === "right" && safeIndex === 0) {
        setDragX(0);
        setStatusMessage("İlk karttasın — yeni kart için sola kaydır!");
        return;
      }
      setAnimatingOut(direction);
      setTimeout(() => {
        setAnimatingOut(null);
        setDragX(0);
        if (direction === "left") {
          void goNext();
        } else {
          goPrev();
        }
      }, 170);
    },
    [generating, safeIndex, goNext, goPrev]
  );

  // Desktop keyboard navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (historyOpen) return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        triggerSwipe("left");
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        triggerSwipe("right");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [triggerSwipe, historyOpen]);

  // Pointer / Touch swipe handlers on card wrapper
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest("button, a, textarea, input, select") || e.button > 0) {
      return;
    }
    dragStartRef.current = { x: e.clientX, y: e.clientY, time: Date.now() };
    isHorizontalDragRef.current = null;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;

    if (isHorizontalDragRef.current === null) {
      if (Math.abs(dx) > 14 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        isHorizontalDragRef.current = true;
      } else if (Math.abs(dy) > 14) {
        isHorizontalDragRef.current = false;
        dragStartRef.current = null;
        return;
      } else {
        return;
      }
    }

    if (isHorizontalDragRef.current) {
      const dampened = safeIndex === 0 && dx > 0 ? dx * 0.25 : dx;
      setDragX(dampened);
    }
  };

  const handlePointerUp = () => {
    if (!dragStartRef.current) return;
    const dx = dragX;
    dragStartRef.current = null;
    isHorizontalDragRef.current = null;

    if (dx < -65) {
      triggerSwipe("left"); // Sola kaydır -> Yeni Kart
    } else if (dx > 65) {
      triggerSwipe("right"); // Sağa kaydır -> Eski Kart
    } else {
      setDragX(0);
    }
  };

  // Card interaction callbacks
  const handleToggleBookmark = (cardId: string) => {
    setInteractions((prev) => ({
      ...prev,
      [cardId]: {
        ...prev[cardId],
        cardId,
        viewedAt: prev[cardId]?.viewedAt || Date.now(),
        bookmarked: !prev[cardId]?.bookmarked,
      },
    }));
  };

  const handleSelectOption = (
    cardId: string,
    optionIndex: number,
    isCorrect: boolean
  ) => {
    setInteractions((prev) => ({
      ...prev,
      [cardId]: {
        ...prev[cardId],
        cardId,
        viewedAt: prev[cardId]?.viewedAt || Date.now(),
        selectedOption: optionIndex,
        isCorrect,
      },
    }));
  };

  const handleRetryQuestion = (cardId: string) => {
    setInteractions((prev) => {
      const existing = prev[cardId];
      if (!existing) return prev;
      const updated: CardInteraction = {
        ...existing,
        selectedOption: undefined,
        isCorrect: undefined,
      };
      return { ...prev, [cardId]: updated };
    });
    handleJumpToCard(cardId);
  };

  const handleReveal = (cardId: string) => {
    setInteractions((prev) => ({
      ...prev,
      [cardId]: {
        ...prev[cardId],
        cardId,
        viewedAt: prev[cardId]?.viewedAt || Date.now(),
        revealed: true,
      },
    }));
  };

  const handleSaveWriteup = (
    cardId: string,
    text: string,
    feedback?: CardInteraction["aiFeedback"]
  ) => {
    setInteractions((prev) => ({
      ...prev,
      [cardId]: {
        ...prev[cardId],
        cardId,
        viewedAt: prev[cardId]?.viewedAt || Date.now(),
        userWriteup: text,
        aiFeedback: feedback ?? prev[cardId]?.aiFeedback,
      },
    }));
  };

  const handleJumpToCard = (cardId: string) => {
    const idxInVisible = visibleCards.findIndex((c) => c.id === cardId);
    if (idxInVisible !== -1) {
      setCurrentIndex(idxInVisible);
      return;
    }
    setStudyMode("karisik");
    setSelectedTopic("tumu");
    const idxAll = cards.findIndex((c) => c.id === cardId);
    if (idxAll !== -1) setCurrentIndex(idxAll);
  };

  const openHistoryWith = (tab: HistoryFilter) => {
    setHistoryInitialFilter(tab);
    setHistoryOpen(true);
  };

  const handleResetProgress = () => {
    setCards(SEED_CARDS);
    setInteractions({});
    setCurrentIndex(0);
    setStudyMode("karisik");
    setSelectedTopic("tumu");
    initialAiTriggeredRef.current = false;
    localStorage.removeItem(STORAGE_CARDS_KEY);
    localStorage.removeItem(STORAGE_INTERACTIONS_KEY);
    localStorage.removeItem(STORAGE_INDEX_KEY);
  };

  const transformStyle: React.CSSProperties = animatingOut
    ? {
        transform: `translateX(${animatingOut === "left" ? "-115%" : "115%"}) rotate(${
          animatingOut === "left" ? "-6deg" : "6deg"
        })`,
        opacity: 0,
        transition: "transform 170ms ease-out, opacity 170ms ease-out",
      }
    : {
        transform: `translateX(${dragX}px) rotate(${dragX * 0.025}deg)`,
        transition: dragX === 0 ? "transform 220ms cubic-bezier(.2,.8,.2,1)" : "none",
      };

  return (
    <div className="bg-archival flex min-h-dvh flex-col">
      {/* Compact Sticky Header */}
      <header className="sticky top-0 z-30 border-b border-ink/[0.07] bg-parchment/95 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-2xl items-center justify-between gap-2 px-4 pb-2 pt-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-clay text-parchment shadow-sm">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-serif text-[17px] font-bold leading-tight text-ink sm:text-lg">
                Arkeoloji & Kazı Rehberi
              </h1>
              <div className="flex items-center gap-1.5 text-[11px] text-ink/60">
                <span>Milli Saraylar · Edirne</span>
                <span className="text-ink/25">•</span>
                <span
                  className={`inline-flex items-center gap-1 font-semibold ${
                    apiLocked
                      ? "text-red-600"
                      : aiConfigured
                      ? "text-olive"
                      : "text-bronze"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      apiLocked
                        ? "bg-red-600"
                        : aiConfigured
                        ? "bg-olive"
                        : "bg-bronze"
                    }`}
                  />
                  {apiLocked
                    ? "API Kilitli"
                    : aiConfigured
                    ? prefetchingAi
                      ? "AI yeni sorular hazırlıyor..."
                      : `AI Canlı (${scoreSummary.aiCount} özel kart)`
                    : "Hazır Müfredat"}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowFocusBar((v) => !v)}
              aria-label="Özel konu odakla"
              className={`flex h-9 w-9 items-center justify-center rounded-xl border transition ${
                showFocusBar || customFocus
                  ? "border-clay/40 bg-clay/10 text-clay"
                  : "border-ink/10 bg-white text-ink/70 hover:text-ink"
              }`}
            >
              <SlidersHorizontal className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => openHistoryWith("tumu")}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-ink/12 bg-white px-3 text-xs font-semibold text-ink shadow-sm transition hover:border-clay/40"
            >
              <History className="h-4 w-4 text-clay" />
              <span className="hidden sm:inline">Geçmiş</span>
              <span className="rounded-full bg-limestone px-1.5 py-0.5 text-[10px] font-bold text-ink">
                {scoreSummary.viewed}
              </span>
            </button>
          </div>
        </div>

        {/* Always-Visible Mode Switcher (Karışık · Test · Hap Bilgi · Eser · Mülakat) */}
        <div className="no-scrollbar mx-auto flex w-full max-w-2xl gap-1.5 overflow-x-auto px-4 py-1.5">
          {MODE_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = studyMode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setStudyMode(tab.id);
                  setCurrentIndex(0);
                  setStatusMessage(null);
                }}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? tab.id === "soru"
                      ? "bg-clay text-white shadow-sm"
                      : "bg-ink text-parchment shadow-sm"
                    : "border border-ink/10 bg-white text-ink/75 hover:border-ink/25 hover:text-ink"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Live Clickable Doğru / Yanlış / Kayıtlı Bar + Quick Unique AI Batch Trigger */}
        <div className="mx-auto flex w-full max-w-2xl flex-wrap items-center justify-between gap-2 px-4 pb-2 pt-1">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => openHistoryWith("dogru")}
              className="inline-flex items-center gap-1 rounded-full border border-olive/25 bg-olive/10 px-2.5 py-1 text-[11px] font-bold text-olive transition hover:bg-olive/15"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Doğru: {scoreSummary.correct}
            </button>
            <button
              type="button"
              onClick={() => openHistoryWith("yanlis")}
              className="inline-flex items-center gap-1 rounded-full border border-red-300/70 bg-red-50 px-2.5 py-1 text-[11px] font-bold text-red-700 transition hover:bg-red-100/80"
            >
              <XCircle className="h-3.5 w-3.5" />
              Yanlış: {scoreSummary.wrong}
            </button>
            <button
              type="button"
              onClick={() => openHistoryWith("favori")}
              className="inline-flex items-center gap-1 rounded-full border border-clay/25 bg-clay/10 px-2.5 py-1 text-[11px] font-bold text-clay-dark transition hover:bg-clay/15"
            >
              <Bookmark className="h-3 w-3" />
              {scoreSummary.bookmarked}
            </button>
          </div>

          <button
            type="button"
            disabled={generating}
            onClick={() => void generateFreshBatchNow()}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold transition ${
              aiConfigured
                ? "bg-clay text-white shadow-sm hover:bg-clay-dark disabled:opacity-50"
                : "border border-bronze/30 bg-bronze/10 text-[#75561E] hover:bg-bronze/15"
            }`}
          >
            {generating ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <Sparkles className="h-3 w-3" />
            )}
            {studyMode === "soru" ? "+4 Benzersiz Test Sorusu" : "+4 Benzersiz AI Kart"}
          </button>
        </div>

        {/* Horizontal Topic Filter Strip */}
        <div className="no-scrollbar mx-auto flex w-full max-w-2xl gap-1.5 overflow-x-auto border-t border-ink/[0.05] px-4 py-2">
          {TOPICS.map((t) => {
            const active = selectedTopic === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setSelectedTopic(t.id);
                  setCurrentIndex(0);
                  setStatusMessage(null);
                }}
                className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition ${
                  active
                    ? "bg-olive text-white"
                    : "border border-ink/10 bg-white/75 text-ink/65 hover:text-ink"
                }`}
              >
                {t.shortLabel}
              </button>
            );
          })}
        </div>

        {/* Optional Custom AI Focus Bar */}
        {showFocusBar && (
          <div className="border-t border-ink/[0.07] bg-[#FFFDF9] px-4 py-3">
            <div className="mx-auto flex w-full max-w-2xl flex-col gap-2">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={customFocus}
                  onChange={(e) => setCustomFocus(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      void generateFreshBatchNow({ focus: customFocus });
                    }
                  }}
                  placeholder="Özel odak konusu yaz (örn: Edirne Cihannüma, Nivo ölçümü, İSG 20 puan)..."
                  className="flex-1 rounded-xl border border-ink/15 bg-parchment/50 px-3 py-2 text-xs text-ink placeholder:text-ink/40 focus:border-clay focus:bg-white focus:outline-none"
                />
                {customFocus && (
                  <button
                    type="button"
                    onClick={() => setCustomFocus("")}
                    className="rounded-lg p-1.5 text-ink/45 hover:text-ink"
                    aria-label="Temizle"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
                <button
                  type="button"
                  disabled={generating}
                  onClick={() => void generateFreshBatchNow({ focus: customFocus })}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-clay px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-clay-dark disabled:opacity-50"
                >
                  {generating ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="h-3.5 w-3.5" />
                  )}
                  4 Benzersiz Üret
                </button>
              </div>
              {aiModelHint && (
                <p className="text-[10px] text-ink/45">
                  Aktif sunucu modeli: <span className="font-mono">{aiModelHint}</span> ·
                  Her istekte daha önce gördüğün tüm başlık ve sorular hariç tutulur.
                </p>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Main Single-Page Swipeable Stage */}
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-between px-4 pb-5 pt-3.5">
        {/* Progress Indicator & Swipe Hint */}
        <div className="mb-2.5 flex items-center justify-between text-[11px] font-medium text-ink/55">
          <span>
            Kart <strong className="text-ink">{visibleCards.length > 0 ? safeIndex + 1 : 0}</strong> /{" "}
            {visibleCards.length}
            {aiConfigured ? "+" : ""}
          </span>
          <span className="hidden sm:inline">
            Sağa kaydır: Eski kart · Sola kaydır: Yeni kart
          </span>
          <span className="sm:hidden">← Yeni · Eski →</span>
        </div>

        {/* Interactive Swipe Container */}
        <div className="relative flex-1">
          {dragX < -28 && (
            <div className="pointer-events-none absolute right-3 top-1/2 z-20 -translate-y-1/2 rounded-full bg-clay px-3 py-1.5 text-xs font-bold text-white shadow-lg">
              ← Yeni Kart
            </div>
          )}
          {dragX > 28 && safeIndex > 0 && (
            <div className="pointer-events-none absolute left-3 top-1/2 z-20 -translate-y-1/2 rounded-full bg-ink px-3 py-1.5 text-xs font-bold text-parchment shadow-lg">
              Önceki Kart →
            </div>
          )}

          {generating ? (
            <div className="flex min-h-[420px] flex-col items-center justify-center gap-3 rounded-[26px] border border-ink/10 bg-[#FFFDF9] p-8 text-center shadow-card">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-clay/10 text-clay">
                <Loader2 className="h-6 w-6 animate-spin" />
              </div>
              <h3 className="font-serif text-lg font-semibold text-ink">
                4 benzersiz yeni {studyMode === "soru" ? "test sorusu" : "kart"} hazırlanıyor...
              </h3>
              <p className="max-w-xs text-xs leading-relaxed text-ink/60">
                Daha önce çözdüğün sorular kontrol ediliyor, sıfırdan özgün sorular ve
                gerçek müze/Wikimedia görselleri eşleştiriliyor.
              </p>
            </div>
          ) : activeCard ? (
            <div
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              style={transformStyle}
              className="touch-pan-y select-none"
            >
              <CardRenderer
                card={activeCard}
                interaction={interactions[activeCard.id]}
                imageLoading={Boolean(loadingImages[activeCard.id])}
                aiConfigured={aiConfigured}
                onToggleBookmark={handleToggleBookmark}
                onSelectOption={handleSelectOption}
                onRetryQuestion={handleRetryQuestion}
                onReveal={handleReveal}
                onSaveWriteup={handleSaveWriteup}
              />
            </div>
          ) : (
            <div className="flex min-h-[360px] flex-col items-center justify-center gap-3 rounded-[26px] border border-ink/10 bg-white p-8 text-center shadow-card">
              <p className="text-sm text-ink/70">
                Bu mod ve konu kombinasyonunda henüz kart yok.
              </p>
              <button
                type="button"
                onClick={() => void generateFreshBatchNow()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-clay px-4 py-2.5 text-xs font-semibold text-white"
              >
                <Sparkles className="h-4 w-4" />
                AI ile 4 Benzersiz Kart Üret
              </button>
            </div>
          )}

          {statusMessage && (
            <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-bronze/25 bg-[#FFFDF9] px-3.5 py-2.5 text-xs text-ink/75 shadow-soft">
              <span>{statusMessage}</span>
              {safeIndex >= visibleCards.length - 1 && !aiConfigured && (
                <button
                  type="button"
                  onClick={() => {
                    setCurrentIndex(0);
                    setStatusMessage(null);
                  }}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-limestone px-2.5 py-1 font-semibold text-ink"
                >
                  <RotateCcw className="h-3 w-3" />
                  Başa Dön
                </button>
              )}
            </div>
          )}
        </div>

        {/* Bottom Tactile Navigation Controls */}
        <div className="mt-4 flex items-center justify-between gap-2.5">
          <button
            type="button"
            disabled={safeIndex === 0 || generating}
            onClick={() => triggerSwipe("right")}
            className="flex flex-1 items-center justify-center gap-2 rounded-2xl border border-ink/12 bg-white px-4 py-3 text-xs font-semibold text-ink shadow-soft transition hover:border-ink/25 disabled:opacity-40 sm:text-sm"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Önceki Kart</span>
          </button>

          <button
            type="button"
            disabled={generating}
            onClick={() => triggerSwipe("left")}
            className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-clay px-4 py-3 text-xs font-semibold text-white shadow-soft transition hover:bg-clay-dark disabled:opacity-50 sm:text-sm"
          >
            <span>
              {safeIndex >= visibleCards.length - 1 && aiConfigured
                ? "Yeni Benzersiz Kartlar"
                : "Yeni Kart"}
            </span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </main>

      {/* Slide-over Progress & History Drawer */}
      <HistoryDrawer
        open={historyOpen}
        initialFilter={historyInitialFilter}
        onClose={() => setHistoryOpen(false)}
        cards={cards}
        interactions={interactions}
        activeCardId={activeCard?.id}
        onJumpToCard={handleJumpToCard}
        onRetryCard={handleRetryQuestion}
        onResetProgress={handleResetProgress}
      />
    </div>
  );
}
