import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import styles from './ui.module.css'

export default function Modal({
  open,
  onClose,
  title,
  subtitle,
  footer,
  size = 'md',
  children
}) {
  useEffect(() => {
    if (!open) return undefined

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose?.()
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [open, onClose])

  if (!open) return null

  return createPortal(
    <div
      className={styles.modalBackdrop}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose?.()
      }}
    >
      <div
        className={[styles.modal, size === 'lg' && styles.modalLg].filter(Boolean).join(' ')}
        role="dialog"
        aria-modal="true"
        aria-label={typeof title === 'string' ? title : undefined}
      >
        {(title || onClose) && (
          <header className={styles.modalHeader}>
            <div>
              {title && <h2 className={styles.modalTitle}>{title}</h2>}
              {subtitle && <p className={styles.modalSubtitle}>{subtitle}</p>}
            </div>
            {onClose && (
              <button className={styles.modalClose} onClick={onClose} aria-label="关闭弹窗">
                ×
              </button>
            )}
          </header>
        )}

        <div className={styles.modalBody}>{children}</div>

        {footer && <footer className={styles.modalFooter}>{footer}</footer>}
      </div>
    </div>,
    document.body
  )
}
