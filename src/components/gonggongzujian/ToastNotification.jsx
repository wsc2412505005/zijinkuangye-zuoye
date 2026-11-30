import { useNotificationStore } from '@/stores/notification'
import styles from './ToastNotification.module.css'

export default function ToastNotification() {
  const toasts = useNotificationStore((state) => state.toasts)
  const removeToast = useNotificationStore((state) => state.removeToast)

  return (
    <div className={styles.toastContainer}>
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={[styles.toastItem, styles[toast.type]].filter(Boolean).join(' ')}
          onClick={() => removeToast(toast.id)}
        >
          <span className={styles.toastIcon}>{toast.icon}</span>
          <span className="toast-message">{toast.message}</span>
          <button
            className={styles.toastClose}
            onClick={(event) => {
              event.stopPropagation()
              removeToast(toast.id)
            }}
          >
            ×
          </button>
        </div>
      ))}
    </div>
  )
}
