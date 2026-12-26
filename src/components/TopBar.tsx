import { useEffect, useRef, useState } from "react";
import type { LoadedAudio, PlaybackMode, RenderMeta } from "../types";
import type { PreviewPlayer } from "../hooks/usePlayer";
import { formatTime } from "../lib/defaults";
import { Icon } from "./Icon";
import { IconButton } from "./controls";

function Timecode({
  player,
  total,
}: {
  player: PreviewPlayer;
  total: number;
}) {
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
    <div className="timecode" aria-label={`Время воспроизведения ${formatTime(time)}, длительность ${formatTime(total, false)}`}>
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
}) {
  const total = meta?.durationSec ?? player.duration ?? 0;
  return (
    <header className="topbar">
      <div className="brand-wrap">
        <div className="brand-mark" aria-hidden="true"><i /><i /><i /><i /></div>
        <h1 className="brand">Spectro<span>Stego</span></h1>
        <span className={`render-state ${rendering ? "is-active" : ""}`} role="status" aria-live="polite">
          {rendering && loaded ? "Обновляю спектр…" : ""}
        </span>
      </div>

      <div className="transport" role="group" aria-label="Транспорт плеера">
        <button
          type="button"
          className={`transport-play ${player.playing ? "is-playing" : ""}`}
          aria-label={player.playing ? "Пауза (Space)" : "Воспроизвести (Space)"}
          title={player.playing ? "Пауза (Space)" : "Воспроизвести (Space)"}
          disabled={!loaded || !meta}
          onClick={player.togglePlay}
        >
          <Icon name={player.playing ? "pause" : "play"} size={17} />
        </button>
        <IconButton icon="stop" label="Стоп (в начало)" onClick={player.stop} disabled={!loaded || !meta} size={15} />
        <Timecode player={player} total={total} />
        <span className="transport-divider" aria-hidden="true" />
        <button
          type="button"
          className={`toggle-btn ${player.loop ? "is-active" : ""}`}
          aria-pressed={player.loop}
          title="Зациклить рабочий фрагмент"
          disabled={!loaded || !meta}
          onClick={player.toggleLoop}
        >
          <Icon name="loop" size={15} /> <span>Loop</span>
        </button>
        <button
          type="button"
          className={`toggle-btn ${player.mode === "solo" ? "is-active" : ""}`}
          aria-pressed={player.mode === "solo"}
          title="Слушать только сгенерированные слои (S)"
          disabled={!loaded || !meta}
          onClick={() => onModeChange(player.mode === "solo" ? "mix" : "solo")}
        >
          <Icon name="headphones" size={15} /> <span>Solo</span>
        </button>
        <button
          type="button"
          className={`toggle-btn ${player.mode === "bypass" ? "is-active" : ""}`}
          aria-pressed={player.mode === "bypass"}
          title="Слушать только очищенную подложку без слоёв (M)"
          disabled={!loaded || !meta}
          onClick={() => onModeChange(player.mode === "bypass" ? "mix" : "bypass")}
        >
          <Icon name="bypass" size={15} /> <span>Bypass</span>
        </button>
      </div>

      <div className="top-actions">
        <div className="history-actions" role="group" aria-label="История действий">
          <IconButton icon="undo" label="Отменить (Ctrl+Z)" onClick={onUndo} disabled={!canUndo} />
          <IconButton icon="redo" label="Повторить (Ctrl+Y)" onClick={onRedo} disabled={!canRedo} />
        </div>
        <button type="button" className="btn btn-secondary open-btn" onClick={onOpen} disabled={opening} aria-label={opening ? "Загружаю аудио" : "Открыть аудио"}>
          <Icon name={opening ? "reset" : "upload"} size={16} />
          <span>{opening ? "Загружаю…" : "Открыть аудио"}</span>
        </button>
        <button type="button" className="btn btn-secondary help-btn" onClick={onOpenHelp} title="Справка (F1)" aria-label="Справка">
          <Icon name="help" size={16} />
          <span>Справка</span>
        </button>
        <button type="button" className="btn btn-primary export-btn" onClick={onExport} disabled={!loaded || !meta} title="Экспорт (Ctrl+E)">
          <Icon name="download" size={16} />
          <span>Экспорт</span>
        </button>
      </div>
    </header>
  );
}
