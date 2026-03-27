"use client";

import { useLanguage } from "@/components/language-provider";

export function LanguageSwitcher() {
  const { language, setLanguage, t } = useLanguage();

  return (
    <div className="lang-switcher">
      <span>{t.common.language}</span>
      <button
        type="button"
        className={language === "zh" ? "active" : ""}
        onClick={() => setLanguage("zh")}
      >
        中文
      </button>
      <button
        type="button"
        className={language === "en" ? "active" : ""}
        onClick={() => setLanguage("en")}
      >
        EN
      </button>
    </div>
  );
}
