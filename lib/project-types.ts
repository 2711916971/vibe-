import { Language } from "@/lib/i18n";

export type NormalizedSpec = {
  pageTitle: string;
  heroTitle: string;
  heroSubtitle: string;
  ctaLabel: string;
  audience: string;
  theme: "clean" | "bold" | "playful";
  sections: Array<{ title: string; description: string }>;
  monetization: Array<string>;
};

export type GeneratedFiles = {
  html: string;
  css: string;
  js: string;
};

export type ValidationResult = {
  ok: boolean;
  issues: string[];
};

export type ProjectStatus = "processing" | "ready" | "failed";

export type ProjectStep =
  | "queued"
  | "normalizing"
  | "generating"
  | "validating"
  | "repairing"
  | "deploying"
  | "completed"
  | "failed";

export type ProjectRecord = {
  id: string;
  prompt: string;
  language: Language;
  status: ProjectStatus;
  step: ProjectStep;
  deployUrl: string | null;
  createdAt: string;
  updatedAt: string;
  error: string | null;
  files: GeneratedFiles | null;
  attempts: number;
  issues: string[];
};

export type ProjectLog = {
  projectId: string;
  level: "info" | "warn" | "error";
  message: string;
  createdAt: string;
};

export type PipelineContext = {
  prompt: string;
  language: Language;
};
