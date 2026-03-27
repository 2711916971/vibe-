export type DeployProvider = "mock" | "vercel";

function readEnv(name: string) {
  const value = process.env[name];
  if (!value) {
    return "";
  }
  return value.trim();
}

function readNumber(name: string, fallback: number) {
  const raw = readEnv(name);
  if (!raw) {
    return fallback;
  }
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return fallback;
  }
  return parsed;
}

const deployProviderRaw = readEnv("DEPLOY_PROVIDER").toLowerCase();

export const runtimeConfig = {
  openAiApiKey: readEnv("OPENAI_API_KEY"),
  openAiModel: readEnv("OPENAI_MODEL") || "gpt-4.1-mini",
  pipelineTimeoutMs: readNumber("PIPELINE_TIMEOUT_MS", 60_000),
  maxRepairAttempts: readNumber("MAX_REPAIR_ATTEMPTS", 2),
  deployProvider: (deployProviderRaw === "vercel" ? "vercel" : "mock") as DeployProvider,
  vercelToken: readEnv("VERCEL_TOKEN"),
  vercelProjectName: readEnv("VERCEL_PROJECT_NAME"),
  vercelTeamId: readEnv("VERCEL_TEAM_ID"),
  vercelTarget: readEnv("VERCEL_TARGET") || "production",
  supabaseUrl: readEnv("SUPABASE_URL"),
  supabaseServiceRoleKey: readEnv("SUPABASE_SERVICE_ROLE_KEY")
};

export function isOpenAiConfigured() {
  return runtimeConfig.openAiApiKey.length > 0;
}

export function isSupabaseConfigured() {
  return runtimeConfig.supabaseUrl.length > 0 && runtimeConfig.supabaseServiceRoleKey.length > 0;
}
