import OpenAI from "openai";

let groqClient: OpenAI | null = null;

function getGroqClient() {
  if (!groqClient) {
    groqClient = new OpenAI({
      apiKey: process.env.GROQ_API_KEY || "placeholder",
      baseURL: process.env.GROQ_BASE_URL ?? "https://api.groq.com/openai/v1",
    });
  }
  return groqClient;
}

const MODEL = process.env.GROQ_MODEL ?? "llama3-8b-8192";

export async function groqChat(prompt: string, maxTokens = 512): Promise<string> {
  const client = getGroqClient();
  const completion = await client.chat.completions.create({
    model: MODEL,
    messages: [{ role: "user", content: prompt }],
    max_tokens: maxTokens,
    temperature: 0.7,
  });
  return completion.choices[0]?.message?.content?.trim() ?? "";
}
