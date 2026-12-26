import type { DroneParams } from "../types";
import { Modal } from "./Modal";
import { SelectField, Slider } from "./controls";
import { formatTime } from "../lib/defaults";
import { useI18n } from "../i18n";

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
  const { t } = useI18n();
  const patch = (p: Partial<DroneParams>) => onChange({ ...params, ...p });
  return (
    <Modal
      open={open}
      title={t("Clean sub-bass carrier")}
      subtitle={t("A drone of four harmonics with slow modulation. The top of the spectrum stays clear for the message.")}
      onClose={onClose}
      width={540}
      closeDisabled={busy}
      footer={
        <>
          <span className="modal-foot-note">{t("Duration: {duration}", { duration: formatTime(params.durationSec, false) })}</span>
          <div className="modal-foot-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={busy}>{t("Cancel")}</button>
            <button type="button" className="btn btn-primary" onClick={onGenerate} disabled={busy}>
              {busy ? t("Creating carrier…") : t("Create carrier")}
            </button>
          </div>
        </>
      }
    >
      <div className="form-stack">
        <div className="form-grid-2">
          <SelectField label={t("Sample rate")} value={params.sampleRate} onChange={(v) => patch({ sampleRate: Number(v) })}>
            <option value={44100}>{t("44 100 Hz")}</option>
            <option value={48000}>{t("48 000 Hz")}</option>
          </SelectField>
          <div className="form-note">
            <span className="form-note-label">{t("What you get")}</span>
            <p>{t("Stereo, with soft edges. Fundamental {base} Hz, harmonics up to {top} Hz.", { base: Math.round(params.baseHz), top: Math.round(params.baseHz * 4) })}</p>
          </div>
        </div>
        <Slider label={t("Base frequency")} value={params.baseHz} min={40} max={110} step={1} defaultValue={58}
          onChange={(v) => patch({ baseHz: v })} format={(v) => `${Math.round(v)} ${t("Hz")}`}
          hint={t("Deep bass is heard less well on phones than on headphones. 55–70 Hz sounds full without booming.")} />
        <Slider label={t("Duration")} value={params.durationSec} min={5} max={120} step={1} defaultValue={12}
          onChange={(v) => patch({ durationSec: v })} format={(v) => t("{value} s", { value: Math.round(v) })} />
        <Slider label={t("Modulation")} value={Math.round(params.modulation * 100)} min={0} max={100} step={1} defaultValue={58}
          onChange={(v) => patch({ modulation: v / 100 })} format={(v) => `${Math.round(v)}%`}
          hint={t("Slow volume breathing. 50–65% gives a lively background without pulsing.")} />
        <Slider label={t("Saturation")} value={Math.round(params.saturation * 100)} min={0} max={100} step={1} defaultValue={32}
          onChange={(v) => patch({ saturation: v / 100 })} format={(v) => `${Math.round(v)}%`}
          hint={t("Adds odd harmonics and density. Above 75% the drone becomes noticeably dirtier.")} />
      </div>
    </Modal>
  );
}
