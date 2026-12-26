import { useEffect, useState } from "react";
import type { ExportFormat, ExportSettings, LoadedAudio, Project, RenderMeta } from "../types";
import { formatBytes, formatTime, signed, sourceStem } from "../lib/defaults";
import { Modal } from "./Modal";
import { Segmented, SelectField } from "./controls";
import { MetadataEditor } from "./MetadataEditor";
import { Icon } from "./Icon";

export function ExportModal({
  open,
  project,
  loaded,
  meta,
  exporting,
  bypassActive,
  onClose,
  onSettingsChange,
  onExport,
}: {
  open: boolean;
  project: Project;
  loaded: LoadedAudio | null;
  meta: RenderMeta | null;
  exporting: boolean;
  bypassActive: boolean;
  onClose: () => void;
  onSettingsChange: (settings: ExportSettings) => void;
  onExport: (settings: ExportSettings) => Promise<boolean>;
}) {
  const settings = project.exportSettings;
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (open) setError(null);
  }, [open]);
  const suggested = `${sourceStem(loaded?.path, loaded?.name ? sourceStem(loaded.name, "spectro") : "spectro")}_encoded.${settings.format}`;
  const change = (patch: Partial<ExportSettings>) => onSettingsChange({ ...settings, ...patch });
  const approximateBytes = meta ? Math.round(meta.durationSec * settings.sampleRate * 2 * (settings.bitDepth / 8) * (settings.format === "flac" ? 0.62 : 1)) : 0;
  const activeLayers = project.layers.filter((l) => l.kind !== "none" && !l.muted).length;
  return (
    <Modal
      open={open}
      title="Экспорт микса"
      subtitle={
        bypassActive
          ? "Bypass активен: экспортируется обработанная подложка без встроенных слоёв."
          : activeLayers === 0
            ? "Активных слоёв нет: экспортируется чистая обработанная подложка."
            : "Готовый файл содержит подложку, все активные слои и мягкий лимитер."
      }
      onClose={onClose}
      width={640}
      closeDisabled={exporting}
      footer={
        <>
          <span className="modal-foot-note">Пик микса: {meta ? `${signed(meta.truePeakDb, 2)} dBFS` : "…"}</span>
          <div className="modal-foot-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={exporting}>Отмена</button>
            <button
              type="button"
              className="btn btn-primary"
              disabled={exporting || !loaded}
              onClick={async () => {
                setError(null);
                try {
                  await onExport(settings);
                } catch (e) {
                  setError(String(e));
                }
              }}
            >
              <Icon name="download" size={16} />
              {exporting ? "Кодируем и очищаем…" : `Экспортировать ${settings.format.toUpperCase()}`}
            </button>
          </div>
        </>
      }
    >
      <div className="export-form">
        {bypassActive && (
          <div className="inline-notice" role="status">
            <Icon name="mute" size={16} />
            <span>Bypass активен: будет экспортирована только обработанная подложка без слоёв. Выключите Bypass, чтобы экспортировать микс.</span>
          </div>
        )}
        {!bypassActive && activeLayers === 0 && (
          <div className="inline-notice" role="status">
            <Icon name="info" size={16} />
            <span>Активных слоёв нет: будет экспортирована чистая обработанная подложка.</span>
          </div>
        )}
        <section>
          <h3>Формат и качество</h3>
          <div className="form-grid-3">
            <div className="select-field">
              <span className="field-label">Формат</span>
              <Segmented<ExportFormat>
                ariaLabel="Формат экспорта"
                value={settings.format}
                onChange={(format) => change({ format })}
                options={[
                  { value: "flac", label: "FLAC", title: "FLAC без потерь" },
                  { value: "wav", label: "WAV", title: "WAV PCM" },
                ]}
              />
              <p className="hint">{settings.format === "flac" ? "FLAC без потерь, рекомендуется для ARG." : "WAV PCM, без сжатия."}</p>
            </div>
            <SelectField label="Глубина" value={settings.bitDepth} onChange={(v) => change({ bitDepth: Number(v) as 16 | 24 })}>
              <option value={16}>16 бит</option>
              <option value={24}>24 бита</option>
            </SelectField>
            <SelectField label="Частота" value={settings.sampleRate} onChange={(v) => change({ sampleRate: Number(v) as 44100 | 48000 })}>
              <option value={44100}>44 100 Гц</option>
              <option value={48000}>48 000 Гц</option>
            </SelectField>
          </div>
          <div className="export-target">
            <div className="export-target-row">
              <span>Предлагаемое имя</span>
              <strong className="mono">{suggested}</strong>
            </div>
            <div className="export-target-meta">
              <span><Icon name="lock" size={13} /> Исходник защищён от перезаписи</span>
              <span>Длительность {meta ? formatTime(meta.durationSec, false) : "…"} · ориентир {approximateBytes ? formatBytes(approximateBytes) : "…"}</span>
            </div>
          </div>
        </section>
        <section>
          <h3>Метаданные</h3>
          <MetadataEditor settings={settings} onChange={onSettingsChange} compact />
        </section>
        {error && <div className="inline-error" role="alert"><Icon name="warning" size={16} /> {error}</div>}
      </div>
    </Modal>
  );
}
