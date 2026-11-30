import styles from './ui.module.css'

export default function SectionHeading({
  eyebrow,
  title,
  description,
  actions,
  align = 'left',
  className = ''
}) {
  return (
    <div
      className={[
        styles.sectionHead,
        align === 'center' && styles.sectionHeadCenter,
        className
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div className={styles.sectionText}>
        {eyebrow && <span className={styles.sectionEyebrow}>{eyebrow}</span>}
        {title && <h2 className={styles.sectionTitle}>{title}</h2>}
        {description && <p className={styles.sectionDesc}>{description}</p>}
      </div>
      {actions && <div className={styles.sectionActions}>{actions}</div>}
    </div>
  )
}
