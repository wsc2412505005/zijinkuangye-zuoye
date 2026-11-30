import styles from './ui.module.css'

export default function Card({
  children,
  title,
  desc,
  headerAction,
  interactive = false,
  padded = true,
  className = '',
  ...rest
}) {
  return (
    <section
      className={[
        styles.card,
        padded && styles.cardPad,
        interactive && styles.cardInteractive,
        className
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {(title || headerAction) && (
        <header className={styles.cardHeader}>
          <div>
            {title && <h3 className={styles.cardTitle}>{title}</h3>}
            {desc && <p className={styles.cardDesc}>{desc}</p>}
          </div>
          {headerAction}
        </header>
      )}
      {children}
    </section>
  )
}
