import { CardImage } from "@/types/card";

const USER_AGENT = "KaziCalismasiApp/1.0 (educational archaeology study app)";

const BLOCKED_FILENAME_PATTERNS = [
  ".svg",
  "location_map",
  "relief_location",
  "locator",
  "blank_map",
  "flag_of",
  "coat_of_arms",
  "emblem",
  "logo",
  "icon",
  "symbol",
  "commons-logo",
  "wikipedia-logo",
  "signature",
  "map_of_",
];

function isGoodPhotoUrl(urlOrTitle: string): boolean {
  let target = urlOrTitle.toLowerCase();
  try {
    if (target.startsWith("http")) {
      const u = new URL(urlOrTitle);
      target = decodeURIComponent(u.pathname).toLowerCase();
    }
  } catch {
    // keep raw string
  }
  return !BLOCKED_FILENAME_PATTERNS.some((bad) => target.includes(bad));
}

function toProxiedUrl(url: string): string {
  return `/api/image-proxy?url=${encodeURIComponent(url)}`;
}

async function fetchWithTimeout(url: string, timeoutMs = 4500): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      signal: controller.signal,
      headers: { "User-Agent": USER_AGENT },
      cache: "no-store",
    });
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Fetches an authentic public-domain archaeological or Ottoman/Anatolian artifact
 * from The Metropolitan Museum of Art Collection API (free, no API key).
 */
