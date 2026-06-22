import { NextRequest, NextResponse } from "next/server";

export const runtime = "edge";

type Body = {
  mode: "task" | "system";
  goal: string;
  role?: string;
  context?: string;
  constraints?: string;
  outputFormat?: string;
  tone?: string;
  model?: string;
};

function buildMetaPrompt(b: Body): string {
  const target =
    b.mode === "system"
      ? "a production-grade SYSTEM PROMPT that defines an AI assistant/agent's role, behavior, boundaries, and output rules"
      : "a production-grade TASK PROMPT that gets a specific job done reliably in one shot";

  return [
    `You are a senior prompt engineer. Convert the user's raw inputs into ${target}.`,
    "",
    "RULES:",
    "- Output ONLY the finished prompt. No preamble, no explanation, no markdown code fences.",
    "- Be specific and unambiguous. Remove vagueness. Add structure where it helps reliability.",
    "- Include role, clear instructions, relevant constraints, and an explicit output format.",
    "- If the user left fields blank, infer sensible best-practice defaults — do not ask questions.",
    "- Keep it tight. Every line must earn its place.",
    b.mode === "system"
      ? "- Write in second person ('You are...'). Define tone, what to do, what to refuse, and the exact output shape."
      : "- Write as a direct instruction. Where useful, use numbered steps and a clear deliverable.",
    "",
    "USER INPUTS:",
    `Goal: ${b.goal}`,
    b.role ? `Role / persona: ${b.role}` : "",
    b.context ? `Context / background: ${b.context}` : "",
    b.constraints ? `Constraints / must-nots: ${b.constraints}` : "",
    b.outputFormat ? `Desired output format: ${b.outputFormat}` : "",
    b.tone ? `Tone: ${b.tone}` : "",
  ]
    .filter(Boolean)
    .join("\n");
}

export async function POST(req: NextRequest) {
  const key = process.env.OPENAI_API_KEY;
  if (!key) {
    return NextResponse.json(
      { error: "OPENAI_API_KEY is not set. Add it in Vercel > Settings > Environment Variables." },
      { status: 500 }
    );
  }

  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  if (!body.goal || body.goal.trim().length < 3) {
    return NextResponse.json({ error: "Describe what the prompt should do (the Goal field)." }, { status: 400 });
  }

  const model = body.model === "gpt-4o" ? "gpt-4o" : "gpt-4o-mini";

  try {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        temperature: 0.4,
        messages: [
          { role: "system", content: "You write clean, reliable, production-ready prompts and output nothing else." },
          { role: "user", content: buildMetaPrompt(body) },
        ],
      }),
    });

    if (!res.ok) {
      const detail = await res.text();
      return NextResponse.json(
        { error: `OpenAI error (${res.status}). Check your API key and billing.`, detail },
        { status: 502 }
      );
    }

    const data = await res.json();
    const prompt: string = data?.choices?.[0]?.message?.content?.trim() ?? "";
    if (!prompt) {
      return NextResponse.json({ error: "Empty response from model. Try again." }, { status: 502 });
    }

    return NextResponse.json({ prompt });
  } catch (e: any) {
    return NextResponse.json({ error: "Request failed.", detail: String(e?.message ?? e) }, { status: 500 });
  }
}
