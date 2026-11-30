import styles from './ui.module.css'

export default function Stat({ value, suffix, label, trend, trendUp = true, className = '' }) {
  return (
    <div className={[styles.stat, className].filter(Boolean).join(' ')}>
      <div className={styles.statValue}>
        <span>{value}</span>
        {suffix && <span className={styles.statSuffix}>{suffix}</span>}
      </div>
      {label && <span className={styles.statLabel}>{label}</span>}
      {trend && (
        <span
          className={[
            styles.statTrend,
            trendUp ? styles.statTrendUp : styles.statTrendDown
          ].join(' ')}
        >
          {trendUp ? '↑' : '↓'} {trend}
        </span>
      )}
    </div>
  )
}
