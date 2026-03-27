import { GeneratedFiles } from "@/lib/project-types";
import { runtimeConfig } from "@/lib/runtime-config";

export type DeploymentResult = {
  provider: "mock" | "vercel";
  url: string;
};

function toVercelFilePayload(files: GeneratedFiles) {
  return [
    { file: "index.html", data: files.html },
    { file: "styles.css", data: files.css },
    { file: "script.js", data: files.js }
  ];
}

async function deployToVercel(projectId: string, files: GeneratedFiles): Promise<DeploymentResult> {
  if (!runtimeConfig.vercelToken || !runtimeConfig.vercelProjectName) {
    throw new Error("VERCEL_TOKEN and VERCEL_PROJECT_NAME are required when DEPLOY_PROVIDER=vercel");
  }

  const endpoint = new URL("https://api.vercel.com/v13/deployments");
  if (runtimeConfig.vercelTeamId) {
    endpoint.searchParams.set("teamId", runtimeConfig.vercelTeamId);
  }

  const response = await fetch(endpoint.toString(), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${runtimeConfig.vercelToken}`
    },
    body: JSON.stringify({
      name: runtimeConfig.vercelProjectName,
      target: runtimeConfig.vercelTarget,
      project: runtimeConfig.vercelProjectName,
      files: toVercelFilePayload(files),
      projectSettings: {
        framework: null
      },
      gitSource: null,
      meta: {
        projectId
      }
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Vercel deploy failed: ${response.status} ${errorText}`);
  }

  const payload = (await response.json()) as { url?: string };
  if (!payload.url) {
    throw new Error("Vercel deploy response missing url");
  }

  const deployUrl = payload.url.startsWith("http") ? payload.url : `https://${payload.url}`;
  return { provider: "vercel", url: deployUrl };
}

function deployMock(projectId: string): DeploymentResult {
  return {
    provider: "mock",
    url: `https://vibe-leme.pages.dev/site/${projectId}`
  };
}

export async function deployGeneratedSite(
  projectId: string,
  files: GeneratedFiles
): Promise<DeploymentResult> {
  if (runtimeConfig.deployProvider === "vercel") {
    return deployToVercel(projectId, files);
  }
  return deployMock(projectId);
}
