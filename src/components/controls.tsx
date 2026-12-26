import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { clamp, roundTo } from "../lib/defaults";
import { Icon, type IconName } from "./Icon";
import { useI18n } from "../i18n";

export function IconButton({
  icon,
  label,
  onClick,
  disabled,
  active,
  size = 16,
  className = "",
  title,
}: {
  icon: IconName;
  label: string;
  onClick: () => void;
  disabled?: boolean;
  active?: boolean;
  size?: number;
  className?: string;
  title?: string;
}) {
  return (
    <button
      type="button"
      className={`icon-btn ${active ? "is-active" : ""} ${className}`}
      aria-label={label}
      title={title ?? label}
      onClick={onClick}
      disabled={disabled}
      aria-pressed={active === undefined ? undefined : active}
    >
      <Icon name={icon} size={size} />
    </button>
  );
}

export function Accordion({
  title,
  summary,
  defaultOpen = false,
  children,
  icon,
}: {
  title: string;
  summary?: string;
  defaultOpen?: boolean;
  children: ReactNode;
  icon?: IconName;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  return (
    <section className={`accordion ${open ? "is-open" : ""}`}>
      <button
        type="button"
        className="accordion-trigger"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="accordion-title">
          {icon && <Icon name={icon} size={15} />}
          {title}
        </span>
        <span className="accordion-summary">{summary}</span>
        <span className="accordion-chevron"><Icon name="chevron" size={15} /></span>
      </button>
      {open && (
        <div id={id} className="accordion-body">
          {children}
        </div>
      )}
    </section>
  );
}

function useShiftHeld() {
  const held = useRef(false);
  useEffect(() => {
    const down = (e: KeyboardEvent) => { if (e.key === "Shift") held.current = true; };
    const up = (e: KeyboardEvent) => { if (e.key === "Shift") held.current = false; };
    const blur = () => { held.current = false; };
    window.addEventListener("keydown", down, true);
    window.addEventListener("keyup", up, true);
    window.addEventListener("blur", blur);
    return () => {
      window.removeEventListener("keydown", down, true);
      window.removeEventListener("keyup", up, true);
      window.removeEventListener("blur", blur);
    };
  }, []);
  return held;
}

export function Slider({
  label,
  value,
  min,
  max,
  step,
  defaultValue,
  onChange,
  format,
  hint,
  disabled,
  onGestureStart,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
  onChange: (value: number) => void;
  format?: (value: number) => string;
  hint?: string;
  disabled?: boolean;
  onGestureStart?: () => void;
}) {
  const { t } = useI18n();
  const id = useId();
  const shift = useShiftHeld();
  const fineStep = step / 10;
  const shown = format ? format(value) : String(value);
  return (
    <div className={`slider-field ${disabled ? "is-disabled" : ""}`} title={t("Double-click: reset. Shift: 0.1× step")}>
      <div className="slider-head">
        <label htmlFor={id}>{label}</label>
        <output htmlFor={id} className="numeric">{shown}</output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={fineStep}
        value={clamp(value, min, max)}
        style={{ "--fill": `${clamp(((value - min) / Math.max(1e-9, max - min)) * 100, 0, 100)}%` } as CSSProperties}
        disabled={disabled}
        onPointerDown={onGestureStart}
        onChange={(e) => {
          const raw = Number(e.target.value);
          const q = shift.current ? roundTo(raw, fineStep) : roundTo(raw, step);
          onChange(clamp(q, min, max));
        }}
        onDoubleClick={(e) => {
          e.preventDefault();
          if (!disabled) onChange(defaultValue);
        }}
      />
      {hint && <p className="hint">{hint}</p>}
    </div>
  );
}

export function NumberField({
  label,
  value,
  min,
  max,
  step,
  onChange,
  suffix,
  disabled,
  decimals,
  title,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
  suffix?: string;
  disabled?: boolean;
  decimals?: number;
  title?: string;
}) {
  const { t } = useI18n();
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const digits = decimals ?? Math.max(0, Math.min(3, Math.ceil(-Math.log10(step))));
  const asText = (v: number) => (Number.isFinite(v) ? v.toFixed(digits) : "");
  const [text, setText] = useState(() => asText(value));
  const latest = useRef({ value, min, max, step, onChange, digits });
  latest.current = { value, min, max, step, onChange, digits };

  useEffect(() => {
    if (document.activeElement !== inputRef.current) setText(asText(value));
  }, [value, digits]);

  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (disabled) return;
      e.preventDefault();
      const cur = latest.current;
      const direction = e.deltaY < 0 ? 1 : -1;
      const delta = cur.step * direction * (e.shiftKey ? 0.1 : 1);
      const next = clamp(roundTo(cur.value + delta, Math.min(cur.step, 0.1)), cur.min, cur.max);
      cur.onChange(next);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [disabled]);

  return (
    <div className={`number-field ${disabled ? "is-disabled" : ""}`} title={title ?? t("Mouse wheel: precise step")}>
      <label htmlFor={id}>{label}</label>
      <div className="number-input-wrap">
        <input
          ref={inputRef}
          id={id}
          type="number"
          inputMode="decimal"
          value={text}
          min={min}
          max={max}
          step={step}
          disabled={disabled}
          onChange={(e) => {
            const raw = e.target.value;
            setText(raw);
            const parsed = Number(raw.replace(",", "."));
            if (raw.trim() !== "" && Number.isFinite(parsed)) {
              onChange(clamp(roundTo(parsed, Math.min(step, 0.001)), min, max));
            }
          }}
          onBlur={() => setText(asText(clamp(value, min, max)))}
          onFocus={(e) => e.currentTarget.select()}
        />
        {suffix && <span className="number-suffix">{suffix}</span>}
      </div>
    </div>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
  hint,
  disabled,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  hint?: string;
  disabled?: boolean;
}) {
  const id = useId();
  return (
    <div className={`toggle-field ${disabled ? "is-disabled" : ""}`}>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        className="toggle-switch"
        disabled={disabled}
        onClick={() => onChange(!checked)}
      >
        <span className="toggle-track"><span className="toggle-thumb" /></span>
        <span className="toggle-label">{label}</span>
      </button>
      {hint && <p className="hint">{hint}</p>}
    </div>
  );
}

export function Segmented<T extends string>({
  value,
  onChange,
  options,
  ariaLabel,
  className = "",
}: {
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string; icon?: IconName; title?: string; disabled?: boolean }[];
  ariaLabel: string;
  className?: string;
}) {
  return (
    <div className={`segmented ${className}`} role="group" aria-label={ariaLabel}>
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          className={value === opt.value ? "is-active" : ""}
          aria-pressed={value === opt.value}
          title={opt.title ?? opt.label}
          disabled={opt.disabled}
          onClick={() => onChange(opt.value)}
        >
          {opt.icon && <Icon name={opt.icon} size={15} />}
          <span>{opt.label}</span>
        </button>
      ))}
    </div>
  );
}

export function SelectField({
  label,
  value,
  onChange,
  children,
  hint,
  disabled,
}: {
  label: string;
  value: string | number;
  onChange: (value: string) => void;
  children: ReactNode;
  hint?: string;
  disabled?: boolean;
}) {
  const id = useId();
  return (
    <div className={`select-field ${disabled ? "is-disabled" : ""}`}>
      <label htmlFor={id}>{label}</label>
      <div className="select-wrap">
        <select id={id} value={value} onChange={(e) => onChange(e.target.value)} disabled={disabled}>
          {children}
        </select>
        <span className="select-chevron"><Icon name="chevron" size={14} /></span>
      </div>
      {hint && <p className="hint">{hint}</p>}
    </div>
  );
}
