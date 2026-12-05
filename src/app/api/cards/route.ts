import { NextResponse } from "next/server";
import { getSharedCards } from "@/lib/shared-cards";

export async function GET() {
  try {
    const { cards, persistent } = await getSharedCards();
    return NextResponse.json({
      cards,
      persistent,
      count: cards.length,
    });
  } catch {
    return NextResponse.json({ cards: [], persistent: false, count: 0 });
  }
}
