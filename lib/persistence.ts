import { ProjectRecord } from "@/lib/project-types";
import { isSupabaseConfigured, runtimeConfig } from "@/lib/runtime-config";

type GenerationAttemptPayload = {
  project_id: string;
  attempt: number;
  issues: string[];
  status: "passed" | "failed";
};

type DeploymentPayload = {
  project_id: string;
  provider: string;
  url: string | null;
  status: "succeeded" | "failed";
  error: string | null;
};

function buildHeaders() {
  return {
    "Content-Type": "application/json",
    apikey: runtimeConfig.supabaseServiceRoleKey,
    Authorization: `Bearer ${runtimeConfig.supabaseServiceRoleKey}`,
    Prefer: "return=minimal"
  };
}

async function post(table: string, payload: unknown) {
  if (!isSupabaseConfigured()) {
    return;
  }

  const endpoint = `${runtimeConfig.supabaseUrl}/rest/v1/${table}`;
  await fetch(endpoint, {
    method: "POST",
    headers: buildHeaders(),
    body: JSON.stringify(payload)
  });
}

export async function persistProjectSnapshot(record: ProjectRecord) {
  if (!isSupabaseConfigured()) {
    return;
  }

  const endpoint = `${runtimeConfig.supabaseUrl}/rest/v1/projects?id=eq.${record.id}`;
  const payload = {
    id: record.id,
    prompt: record.prompt,
    language: record.language,
    status: record.status,
    step: record.step,
    deploy_url: record.deployUrl,
    error: record.error,
    attempts: record.attempts,
    issues: record.issues,
    updated_at: record.updatedAt,
    created_at: record.createdAt
  };

  await fetch(endpoint, {
    method: "PATCH",
    headers: {
      ...buildHeaders(),
      Prefer: "resolution=merge-duplicates"
    },
    body: JSON.stringify(payload)
  }).catch(async () => {
    await post("projects", payload);
  });
}

export async function persistGenerationAttempt(payload: GenerationAttemptPayload) {
  await post("generations", payload);
}

export async function persistDeployment(payload: DeploymentPayload) {
  await post("deployments", payload);
}
