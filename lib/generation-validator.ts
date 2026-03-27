import { GeneratedFiles, ValidationResult } from "@/lib/project-types";

const bannedPatterns: Array<{ pattern: RegExp; issue: string }> = [
  { pattern: /<script[^>]+src\s*=\s*["']https?:\/\//gi, issue: "External script sources are not allowed" },
  { pattern: /<iframe/gi, issue: "Nested iframe is not allowed" },
  { pattern: /eval\s*\(/gi, issue: "eval() is not allowed" },
  { pattern: /new\s+Function\s*\(/gi, issue: "new Function() is not allowed" },
  { pattern: /document\.cookie/gi, issue: "Cookie access is not allowed" },
  {
    pattern: /localStorage\.(setItem|getItem)\(/gi,
    issue: "Direct localStorage access is not allowed in generated code"
  },
  { pattern: /fetch\s*\(\s*["']https?:\/\//gi, issue: "Direct external fetch calls are not allowed" }
];

function validateCoreStructure(files: GeneratedFiles) {
  const issues: string[] = [];

  if (!/<!doctype html>/i.test(files.html)) {
    issues.push("Missing doctype in HTML");
  }
  if (!/<html[\s>]/i.test(files.html) || !/<\/html>/i.test(files.html)) {
    issues.push("Missing html root element");
  }
  if (!/<body[\s>]/i.test(files.html) || !/<\/body>/i.test(files.html)) {
    issues.push("Missing body element");
  }
  if (!files.css.trim()) {
    issues.push("Empty CSS output");
  }
  if (!files.js.trim()) {
    issues.push("Empty JS output");
  }

  return issues;
}

function validateSize(files: GeneratedFiles) {
  const issues: string[] = [];
  if (files.html.length > 140_000) {
    issues.push("HTML output is too large");
  }
  if (files.css.length > 80_000) {
    issues.push("CSS output is too large");
  }
  if (files.js.length > 80_000) {
    issues.push("JS output is too large");
  }
  return issues;
}

function validateSecurity(files: GeneratedFiles) {
  const joined = `${files.html}\n${files.css}\n${files.js}`;
  const issues: string[] = [];
  for (const item of bannedPatterns) {
    if (item.pattern.test(joined)) {
      issues.push(item.issue);
    }
  }
  return issues;
}

export function validateGeneratedFiles(files: GeneratedFiles): ValidationResult {
  const issues = [...validateCoreStructure(files), ...validateSize(files), ...validateSecurity(files)];

  return {
    ok: issues.length === 0,
    issues
  };
}

export function autoRepairGeneratedFiles(files: GeneratedFiles): GeneratedFiles {
  let html = files.html;
  const css = files.css;
  let js = files.js;

  html = html.replace(/<script[^>]+src\s*=\s*["']https?:\/\/[^>]*><\/script>/gi, "");
  html = html.replace(/<iframe[\s\S]*?<\/iframe>/gi, "");

  js = js.replace(/eval\s*\(/gi, "/* blocked_eval( */(");
  js = js.replace(/new\s+Function\s*\(/gi, "/* blocked_new_function( */(");
  js = js.replace(/document\.cookie/gi, "/* blocked_cookie_access */ null");
  js = js.replace(/localStorage\.(setItem|getItem)\(/gi, "/* blocked_storage_access( */(");
  js = js.replace(
    /fetch\s*\(\s*["']https?:\/\/[^"']+["']\s*\)/gi,
    "Promise.resolve(new Response('{}'))"
  );

  if (!/<!doctype html>/i.test(html)) {
    html = `<!doctype html>\n${html}`;
  }

  if (!/<style>/i.test(html) && css.trim()) {
    html = html.replace(/<\/head>/i, `<style>${css}</style>\n</head>`);
  }

  if (!/<script>/i.test(html) && js.trim()) {
    html = html.replace(/<\/body>/i, `<script>${js}</script>\n</body>`);
  }

  return { html, css, js };
}

