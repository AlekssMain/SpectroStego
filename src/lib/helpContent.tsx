import type { ReactNode } from "react";
import type { HelpBlock, HelpSection } from "./helpSchema";
import { useI18n } from "../i18n";

function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*)/g).filter(Boolean).map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) return <strong key={index}>{part.slice(2, -2)}</strong>;
    return <span key={index}>{part}</span>;
  });
}

function blockView(block: HelpBlock, index: number, labels: { action: string; keys: string }) {
  switch (block.kind) {
    case "h2":
      return <h2 key={index}>{block.text}</h2>;
    case "p":
      return <p key={index} className={block.note ? "help-note" : undefined}>{inline(block.text)}</p>;
    case "ul":
      return <ul key={index}>{block.items.map((item, i) => <li key={i}>{inline(item)}</li>)}</ul>;
    case "steps":
      return (
        <ol key={index} className="help-steps">
          {block.items.map((item, i) => (
            <li key={i}>
              <strong>{item.title}</strong>
              {item.text && <p>{inline(item.text)}</p>}
            </li>
          ))}
        </ol>
      );
    case "keys":
      return (
        <table key={index} className="help-keys">
          <thead>
            <tr><th>{labels.action}</th><th>{labels.keys}</th></tr>
          </thead>
          <tbody>
            {block.rows.map((row, i) => <tr key={i}><td>{row.action}</td><td>{row.keys}</td></tr>)}
          </tbody>
        </table>
      );
  }
}

export function HelpArticle({ section }: { section: HelpSection }) {
  const { t } = useI18n();
  const labels = { action: t("Action"), keys: t("Control") };
  return (
    <>
      <h1>{section.title}</h1>
      {section.blocks.map((block, index) => blockView(block, index, labels))}
    </>
  );
}
