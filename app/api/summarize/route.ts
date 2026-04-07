import { NextRequest, NextResponse } from "next/server";
import { hfSummarize } from "@/lib/hf";
import { groqChat } from "@/lib/groq";
import { buildBulletsPrompt } from "@/lib/prompts";

export async function POST(req: NextRequest) {
  try {
    const { text } = await req.json();
    if (!text || text.trim().length < 20) {
      return NextResponse.json({ error: "Text too short to summarize." }, { status: 400 });
    }

    const summary = await hfSummarize(text);

    // Use Groq to extract bullets from the summary
    let bullets: string[] = [];
    try {
      const raw = await groqChat(buildBulletsPrompt(summary), 300);
      const match = raw.match(/\[[\s\S]*\]/);
      if (match) bullets = JSON.parse(match[0]);
    } catch {
      // Fallback: split summary into sentences
      bullets = summary
        .split(/[.!?]/)
        .map((s) => s.trim())
        .filter((s) => s.length > 20)
        .slice(0, 5);
    }

    return NextResponse.json({ summary, bullets });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Summarization failed";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
