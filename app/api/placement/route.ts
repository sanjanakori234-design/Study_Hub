import { NextRequest, NextResponse } from "next/server";
import { groqChat } from "@/lib/groq";
import { getDomainForTopic, getStatsForDomain } from "@/lib/placement-lookup";
import { buildPlacementPrompt } from "@/lib/prompts";

export async function POST(req: NextRequest) {
  try {
    const { topic, summary } = await req.json();
    if (!topic) {
      return NextResponse.json({ error: "Topic is required." }, { status: 400 });
    }

    const effectiveTopic = topic || (summary ? summary.slice(0, 50) : "Computer Science");
    const domain = getDomainForTopic(effectiveTopic);
    const stats = getStatsForDomain(domain);
    const prompt = buildPlacementPrompt(effectiveTopic, stats);

    const tip = await groqChat(prompt, 400);

    return NextResponse.json({ tip, stats });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Placement suggestion failed";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
