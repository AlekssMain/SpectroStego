import { Icon } from "./Icon";
import { useI18n } from "../i18n";

export function EmptyState({
  opening,
  dragActive,
  onOpen,
  onCreateDrone,
}: {
  opening: boolean;
  dragActive: boolean;
  onOpen: () => void;
  onCreateDrone: () => void;
}) {
  const { t } = useI18n();
  return (
    <main className="empty-state">
      <div className="empty-inner">
        <div className="empty-motif" aria-hidden="true">
          <span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span />
        </div>
        <h2>{t("The spectrum you can read.")}</h2>
        <p className="empty-lead">
          {t("Load a track and write a message directly into its spectrogram. Or create a clean sub-bass drone if you do not have suitable music at hand.")}
        </p>
        <div className={`drop-zone ${dragActive ? "is-drag" : ""}`}>
          <span className="drop-icon"><Icon name="upload" size={24} /></span>
          <div className="drop-copy">
            <strong>{dragActive ? t("Drop the file") : t("Drop audio here")}</strong>
            <span>{t("FLAC, WAV, MP3, M4A or OGG · up to 15 minutes is comfortable; long tracks can be trimmed")}</span>
          </div>
          <div className="drop-actions">
            <button type="button" className="btn btn-primary" onClick={onOpen} disabled={opening}>
              <Icon name="upload" size={16} />
              {opening ? t("Opening…") : t("Choose audio file")}
            </button>
            <span className="drop-or">{t("or")}</span>
            <button type="button" className="btn btn-secondary" onClick={onCreateDrone} disabled={opening}>
              <Icon name="sliders" size={16} />
              {t("Create a clean sub-bass carrier")}
            </button>
          </div>
        </div>
        <div className="empty-modes" aria-label={t("Available content types")}>
          <span><Icon name="text" size={15} /> {t("Multiline text")}</span>
          <span><Icon name="image" size={15} /> {t("Monochrome images")}</span>
          <span><Icon name="qr" size={15} /> {t("QR codes")}</span>
          <span><Icon name="morse" size={15} /> {t("Morse code")}</span>
          <span><Icon name="brush" size={15} /> {t("Spectrogram brush")}</span>
        </div>
        <p className="local-note"><Icon name="lock" size={14} /> {t("Audio, images and tags are processed only on this computer.")}</p>
      </div>
    </main>
  );
}
