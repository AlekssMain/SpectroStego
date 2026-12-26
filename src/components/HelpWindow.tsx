import { useEffect, useRef, useState } from "react";
import { APP_VERSION } from "../lib/defaults";
import { HELP_SECTION_IDS, type HelpSectionId } from "../lib/helpSchema";
import { HelpArticle } from "../lib/helpContent";
import { normalizeLanguage, useI18n } from "../i18n";

export function HelpWindow() {
  const { t, help, setLanguage } = useI18n();
  const [activeId, setActiveId] = useState<HelpSectionId>(HELP_SECTION_IDS[0]);
  const mainRef = useRef<HTMLElement>(null);
  const active = help[activeId];

  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 });
  }, [activeId]);

  useEffect(() => {
    document.title = t("SpectroStego: Help");
  }, [t]);

  useEffect(() => {
    const onLocale = (event: Event) => {
      const next = normalizeLanguage((event as CustomEvent<unknown>).detail);
      if (next) setLanguage(next);
    };
    window.addEventListener("spectrostego-locale", onLocale);
    return () => window.removeEventListener("spectrostego-locale", onLocale);
  }, [setLanguage]);

  return (
    <div className="help-shell">
      <header className="help-top">
        <div className="help-brand">
          <div className="brand-mark" aria-hidden="true"><i /><i /><i /><i /></div>
          <div>
            <strong>SpectroStego</strong>
            <span>{t("Help")}</span>
          </div>
        </div>
        <span className="help-version numeric">v{APP_VERSION}</span>
      </header>
      <div className="help-layout">
        <nav className="help-nav" aria-label={t("Help sections")}>
          {HELP_SECTION_IDS.map((id, index) => {
            const selected = id === activeId;
            return (
              <button
                key={id}
                type="button"
                className={`help-menu-btn ${selected ? "is-active" : ""}`}
                aria-current={selected ? "page" : undefined}
                onClick={() => setActiveId(id)}
              >
                <span className="help-menu-index numeric">{String(index + 1).padStart(2, "0")}</span>
                <span>{help[id].title}</span>
              </button>
            );
          })}
        </nav>
        <main className="help-main" ref={mainRef} tabIndex={-1}>
          <article className="help-content" key={activeId}>
            <HelpArticle section={active} />
          </article>
        </main>
      </div>
    </div>
  );
}
