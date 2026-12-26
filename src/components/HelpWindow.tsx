import { useEffect, useRef, useState } from "react";
import { APP_VERSION } from "../lib/defaults";
import { HELP_SECTIONS } from "../lib/helpContent";

export function HelpWindow() {
  const [activeId, setActiveId] = useState(HELP_SECTIONS[0].id);
  const mainRef = useRef<HTMLElement>(null);
  const active = HELP_SECTIONS.find((section) => section.id === activeId) ?? HELP_SECTIONS[0];

  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 });
  }, [activeId]);

  return (
    <div className="help-shell">
      <header className="help-top">
        <div className="help-brand">
          <div className="brand-mark" aria-hidden="true"><i /><i /><i /><i /></div>
          <div>
            <strong>SpectroStego</strong>
            <span>Справка</span>
          </div>
        </div>
        <span className="help-version numeric">v{APP_VERSION}</span>
      </header>
      <div className="help-layout">
        <nav className="help-nav" aria-label="Разделы справки">
          {HELP_SECTIONS.map((section, index) => {
            const selected = section.id === activeId;
            return (
              <button
                key={section.id}
                type="button"
                className={`help-menu-btn ${selected ? "is-active" : ""}`}
                aria-current={selected ? "page" : undefined}
                onClick={() => setActiveId(section.id)}
              >
                <span className="help-menu-index numeric">{String(index + 1).padStart(2, "0")}</span>
                <span>{section.title}</span>
              </button>
            );
          })}
        </nav>
        <main className="help-main" ref={mainRef} tabIndex={-1}>
          <article className="help-content" key={active.id}>
            {active.content}
          </article>
        </main>
      </div>
    </div>
  );
}
