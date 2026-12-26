import type { ToastMessage } from "../types";
import { Icon } from "./Icon";
import { useI18n } from "../i18n";

export function Toasts({ toasts, onDismiss }: { toasts: ToastMessage[]; onDismiss: (id: number) => void }) {
  const { t } = useI18n();
  return (
    <div className="toast-viewport" aria-live="polite" aria-relevant="additions">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast toast-${toast.tone}`} role={toast.tone === "error" ? "alert" : "status"}>
          <span className="toast-icon" aria-hidden="true">
            <Icon name={toast.tone === "success" ? "check" : toast.tone === "info" ? "info" : "warning"} size={18} />
          </span>
          <div className="toast-copy">
            <strong>{toast.title}</strong>
            {toast.detail && <span>{toast.detail}</span>}
          </div>
          <button type="button" className="icon-btn toast-close" aria-label={t("Close notification")} onClick={() => onDismiss(toast.id)}>
            <Icon name="close" size={15} />
          </button>
        </div>
      ))}
    </div>
  );
}
