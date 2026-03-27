"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { defaultLanguage, Language, messages } from "@/lib/i18n";

type MessageBundle = (typeof messages)[Language];

type LanguageContextValue = {
  language: Language;
  setLanguage: (language: Language) => void;
  t: MessageBundle;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

const storageKey = "vibe-leme-language";

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>(defaultLanguage);

  useEffect(() => {
    const cached = window.localStorage.getItem(storageKey);
    if (cached === "zh" || cached === "en") {
      setLanguageState(cached);
    }
  }, []);

  const setLanguage = (value: Language) => {
    setLanguageState(value);
    window.localStorage.setItem(storageKey, value);
  };

  const contextValue = useMemo<LanguageContextValue>(
    () => ({
      language,
      setLanguage,
      t: messages[language]
    }),
    [language]
  );

  return <LanguageContext.Provider value={contextValue}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within LanguageProvider");
  }
  return context;
}
