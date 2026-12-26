import { useEffect, useRef, useState } from "react";
import type { LoadedAudio, PlaybackMode, RenderMeta } from "../types";
import type { PreviewPlayer } from "../hooks/usePlayer";
import { formatTime } from "../lib/defaults";
import { LANGUAGES, useI18n } from "../i18n";
import { Icon } from "./Icon";
import { IconButton } from "./controls";

function Timecode({
  player,
  total,
}: {
  player: PreviewPlayer;
  total: number;
}) {
  const { t } = useI18n();
  const [time, setTime] = useState(0);
  const frame = useRef(0);
  useEffect(() => {
    setTime(player.getTime());
    if (!player.playing) return;
    const tick = () => {
      setTime(player.getTime());
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame.current);
  }, [player.playing, player.clockVersion, player.getTime]);
  return (
    <div
      className="timecode"
      aria-label={t("Playback time {time}, duration {total}", { time: formatTime(time), total: formatTime(total, false) })}
    >
      <span className="timecode-current">{formatTime(time)}</span>
      <span className="timecode-sep">/</span>
      <span className="timecode-total">{formatTime(total, false)}</span>
    </div>
  );
}

export function TopBar({
  loaded,
  meta,
  player,
  rendering,
  opening,
  canUndo,
  canRedo,
  onOpen,
  onExport,
  onUndo,
  onRedo,
  onModeChange,
  onOpenHelp,
  onSnapshot,
  snapshotBusy,
}: {
  loaded: LoadedAudio | null;
  meta: RenderMeta | null;
  player: PreviewPlayer;
  rendering: boolean;
  opening: boolean;
  canUndo: boolean;
  canRedo: boolean;
  onOpen: () => void;
  onExport: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onModeChange: (mode: PlaybackMode) => void;
  onOpenHelp: () => void;
  onSnapshot: () => void;
  snapshotBusy: boolean;
}) {
  const { t, language, setLanguage } = useI18n();
  const total = meta?.durationSec ?? player.duration ?? 0;
  return (
    <header className="topbar">
      <div className="brand-wrap">
        <div className="brand-mark" aria-hidden="true"><i /><i /><i /><i /></div>
        <h1 className="brand">Spectro<span>Stego</span></h1>
        <span className={`render-state ${rendering ? "is-active" : ""}`} role="status" aria-live="polite">
          {rendering && loaded ? t("Updating spectrum…") : ""}
        </span>
      </div>

      <div className="transport" role="group" aria-label={t("Player transport")}>
        <button
          type="button"
          className={`transport-play ${player.playing ? "is-playing" : ""}`}
          aria-label={player.playing ? t("Pause (Space)") : t("Play (Space)")}
          title={player.playing ? t("Pause (Space)") : t("Play (Space)")}
          disabled={!loaded || !meta}
          onClick={player.togglePlay}
        >
          <Icon name={player.playing ? "pause" : "play"} size={17} />
        </button>
        <IconButton icon="stop" label={t("Stop (return to start)")} onClick={player.stop} disabled={!loaded || !meta} size={15} />
        <Timecode player={player} total={total} />
        <span className="transport-divider" aria-hidden="true" />
        <button
          type="button"
          className={`toggle-btn ${player.loop ? "is-active" : ""}`}
          aria-pressed={player.loop}
          title={t("Loop the working range")}
          disabled={!loaded || !meta}
          onClick={player.toggleLoop}
        >
          <Icon name="loop" size={15} /> <span>Loop</span>
        </button>
        <button
          type="button"
          className={`toggle-btn ${player.mode === "solo" ? "is-active" : ""}`}
          aria-pressed={player.mode === "solo"}
          title={t("Listen only to the generated layers (S)")}
          disabled={!loaded || !meta}
          onClick={() => onModeChange(player.mode === "solo" ? "mix" : "solo")}
        >
          <Icon name="headphones" size={15} /> <span>Solo</span>
        </button>
        <button
          type="button"
          className={`toggle-btn ${player.mode === "bypass" ? "is-active" : ""}`}
          aria-pressed={player.mode === "bypass"}
          title={t("Listen only to the cleaned carrier without layers (M)")}
          disabled={!loaded || !meta}
          onClick={() => onModeChange(player.mode === "bypass" ? "mix" : "bypass")}
        >
          <Icon name="bypass" size={15} /> <span>Bypass</span>
        </button>
      </div>

      <div className="top-actions">
        <div className="history-actions" role="group" aria-label={t("Action history")}>
          <IconButton icon="undo" label={t("Undo (Ctrl+Z)")} onClick={onUndo} disabled={!canUndo} />
          <IconButton icon="redo" label={t("Redo (Ctrl+Y)")} onClick={onRedo} disabled={!canRedo} />
        </div>
        <button type="button" className="btn btn-secondary open-btn" onClick={onOpen} disabled={opening} aria-label={opening ? t("Loading audio") : t("Open audio")}>
          <Icon name={opening ? "reset" : "upload"} size={16} />
          <span>{opening ? t("Loading…") : t("Open audio")}</span>
        </button>
        <div className="lang-switch" role="group" aria-label={t("Language")}>
          {LANGUAGES.map((item) => (
            <button
              key={item.id}
              type="button"
              className={language === item.id ? "is-active" : ""}
              aria-pressed={language === item.id}
              title={t("Switch language")}
              onClick={() => setLanguage(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <button type="button" className="btn btn-secondary help-btn" onClick={onOpenHelp} title={t("Help (F1)")} aria-label={t("Help")}>
          <Icon name="help" size={16} />
          <span>{t("Help")}</span>
        </button>
        <button type="button" className="btn btn-secondary snapshot-btn" onClick={onSnapshot} disabled={!loaded || !meta || snapshotBusy || rendering} title={t("PNG snapshot")} aria-label={t("PNG snapshot")}>
          <Icon name="camera" size={16} />
          <span>{t("PNG snapshot")}</span>
        </button>
        <button type="button" className="btn btn-primary export-btn" onClick={onExport} disabled={!loaded || !meta} title={t("Export (Ctrl+E)")}>
          <Icon name="download" size={16} />
          <span>{t("Export")}</span>
        </button>
      </div>
    </header>
  );
}
