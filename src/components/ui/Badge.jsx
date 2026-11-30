import styles from './ui.module.css'

const TONE_CLASS = {
  gold: styles.badgeGold,
  jade: styles.badgeJade,
  warn: styles.badgeWarn,
  danger: styles.badgeDanger,
  neutral: styles.badgeNeutral
}

export default function Badge({ children, tone = 'neutral', dot = false, className = '' }) {
  return (
    <span className={[styles.badge, TONE_CLASS[tone], className].filter(Boolean).join(' ')}>
      {dot && <span className={styles.badgeDot} />}
      {children}
    </span>
  )
}
