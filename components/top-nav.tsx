"use client";

import Link from "next/link";
import { LanguageSwitcher } from "@/components/language-switcher";
import { useLanguage } from "@/components/language-provider";

export function TopNav() {
  const { t } = useLanguage();

  return (
    <header className="top-nav">
      <Link className="brand" href="/">
        {t.brand}
      </Link>
      <nav>
        <button type="button" className="nav-link-btn">
          {t.nav.mySites}
        </button>
        <button type="button" className="nav-link-btn">
          {t.nav.caseStudies}
        </button>
        <button type="button" className="nav-link-btn">
          {t.nav.upgrade}
        </button>
      </nav>
      <div className="nav-right">
        <LanguageSwitcher />
        <button type="button" className="ghost-btn">
          {t.nav.signIn}
        </button>
      </div>
    </header>
  );
}
