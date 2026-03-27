import { runtimeConfig } from "@/lib/runtime-config";

type ChatMessage = {
  role: "system" | "user";
  content: string;
};

type ChatCompletionPayload = {
  choices?: Array<{ message?: { content?: string } }>;
};

function extractJsonBlock(content: string) {
  const firstBrace = content.indexOf("{");
  const lastBrace = content.lastIndexOf("}");
  if (firstBrace < 0 || lastBrace <= firstBrace) {
    throw new Error("No JSON block in model response");
  }
  return content.slice(firstBrace, lastBrace + 1);
}

export async function requestOpenAiJson<T>(messages: ChatMessage[], fallback: () => T): Promise<T> {
  if (!runtimeConfig.openAiApiKey) {
    return fallback();
  }

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${runtimeConfig.openAiApiKey}`
    },
    body: JSON.stringify({
      model: runtimeConfig.openAiModel,
      temperature: 0.3,
      messages
    })
  });

  if (!response.ok) {
    return fallback();
  }

  const payload = (await response.json()) as ChatCompletionPayload;
  const content = payload.choices?.[0]?.message?.content;
  if (!content) {
    return fallback();
  }

  try {
    const json = extractJsonBlock(content);
    return JSON.parse(json) as T;
  } catch {
    return fallback();
  }
}

export async function requestOpenAiText(messages: ChatMessage[], fallback: () => string): Promise<string> {
  if (!runtimeConfig.openAiApiKey) {
    return fallback();
  }

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${runtimeConfig.openAiApiKey}`
    },
    body: JSON.stringify({
      model: runtimeConfig.openAiModel,
      temperature: 0.4,
      messages
    })
  });

  if (!response.ok) {
    return fallback();
  }

  const payload = (await response.json()) as ChatCompletionPayload;
  return payload.choices?.[0]?.message?.content?.trim() || fallback();
}
