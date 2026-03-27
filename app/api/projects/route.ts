import { NextResponse } from "next/server";
import { createProject } from "@/lib/project-store";
import { Language } from "@/lib/i18n";

const maxPromptLength = 1200;

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      prompt?: string;
      language?: Language;
    };

    const prompt = body.prompt?.trim();
    const language = body.language === "en" ? "en" : "zh";

    if (!prompt) {
      return NextResponse.json({ message: "prompt is required" }, { status: 400 });
    }

    if (prompt.length > maxPromptLength) {
      return NextResponse.json(
        { message: `prompt length must be <= ${maxPromptLength}` },
        { status: 422 }
      );
    }

    const project = createProject(prompt, language);

    return NextResponse.json(
      {
        id: project.id,
        status: project.status,
        step: project.step
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ message: "invalid request" }, { status: 400 });
  }
}
