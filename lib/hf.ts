const HF_API_URL = "https://api-inference.huggingface.co/models";
const HF_KEY = process.env.HUGGINGFACE_API_KEY!;

async function hfPost(model: string, body: object, retries = 3): Promise<unknown> {
  for (let i = 0; i < retries; i++) {
    const res = await fetch(`${HF_API_URL}/${model}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${HF_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    if (res.ok) return res.json();

    const err = await res.json().catch(() => ({}));
    // Model is loading — wait and retry
    if ((err as { error?: string }).error?.includes("loading")) {
      await new Promise((r) => setTimeout(r, 8000));
      continue;
    }
    throw new Error(`HF API error (${res.status}): ${JSON.stringify(err)}`);
  }
  throw new Error("HF model failed after retries");
}

export async function hfSummarize(text: string): Promise<string> {
  const primary = "sshleifer/distilbart-cnn-12-6";
  const fallback = "facebook/bart-large-cnn";

  // Truncate to 1024 tokens worth of chars to stay within model limits
  const truncated = text.slice(0, 3000);

  try {
    const data = (await hfPost(primary, {
      inputs: truncated,
      parameters: { max_length: 200, min_length: 60, do_sample: false },
    })) as { summary_text: string }[];
    return data[0]?.summary_text ?? "";
  } catch {
    const data = (await hfPost(fallback, {
      inputs: truncated,
      parameters: { max_length: 200, min_length: 60, do_sample: false },
    })) as { summary_text: string }[];
    return data[0]?.summary_text ?? "";
  }
}

export async function hfQA(question: string, context: string): Promise<{ answer: string; score: number }> {
  const model = "distilbert/distilbert-base-cased-distilled-squad";
  const data = (await hfPost(model, {
    inputs: { question, context: context.slice(0, 2000) },
  })) as { answer: string; score: number };
  return { answer: data.answer ?? "No answer found.", score: data.score ?? 0 };
}
