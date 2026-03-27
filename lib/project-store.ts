import { deployGeneratedSite } from "@/lib/deploy-provider";
import {
  generateFilesFromSpec,
  normalizePromptToSpec,
  repairGeneratedFiles
} from "@/lib/generation-pipeline";
import { validateGeneratedFiles } from "@/lib/generation-validator";
import {
  persistDeployment,
  persistGenerationAttempt,
  persistProjectSnapshot
} from "@/lib/persistence";
import { ProjectLog, ProjectRecord } from "@/lib/project-types";
import { Language } from "@/lib/i18n";
import { runtimeConfig } from "@/lib/runtime-config";

const projects = new Map<string, ProjectRecord>();
const projectLogs = new Map<string, ProjectLog[]>();

function nowIso() {
  return new Date().toISOString();
}

function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function addLog(projectId: string, level: ProjectLog["level"], message: string) {
  const current = projectLogs.get(projectId) ?? [];
  current.push({
    projectId,
    level,
    message,
    createdAt: nowIso()
  });
  projectLogs.set(projectId, current);
}

async function syncProject(record: ProjectRecord) {
  record.updatedAt = nowIso();
  projects.set(record.id, record);
  await persistProjectSnapshot(record).catch(() => {
    addLog(record.id, "warn", "Project snapshot persistence failed");
  });
}

async function failProject(record: ProjectRecord, message: string) {
  record.status = "failed";
  record.step = "failed";
  record.error = message;
  await syncProject(record);
  addLog(record.id, "error", message);
}

async function runGenerationPipeline(record: ProjectRecord) {
  record.step = "normalizing";
  await syncProject(record);
  addLog(record.id, "info", "Normalizing prompt");

  const spec = await normalizePromptToSpec(record.prompt, record.language);

  record.step = "generating";
  await syncProject(record);
  addLog(record.id, "info", "Generating initial site files");

  let files = await generateFilesFromSpec(record.prompt, record.language, spec);
  let attempt = 1;
  const maxAttempts = runtimeConfig.maxRepairAttempts + 1;

  while (attempt <= maxAttempts) {
    record.step = "validating";
    record.attempts = attempt;
    await syncProject(record);

    const validation = validateGeneratedFiles(files);

    if (validation.ok) {
      record.issues = [];
      await persistGenerationAttempt({
        project_id: record.id,
        attempt,
        issues: [],
        status: "passed"
      }).catch(() => {
        addLog(record.id, "warn", "Generation attempt persistence failed");
      });
      break;
    }

    record.issues = validation.issues;
    await persistGenerationAttempt({
      project_id: record.id,
      attempt,
      issues: validation.issues,
      status: "failed"
    }).catch(() => {
      addLog(record.id, "warn", "Generation attempt persistence failed");
    });

    addLog(record.id, "warn", `Validation failed at attempt ${attempt}: ${validation.issues.join("; ")}`);

    if (attempt >= maxAttempts) {
      throw new Error(`Validation failed after ${attempt} attempts`);
    }

    record.step = "repairing";
    await syncProject(record);

    files = await repairGeneratedFiles(record.prompt, record.language, spec, files, validation.issues);
    attempt += 1;
  }

  record.step = "deploying";
  await syncProject(record);
  addLog(record.id, "info", "Deploying generated files");

  const deployment = await deployGeneratedSite(record.id, files);

  record.files = files;
  record.deployUrl = deployment.url;
  record.status = "ready";
  record.step = "completed";
  record.error = null;
  await syncProject(record);

  await persistDeployment({
    project_id: record.id,
    provider: deployment.provider,
    url: deployment.url,
    status: "succeeded",
    error: null
  }).catch(() => {
    addLog(record.id, "warn", "Deployment persistence failed");
  });

  addLog(record.id, "info", `Deployment succeeded via ${deployment.provider}`);
}

async function runWithTimeout(record: ProjectRecord) {
  const timeoutPromise = new Promise<never>((_resolve, reject) => {
    setTimeout(() => reject(new Error("Pipeline timed out after 60 seconds")), runtimeConfig.pipelineTimeoutMs);
  });

  try {
    await Promise.race([runGenerationPipeline(record), timeoutPromise]);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Project pipeline failed";

    await persistDeployment({
      project_id: record.id,
      provider: runtimeConfig.deployProvider,
      url: null,
      status: "failed",
      error: message
    }).catch(() => {
      addLog(record.id, "warn", "Deployment failure persistence failed");
    });

    await failProject(record, message);
  }
}

export function createProject(prompt: string, language: Language): ProjectRecord {
  const timestamp = nowIso();
  const record: ProjectRecord = {
    id: createId(),
    prompt,
    language,
    status: "processing",
    step: "queued",
    deployUrl: null,
    createdAt: timestamp,
    updatedAt: timestamp,
    error: null,
    files: null,
    attempts: 0,
    issues: []
  };

  projects.set(record.id, record);
  addLog(record.id, "info", "Project created");
  void syncProject(record);
  void runWithTimeout(record);

  return record;
}

export function getProject(id: string) {
  return projects.get(id) ?? null;
}

export function getProjectLogs(id: string) {
  return projectLogs.get(id) ?? [];
}
