"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { TopNav } from "@/components/top-nav";
import { useLanguage } from "@/components/language-provider";

type ProjectStep =
  | "queued"
  | "normalizing"
  | "generating"
  | "validating"
  | "repairing"
  | "deploying"
  | "completed"
  | "failed";

type ProjectPayload = {
  id: string;
  prompt: string;
  status: "processing" | "ready" | "failed";
  step: ProjectStep;
  deployUrl: string | null;
  attempts: number;
  issues: string[];
  error: string | null;
  files: {
    html: string;
    css: string;
    js: string;
  } | null;
};

export default function ResultPage() {
  const params = useParams<{ id: string }>();
  const { t } = useLanguage();
  const [project, setProject] = useState<ProjectPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copyTip, setCopyTip] = useState("");

  const projectId = useMemo(() => params?.id ?? "", [params]);

  useEffect(() => {
    if (!projectId) {
      return;
    }

    let active = true;
    let pollTimer: number | undefined;

    const fetchProject = async () => {
      try {
        const response = await fetch(`/api/projects/${projectId}`, { cache: "no-store" });
        if (!response.ok) {
          throw new Error("failed");
        }

        const payload = (await response.json()) as ProjectPayload;
        if (!active) {
          return;
        }

        setProject(payload);
        setError(null);
        setLoading(false);

        if (payload.status === "processing") {
          pollTimer = window.setTimeout(fetchProject, 1200);
        }
      } catch {
        if (!active) {
          return;
        }
        setError(t.common.projectNotFound);
        setLoading(false);
      }
    };

    fetchProject();

    return () => {
      active = false;
      if (pollTimer) {
        window.clearTimeout(pollTimer);
      }
    };
  }, [projectId, t.common.projectNotFound]);

  const copyLink = async () => {
    if (!project?.deployUrl) {
      return;
    }
    try {
      await navigator.clipboard.writeText(project.deployUrl);
      setCopyTip(t.common.copySuccess);
      window.setTimeout(() => setCopyTip(""), 1200);
    } catch {
      setCopyTip(t.common.copyFailed);
      window.setTimeout(() => setCopyTip(""), 1200);
    }
  };

  const statusText =
    project?.status === "ready"
      ? t.result.statusReady
      : project?.status === "failed"
        ? t.result.statusFailed
        : t.result.statusProcessing;

  const stepLabel = project ? t.result.pipelineSteps[project.step] : "";

  return (
    <main className="page-shell">
      <section className="glass-board result-board">
        <TopNav />

        <div className="result-header">
          <Link href="/">{t.common.backHome}</Link>
          <span className={`status-pill ${project?.status ?? "processing"}`}>{statusText}</span>
        </div>

        {loading ? <p className="state-text">{t.common.loading}</p> : null}
        {error ? <p className="error-text">{error}</p> : null}

        {!loading && !error && project ? (
          <section className="result-grid">
            <article className="preview-panel">
              <header>
                <strong>{t.result.title}</strong>
              </header>

              {project.files?.html ? (
                <iframe title="generated-preview" sandbox="allow-scripts" srcDoc={project.files.html} />
              ) : (
                <div className="empty-preview">{t.common.loading}</div>
              )}
            </article>

            <aside className="control-panel">
              <div className="control-card">
                <h4>{t.result.pipelineTitle}</h4>
                <p>
                  {t.result.currentStepLabel}: <strong>{stepLabel}</strong>
                </p>
                <p>
                  {t.result.attemptLabel}: <strong>{project.attempts || 0}</strong>
                </p>
                {project.issues.length > 0 ? (
                  <>
                    <p>{t.result.issuesLabel}:</p>
                    <ul>
                      {project.issues.slice(0, 3).map((issue) => (
                        <li key={issue}>{issue}</li>
                      ))}
                    </ul>
                  </>
                ) : null}
                {project.error ? (
                  <p>
                    {t.result.errorLabel}: {project.error}
                  </p>
                ) : null}
                <a href={`/api/projects/${project.id}/artifact`} target="_blank" rel="noreferrer">
                  {t.result.viewArtifact}
                </a>
              </div>

              <div className="control-card">
                <label>{t.result.siteLink}</label>
                <input readOnly value={project.deployUrl ?? "..."} />
                <div className="button-row">
                  <button type="button" onClick={copyLink}>
                    {t.result.copy}
                  </button>
                  <button type="button">{t.result.share}</button>
                </div>
                {copyTip ? <small>{copyTip}</small> : null}
              </div>

              <div className="control-card">
                <h4>{t.result.startEarning}</h4>
                <ol>
                  {t.result.earningSteps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
                <button type="button" className="primary-btn small">
                  {t.result.configure}
                </button>
                <div className="button-row split">
                  <button type="button">{t.result.editDesign}</button>
                  <button type="button" className="danger-btn">
                    {t.result.deleteSite}
                  </button>
                </div>
              </div>

              <div className="control-card">
                <h4>{t.result.paymentMethod}</h4>
                <div className="button-row split">
                  <button type="button">{t.result.connectStripe}</button>
                  <button type="button">{t.result.connectPaypal}</button>
                </div>
              </div>

              <div className="control-card">
                <h4>{t.result.productDetails}</h4>
                <input placeholder={t.result.productName} />
                <input placeholder={t.result.price} />
                <textarea placeholder={t.result.description} rows={3} />
              </div>

              <div className="control-card">
                <h4>{t.result.marketing}</h4>
                <label className="check-row">
                  <input type="checkbox" defaultChecked />
                  {t.result.enableAffiliates}
                </label>
                <button type="button">{t.result.generatePosts}</button>
                <button type="button" className="primary-btn small">
                  {t.result.savePublish}
                </button>
              </div>
            </aside>
          </section>
        ) : null}
      </section>
    </main>
  );
}
