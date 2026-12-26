import { useEffect, useState } from "react";
import type { ExportFormat, ExportSettings, LoadedAudio, Project, RenderMeta } from "../types";
import { formatBytes, formatTime, signed, sourceStem } from "../lib/defaults";
import { Modal } from "./Modal";
import { Segmented, SelectField } from "./controls";
import { MetadataEditor } from "./MetadataEditor";
import { Icon } from "./Icon";
import { useI18n } from "../i18n";
import { localizeBackend } from "../i18n/backend";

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
  const { t } = useI18n();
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
      title={t("Mix export")}
      subtitle={
        bypassActive
          ? t("Bypass is active: the processed carrier is exported without embedded layers.")
          : activeLayers === 0
            ? t("No active layers: the clean processed carrier is exported.")
            : t("The output file contains the carrier, all active layers and the soft limiter.")
      }
      onClose={onClose}
      width={640}
      closeDisabled={exporting}
      footer={
        <>
          <span className="modal-foot-note">{t("Mix peak: {peak}", { peak: meta ? `${signed(meta.truePeakDb, 2)} dBFS` : "…" })}</span>
          <div className="modal-foot-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={exporting}>{t("Cancel")}</button>
            <button
              type="button"
              className="btn btn-primary"
              disabled={exporting || !loaded}
              onClick={async () => {
                setError(null);
                try {
                  await onExport(settings);
                } catch (e) {
                  setError(localizeBackend(String(e)));
                }
              }}
            >
              <Icon name="download" size={16} />
              {exporting ? t("Encoding and cleaning…") : t("Export {format}", { format: settings.format.toUpperCase() })}
            </button>
          </div>
        </>
      }
    >
      <div className="export-form">
        {bypassActive && (
          <div className="inline-notice" role="status">
            <Icon name="mute" size={16} />
            <span>{t("Bypass is active: only the processed carrier will be exported. Turn off Bypass to export the mix.")}</span>
          </div>
        )}
        {!bypassActive && activeLayers === 0 && (
          <div className="inline-notice" role="status">
            <Icon name="info" size={16} />
            <span>{t("No active layers: the clean processed carrier will be exported.")}</span>
          </div>
        )}
        <section>
          <h3>{t("Format and quality")}</h3>
          <div className="form-grid-3">
            <div className="select-field">
              <span className="field-label">{t("Format")}</span>
              <Segmented<ExportFormat>
                ariaLabel={t("Export format")}
                value={settings.format}
                onChange={(format) => change({ format })}
                options={[
                  { value: "flac", label: "FLAC", title: t("FLAC lossless") },
                  { value: "wav", label: "WAV", title: "WAV PCM" },
                ]}
              />
              <p className="hint">{settings.format === "flac" ? t("FLAC lossless, recommended for ARG.") : t("WAV PCM, uncompressed.")}</p>
            </div>
            <SelectField label={t("Bit depth")} value={settings.bitDepth} onChange={(v) => change({ bitDepth: Number(v) as 16 | 24 })}>
              <option value={16}>{t("16-bit")}</option>
              <option value={24}>{t("24-bit")}</option>
            </SelectField>
            <SelectField label={t("Sample rate")} value={settings.sampleRate} onChange={(v) => change({ sampleRate: Number(v) as 44100 | 48000 })}>
              <option value={44100}>{t("44 100 Hz")}</option>
              <option value={48000}>{t("48 000 Hz")}</option>
            </SelectField>
          </div>
          <div className="export-target">
            <div className="export-target-row">
              <span>{t("Suggested name")}</span>
              <strong className="mono">{suggested}</strong>
            </div>
            <div className="export-target-meta">
              <span><Icon name="lock" size={13} /> {t("Source is protected from overwrite")}</span>
              <span>{t("Duration {duration} · estimate {size}", { duration: meta ? formatTime(meta.durationSec, false) : "…", size: approximateBytes ? formatBytes(approximateBytes) : "…" })}</span>
            </div>
          </div>
        </section>
        <section>
          <h3>{t("Metadata")}</h3>
          <MetadataEditor settings={settings} onChange={onSettingsChange} compact />
        </section>
        {error && <div className="inline-error" role="alert"><Icon name="warning" size={16} /> {error}</div>}
      </div>
    </Modal>
  );
}
