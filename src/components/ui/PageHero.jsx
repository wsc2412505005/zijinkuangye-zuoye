import styles from './ui.module.css'

export default function PageHero({
  eyebrow,
  title,
  description,
  actions,
  aside,
  meta = [],
  className = ''
}) {
  return (
    <header className={[styles.pageHero, className].filter(Boolean).join(' ')}>
      <div className={`container ${styles.pageHeroInner}`}>
        <div className={styles.pageHeroText}>
          {eyebrow && <span className={`eyebrow`}>{eyebrow}</span>}
          <h1 className={styles.pageHeroTitle}>{title}</h1>
          {description && <p className={styles.pageHeroDesc}>{description}</p>}
          {actions && <div className={styles.pageHeroActions}>{actions}</div>}
        </div>

        {(aside || meta.length > 0) && (
          <aside className={styles.pageHeroAside}>
            {aside}
            {meta.map((item) => (
              <div key={item.label} className={styles.pageHeroMeta}>
                <span className={styles.pageHeroMetaLabel}>{item.label}</span>
                <span className={styles.pageHeroMetaValue}>{item.value}</span>
              </div>
            ))}
          </aside>
        )}
      </div>
    </header>
  )
}
