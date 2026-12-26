import type { ExportSettings, TagEntry } from "../types";
import { IconButton, Toggle } from "./controls";
import { Icon } from "./Icon";
import { useI18n } from "../i18n";

export const TAG_KEYS = [
  { value: "TITLE", label: "Title" },
  { value: "ARTIST", label: "Artist" },
  { value: "ALBUM", label: "Album" },
  { value: "COMMENT", label: "Comment" },
  { value: "GENRE", label: "Genre" },
  { value: "DATE", label: "Year" },
  { value: "TRACKNUMBER", label: "Track number" },
  { value: "ENCODER", label: "Encoder" },
  { value: "DESCRIPTION", label: "Description" },
  { value: "COPYRIGHT", label: "Copyright" },
] as const;

export function MetadataEditor({
  settings,
  onChange,
  compact = false,
}: {
  settings: ExportSettings;
  onChange: (next: ExportSettings) => void;
  compact?: boolean;
}) {
  const { t } = useI18n();
  const setTag = (index: number, patch: Partial<TagEntry>) => {
    onChange({ ...settings, tags: settings.tags.map((t, i) => (i === index ? { ...t, ...patch } : t)) });
  };
  return (
    <div className={`metadata-editor ${compact ? "is-compact" : ""}`}>
      <Toggle
        checked={settings.stripMetadata}
        onChange={(v) => onChange({ ...settings, stripMetadata: v })}
        label={t("Remove all metadata")}
        hint={t("Full cleanup of the source: artist, title, album, cover art, encoder and service tags. The source file is not changed.")}
      />
      <div className="metadata-extra">
        <div className="metadata-heading">
          <span>{t("User tags")}</span>
          <span className="hint-inline">{t("optional")}</span>
        </div>
        <p className="hint">
          {settings.stripMetadata
            ? t("Written on top of the cleaned file. Useful for a decoy trail or a hint.")
            : t("Source tags are kept; matching keys are replaced by the new values.")}
        </p>
        {settings.tags.length > 0 && (
          <div className="tag-table" role="group" aria-label={t("User tags")}>
            {settings.tags.map((tag, index) => (
              <div className="tag-row" key={index}>
                <label className="sr-only" htmlFor={`tag-key-${compact ? "c" : "f"}-${index}`}>{t("Tag key {number}", { number: index + 1 })}</label>
                <div className="select-wrap tag-key-wrap">
                  <select
                    id={`tag-key-${compact ? "c" : "f"}-${index}`}
                    value={tag.key}
                    onChange={(e) => setTag(index, { key: e.target.value })}
                  >
                    {TAG_KEYS.map((k) => <option key={k.value} value={k.value}>{t(k.label)}</option>)}
                    {!TAG_KEYS.some((k) => k.value === tag.key) && <option value={tag.key}>{tag.key}</option>}
                  </select>
                  <span className="select-chevron"><Icon name="chevron" size={13} /></span>
                </div>
                <label className="sr-only" htmlFor={`tag-val-${compact ? "c" : "f"}-${index}`}>{t("Tag value {number}", { number: index + 1 })}</label>
                <input
                  id={`tag-val-${compact ? "c" : "f"}-${index}`}
                  className="text-input"
                  type="text"
                  value={tag.value}
                  placeholder={t("Value")}
                  onChange={(e) => setTag(index, { value: e.target.value })}
                />
                <IconButton
                  icon="trash"
                  label={t("Remove tag {number}", { number: index + 1 })}
                  onClick={() => onChange({ ...settings, tags: settings.tags.filter((_, i) => i !== index) })}
                />
              </div>
            ))}
          </div>
        )}
        <button
          type="button"
          className="btn btn-quiet btn-small"
          onClick={() => onChange({ ...settings, tags: [...settings.tags, { key: "COMMENT", value: "" }] })}
        >
          <Icon name="plus" size={14} /> {t("Add tag")}
        </button>
      </div>
    </div>
  );
}
