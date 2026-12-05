import { NextRequest, NextResponse } from "next/server";
import { resolveArchaeologyImage } from "@/lib/museum-images";

export async function GET(req: NextRequest) {
  const query = req.nextUrl.searchParams.get("q") || "";
  const source = req.nextUrl.searchParams.get("source") as
    | "met"
    | "wikimedia"
    | "wikipedia"
    | null;

  if (!query.trim() && source !== "met") {
    return NextResponse.json({ image: null });
  }

  try {
    const image = await resolveArchaeologyImage(query, source || undefined);
    return NextResponse.json({ image });
  } catch {
    return NextResponse.json({ image: null });
  }
}