export async function fetchMetArtifact(query?: string): Promise<CardImage | null> {
  const curatedQueries = [
    "Iznik dish Ottoman",
    "Iznik tile",
    "Anatolian terracotta vessel",
    "Attic amphora",
    "Roman glass unguentarium",
    "Byzantine ceramic bowl",
    "Hittite Anatolia",
    "Greek terracotta figurine",
    "Ottoman ceramic",
    "Roman marble relief",
  ];

  const searchTerm =
    query && query.trim().length > 2
      ? query.trim()
      : curatedQueries[Math.floor(Math.random() * curatedQueries.length)];

  try {
    const searchUrl = `https://collectionapi.metmuseum.org/public/collection/v1/search?hasImages=true&isPublicDomain=true&q=${encodeURIComponent(
      searchTerm
    )}`;
    const res = await fetchWithTimeout(searchUrl, 4500);
    if (!res.ok) return null;
    const data = (await res.json()) as { objectIDs?: number[] | null };
    const ids = data.objectIDs;
    if (!ids || ids.length === 0) return null;

    const pool = ids.slice(0, Math.min(18, ids.length));
    const picks = [...pool].sort(() => Math.random() - 0.5).slice(0, 4);

    for (const id of picks) {
      try {
        const objRes = await fetchWithTimeout(
          `https://collectionapi.metmuseum.org/public/collection/v1/objects/${id}`,
          3500
        );
        if (!objRes.ok) continue;
        const obj = (await objRes.json()) as {
          primaryImageSmall?: string;
          primaryImage?: string;
          title?: string;
          culture?: string;
          period?: string;
          objectDate?: string;
          medium?: string;
          dimensions?: string;
          objectURL?: string;
        };
        const imgUrl = obj.primaryImageSmall || obj.primaryImage;
        if (!imgUrl) continue;

        const metaParts = [obj.culture, obj.objectDate || obj.period].filter(Boolean);
        return {
          url: toProxiedUrl(imgUrl),
          caption: `${obj.title || "Arkeolojik Eser"}${
            metaParts.length ? ` — ${metaParts.join(", ")}` : ""
          }`,
          credit: "The Metropolitan Museum of Art",
          sourceUrl: obj.objectURL,
          artifactMeta: {
            title: obj.title || undefined,
            culture: obj.culture || undefined,
            period: obj.objectDate || obj.period || undefined,
            medium: obj.medium || undefined,
            dimensions: obj.dimensions || undefined,
          },
        };
      } catch {
        continue;
      }
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Fetches the lead photo of an exact Wikipedia article title (most accurate!).
 */
async function fetchExactWikipediaPageImage(
  title: string,
  lang: "en" | "tr"
): Promise<CardImage | null> {
  try {
    const url = `https://${lang}.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(
      title
    )}&redirects=1&prop=pageimages|info&inprop=url&pithumbsize=1000&format=json&origin=*`;

    const res = await fetchWithTimeout(url, 3800);
    if (!res.ok) return null;
    const data = (await res.json()) as {
      query?: {
        pages?: Record<
          string,
          {
            missing?: string;
            title?: string;
            fullurl?: string;
            thumbnail?: { source?: string; width?: number; height?: number };
          }
        >;
      };
    };

    const pages = Object.values(data.query?.pages || {});
    for (const p of pages) {
      if (p.missing !== undefined) continue;
      const src = p.thumbnail?.source;
      if (!src || !isGoodPhotoUrl(src)) continue;
      const maxDim = Math.max(p.thumbnail?.width || 0, p.thumbnail?.height || 0);
      if (maxDim < 180) continue;
      return {
        url: toProxiedUrl(src),
        caption: p.title || title,
        credit: `Wikipedia (${lang.toUpperCase()})`,
        sourceUrl: p.fullurl,
      };
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Searches Wikimedia Commons directly for real bitmap photographs (JPEG/PNG).
 */
async function fetchWikimediaCommonsImage(query: string): Promise<CardImage | null> {
  try {
    const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(
      `${query} filetype:bitmap`
    )}&gsrlimit=8&prop=imageinfo&iiprop=url|mime|size&iiurlwidth=1000&format=json&origin=*`;

    const res = await fetchWithTimeout(url, 4200);
    if (!res.ok) return null;
    const data = (await res.json()) as {
      query?: {
        pages?: Record<
          string,
          {
            index?: number;
            title?: string;
            imageinfo?: {
              thumburl?: string;
              url?: string;
              mime?: string;
              width?: number;
              height?: number;
              descriptionurl?: string;
            }[];
          }
        >;
      };
    };

    const pages = Object.values(data.query?.pages || {}).sort(
      (a, b) => (a.index ?? 99) - (b.index ?? 99)
    );

    for (const p of pages) {
      const info = p.imageinfo?.[0];
      if (!info) continue;
      if (
        !info.mime ||
        !["image/jpeg", "image/png", "image/webp", "image/tiff"].includes(info.mime)
      ) {
        continue;
      }
      const imgUrl = info.thumburl || (info.mime !== "image/tiff" ? info.url : undefined);
      if (!imgUrl || !isGoodPhotoUrl(imgUrl) || !isGoodPhotoUrl(p.title || "")) {
        continue;
      }
      if (Math.max(info.width || 0, info.height || 0) < 250) continue;

      const cleanTitle = (p.title || query)
        .replace(/^File:/i, "")
        .replace(/\.[^.]+$/, "")
        .replace(/_/g, " ");
      return {
        url: toProxiedUrl(imgUrl),
        caption: cleanTitle.slice(0, 100),
        credit: "Wikimedia Commons",
        sourceUrl: info.descriptionurl,
      };
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Fallback Wikipedia fuzzy search (skips maps/diagrams/icons).
 */
async function fetchWikipediaSearchImage(
  query: string,
  lang: "en" | "tr"
): Promise<CardImage | null> {
  try {
    const url = `https://${lang}.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
      query
    )}&gsrlimit=5&prop=pageimages|info&inprop=url&pithumbsize=1000&format=json&origin=*`;

    const res = await fetchWithTimeout(url, 3800);
    if (!res.ok) return null;
    const data = (await res.json()) as {
      query?: {
        pages?: Record<
          string,
          {
            index?: number;
            title?: string;
            fullurl?: string;
            thumbnail?: { source?: string; width?: number; height?: number };
          }
        >;
      };
    };

    const pages = Object.values(data.query?.pages || {}).sort(
      (a, b) => (a.index ?? 99) - (b.index ?? 99)
    );
    for (const p of pages) {
      const src = p.thumbnail?.source;
      if (!src || !isGoodPhotoUrl(src)) continue;
      const maxDim = Math.max(p.thumbnail?.width || 0, p.thumbnail?.height || 0);
      if (maxDim < 180) continue;
      return {
        url: toProxiedUrl(src),
        caption: p.title || query,
        credit: `Wikipedia (${lang.toUpperCase()})`,
        sourceUrl: p.fullurl,
      };
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Unified museum & archaeological image resolver.
 * Priority: Met Museum (for artifacts) -> Exact Wikipedia article -> Wikimedia Commons photo -> Wikipedia search.
 */
export async function resolveArchaeologyImage(
  query?: string,
  preferredSource?: "met" | "wikimedia" | "wikipedia"
): Promise<CardImage | null> {
  if (!query || query.trim().length < 2) {
    if (preferredSource === "met") return fetchMetArtifact();
    return null;
  }

  const q = query.trim();

  if (preferredSource === "met") {
    const met = await fetchMetArtifact(q);
    if (met) return met;
    const commons = await fetchWikimediaCommonsImage(q);
    if (commons) return commons;
    const exactEn = await fetchExactWikipediaPageImage(q, "en");
    if (exactEn) return exactEn;
    return fetchWikipediaSearchImage(q, "en");
  }

  // 1. Exact Wikipedia page match (returns the curated canonical photo when title matches)
  const hasTurkishChars = /[çğıöşüÇĞİÖŞÜ]/.test(q);
  const primaryLang: "tr" | "en" = hasTurkishChars ? "tr" : "en";
  const secondaryLang: "tr" | "en" = hasTurkishChars ? "en" : "tr";

  const exactPrimary = await fetchExactWikipediaPageImage(q, primaryLang);
  if (exactPrimary) return exactPrimary;

  const exactSecondary = await fetchExactWikipediaPageImage(q, secondaryLang);
  if (exactSecondary) return exactSecondary;

  // 2. Direct Wikimedia Commons bitmap photo search (far more accurate than fuzzy wiki articles!)
  const commons = await fetchWikimediaCommonsImage(q);
  if (commons) return commons;

  // 3. Fallback fuzzy Wikipedia search
  const searchPrimary = await fetchWikipediaSearchImage(q, primaryLang);
  if (searchPrimary) return searchPrimary;

  return fetchWikipediaSearchImage(q, secondaryLang);
}
