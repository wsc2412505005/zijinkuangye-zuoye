import { create } from 'zustand'

let toastId = 0

export const useNotificationStore = create((set, get) => ({
  toasts: [],

  showToast: (message, type = 'info', duration = 3000) => {
    const id = ++toastId
    const icon = type === 'success' ? '✓' : type === 'error' ? '✗' : type === 'warning' ? '⚠' : 'ℹ'

    set((state) => ({ toasts: [...state.toasts, { id, message, type, icon }] }))

    if (duration > 0) {
      setTimeout(() => get().removeToast(id), duration)
    }

    return id
  },

  success: (message, duration) => get().showToast(message, 'success', duration),
  error: (message, duration) => get().showToast(message, 'error', duration),
  warning: (message, duration) => get().showToast(message, 'warning', duration),
  info: (message, duration) => get().showToast(message, 'info', duration),

  removeToast: (id) =>
    set((state) => ({ toasts: state.toasts.filter((toast) => toast.id !== id) })),

  clearAll: () => set({ toasts: [] })
}))
