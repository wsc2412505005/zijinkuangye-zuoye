import styles from './ui.module.css'

export default function Field({
  label,
  hint,
  error,
  required = false,
  htmlFor,
  className = '',
  children
}) {
  return (
    <div className={[styles.field, className].filter(Boolean).join(' ')}>
      {label && (
        <label className={styles.fieldLabel} htmlFor={htmlFor}>
          {label}
          {required && <span className={styles.fieldRequired}>*</span>}
        </label>
      )}
      <div className={styles.fieldControl}>{children}</div>
      {hint && !error && <span className={styles.fieldHint}>{hint}</span>}
      {error && <span className={styles.fieldError}>{error}</span>}
    </div>
  )
}
