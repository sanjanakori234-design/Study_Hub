import { NextRequest, NextResponse } from "next/server";
import { groqChat } from "@/lib/groq";
import { buildFlashcardPrompt } from "@/lib/prompts";

export async function POST(req: NextRequest) {
  try {
    const { summary } = await req.json();
    if (!summary || summary.trim().length < 20) {
      return NextResponse.json({ error: "Summary too short to generate flashcards." }, { status: 400 });
    }

    const raw = await groqChat(buildFlashcardPrompt(summary), 600);

    let cards: { question: string; answer: string }[] = [];
    const match = raw.match(/\[[\s\S]*\]/);
    if (match) {
      cards = JSON.parse(match[0]);
    } else {
      throw new Error("Could not parse flashcard JSON from LLM response.");
    }

    return NextResponse.json({ cards: cards.slice(0, 5) });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Flashcard generation failed";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
