export type TopicId =
  | "tumu"
  | "kazi_teknikleri"
  | "arac_kayit"
  | "eser_inceleme"
  | "isg_mevzuat"
  | "edirne_saraylar"
  | "sozlu_kultur";

export type CardType = "hap_bilgi" | "soru" | "eser_inceleme" | "mulakat";

export interface CardImage {
  url: string;
  caption: string;
  credit: string;
  sourceUrl?: string;
  artifactMeta?: {
    title?: string;
    culture?: string;
    period?: string;
    medium?: string;
    dimensions?: string;
  };
}

export interface StudyCard {
  id: string;
  type: CardType;
  topic: Exclude<TopicId, "tumu">;
  topicLabel: string;
  title: string;
  subtitle?: string;
  // For hap_bilgi
  summary?: string;
  keyPoints?: string[];
  examTip?: string;
  // For soru (multiple-choice)
  question?: string;
  options?: string[];
  correctIndex?: number;
  explanation?: string;
  // For eser_inceleme (Uygulamalı Sınav: Eser sunumu & değerlendirme yazımı)
  artifactPrompt?: string;
  evaluationCriteria?: {
    label: string;
    detail: string;
  }[];
  sampleWriteup?: string;
  keywords?: string[];
  // For mulakat (Sözlü Sınav)
  interviewQuestion?: string;
  commissionExpects?: string;
  modelAnswer?: string;
  // Shared metadata
  imageQuery?: string;
  imageSource?: "met" | "wikimedia" | "wikipedia";
  image?: CardImage | null;
  generatedBy?: "ai" | "seed";
  createdAt: number;
}

export interface CardInteraction {
  cardId: string;
  viewedAt: number;
  bookmarked?: boolean;
  selectedOption?: number;
  isCorrect?: boolean;
  userWriteup?: string;
  aiFeedback?: {
    score: number;
    strengths: string[];
    improvements: string[];
    summary: string;
  };
  revealed?: boolean;
}

export const TOPICS: { id: TopicId; label: string; shortLabel: string; desc: string }[] = [
  {
    id: "tumu",
    label: "Tümü (Karışık)",
    shortLabel: "Tümü",
    desc: "Tüm sınav konularından dengeli akış",
  },
  {
    id: "kazi_teknikleri",
    label: "Kazı & Stratigrafi",
    shortLabel: "Kazı & Stratigrafi",
    desc: "Açma, grid, tabakalanma, höyük, in situ",
  },
  {
    id: "arac_kayit",
    label: "Araç-Gereç & Kayıt",
    shortLabel: "Araç & Kayıt",
    desc: "Mala, zembil, nivo, GNSS, buluntu fişi",
  },
  {
    id: "eser_inceleme",
    label: "Eser İnceleme",
    shortLabel: "Eser İnceleme",
    desc: "Uygulamalı sınavda eser okuma ve bilgi yazımı",
  },
  {
    id: "isg_mevzuat",
    label: "İSG & 2863 Mevzuat",
    shortLabel: "İSG & Mevzuat",
    desc: "Kazıda iş güvenliği (20 puan!) ve koruma kanunu",
  },
  {
    id: "edirne_saraylar",
    label: "Edirne & Milli Saraylar",
    shortLabel: "Edirne & Saraylar",
    desc: "Edirne Yeni Sarayı, Cihannüma, Milli Saraylar",
  },
  {
    id: "sozlu_kultur",
    label: "Sözlü & Genel Kültür",
    shortLabel: "Sözlü & Kültür",
    desc: "Mülakat, UNESCO alanları, Türk arkeologları",
  },
];

export const CARD_TYPE_META: Record<
  CardType,
  { label: string; badgeClass: string; hint: string }
> = {
  hap_bilgi: {
    label: "Hap Bilgi",
    badgeClass: "bg-olive/12 text-olive border-olive/25",
    hint: "Kısa ve net sınav özeti",
  },
  soru: {
    label: "Sınav Sorusu",
    badgeClass: "bg-clay/12 text-clay-dark border-clay/25",
    hint: "Doğru şıkkı seçerek kendini test et",
  },
  eser_inceleme: {
    label: "Uygulamalı: Eser İnceleme",
    badgeClass: "bg-bronze/15 text-[#75561E] border-bronze/30",
    hint: "Eseri incele, kısa not yaz veya uzman değerlendirmesini aç",
  },
  mulakat: {
    label: "Sözlü Mülakat",
    badgeClass: "bg-ink/10 text-ink border-ink/20",
    hint: "Komisyona nasıl yanıt verilir?",
  },
};
