import { useApp } from "../store"
import Icon from "./Icon"

const ICONS = { success: "check", error: "close", info: "info" } as const

export default function ToastContainer() {
  const { state, dismissToast } = useApp()
  return (
    <div className="toasts" role="status" aria-live="polite">
      {state.toasts.map((toast) => (
        <div key={toast.id} className={`toast ${toast.type}`}>
          <span className="toast-mark"><Icon name={ICONS[toast.type]} size={16} /></span>
          <span>{toast.message}</span>
          <button className="quiet-icon" onClick={() => dismissToast(toast.id)} aria-label="Dismiss">
            <Icon name="close" size={16} />
          </button>
        </div>
      ))}
    </div>
  )
}
