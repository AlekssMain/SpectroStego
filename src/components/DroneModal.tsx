import type { DroneParams } from "../types";
import { Modal } from "./Modal";
import { SelectField, Slider } from "./controls";
import { formatTime } from "../lib/defaults";

export function DroneModal({
  open,
  params,
  busy,
  onClose,
  onChange,
  onGenerate,
}: {
  open: boolean;
  params: DroneParams;
  busy: boolean;
  onClose: () => void;
  onChange: (params: DroneParams) => void;
  onGenerate: () => void;
}) {
  const patch = (p: Partial<DroneParams>) => onChange({ ...params, ...p });
  return (
    <Modal
      open={open}
      title="Чистая саб-бас подложка"
      subtitle="Дрон из четырёх гармоник с медленной модуляцией. Верх спектра остаётся свободным для надписи."
      onClose={onClose}
      width={540}
      closeDisabled={busy}
      footer={
        <>
          <span className="modal-foot-note">Длительность: {formatTime(params.durationSec, false)}</span>
          <div className="modal-foot-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={busy}>Отмена</button>
            <button type="button" className="btn btn-primary" onClick={onGenerate} disabled={busy}>
              {busy ? "Создаю подложку…" : "Создать подложку"}
            </button>
          </div>
        </>
      }
    >
      <div className="form-stack">
        <div className="form-grid-2">
          <SelectField label="Частота дискретизации" value={params.sampleRate} onChange={(v) => patch({ sampleRate: Number(v) })}>
            <option value={44100}>44 100 Гц</option>
            <option value={48000}>48 000 Гц</option>
          </SelectField>
          <div className="form-note">
            <span className="form-note-label">Что получится</span>
            <p>Стерео, с мягкими краями. Основной тон {Math.round(params.baseHz)} Гц, гармоники до {Math.round(params.baseHz * 4)} Гц.</p>
          </div>
        </div>
        <Slider label="Базовая частота" value={params.baseHz} min={40} max={110} step={1} defaultValue={58}
          onChange={(v) => patch({ baseHz: v })} format={(v) => `${Math.round(v)} Гц`}
          hint="Глубокий бас слушается на телефонах хуже, чем в наушниках. 55–70 Гц звучат плотно и не гудят." />
        <Slider label="Длительность" value={params.durationSec} min={5} max={120} step={1} defaultValue={12}
          onChange={(v) => patch({ durationSec: v })} format={(v) => `${Math.round(v)} сек`} />
        <Slider label="Модуляция" value={Math.round(params.modulation * 100)} min={0} max={100} step={1} defaultValue={58}
          onChange={(v) => patch({ modulation: v / 100 })} format={(v) => `${Math.round(v)}%`}
          hint="Медленное «дыхание» громкости. 50–65% дают живой фон без пульсаций." />
        <Slider label="Сатурация" value={Math.round(params.saturation * 100)} min={0} max={100} step={1} defaultValue={32}
          onChange={(v) => patch({ saturation: v / 100 })} format={(v) => `${Math.round(v)}%`}
          hint="Добавляет нечётные гармоники и плотность. Выше 75% дрон становится заметно грязнее." />
      </div>
    </Modal>
  );
}
