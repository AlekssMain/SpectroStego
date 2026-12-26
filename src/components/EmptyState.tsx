import { Icon } from "./Icon";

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
  return (
    <main className="empty-state">
      <div className="empty-inner">
        <div className="empty-motif" aria-hidden="true">
          <span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span />
        </div>
        <h2>Спектр, который можно прочесть.</h2>
        <p className="empty-lead">
          Загрузите трек и напишите сообщение прямо в его спектрограмме. Или создайте чистый саб-бас дрон, если под рукой нет подходящей музыки.
        </p>
        <div className={`drop-zone ${dragActive ? "is-drag" : ""}`}>
          <span className="drop-icon"><Icon name="upload" size={24} /></span>
          <div className="drop-copy">
            <strong>{dragActive ? "Отпустите файл" : "Перетащите аудио сюда"}</strong>
            <span>FLAC, WAV, MP3, M4A или OGG · до 15 минут комфортно, длинные треки можно обрезать</span>
          </div>
          <div className="drop-actions">
            <button type="button" className="btn btn-primary" onClick={onOpen} disabled={opening}>
              <Icon name="upload" size={16} />
              {opening ? "Открываю…" : "Выбрать аудиофайл"}
            </button>
            <span className="drop-or">или</span>
            <button type="button" className="btn btn-secondary" onClick={onCreateDrone} disabled={opening}>
              <Icon name="sliders" size={16} />
              Создать чистую саб-бас подложку
            </button>
          </div>
        </div>
        <div className="empty-modes" aria-label="Доступные типы контента">
          <span><Icon name="text" size={15} /> Многострочный текст</span>
          <span><Icon name="image" size={15} /> Монохромные картинки</span>
          <span><Icon name="qr" size={15} /> QR-коды</span>
          <span><Icon name="morse" size={15} /> Азбука Морзе</span>
          <span><Icon name="brush" size={15} /> Кисть по спектрограмме</span>
        </div>
        <p className="local-note"><Icon name="lock" size={14} /> Аудио, изображения и теги обрабатываются только на этом компьютере.</p>
      </div>
    </main>
  );
}
