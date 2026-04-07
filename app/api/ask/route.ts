import { NextRequest, NextResponse } from "next/server";
import { hfQA } from "@/lib/hf";

export async function POST(req: NextRequest) {
  try {
    const { question, context } = await req.json();
    if (!question || !context) {
      return NextResponse.json({ error: "Question and context are required." }, { status: 400 });
    }

    const result = await hfQA(question, context);
    return NextResponse.json(result);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "QA failed";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
