import { Language } from "@/lib/i18n";
import { GeneratedFiles, NormalizedSpec } from "@/lib/project-types";

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function themePalette(theme: NormalizedSpec["theme"]) {
  if (theme === "bold") {
    return {
      accent: "#0866ff",
      accent2: "#00b894",
      panel: "#ffffff",
      bgStart: "#d8ebff",
      bgEnd: "#e7f8ff"
    };
  }
  if (theme === "playful") {
    return {
      accent: "#ff6b35",
      accent2: "#4f46e5",
      panel: "#ffffff",
      bgStart: "#fff0d8",
      bgEnd: "#fde8ff"
    };
  }
  return {
    accent: "#1f7bf6",
    accent2: "#1ca86a",
    panel: "#ffffff",
    bgStart: "#dfeaff",
    bgEnd: "#edf4ff"
  };
}

function localeCopy(language: Language) {
  return language === "zh"
    ? {
        whyTitle: "为什么选择我们",
        audienceTitle: "适用人群",
        monetizationTitle: "变现方式",
        ctaHint: "无需开发经验，今天就发布"
      }
    : {
        whyTitle: "Why This Works",
        audienceTitle: "Who It Is For",
        monetizationTitle: "Monetization",
        ctaHint: "No coding required. Launch today."
      };
}

export function renderSiteFromSpec(spec: NormalizedSpec, language: Language): GeneratedFiles {
  const palette = themePalette(spec.theme);
  const copy = localeCopy(language);

  const sectionHtml = spec.sections
    .slice(0, 4)
    .map(
      (section) => `
        <article class="feature-item">
          <h3>${escapeHtml(section.title)}</h3>
          <p>${escapeHtml(section.description)}</p>
        </article>`
    )
    .join("\n");

  const monetizationHtml = spec.monetization
    .slice(0, 4)
    .map((item) => `<li>${escapeHtml(item)}</li>`)
    .join("\n");

  const css = `:root {
  --text: #172b44;
  --muted: #52657d;
  --accent: ${palette.accent};
  --accent-2: ${palette.accent2};
  --panel: ${palette.panel};
  --line: rgba(72, 105, 143, 0.2);
}
* { box-sizing: border-box; }
body {
  margin: 0;
  color: var(--text);
  background: radial-gradient(circle at 0% 0%, ${palette.bgStart}, ${palette.bgEnd} 52%, #eef4ff);
  font-family: "Segoe UI", "PingFang SC", sans-serif;
}
.page {
  width: min(1040px, 92%);
  margin: 64px auto;
}
.hero {
  background: var(--panel);
  border: 1px solid var(--line);
  border-radius: 24px;
  padding: clamp(24px, 4vw, 56px);
  box-shadow: 0 16px 46px rgba(24, 52, 96, 0.13);
}
.badge {
  display: inline-flex;
  align-items: center;
  padding: 8px 14px;
  border-radius: 999px;
  background: rgba(31, 123, 246, 0.12);
  color: var(--accent);
  font-weight: 700;
  font-size: 0.85rem;
}
h1 {
  margin: 16px 0 8px;
  font-size: clamp(2rem, 4vw, 3rem);
  line-height: 1.16;
}
.subtitle {
  margin: 0;
  color: var(--muted);
  line-height: 1.7;
}
.primary {
  margin-top: 20px;
  border: 0;
  border-radius: 12px;
  padding: 13px 20px;
  background: linear-gradient(135deg, var(--accent), var(--accent-2));
  color: #fff;
  font-weight: 800;
  cursor: pointer;
}
.hint {
  margin-top: 10px;
  color: var(--muted);
}
.grid {
  margin-top: 18px;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}
.feature-item {
  padding: 16px;
  background: #f9fbff;
  border: 1px solid var(--line);
  border-radius: 14px;
}
.feature-item h3 {
  margin: 0;
  font-size: 1rem;
}
.feature-item p {
  margin: 8px 0 0;
  color: var(--muted);
  line-height: 1.6;
}
.bottom {
  margin-top: 16px;
  display: grid;
  grid-template-columns: 1.2fr 1fr;
  gap: 12px;
}
.box {
  padding: 16px;
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 14px;
}
.box h2 {
  margin: 0 0 10px;
  font-size: 1rem;
}
.box p,
.box li {
  color: var(--muted);
  line-height: 1.6;
}
@media (max-width: 800px) {
  .grid,
  .bottom {
    grid-template-columns: 1fr;
  }
}`;

  const js = `document.querySelector('.primary')?.addEventListener('click', () => {
  const target = document.querySelector('#cta-result');
  if (!target) return;
  target.textContent = '${language === "zh" ? "已为你准备好下一步操作" : "Your next step is now ready"}';
});`;

  const html = `<!doctype html>
<html lang="${language}">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(spec.pageTitle)}</title>
    <style>${css}</style>
  </head>
  <body>
    <main class="page">
      <section class="hero">
        <span class="badge">vibe-leme</span>
        <h1>${escapeHtml(spec.heroTitle)}</h1>
        <p class="subtitle">${escapeHtml(spec.heroSubtitle)}</p>
        <button class="primary">${escapeHtml(spec.ctaLabel)}</button>
        <p id="cta-result" class="hint">${escapeHtml(copy.ctaHint)}</p>
        <div class="grid">
          ${sectionHtml}
        </div>
        <div class="bottom">
          <article class="box">
            <h2>${escapeHtml(copy.audienceTitle)}</h2>
            <p>${escapeHtml(spec.audience)}</p>
          </article>
          <article class="box">
            <h2>${escapeHtml(copy.monetizationTitle)}</h2>
            <ul>${monetizationHtml}</ul>
          </article>
        </div>
      </section>
    </main>
    <script>${js}</script>
  </body>
</html>`;

  return { html, css, js };
}
