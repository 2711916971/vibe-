import { Language } from "@/lib/i18n";
import { requestOpenAiJson } from "@/lib/openai-client";
import { autoRepairGeneratedFiles } from "@/lib/generation-validator";
import { GeneratedFiles, NormalizedSpec } from "@/lib/project-types";
import { renderSiteFromSpec } from "@/lib/site-renderer";

function ensureArray(input: unknown): string[] {
  if (!Array.isArray(input)) {
    return [];
  }
  return input
    .map((item) => (typeof item === "string" ? item.trim() : ""))
    .filter(Boolean)
    .slice(0, 6);
}

function defaultSpec(prompt: string, language: Language): NormalizedSpec {
  if (language === "zh") {
    return {
      pageTitle: "AI 自动生成落地页",
      heroTitle: "一句话构建你的变现网站",
      heroSubtitle: `核心需求：${prompt}`,
      ctaLabel: "立即创建",
      audience: "希望快速上线并验证商业想法的创作者与独立开发者",
      theme: "clean",
      sections: [
        { title: "快速上线", description: "输入需求后自动完成页面结构和文案编排。" },
        { title: "可改可扩展", description: "页面代码清晰，支持后续二次编辑与接入支付。" },
        { title: "移动端适配", description: "默认生成响应式布局，手机与桌面都可访问。" },
        { title: "持续迭代", description: "基于真实访问反馈快速优化标题、文案与转化链路。" }
      ],
      monetization: ["一次性产品销售", "订阅会员", "咨询服务", "联盟分销"]
    };
  }

  return {
    pageTitle: "AI Generated Landing Page",
    heroTitle: "Build your monetized website in one sentence",
    heroSubtitle: `Core request: ${prompt}`,
    ctaLabel: "Launch Now",
    audience: "Creators and solo builders who want to validate business ideas quickly",
    theme: "clean",
    sections: [
      { title: "Fast launch", description: "Turn your prompt into a complete page structure in seconds." },
      { title: "Easy to customize", description: "Generated code stays readable and ready for edits." },
      { title: "Responsive by default", description: "Layout adapts cleanly across desktop and mobile screens." },
      { title: "Built for iteration", description: "Optimize conversion quickly with real user feedback." }
    ],
    monetization: ["One-time product sales", "Membership subscription", "Consulting offers", "Affiliate programs"]
  };
}

function toTheme(value: unknown): NormalizedSpec["theme"] {
  if (value === "bold" || value === "playful") {
    return value;
  }
  return "clean";
}

function normalizeSpec(raw: unknown, prompt: string, language: Language): NormalizedSpec {
  const fallback = defaultSpec(prompt, language);

  if (!raw || typeof raw !== "object") {
    return fallback;
  }

  const object = raw as Record<string, unknown>;
  const sectionsRaw = Array.isArray(object.sections) ? object.sections : [];

  const sections = sectionsRaw
    .map((section) => {
      if (!section || typeof section !== "object") {
        return null;
      }
      const sectionObject = section as Record<string, unknown>;
      const title = typeof sectionObject.title === "string" ? sectionObject.title.trim() : "";
      const description =
        typeof sectionObject.description === "string" ? sectionObject.description.trim() : "";
      if (!title || !description) {
        return null;
      }
      return { title, description };
    })
    .filter((item): item is { title: string; description: string } => Boolean(item))
    .slice(0, 4);

  return {
    pageTitle:
      typeof object.pageTitle === "string" && object.pageTitle.trim()
        ? object.pageTitle.trim()
        : fallback.pageTitle,
    heroTitle:
      typeof object.heroTitle === "string" && object.heroTitle.trim()
        ? object.heroTitle.trim()
        : fallback.heroTitle,
    heroSubtitle:
      typeof object.heroSubtitle === "string" && object.heroSubtitle.trim()
        ? object.heroSubtitle.trim()
        : fallback.heroSubtitle,
    ctaLabel:
      typeof object.ctaLabel === "string" && object.ctaLabel.trim()
        ? object.ctaLabel.trim()
        : fallback.ctaLabel,
    audience:
      typeof object.audience === "string" && object.audience.trim()
        ? object.audience.trim()
        : fallback.audience,
    theme: toTheme(object.theme),
    sections: sections.length > 0 ? sections : fallback.sections,
    monetization: ensureArray(object.monetization).length > 0 ? ensureArray(object.monetization) : fallback.monetization
  };
}

function normalizeGeneratedFiles(raw: unknown, fallback: GeneratedFiles): GeneratedFiles {
  if (!raw || typeof raw !== "object") {
    return fallback;
  }

  const object = raw as Record<string, unknown>;
  const html = typeof object.html === "string" ? object.html.trim() : "";
  const css = typeof object.css === "string" ? object.css.trim() : "";
  const js = typeof object.js === "string" ? object.js.trim() : "";

  if (!html || !css || !js) {
    return fallback;
  }

  return { html, css, js };
}

export async function normalizePromptToSpec(prompt: string, language: Language): Promise<NormalizedSpec> {
  const fallback = defaultSpec(prompt, language);

  const modelResult = await requestOpenAiJson<unknown>(
    [
      {
        role: "system",
        content:
          "You are a product strategist. Return only JSON with keys: pageTitle, heroTitle, heroSubtitle, ctaLabel, audience, theme(clean|bold|playful), sections([{title,description}]), monetization(string[])."
      },
      {
        role: "user",
        content: `Language: ${language}. Prompt: ${prompt}`
      }
    ],
    () => fallback
  );

  return normalizeSpec(modelResult, prompt, language);
}

export async function generateFilesFromSpec(
  prompt: string,
  language: Language,
  spec: NormalizedSpec
): Promise<GeneratedFiles> {
  const fallback = renderSiteFromSpec(spec, language);

  const modelResult = await requestOpenAiJson<unknown>(
    [
      {
        role: "system",
        content:
          "You are a senior frontend engineer. Return only JSON with keys: html, css, js. Build one-page responsive site. No external script URLs. No iframe. No eval."
      },
      {
        role: "user",
        content: `Language: ${language}. Prompt: ${prompt}. Spec: ${JSON.stringify(spec)}`
      }
    ],
    () => fallback
  );

  return normalizeGeneratedFiles(modelResult, fallback);
}

export async function repairGeneratedFiles(
  prompt: string,
  language: Language,
  spec: NormalizedSpec,
  files: GeneratedFiles,
  issues: string[]
): Promise<GeneratedFiles> {
  const fallback = autoRepairGeneratedFiles(files);

  const modelResult = await requestOpenAiJson<unknown>(
    [
      {
        role: "system",
        content:
          "You are fixing website code. Return only JSON with html, css, js. Keep behavior but resolve validation issues. No external scripts, iframe, eval, or cookie access."
      },
      {
        role: "user",
        content: `Language: ${language}. Prompt: ${prompt}. Spec: ${JSON.stringify(
          spec
        )}. Issues: ${JSON.stringify(issues)}. Current files: ${JSON.stringify(files)}`
      }
    ],
    () => fallback
  );

  return normalizeGeneratedFiles(modelResult, fallback);
}
