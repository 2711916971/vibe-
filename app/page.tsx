"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/components/language-provider";
import { TopNav } from "@/components/top-nav";

export default function HomePage() {
  const { language, t } = useLanguage();
  const router = useRouter();
  const [prompt, setPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isGenerating) {
      setStepIndex(0);
      return;
    }

    const timer = window.setInterval(() => {
      setStepIndex((prev) => (prev + 1) % t.progress.steps.length);
    }, 900);

    return () => window.clearInterval(timer);
  }, [isGenerating, t.progress.steps.length]);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalizedPrompt = prompt.trim();
    if (!normalizedPrompt) {
      setError(t.common.emptyPrompt);
      return;
    }

    setError(null);
    setIsGenerating(true);

    try {
      const response = await fetch("/api/projects", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          prompt: normalizedPrompt,
          language
        })
      });

      if (!response.ok) {
        throw new Error("request failed");
      }

      const payload = (await response.json()) as { id: string };
      router.push(`/result/${payload.id}`);
    } catch {
      setIsGenerating(false);
      setError(t.common.createFailed);
    }
  };

  return (
    <main className="page-shell">
      <section className="glass-board">
        <TopNav />

        <form className="hero" onSubmit={submit}>
          <h1>{t.hero.title}</h1>
          <p>{t.hero.subtitle}</p>

          <textarea
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            placeholder={t.hero.placeholder}
            rows={4}
          />

          <div className="example-row">
            <span>{t.hero.examplesLabel}</span>
            {t.hero.examples.map((example) => (
              <button key={example} type="button" className="chip" onClick={() => setPrompt(example)}>
                {example}
              </button>
            ))}
          </div>

          <button type="submit" className="primary-btn" disabled={isGenerating}>
            {t.hero.generate}
          </button>

          {error ? <p className="error-text">{error}</p> : null}
        </form>

        <section className="featured">
          <h2>{t.featured.title}</h2>
          <div className="feature-grid">
            {t.featured.cards.map((card) => (
              <article key={card.title} className="feature-card">
                <h3>{card.title}</h3>
                <p>{card.owner}</p>
                <strong>{card.profit}</strong>
              </article>
            ))}
          </div>
        </section>

        <footer className="flow-row">
          {t.footerFlow.map((label) => (
            <div key={label}>{label}</div>
          ))}
        </footer>
      </section>

      {isGenerating ? (
        <div className="progress-backdrop">
          <section className="progress-modal">
            <div className="spinner" />
            <h3>{t.progress.title}</h3>
            <ol>
              {t.progress.steps.map((step, index) => (
                <li key={step} className={index === stepIndex ? "current" : ""}>
                  {step}
                </li>
              ))}
            </ol>
            <button type="button" onClick={() => setIsGenerating(false)}>
              {t.progress.cancel}
            </button>
          </section>
        </div>
      ) : null}
    </main>
  );
}
