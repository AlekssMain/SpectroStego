import type { CodecPresetId, DisplaySettings, Layer, RenderMeta } from "../types";
import { formatBytes, hexSeed, signed } from "../lib/defaults";
import { Modal } from "./Modal";
import { SelectField, Slider, Toggle } from "./controls";
import { Icon } from "./Icon";
import { useI18n } from "../i18n";
import { codecLabel, codecNote, readabilityLabel } from "../i18n/backend";

const CODEC_PRESET_LABELS = {
  mp3_128: "MP3 128 kbps",
  mp3_64: "MP3 64 kbps",
  cutoff_16k: "Cutoff above 16 kHz",
  cutoff_14k: "Cutoff above 14 kHz",
} as const satisfies Record<CodecPresetId, string>;

export function AdvancedModal({
  open,
  display,
  activeLayer,
  phaseSeed,
  meta,
  useCodec,
  codecPreset,
  onClose,
  onDisplayChange,
  onReseedPhase,
  onLogCompensate,
  onStartCodec,
  onExitCodec,
  onCodecPresetChange,
}: {
  open: boolean;
  display: DisplaySettings;
  activeLayer: Layer | null;
  phaseSeed: number;
  meta: RenderMeta | null;
  useCodec: boolean;
  codecPreset: CodecPresetId;
  onClose: () => void;
  onDisplayChange: (patch: Partial<DisplaySettings>) => void;
  onReseedPhase: () => void;
  onLogCompensate: (layerId: number, value: boolean) => void;
  onStartCodec: () => void;
  onExitCodec: () => void;
  onCodecPresetChange: (preset: CodecPresetId) => void;
}) {
  const { t } = useI18n();
  return (
    <Modal
      open={open}
      title={t("Advanced settings")}
      subtitle={t("Spectrogram analysis, synthesis phase and compression resilience checks.")}
      onClose={onClose}
      width={650}
      footer={
        <>
          <span className="modal-foot-note">{t("Basic parameters stay on the main screen.")}</span>
          <div className="modal-foot-actions">
            <button type="button" className="btn btn-primary" onClick={onClose}>{t("Done")}</button>
          </div>
        </>
      }
    >
      <div className="advanced-form">
        <section className="advanced-section">
          <h3><span>01</span> {t("Spectrogram analysis")}</h3>
          <div className="form-grid-2">
            <SelectField
              label={t("FFT window size (display)")}
              value={display.fftSize}
              onChange={(v) => onDisplayChange({ fftSize: Number(v) as DisplaySettings["fftSize"] })}
              hint={t("Larger window: better frequency resolution but worse time resolution. 2048 suits most tracks.")}
            >
              <option value={1024}>{t("1024 · quick overview")}</option>
              <option value={2048}>{t("2048 · balanced")}</option>
              <option value={4096}>{t("4096 · frequency detail")}</option>
              <option value={8192}>{t("8192 · maximum precision")}</option>
            </SelectField>
            <SelectField
              label={t("Window function")}
              value={display.windowKind}
              onChange={(v) => onDisplayChange({ windowKind: v as DisplaySettings["windowKind"] })}
              hint={t("Hann gives an even image. Blackman suppresses side lobes but blurs fine strokes more.")}
            >
              <option value="hann">Hann</option>
              <option value="blackman">Blackman</option>
            </SelectField>
          </div>
          <div className="form-grid-2">
            <Slider
              label={t("Display floor")}
              value={display.dbFloor}
              min={-120}
              max={-45}
              step={1}
              defaultValue={-82}
              onChange={(v) => onDisplayChange({ dbFloor: v, dbCeil: Math.max(display.dbCeil, v + 10) })}
              format={(v) => t("{value} dB", { value: Math.round(v) })}
              hint={t("Everything quieter than this level becomes the palette background.")}
            />
            <Slider
              label={t("Display ceiling")}
              value={display.dbCeil}
              min={-35}
              max={0}
              step={1}
              defaultValue={-8}
              onChange={(v) => onDisplayChange({ dbCeil: Math.max(v, display.dbFloor + 10) })}
              format={(v) => t("{value} dB", { value: Math.round(v) })}
              hint={t("Brightness of the loudest areas. Does not affect the file or volume.")}
            />
          </div>
        </section>

        <section className="advanced-section">
          <h3><span>02</span> {t("ISTFT phase")}</h3>
          <div className="phase-row">
            <div>
              <span className="field-label">{t("Random phase for each frame")}</span>
              <p className="hint">{t("Synthesis: ISTFT 2048, hop 512, Hann, 12 ms micro-fade. Seed:")} <strong className="mono">{hexSeed(phaseSeed)}</strong></p>
            </div>
            <button type="button" className="btn btn-secondary btn-small" onClick={onReseedPhase}>
              <Icon name="reset" size={15} /> {t("Change phase")}
            </button>
          </div>
          <p className="hint">{t("A new seed rebuilds layer buffers. This helps when random-phase tonal artifacts are audible.")}</p>
        </section>

        <section className="advanced-section">
          <h3><span>03</span> {t("Log-scale compensation")}</h3>
          {activeLayer ? (
            <Toggle
              checked={activeLayer.logCompensate}
              onChange={(v) => onLogCompensate(activeLayer.id, v)}
              disabled={activeLayer.kind === "none"}
              label={t("Stretch the drawing for the active layer")}
              hint={t("The upper part of the image is pre-stretched along the logarithmic frequency axis. In log analyzers (Spek, Sonic Visualiser) letters look more even. In the linear preview the drawing is intentionally distorted.")}
            />
          ) : (
            <p className="hint">{t("Add a layer to configure compensation.")}</p>
          )}
        </section>

        <section className="advanced-section">
          <h3><span>04</span> {t("Post-compression preview")}</h3>
          <p className="hint">
            {t("MP3 is encoded with LAME and immediately decoded in memory. Cutoffs at 16 and 14 kHz simulate upper-band loss in messengers without encoding. The chart and player switch to the result; the readability estimate refers to the original mix before compression.")}
          </p>
          <SelectField
            label={t("Compression scenario")}
            value={codecPreset}
            onChange={(v) => onCodecPresetChange(v as CodecPresetId)}
            hint={t("MP3 64 kbps loses more high-frequency detail than 128 kbps. Cutoffs at 16 and 14 kHz show upper-band filtering only.")}
          >
            <option value="mp3_128">{t("MP3 128 kbps · LAME, Joint Stereo")}</option>
            <option value="mp3_64">{t("MP3 64 kbps · LAME, low bitrate")}</option>
            <option value="cutoff_16k">{t("Cutoff above 16 kHz · Telegram, Discord (simulation)")}</option>
            <option value="cutoff_14k">{t("Cutoff above 14 kHz · heavy compression (simulation)")}</option>
          </SelectField>
          {useCodec && meta?.codec ? (
            <div className="codec-result">
              <div>
                <strong>{t("Active: {codec}", { codec: codecLabel(meta.codec, t) })}</strong>
                <p>
                  {meta.codec.bitrateKbps > 0
                    ? t("PCM {source} → MP3 {encoded} · readability: {readability}", {
                        source: formatBytes(meta.codec.sourceKb * 1024),
                        encoded: formatBytes(meta.codec.encodedKb * 1024),
                        readability: meta.readability ? readabilityLabel(meta.readability.level, t) : t("No data"),
                      })
                    : t("PCM {source} → {codec} · readability: {readability}", {
                        source: formatBytes(meta.codec.sourceKb * 1024),
                        codec: codecLabel(meta.codec, t),
                        readability: meta.readability ? readabilityLabel(meta.readability.level, t) : t("No data"),
                      })}
                </p>
                <p className="hint">{codecNote(meta.codec, t)}</p>
              </div>
              <button type="button" className="btn btn-secondary btn-small" onClick={onExitCodec}>{t("Back to original")}</button>
            </div>
          ) : (
            <div className="codec-start">
              <button type="button" className="btn btn-secondary" onClick={onStartCodec}>
                <Icon name="headphones" size={16} /> {t("Post-compression preview ({preset})", { preset: t(CODEC_PRESET_LABELS[codecPreset]) })}
              </button>
              <span className="hint">{t("No file is written to disk.")}</span>
            </div>
          )}
          {meta && useCodec && meta.activePreview === "codec" && (
            <div className="codec-metrics">
              <span>{t("Peak after decoding")} <strong className="numeric">{signed(meta.peakDb, 2)} dBFS</strong></span>
              <span>{t("Render")} <strong className="numeric">{t("{ms} ms", { ms: meta.renderMs.toFixed(0) })}</strong></span>
            </div>
          )}
        </section>
      </div>
    </Modal>
  );
}
