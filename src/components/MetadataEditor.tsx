import type { ExportSettings, TagEntry } from "../types";
import { IconButton, Toggle } from "./controls";
import { Icon } from "./Icon";

export const TAG_KEYS = [
  { value: "TITLE", label: "Название" },
  { value: "ARTIST", label: "Исполнитель" },
  { value: "ALBUM", label: "Альбом" },
  { value: "COMMENT", label: "Комментарий" },
  { value: "GENRE", label: "Жанр" },
  { value: "DATE", label: "Год" },
  { value: "TRACKNUMBER", label: "Номер трека" },
  { value: "ENCODER", label: "Кодировщик" },
  { value: "DESCRIPTION", label: "Описание" },
  { value: "COPYRIGHT", label: "Правообладатель" },
];

export function MetadataEditor({
  settings,
  onChange,
  compact = false,
}: {
  settings: ExportSettings;
  onChange: (next: ExportSettings) => void;
  compact?: boolean;
}) {
  const setTag = (index: number, patch: Partial<TagEntry>) => {
    onChange({ ...settings, tags: settings.tags.map((t, i) => (i === index ? { ...t, ...patch } : t)) });
  };
  return (
    <div className={`metadata-editor ${compact ? "is-compact" : ""}`}>
      <Toggle
        checked={settings.stripMetadata}
        onChange={(v) => onChange({ ...settings, stripMetadata: v })}
        label="Удалить все метаданные"
        hint="Полная зачистка исходника: исполнитель, название, альбом, обложка, кодировщик и служебные теги. Исходный файл не изменяется."
      />
      <div className="metadata-extra">
        <div className="metadata-heading">
          <span>Пользовательские теги</span>
          <span className="hint-inline">необязательно</span>
        </div>
        <p className="hint">
          {settings.stripMetadata
            ? "Записываются поверх очищенного файла. Удобно для ложного следа или подсказки."
            : "Исходные теги сохраняются, совпадающие ключи заменяются новыми значениями."}
        </p>
        {settings.tags.length > 0 && (
          <div className="tag-table" role="group" aria-label="Пользовательские теги">
            {settings.tags.map((tag, index) => (
              <div className="tag-row" key={index}>
                <label className="sr-only" htmlFor={`tag-key-${compact ? "c" : "f"}-${index}`}>Ключ тега {index + 1}</label>
                <div className="select-wrap tag-key-wrap">
                  <select
                    id={`tag-key-${compact ? "c" : "f"}-${index}`}
                    value={tag.key}
                    onChange={(e) => setTag(index, { key: e.target.value })}
                  >
                    {TAG_KEYS.map((k) => <option key={k.value} value={k.value}>{k.label}</option>)}
                    {!TAG_KEYS.some((k) => k.value === tag.key) && <option value={tag.key}>{tag.key}</option>}
                  </select>
                  <span className="select-chevron"><Icon name="chevron" size={13} /></span>
                </div>
                <label className="sr-only" htmlFor={`tag-val-${compact ? "c" : "f"}-${index}`}>Значение тега {index + 1}</label>
                <input
                  id={`tag-val-${compact ? "c" : "f"}-${index}`}
                  className="text-input"
                  type="text"
                  value={tag.value}
                  placeholder="Значение"
                  onChange={(e) => setTag(index, { value: e.target.value })}
                />
                <IconButton
                  icon="trash"
                  label={`Удалить тег ${index + 1}`}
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
          <Icon name="plus" size={14} /> Добавить тег
        </button>
      </div>
    </div>
  );
}
